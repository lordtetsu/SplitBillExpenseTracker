/**
 * MO-011 repository integration tests against a real SQLite engine: Node 22's built-in node:sqlite
 * (no new dependency) runs the shipped migrations, triggers and CHECKs. SQLCipher encryption and the
 * op-sqlite binding are covered by the on-device harness (src/app/debug/persistenceSpike.ts).
 */
import type { BillRevisionContent } from '../../src/domain/bill/bill';
import {
  CURRENCY_REGISTRY_REVISION,
  getCurrency,
  moneyMetaOf,
} from '../../src/domain/money/currency';
import {
  CALCULATION_VERSION,
  MAX_AMOUNT_MINOR,
  ROUNDING_POLICY_ID,
} from '../../src/domain/money/amount';
import type { EntityId } from '../../src/domain/shared/entityId';
import type { SqlDb, SqlValue } from '../../src/infrastructure/db/migrate';
import { migrate } from '../../src/infrastructure/db/migrate';
import { MIGRATIONS } from '../../src/infrastructure/db/migrations';
import { openLedgerDb } from '../../src/infrastructure/db/openLedgerDb';
import { makeSqlRepositories } from '../../src/infrastructure/db/repositories';
import {
  makeIdGenerator,
  sqlOf,
  SqlUnitOfWork,
} from '../../src/infrastructure/db/sqlUnitOfWork';

type Stmt = {
  columns(): unknown[];
  all(...p: SqlValue[]): Record<string, unknown>[];
  run(...p: SqlValue[]): { changes: number | bigint };
};
type NodeSqlite = {
  DatabaseSync: new (path: string) => {
    prepare(sql: string): Stmt;
    exec(sql: string): void;
    close(): void;
  };
};
// The RN tsconfig has no Node types; these are the only Node APIs this suite needs.
declare const process: { getBuiltinModule?: (m: string) => unknown };
const sqlite = process.getBuiltinModule?.('node:sqlite') as
  | NodeSqlite
  | undefined;
const { randomUUID } = process.getBuiltinModule?.('node:crypto') as {
  randomUUID(): string;
};
if (!sqlite) {
  throw new Error('These tests need Node >= 22.13 (MOBILE/.nvmrc) for node:sqlite');
}

/** In-memory SqlDb with op-sqlite's semantics: BEGIN/COMMIT around fn, ROLLBACK + rethrow on error. */
function memoryDb(): SqlDb {
  const d = new sqlite!.DatabaseSync(':memory:');
  const execute = async (sql: string, params: SqlValue[] = []) => {
    const st = d.prepare(sql);
    return st.columns().length > 0
      ? { rows: st.all(...params) }
      : { rows: [], rowsAffected: Number(st.run(...params).changes) };
  };
  return {
    execute,
    async transaction(fn) {
      d.exec('BEGIN');
      try {
        await fn({
          execute,
          async executeMany(sql, rows) {
            const st = d.prepare(sql);
            rows.forEach(r => st.run(...r));
          },
        });
        d.exec('COMMIT');
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
    close: () => d.close(),
  };
}

async function setup() {
  const raw = memoryDb();
  const opened = await openLedgerDb({
    vault: {
      dbFileName: () => 'ledger.db',
      loadDbKey: async () => "x'00'",
      wipeVault: async () => {},
      randomUuid: randomUUID,
    },
    openDb: () => raw,
  });
  if (!opened.ok) {
    throw new Error(opened.error.code);
  }
  const db = opened.value;
  let t = 1_700_000_000_000;
  const ids = makeIdGenerator(randomUUID);
  const repos = makeSqlRepositories({
    db,
    ids,
    clock: { nowMs: () => ++t },
  });
  const uow = new SqlUnitOfWork(db);
  const count = async (table: string) =>
    Number(
      (await db.execute('SELECT count(*) AS n FROM ' + table)).rows[0].n,
    );
  return { db, ids, repos, uow, count };
}

const IDR = moneyMetaOf(getCurrency('IDR')!);
const USD = moneyMetaOf(getCurrency('USD')!);

async function people(s: Awaited<ReturnType<typeof setup>>) {
  const [me, budi, sari] = [s.ids.newId(), s.ids.newId(), s.ids.newId()];
  await s.uow.run(async tx => {
    await s.repos.people.insert(tx, { id: me, isSelf: true, displayName: 'Me' });
    await s.repos.people.insert(tx, { id: budi, isSelf: false, displayName: 'Budi' });
    await s.repos.people.insert(tx, { id: sari, isSelf: false, displayName: 'Sari' });
  });
  return { me, budi, sari };
}

/** GV-14-like bill: items 100 (Me) and 300 (Budi, Sari equal), total 400. */
function content(
  p: { me: EntityId; budi: EntityId; sari: EntityId },
  over: Partial<BillRevisionContent> = {},
): BillRevisionContent {
  return {
    payerPersonId: p.me,
    totalMinor: 40000,
    money: IDR,
    merchant: 'Toko Contoh',
    note: '',
    occurredOn: '2026-11-20',
    occurredTz: 'Asia/Jakarta',
    roundingPolicyId: ROUNDING_POLICY_ID,
    calculationVersion: CALCULATION_VERSION,
    registryRevision: CURRENCY_REGISTRY_REVISION,
    allocationInput: {
      items: [
        { split: { method: 'assign', participant: 0 } },
        { split: { method: 'equal', participants: [1, 2] } },
      ],
      components: [],
    },
    participants: [
      { personId: p.me, position: 0, shareMinor: 10000 },
      { personId: p.budi, position: 1, shareMinor: 15000 },
      { personId: p.sari, position: 2, shareMinor: 15000 },
    ],
    items: [
      {
        position: 0,
        label: 'Nasi goreng',
        quantity: 1,
        grossMinor: 10000,
        discountMinor: 0,
        shares: [{ personId: p.me, shareMinor: 10000 }],
      },
      {
        position: 1,
        label: 'Es teh',
        quantity: 2,
        grossMinor: 31000,
        discountMinor: 1000,
        shares: [
          { personId: p.budi, shareMinor: 15000 },
          { personId: p.sari, shareMinor: 15000 },
        ],
      },
    ],
    ...over,
  };
}

describe('migrations on a real SQLite engine', () => {
  it('reach the latest version, seed the registry and keep child rows immutable', async () => {
    const s = await setup();
    expect(
      (await s.db.execute('PRAGMA user_version')).rows[0].user_version,
    ).toBe(MIGRATIONS.length);
    expect(
      (await s.db.execute("SELECT value FROM app_meta WHERE key = 'currency_registry_version'"))
        .rows[0].value,
    ).toBe('iso4217-2026-09-17+app-1');
    const p = await people(s);
    await s.uow.run(async tx => {
      await s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, content(p));
    });
    for (const table of ['bill_participant', 'bill_item', 'bill_item_share', 'bill_revision']) {
      await expect(s.db.execute('UPDATE ' + table + ' SET created_at = 1')).rejects.toThrow(
        'IMMUTABLE_ROW',
      );
      await expect(s.db.execute('DELETE FROM ' + table)).rejects.toThrow('IMMUTABLE_ROW');
    }
  });

  it('002 backfills participant positions on pre-002 rows in insert order', async () => {
    const db = memoryDb();
    await migrate(db, MIGRATIONS.slice(0, 1));
    const [me, a, bill, rev] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
    await db.execute(
      "INSERT INTO person (id, is_self, display_name, schema_version, created_at, updated_at) VALUES (?, 1, 'Me', 1, 0, 0), (?, 0, 'A', 1, 0, 0)",
      [me, a],
    );
    await db.execute('INSERT INTO bill (id, schema_version, created_at, updated_at) VALUES (?, 1, 0, 0)', [bill]);
    await db.execute(
      `INSERT INTO bill_revision (id, bill_id, bill_revision, payer_person_id, total_minor, currency, iso_exponent,
        app_digits, rounding_policy_id, calculation_version, registry_version, schema_version, created_at, updated_at)
        VALUES (?, ?, 1, ?, 200, 'IDR', 2, 0, 'lr', 1, 1, 1, 0, 0)`,
      [rev, bill, me],
    );
    for (const pid of [me, a]) {
      await db.execute(
        `INSERT INTO bill_participant (id, bill_revision_id, person_id, share_minor, schema_version, created_at, updated_at)
         VALUES (?, ?, ?, 100, 1, 0, 0)`,
        [randomUUID(), rev, pid],
      );
    }
    expect(await migrate(db, MIGRATIONS)).toEqual({ ok: true, value: [2, 3, 4, 5, 6, 7] });
    const rows = (await db.execute('SELECT person_id, position FROM bill_participant ORDER BY rowid')).rows;
    expect(rows.map(r => [r.person_id, r.position])).toEqual([
      [me, 0],
      [a, 1],
    ]);
    await expect(db.execute('UPDATE bill_participant SET position = 5')).rejects.toThrow('IMMUTABLE_ROW');
  });
});

describe('PreferencesRepository', () => {
  it('defaults to empty, merges updates, and refuses onboarding without currency and R8 ack', async () => {
    const s = await setup();
    expect(await s.repos.preferences.get()).toEqual({ baseCurrency: null, r8AcknowledgedAt: null, onboardedAt: null, language: null, formatLocale: null, timeZone: null, weekStart: null });
    await s.uow.run(tx => s.repos.preferences.update(tx, { r8AcknowledgedAt: 5 }));
    await expect(s.uow.run(tx => s.repos.preferences.update(tx, { onboardedAt: 6 }))).rejects.toThrow();
    await s.uow.run(tx => s.repos.preferences.update(tx, { baseCurrency: 'IDR', onboardedAt: 6 }));
    expect(await s.repos.preferences.get()).toEqual({ baseCurrency: 'IDR', r8AcknowledgedAt: 5, onboardedAt: 6, language: null, formatLocale: null, timeZone: null, weekStart: null });
    await expect(s.uow.run(tx => s.repos.preferences.update(tx, { baseCurrency: 'idr' }))).rejects.toThrow();
  });
});

describe('PersonRepository', () => {
  it('round-trips Me and friends, is idempotent on retry, guards rev and Me', async () => {
    const s = await setup();
    const p = await people(s);
    expect(await s.repos.people.getSelf()).toMatchObject({ id: p.me, isSelf: true, rev: 1, deletedAt: null });
    const retry = await s.uow.run(tx =>
      s.repos.people.insert(tx, { id: p.budi, isSelf: false, displayName: 'Budi' }),
    );
    expect(retry).toEqual({ ok: false, error: { code: 'ALREADY_EXISTS' } });
    expect(await s.count('person')).toBe(3);

    // K1: a second live Me is rejected by the schema.
    await expect(
      s.uow.run(tx => s.repos.people.insert(tx, { id: s.ids.newId(), isSelf: true, displayName: 'Me 2' })),
    ).rejects.toThrow(/UNIQUE/);

    const renamed = await s.uow.run(tx => s.repos.people.rename(tx, p.budi, 1, 'Budi S'));
    expect(renamed).toMatchObject({ ok: true, value: { displayName: 'Budi S', rev: 2 } });
    expect(await s.uow.run(tx => s.repos.people.rename(tx, p.budi, 1, 'x'))).toEqual({
      ok: false,
      error: { code: 'REV_CONFLICT' },
    });
    expect(await s.uow.run(tx => s.repos.people.tombstone(tx, p.sari, 1))).toEqual({ ok: true, value: undefined });
    expect((await s.repos.people.listLive()).map(x => x.id)).toEqual([p.me, p.budi]);
    expect((await s.repos.people.get(p.sari))?.deletedAt).toEqual(expect.any(Number));
    expect(await s.uow.run(tx => s.repos.people.rename(tx, p.sari, 2, 'x'))).toEqual({
      ok: false,
      error: { code: 'NOT_FOUND' },
    });
    await expect(s.uow.run(tx => s.repos.people.tombstone(tx, p.me, 1))).rejects.toThrow('SELF_IMMUTABLE');
    await expect(s.db.execute('DELETE FROM person')).rejects.toThrow('USE_TOMBSTONE');
  });
});

describe('TransactionRepository', () => {
  const fields = {
    kind: 'expense' as const,
    amountMinor: 1250000,
    money: IDR,
    occurredOn: '2026-11-20',
    occurredTz: 'Asia/Jakarta',
    categoryId: null,
    note: '',
  };

  it('round-trips, retries without duplicating, updates by rev and tombstones', async () => {
    const s = await setup();
    const id = s.ids.newId();
    const saved = await s.uow.run(tx => s.repos.transactions.insert(tx, { id, ...fields }));
    expect(saved).toMatchObject({ ok: true, value: { id, ...fields, rev: 1, deletedAt: null } });
    expect(await s.uow.run(tx => s.repos.transactions.insert(tx, { id, ...fields }))).toEqual({
      ok: false,
      error: { code: 'ALREADY_EXISTS' },
    });
    expect(await s.count('txn')).toBe(1);

    const upd = await s.uow.run(tx =>
      s.repos.transactions.update(tx, id, 1, { ...fields, kind: 'income', amountMinor: 1250, money: USD }),
    );
    expect(upd).toMatchObject({ ok: true, value: { kind: 'income', amountMinor: 1250, money: USD, rev: 2 } });
    expect(await s.uow.run(tx => s.repos.transactions.tombstone(tx, id, 1))).toEqual({
      ok: false,
      error: { code: 'REV_CONFLICT' },
    });
    expect(await s.uow.run(tx => s.repos.transactions.tombstone(tx, id, 2))).toEqual({ ok: true, value: undefined });
    expect(await s.repos.transactions.get(id)).toBeNull();
    expect(await s.count('txn')).toBe(1); // C4: the row stays as a tombstone
  });

  it('filters by inclusive local date and sums exactly as bigint (C-3: 1,000 x MAX)', async () => {
    const s = await setup();
    const rows = Array.from({ length: 1000 }, () => ({
      id: s.ids.newId(),
      ...fields,
      amountMinor: MAX_AMOUNT_MINOR,
      money: USD,
      occurredOn: '2026-11-01',
    }));
    await s.uow.run(async tx => {
      await s.repos.transactions.insertMany(tx, rows);
      await s.repos.transactions.insertMany(tx, rows.slice(0, 10)); // replay skips existing IDs
      await s.repos.transactions.insert(tx, { id: s.ids.newId(), ...fields, occurredOn: '2026-11-30' });
      await s.repos.transactions.insert(tx, { id: s.ids.newId(), ...fields, occurredOn: '2026-12-01' });
    });
    expect(await s.count('txn')).toBe(1002);
    const range = { from: '2026-11-01', to: '2026-11-30' };
    expect((await s.repos.transactions.listByDate(range)).length).toBe(1001);
    expect(await s.repos.transactions.totalsByDate(range)).toEqual([
      { currency: 'IDR', kind: 'expense', totalMinor: 1250000n },
      { currency: 'USD', kind: 'expense', totalMinor: 999_999_999_999_999_000n },
    ]);
  });

  it('rejects a non-integer amount at the schema', async () => {
    const s = await setup();
    await expect(
      s.uow.run(tx => s.repos.transactions.insert(tx, { id: s.ids.newId(), ...fields, amountMinor: 10.5 })),
    ).rejects.toThrow(/CHECK/);
  });
});

describe('BillRepository', () => {
  it('round-trips a bill with participants, items and shares', async () => {
    const s = await setup();
    const p = await people(s);
    const [billId, revisionId] = [s.ids.newId(), s.ids.newId()];
    const c = content(p);
    const created = await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId }, c));
    expect(created.ok).toBe(true);
    const bill = await s.repos.bills.get(billId);
    expect(bill).toMatchObject({ id: billId, rev: 1, deletedAt: null });
    const { participants, items, ...header } = c;
    expect(bill!.current).toMatchObject({ ...header, id: revisionId, billId, billRevision: 1 });
    expect(bill!.current.participants.map(({ id: _id, ...rest }) => rest)).toEqual(participants);
    expect(
      bill!.current.items.map(({ id: _id, shares, ...rest }) => ({
        ...rest,
        shares: shares.map(({ id: _sid, ...sr }) => sr),
      })),
    ).toEqual(items);
    expect(await s.repos.bills.listLive()).toEqual([
      {
        billId,
        rev: 1,
        billRevision: 1,
        merchant: 'Toko Contoh',
        occurredOn: '2026-11-20',
        currency: 'IDR',
        totalMinor: 40000,
      },
    ]);
  });

  it('adds immutable revisions, guards rev, is idempotent per revision ID, and tombstones', async () => {
    const s = await setup();
    const p = await people(s);
    const billId = s.ids.newId();
    await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, content(p)));
    const r2 = s.ids.newId();
    // Edit: Sari leaves; Budi takes the whole second item (R5).
    const edited = content(p, {
      participants: [
        { personId: p.me, position: 0, shareMinor: 10000 },
        { personId: p.budi, position: 1, shareMinor: 30000 },
      ],
      items: [
        content(p).items[0],
        { ...content(p).items[1], shares: [{ personId: p.budi, shareMinor: 30000 }] },
      ],
      allocationInput: {
        items: [{ split: { method: 'assign', participant: 0 } }, { split: { method: 'assign', participant: 1 } }],
        components: [],
      },
    });
    const added = await s.uow.run(tx => s.repos.bills.addRevision(tx, billId, 1, r2, edited));
    expect(added).toMatchObject({ ok: true, value: { rev: 2, current: { id: r2, billRevision: 2 } } });
    expect(await s.uow.run(tx => s.repos.bills.addRevision(tx, billId, 2, r2, edited))).toEqual({
      ok: false,
      error: { code: 'ALREADY_EXISTS' },
    });
    expect(await s.uow.run(tx => s.repos.bills.addRevision(tx, billId, 1, s.ids.newId(), edited))).toEqual({
      ok: false,
      error: { code: 'REV_CONFLICT' },
    });
    const history = await s.repos.bills.listRevisions(billId);
    expect(history.map(h => [h.billRevision, h.participants.length])).toEqual([
      [1, 3],
      [2, 2],
    ]);
    expect(history[0].participants[2].shareMinor).toBe(15000); // revision 1 unchanged (GV-20)

    expect(await s.uow.run(tx => s.repos.bills.tombstone(tx, billId, 2))).toEqual({ ok: true, value: undefined });
    expect(await s.repos.bills.get(billId)).toBeNull();
    expect(await s.repos.bills.listLive()).toEqual([]);
    expect(await s.count('bill_revision')).toBe(2);
  });

  it('refuses an unbalanced revision before writing anything', async () => {
    const s = await setup();
    const p = await people(s);
    const bad = content(p, { totalMinor: 40100 });
    expect(
      await s.uow.run(tx => s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, bad)),
    ).toEqual({ ok: false, error: { code: 'SHARE_SUM' } });
    expect(await s.count('bill')).toBe(0);
  });
});

describe('PaymentEventRepository', () => {
  it('appends, reverses by reference, never updates or deletes', async () => {
    const s = await setup();
    const p = await people(s);
    const billId = s.ids.newId();
    await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, content(p)));
    const base = {
      billId,
      payerPersonId: p.budi,
      payeePersonId: p.me,
      money: IDR,
      occurredOn: '2026-11-21',
      occurredTz: 'Asia/Jakarta',
      reversesEventId: null, correctsEventId: null, note: '',
    };
    const [e1, e2, e3] = [s.ids.newId(), s.ids.newId(), s.ids.newId()];
    await s.uow.run(async tx => {
      await s.repos.payments.append(tx, { id: e1, ...base, amountMinor: 5000, occurredAt: 1 });
      await s.repos.payments.append(tx, { id: e2, ...base, amountMinor: 5000, occurredAt: 2, reversesEventId: e1 });
      await s.repos.payments.append(tx, { id: e3, ...base, amountMinor: 4000, occurredAt: 3 });
    });
    expect(await s.uow.run(tx => s.repos.payments.append(tx, { id: e1, ...base, amountMinor: 5000, occurredAt: 1 })))
      .toEqual({ ok: false, error: { code: 'ALREADY_EXISTS' } });
    const events = await s.repos.payments.listByBill(billId);
    expect(events.map(e => [e.id, e.amountMinor, e.reversesEventId, e.rev])).toEqual([
      [e1, 5000, null, 1],
      [e2, 5000, e1, 1],
      [e3, 4000, null, 1],
    ]);
    expect(events[0]).toMatchObject({ ...base, money: IDR });
    await expect(s.db.execute('UPDATE payment_event SET amount_minor = 1')).rejects.toThrow('IMMUTABLE_ROW');
    await expect(s.db.execute('DELETE FROM payment_event')).rejects.toThrow('IMMUTABLE_ROW');
  });
});

describe('BillDraftRepository', () => {
  it('keeps exactly one draft slot', async () => {
    const s = await setup();
    const [d1, d2] = [s.ids.newId(), s.ids.newId()];
    const first = await s.uow.run(tx => s.repos.billDraft.save(tx, { id: d1, billId: null, payload: { step: 1 } }));
    const again = await s.uow.run(tx => s.repos.billDraft.save(tx, { id: d1, billId: null, payload: { step: 2 } }));
    expect(again).toMatchObject({ id: d1, payload: { step: 2 }, createdAt: first.createdAt });
    await s.uow.run(tx => s.repos.billDraft.save(tx, { id: d2, billId: null, payload: { step: 1 } }));
    expect(await s.count('bill_draft')).toBe(1);
    expect((await s.repos.billDraft.get())?.id).toBe(d2);
    await s.uow.run(tx => s.repos.billDraft.clear(tx));
    expect(await s.repos.billDraft.get()).toBeNull();
  });
});

describe('UnitOfWork', () => {
  it('rolls back every table when the unit throws (ST-SPL-04 AC1)', async () => {
    const s = await setup();
    const p = await people(s);
    await expect(
      s.uow.run(async tx => {
        await s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, content(p));
        throw new Error('KILLED');
      }),
    ).rejects.toThrow('KILLED');
    for (const t of ['bill', 'bill_revision', 'bill_participant', 'bill_item', 'bill_item_share']) {
      expect(await s.count(t)).toBe(0);
    }
  });

  it('notifies touched tables after commit only, and enqueues one op per syncable write (C7)', async () => {
    const s = await setup();
    const seen: string[][] = [];
    const off = s.uow.subscribe(t => seen.push([...t].sort()));
    const ops: unknown[] = [];
    await s.uow.run(async tx => {
      jest.spyOn(tx, 'enqueue').mockImplementation(op => ops.push(op));
      await s.repos.people.insert(tx, { id: s.ids.newId(), isSelf: false, displayName: 'X' });
      await s.repos.billDraft.save(tx, { id: s.ids.newId(), billId: null, payload: null });
    });
    await expect(
      s.uow.run(async tx => {
        await s.repos.people.insert(tx, { id: s.ids.newId(), isSelf: false, displayName: 'Y' });
        throw new Error('ROLLBACK');
      }),
    ).rejects.toThrow('ROLLBACK');
    await Promise.resolve();
    expect(seen).toEqual([['bill_draft', 'person']]); // nothing from the rolled-back unit
    expect(ops).toEqual([
      expect.objectContaining({ entityType: 'person', kind: 'upsert', baseRev: 0, newRev: 1 }),
    ]);
    off();
    expect(() => sqlOf({ enqueue: () => {} })).toThrow('FOREIGN_TX_SCOPE');
  });
});
