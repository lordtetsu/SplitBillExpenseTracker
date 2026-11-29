/**
 * MO-015 / MO-038 bill use cases on node:sqlite with the shipped migrations (ST-SPL-01..04, MONEY_RULES
 * B2-B7, G-3, R3-8). Golden vectors go through the UI-facing draft -> confirm path, in USD (q = 1) so the
 * expected values are the frozen allocation units. Synthetic data only.
 */
import {
  confirmBill,
  deleteBill,
  discardDraft,
  loadBillDetail,
  loadDraft,
  newDraft,
  saveDraft,
} from '../../src/application/bills';
import {
  allocateDraft,
  draftTotals,
  initialSplit,
  nameIndexes,
  receiptDifference,
  removePerson,
  splitRestEqually,
  toRevisionContent,
  type BillEditorDraft,
  type ComponentType,
  type DraftComponent,
  type DraftItem,
  type ItemSplit,
} from '../../src/domain/bill/editor';
import { checkRevision } from '../../src/domain/bill/bill';
import { listActivity } from '../../src/application/transactions';
import type { EntityId } from '../../src/domain/shared/entityId';
import { setupLedger, type Ledger } from '../helpers/sqliteDb';

const everyone: ItemSplit = { method: 'equal', people: null, values: {} };
const only = (...people: string[]): ItemSplit => ({
  method: 'byItem',
  people,
  values: {},
});

let n = 0;
const item = (
  unitPriceMinor: number,
  split: ItemSplit = everyone,
  quantity = 1,
): DraftItem => ({
  key: `i${++n}`,
  name: `Item ${n}`,
  quantity,
  unitPriceMinor,
  split,
});
const comp = (
  type: ComponentType,
  over: Partial<DraftComponent> = {},
): DraftComponent => ({
  key: `c${++n}`,
  type,
  percentBp: null,
  amountMinor: 0,
  beforeDiscount: false,
  includeService: false,
  basis: type === 'delivery' || type === 'otherFee' ? 'equal' : 'proportional',
  personId: null,
  ...over,
});

/** A draft with Me + named new people, in USD unless told otherwise. */
async function draftWith(s: Ledger, names: string[], currency = 'USD') {
  const d = await newDraft(s, {
    currency,
    today: '2026-11-23',
    timeZone: 'Asia/Jakarta',
    meName: 'Me',
  });
  const people = [
    ...d.people,
    ...names.map(name => ({
      id: s.ids.newId(),
      name,
      isSelf: false,
      isNew: true,
      linked: false,
    })),
  ];
  const ids = people.map(p => p.id);
  return { d: { ...d, people } as BillEditorDraft, ids };
}

const totalsOf = (d: BillEditorDraft) => {
  const a = allocateDraft(d);
  if (!a.ok) {
    throw new Error(a.error.code);
  }
  return a.value;
};

async function confirmAndReload(s: Ledger, d: BillEditorDraft) {
  const r = await confirmBill(s, d);
  if (!r.ok) {
    throw new Error(JSON.stringify(r.error));
  }
  const detail = await loadBillDetail(s, r.value);
  expect(detail).not.toBeNull();
  // I5: the stored rows recompute exactly (the guard ran on save; run it again on the reloaded rows).
  const cur = detail!.bill.current;
  expect(
    checkRevision({ ...cur, allocationInput: cur.allocationInput! }).ok,
  ).toBe(true);
  return detail!.bill.current;
}

describe('golden vectors through draft -> confirm -> reload', () => {
  it('GV-01 100 equal [Me, A, B] -> [34, 33, 33], rounding marker on Me only', async () => {
    const s = await setupLedger();
    const { d } = await draftWith(s, ['A', 'B']);
    const draft = { ...d, items: [item(100)] };
    expect(totalsOf(draft).remainderMinor).toEqual([1, 0, 0]);
    const rev = await confirmAndReload(s, draft);
    expect(rev.participants.map(p => p.shareMinor)).toEqual([34, 33, 33]);
    expect(rev.totalMinor).toBe(100);
  });

  it('GV-14 discount 40 prop, tax 10 % after discount prop, service 15 equal -> [107, 304] = 411', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A']);
    const draft: BillEditorDraft = {
      ...d,
      items: [item(100, only(ids[0])), item(300, only(ids[1]))],
      components: [
        comp('discount', { amountMinor: 40 }),
        comp('tax', { percentBp: 1000 }),
        comp('service', { amountMinor: 15, basis: 'equal' }),
      ],
    };
    const a = totalsOf(draft);
    expect(a.components.map(c => c.shares)).toEqual([
      [-10, -30],
      [9, 27],
      [8, 7],
    ]);
    const rev = await confirmAndReload(s, draft);
    expect(rev.participants.map(p => p.shareMinor)).toEqual([107, 304]);
    expect(rev.totalMinor).toBe(411);
  });

  it('HY-01 hybrid: by item to A, equal all, tax 10 % prop -> [38, 168, 36] = 242', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A', 'B']);
    const draft = {
      ...d,
      items: [item(120, only(ids[1])), item(100)],
      components: [comp('tax', { percentBp: 1000 })],
    };
    const rev = await confirmAndReload(s, draft);
    expect(rev.participants.map(p => p.shareMinor)).toEqual([38, 168, 36]);
    expect(rev.totalMinor).toBe(242);
  });

  it('ADJ-02 adjustment -7 proportional -> [-2, -5] components, from a typed receipt total', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A']);
    const base = {
      ...d,
      items: [item(100, only(ids[0])), item(300, only(ids[1]))],
      receiptTotalMinor: 393,
    };
    expect(receiptDifference(base)).toBe(-7);
    const draft = {
      ...base,
      components: [comp('adjustment', { amountMinor: -7 })],
    };
    expect(receiptDifference(draft)).toBe(0);
    expect(totalsOf(draft).components[0].shares).toEqual([-2, -5]);
    const rev = await confirmAndReload(s, draft);
    expect(rev.participants.map(p => p.shareMinor)).toEqual([98, 295]);
  });

  it('I8-CX item order is input: [4, 2, 1, 1], reversed [4, 1, 2, 1]', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A', 'B', 'C']);
    const items = [
      item(1, only(ids[0], ids[2])),
      item(2, only(ids[0])),
      item(5),
    ];
    expect(
      (await confirmAndReload(s, { ...d, items })).participants.map(
        p => p.shareMinor,
      ),
    ).toEqual([4, 2, 1, 1]);
    const again = await draftWith(s, ['A', 'B', 'C']);
    const remap = (i: DraftItem): DraftItem =>
      i.split.people
        ? {
            ...i,
            split: only(...i.split.people.map(p => again.ids[ids.indexOf(p)])),
          }
        : i;
    const reversed = { ...again.d, items: [...items].reverse().map(remap) };
    expect(
      (await confirmAndReload(s, reversed)).participants.map(p => p.shareMinor),
    ).toEqual([4, 1, 2, 1]);
  });

  it('TX-09 tax includes service: service 40 equal, tax 10 % -> 44 split [12, 32]', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A']);
    const draft = {
      ...d,
      items: [item(100, only(ids[0])), item(300, only(ids[1]))],
      components: [
        comp('service', { amountMinor: 40, basis: 'equal' }),
        comp('tax', { percentBp: 1000, includeService: true }),
      ],
    };
    expect(totalsOf(draft).components[1]).toEqual({
      amount: 44,
      shares: [12, 32],
    });
    await confirmAndReload(s, draft);
  });

  it('NEG-01 adjustment -10 to Me with no items -> blocked (G-3), nothing written; NEG-01b total 0 allowed', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A']);
    const draft = {
      ...d,
      items: [item(0, only(ids[0])), item(100, only(ids[1]))],
      components: [
        comp('adjustment', {
          amountMinor: -10,
          basis: 'onePerson',
          personId: ids[0],
        }),
      ],
    };
    const r = await confirmBill(s, draft);
    expect(r).toEqual({
      ok: false,
      error: {
        code: 'ALLOCATION',
        error: { code: 'NEGATIVE_TOTAL', participants: [0] },
      },
    });
    expect(await s.count('bill')).toBe(0);
    expect(await s.count('person')).toBe(0);
    const ok = {
      ...draft,
      items: [item(10, only(ids[0])), item(100, only(ids[1]))],
    };
    expect(
      (await confirmAndReload(s, ok)).participants.map(p => p.shareMinor),
    ).toEqual([0, 100]);
  });
});

describe('confirm, guard, draft, delete', () => {
  it('saves atomically with Me created once, Me share row in Transactions, retry returns the same bill', async () => {
    const s = await setupLedger();
    const { d } = await draftWith(s, ['Budi', 'Sari'], 'IDR');
    const draft = { ...d, merchant: 'Warung', items: [item(3_000_000)] };
    await saveDraft(s, draft);
    const r = await confirmBill(s, draft);
    expect(r.ok).toBe(true);
    expect(await loadDraft(s)).toBeNull();
    expect(await s.count('person')).toBe(3);
    expect((await s.repos.people.getSelf())?.id).toBe(d.people[0].id);
    const again = await confirmBill(s, draft);
    expect(again).toEqual(r);
    expect(await s.count('bill')).toBe(1);
    const rows = await listActivity(s as never, {}, () => '');
    expect(rows).toHaveLength(1);
    expect(rows[0].type === 'billShare' && rows[0].share.shareMinor).toBe(
      1_000_000,
    );
    // A second bill reuses the saved Me (K1: one live Me).
    const next = await newDraft(s, {
      currency: 'IDR',
      today: '2026-11-23',
      timeZone: 'UTC',
      meName: 'Me',
    });
    expect(next.people[0]).toMatchObject({ id: d.people[0].id, isNew: false });
  });

  it('the guard rejects tampered shares (A3) and nothing is written', async () => {
    const s = await setupLedger();
    const { d } = await draftWith(s, ['A']);
    const draft = { ...d, items: [item(101)] };
    const a = totalsOf(draft);
    const tampered = { ...a, totals: [a.totals[0] - 1, a.totals[1] + 1] };
    const built = toRevisionContent(draft, tampered);
    if (!built.ok) {
      throw new Error('content');
    }
    const content = built.value;
    expect(checkRevision(content)).toEqual({
      ok: false,
      error: { code: 'ALLOCATION_MISMATCH' },
    });
    const r = await s.uow.run(async tx => {
      for (const p of draft.people) {
        await s.repos.people.insert(tx, {
          id: p.id as EntityId,
          isSelf: p.isSelf,
          displayName: p.name,
        });
      }
      return s.repos.bills.create(
        tx,
        { billId: s.ids.newId(), revisionId: s.ids.newId() },
        content,
      );
    });
    expect(r).toEqual({ ok: false, error: { code: 'ALLOCATION_MISMATCH' } });
    expect(await s.count('bill')).toBe(0);
  });

  it('validation errors map from the engine: percent gap, fixed gap, unassigned, too large', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A']);
    const pct = {
      ...d,
      items: [
        {
          ...item(100),
          split: {
            method: 'percent',
            people: null,
            values: { [ids[0]]: 5000, [ids[1]]: 4999 },
          } as ItemSplit,
        },
      ],
    };
    expect(allocateDraft(pct)).toMatchObject({
      ok: false,
      error: { code: 'PERCENT_SUM', gapBp: 1 },
    });
    const fixedDraft = {
      ...d,
      items: [
        {
          ...item(100),
          split: {
            method: 'fixed',
            people: null,
            values: { [ids[0]]: 30 },
          } as ItemSplit,
        },
      ],
    };
    expect(allocateDraft(fixedDraft)).toMatchObject({
      ok: false,
      error: { code: 'FIXED_SUM', gapMinor: 70 },
    });
    const rest = splitRestEqually(fixedDraft, 0, 70);
    expect(rest.values).toEqual({ [ids[0]]: 65, [ids[1]]: 35 });
    expect(
      allocateDraft({
        ...fixedDraft,
        items: [{ ...fixedDraft.items[0], split: rest }],
      }).ok,
    ).toBe(true);
    const fee = {
      ...d,
      items: [item(100)],
      components: [comp('otherFee', { amountMinor: 5, basis: 'onePerson' })],
    };
    expect(allocateDraft(fee)).toMatchObject({
      ok: false,
      error: { code: 'UNASSIGNED', where: 'component' },
    });
    const huge = {
      ...d,
      items: [item(600_000_000_000_000), item(600_000_000_000_000)],
    };
    expect(draftTotals(huge)).toMatchObject({
      ok: false,
      error: { code: 'BILL_TOO_LARGE' },
    });
    expect(initialSplit('percent', d.people).values).toEqual({
      [ids[0]]: 5000,
      [ids[1]]: 5000,
    });
  });

  it('removing a person recalculates (VC-08) and drops their values; Budi (2) display index', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A', 'B']);
    const draft = removePerson({ ...d, items: [item(100)] }, ids[1]);
    expect(totalsOf(draft).totals).toEqual([50, 50]);
    expect([
      ...nameIndexes([
        { id: '1', name: 'Budi' },
        { id: '2', name: ' budi ' },
        { id: '3', name: 'Budí' },
      ]).values(),
    ]).toEqual([1, 2, 1]);
  });

  it('draft slot: save, reload, discard', async () => {
    const s = await setupLedger();
    const { d } = await draftWith(s, ['A']);
    await saveDraft(s, { ...d, step: 2, merchant: 'X' });
    expect(await loadDraft(s)).toMatchObject({
      step: 2,
      merchant: 'X',
      billId: d.billId,
    });
    await discardDraft(s);
    expect(await loadDraft(s)).toBeNull();
  });

  it('delete only without payments (ST-SPL-04 AC5); Me share row leaves Transactions', async () => {
    const s = await setupLedger();
    const { d, ids } = await draftWith(s, ['A'], 'IDR');
    const r = await confirmBill(s, { ...d, items: [item(1_000_000)] });
    const billId = (r as { value: EntityId }).value;
    const bill = (await s.repos.bills.get(billId))!;
    await s.uow.run(tx =>
      s.repos.payments.append(tx, {
        id: s.ids.newId(),
        billId,
        payerPersonId: ids[1] as EntityId,
        payeePersonId: ids[0] as EntityId,
        amountMinor: 100_000,
        money: bill.current.money,
        occurredAt: 1,
        occurredOn: '2026-11-23',
        occurredTz: 'UTC',
        reversesEventId: null, correctsEventId: null, note: '',
      }),
    );
    expect(await deleteBill(s, billId, bill.rev)).toEqual({
      ok: false,
      error: { code: 'HAS_PAYMENTS' },
    });

    const other = await draftWith(s, ['B'], 'IDR');
    const r2 = await confirmBill(s, { ...other.d, items: [item(2_000_000)] });
    const id2 = (r2 as { value: EntityId }).value;
    expect(await s.repos.bills.listLive()).toHaveLength(2);
    expect(
      await deleteBill(s, id2, (await s.repos.bills.get(id2))!.rev),
    ).toEqual({ ok: true, value: undefined });
    expect(await s.repos.bills.listLive()).toHaveLength(1);
    expect(await loadBillDetail(s, id2)).toBeNull();
    const rows = await listActivity(s as never, {}, () => '');
    expect(rows.map(x => x.type === 'billShare' && x.share.billId)).toEqual([
      billId,
    ]);
  });
});
