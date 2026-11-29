/**
 * MO-059 (BE-006 F1, F2, E1, E2) on node:sqlite with the shipped migrations.
 */
import type { OutboxOp, TxScope } from '../../src/application/ports/persistence';
import { checkAllocation, type AllocationInput, type BillRevisionContent } from '../../src/domain/bill/bill';
import { CALCULATION_VERSION, ROUNDING_POLICY_ID } from '../../src/domain/money/amount';
import { CURRENCY_REGISTRY_REVISION, getCurrency, moneyMetaOf } from '../../src/domain/money/currency';
import type { EntityId } from '../../src/domain/shared/entityId';
import { allocateBill, type ComponentInput, type Split } from '../../src/domain/split/engine';
import { migrate } from '../../src/infrastructure/db/migrate';
import { MIGRATIONS } from '../../src/infrastructure/db/migrations';
import { memoryDb, randomUUID, setupLedger, type Ledger } from '../helpers/sqliteDb';

const USD = moneyMetaOf(getCurrency('USD')!);
const IDR = moneyMetaOf(getCurrency('IDR')!);

async function people(s: Ledger, n: number): Promise<EntityId[]> {
  const ids = Array.from({ length: n }, () => s.ids.newId());
  await s.uow.run(async tx => {
    for (const [i, id] of ids.entries()) {
      await s.repos.people.insert(tx, { id, isSelf: i === 0, displayName: `P${i}` });
    }
  });
  return ids;
}

/** Builds a revision whose rows are exactly what the engine computes from `input`. */
function contentFrom(
  persons: EntityId[],
  money: typeof USD,
  nets: number[],
  input: AllocationInput,
): BillRevisionContent {
  const r = allocateBill({
    participantCount: persons.length,
    quantum: 10 ** (money.isoExponent - money.appDigits),
    items: nets.map((net, k) => ({ net, split: input.items[k].split })),
    components: input.components,
  });
  if (!r.ok) {
    throw new Error(r.error.code);
  }
  return {
    payerPersonId: persons[0],
    totalMinor: r.value.grandTotal,
    money,
    merchant: '',
    note: '',
    occurredOn: '2026-11-23',
    occurredTz: 'Asia/Jakarta',
    roundingPolicyId: ROUNDING_POLICY_ID,
    calculationVersion: CALCULATION_VERSION,
    registryRevision: CURRENCY_REGISTRY_REVISION,
    allocationInput: input,
    participants: persons.map((personId, position) => ({ personId, position, shareMinor: r.value.totals[position] })),
    items: nets.map((net, k) => ({
      position: k,
      label: `item ${k}`,
      quantity: 1,
      grossMinor: net,
      discountMinor: 0,
      // Zero shares are omitted on purpose: the guard reads a missing row as 0.
      shares: r.value.itemShares[k]
        .map((shareMinor, pos) => ({ personId: persons[pos], shareMinor }))
        .filter(x => x.shareMinor !== 0),
    })),
  };
}

const equal = (...participants: number[]): Split => ({ method: 'equal', participants });
const assign = (participant: number): Split => ({ method: 'assign', participant });
const proportional: Split = { method: 'proportional' };
const vec = (items: Split[], components: ComponentInput[] = []): AllocationInput => ({
  items: items.map(split => ({ split })),
  components,
});

// Golden vectors (QA/cases/money-split.md, frozen in __tests__/invariants/golden.test.ts).
const GOLDEN: [string, number, typeof USD, number[], AllocationInput][] = [
  ['GV-01', 3, USD, [100], vec([equal(0, 1, 2)])],
  ['GV-14', 2, USD, [100, 300], vec([assign(0), assign(1)], [
    { kind: 'discount', amount: { fixed: 40 }, split: proportional },
    { kind: 'tax', amount: { percentBp: 1000 }, split: proportional },
    { kind: 'fee', amount: { fixed: 15 }, split: equal(0, 1) },
  ])],
  ['HY-01', 3, USD, [120, 100], vec([assign(1), equal(0, 1, 2)], [{ kind: 'tax', amount: { percentBp: 1000 }, split: proportional }])],
  ['ADJ-02', 2, USD, [100, 300], vec([assign(0), assign(1)], [{ kind: 'adjustment', amount: { fixed: -7 }, split: proportional }])],
  ['I8-CX', 4, USD, [1, 2, 5], vec([equal(0, 2), assign(0), equal(0, 1, 2, 3)])],
  ['B1-EX', 3, IDR, [10_000_000], vec([equal(0, 1, 2)])],
  ['TX-05', 2, IDR, [20_000_000], vec([equal(0, 1)], [
    { kind: 'tax', amount: { percentBp: 1000 }, includeService: true, split: proportional },
    { kind: 'service', amount: { percentBp: 500 }, split: proportional },
  ])],
];

describe('F2: allocation_input is typed and the save guard recomputes (A1, A3, A4)', () => {
  it.each(GOLDEN)('%s: saved, reloaded, and recomputed equal to the stored rows', async (_id, n, money, nets, input) => {
    const s = await setupLedger();
    const persons = await people(s, n);
    const billId = s.ids.newId();
    const c = contentFrom(persons, money, nets, input);
    const created = await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, c));
    expect(created.ok).toBe(true);
    const stored = (await s.repos.bills.get(billId))!.current;
    expect(stored.allocationInput).toEqual(input);
    // Rebuild content from the stored rows only and run the same guard (I5 on stored data).
    const fromRows: BillRevisionContent = {
      ...stored,
      allocationInput: stored.allocationInput!,
      participants: stored.participants,
      items: stored.items,
    };
    expect(checkAllocation(fromRows)).toEqual({ ok: true, value: fromRows });
  });

  it('rejects a save whose shares differ from the recomputation, and writes nothing', async () => {
    const s = await setupLedger();
    const persons = await people(s, 3);
    const c = contentFrom(persons, USD, [100], vec([equal(0, 1, 2)])); // [34, 33, 33]
    const moved: BillRevisionContent = {
      ...c,
      participants: c.participants.map((p, i) => ({ ...p, shareMinor: [33, 34, 33][i] })),
      items: [{ ...c.items[0], shares: c.items[0].shares.map((x, i) => ({ ...x, shareMinor: [33, 34, 33][i] })) }],
    };
    const r = await s.uow.run(tx => s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, moved));
    expect(r).toEqual({ ok: false, error: { code: 'ALLOCATION_MISMATCH' } });
    expect(await s.count('bill')).toBe(0);
    expect(await s.count('bill_revision')).toBe(0);
  });

  it('refuses null allocation input on create and on a new revision', async () => {
    const s = await setupLedger();
    const persons = await people(s, 2);
    const c = contentFrom(persons, USD, [100], vec([equal(0, 1)]));
    const nulled = { ...c, allocationInput: null as unknown as AllocationInput };
    expect(await s.uow.run(tx => s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, nulled)))
      .toEqual({ ok: false, error: { code: 'ALLOCATION_INPUT' } });
    const billId = s.ids.newId();
    await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, c));
    expect(await s.uow.run(tx => s.repos.bills.addRevision(tx, billId, 1, s.ids.newId(), nulled)))
      .toEqual({ ok: false, error: { code: 'ALLOCATION_INPUT' } });
    expect(await s.count('bill_revision')).toBe(1);
  });
});

describe('F1: payment_event local date (G-7)', () => {
  it('migrates an m003 database to the latest version and backfills the UTC date of occurred_at', async () => {
    const db = memoryDb();
    await migrate(db, MIGRATIONS.slice(0, 3));
    const [me, a, bill, ev] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
    await db.execute(
      "INSERT INTO person (id, is_self, display_name, schema_version, created_at, updated_at) VALUES (?, 1, 'Me', 1, 0, 0), (?, 0, 'A', 1, 0, 0)",
      [me, a],
    );
    await db.execute('INSERT INTO bill (id, schema_version, created_at, updated_at) VALUES (?, 1, 0, 0)', [bill]);
    // 1,700,000,000,000 ms = 2023-11-14T22:13:20Z (still 14 Nov in UTC, already 15 Nov in Jakarta).
    await db.execute(
      `INSERT INTO payment_event (id, bill_id, payer_person_id, payee_person_id, amount_minor, currency, iso_exponent,
         app_digits, occurred_at, schema_version, created_at, updated_at)
       VALUES (?, ?, ?, ?, 500, 'USD', 2, 2, 1700000000000, 1, 0, 0)`,
      [ev, bill, a, me],
    );
    expect(await migrate(db, MIGRATIONS)).toEqual({ ok: true, value: [4, 5, 6, 7] });
    const row = (await db.execute('SELECT occurred_on, occurred_tz FROM payment_event')).rows[0];
    expect(row).toEqual({ occurred_on: '2023-11-14', occurred_tz: 'UTC' });
    // Still immutable after the backfill.
    await expect(db.execute("UPDATE payment_event SET occurred_tz = 'Asia/Jakarta'")).rejects.toThrow('IMMUTABLE_ROW');
    // New rows: a local date and a zone are required.
    const insert = (on: string | null, tz: string | null) =>
      db.execute(
        `INSERT INTO payment_event (id, bill_id, payer_person_id, payee_person_id, amount_minor, currency, iso_exponent,
           app_digits, occurred_at, ${on === null ? '' : 'occurred_on, '}${tz === null ? '' : 'occurred_tz, '}
           schema_version, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, 'USD', 2, 2, 0, ${on === null ? '' : '?, '}${tz === null ? '' : '?, '}1, 0, 0)`,
        [randomUUID(), bill, a, me, ...(on === null ? [] : [on]), ...(tz === null ? [] : [tz])],
      );
    await expect(insert(null, null)).rejects.toThrow('PAYMENT_LOCAL_DATE');
    await expect(insert('2026-11-23', null)).rejects.toThrow('PAYMENT_LOCAL_DATE');
    await expect(insert('23/11/2026', 'Asia/Jakarta')).rejects.toThrow('PAYMENT_LOCAL_DATE');
    await expect(insert('2026-11-23', 'Asia/Jakarta')).resolves.toMatchObject({ rowsAffected: 1 });
  });

  it('round-trips occurred_on and occurred_tz through the repository', async () => {
    const s = await setupLedger();
    const [me, a] = await people(s, 2);
    const billId = s.ids.newId();
    await s.uow.run(tx =>
      s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, contentFrom([me, a], USD, [100], vec([equal(0, 1)]))),
    );
    const id = s.ids.newId();
    await s.uow.run(tx =>
      s.repos.payments.append(tx, {
        id, billId, payerPersonId: a, payeePersonId: me, amountMinor: 50, money: USD,
        occurredAt: 1, occurredOn: '2026-11-23', occurredTz: 'Asia/Jakarta', reversesEventId: null, correctsEventId: null, note: '',
      }),
    );
    expect(await s.repos.payments.get(id)).toMatchObject({ occurredOn: '2026-11-23', occurredTz: 'Asia/Jakarta' });
  });
});

describe('E1 / E2 outbox ops', () => {
  /** Runs `work` in a real unit and records the ops it enqueued. */
  async function opsOf(s: Ledger, work: (tx: TxScope) => Promise<unknown>): Promise<OutboxOp[]> {
    const ops: OutboxOp[] = [];
    await s.uow.run(async tx => {
      const orig = tx.enqueue.bind(tx);
      tx.enqueue = op => {
        ops.push(op);
        orig(op);
      };
      await work(tx);
    });
    return ops;
  }

  it('E1: create and addRevision enqueue a bill_revision append next to the header upsert', async () => {
    const s = await setupLedger();
    const persons = await people(s, 2);
    const c = contentFrom(persons, USD, [100], vec([equal(0, 1)]));
    const [billId, r1, r2] = [s.ids.newId(), s.ids.newId(), s.ids.newId()];
    const created = await opsOf(s, tx => s.repos.bills.create(tx, { billId, revisionId: r1 }, c));
    expect(created.map(o => [o.entityType, o.entityId, o.kind, o.baseRev, o.newRev])).toEqual([
      ['bill', billId, 'upsert', 0, 1],
      ['bill_revision', r1, 'append', 0, 1],
    ]);
    const added = await opsOf(s, tx => s.repos.bills.addRevision(tx, billId, 1, r2, c));
    expect(added.map(o => [o.entityType, o.entityId, o.kind, o.newRev])).toEqual([
      ['bill', billId, 'upsert', 2],
      ['bill_revision', r2, 'append', 1],
    ]);
  });

  it('E2: insertMany enqueues only the rows it actually inserted', async () => {
    const s = await setupLedger();
    const row = () => ({
      id: s.ids.newId(), kind: 'expense' as const, amountMinor: 100, money: USD,
      occurredOn: '2026-11-23', occurredTz: 'UTC', categoryId: null, note: '',
    });
    const first = [row(), row()];
    await s.uow.run(tx => s.repos.transactions.insertMany(tx, first));
    await s.uow.run(tx => s.repos.transactions.update(tx, first[0].id, 1, first[0])); // now rev 2
    const fresh = row();
    const ops = await opsOf(s, tx => s.repos.transactions.insertMany(tx, [...first, fresh, fresh]));
    expect(ops.map(o => [o.entityId, o.newRev])).toEqual([[fresh.id, 1]]);
    expect(await s.count('txn')).toBe(3);
  });
});
