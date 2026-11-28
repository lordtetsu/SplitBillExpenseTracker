/**
 * QA-owned L1 check for HO-0210 (TC-SPL-15-01, NEG-01 on the draft path). Runs from MOBILE/__tests__/qa/
 * in a scratch copy (same as ho0176.qa.test.ts). Synthetic data only. IDR: app_digits 0, quantum 100 minor.
 * Expected values are QA's hand calculation (QA/cases/money-split.md TC-SPL-15-01), not engine output.
 */
import {
  allocateDraft,
  initialSplit,
  type BillEditorDraft,
  type DraftComponent,
  type DraftPerson,
} from '../../src/domain/bill/editor';

const person = (id: string, isSelf = false): DraftPerson => ({
  id,
  name: id,
  isSelf,
  isNew: !isSelf,
  linked: false,
});
const comp = (c: Partial<DraftComponent> & Pick<DraftComponent, 'type'>): DraftComponent => ({
  key: c.type,
  percentBp: null,
  amountMinor: 0,
  beforeDiscount: false,
  includeService: false,
  basis: 'proportional',
  personId: null,
  ...c,
});
const draft = (d: Partial<BillEditorDraft>): BillEditorDraft => ({
  v: 1,
  billId: 'b',
  revisionId: 'r',
  step: 3,
  merchant: '',
  occurredOn: '2026-11-23',
  occurredTz: 'Asia/Jakarta',
  currency: 'IDR',
  note: '',
  items: [],
  components: [],
  people: [],
  payerId: 'me',
  receiptTotalMinor: null,
  defaultMethod: 'equal',
  ...d,
});
const rp = (whole: number) => whole * 100; // IDR whole rupiah -> ISO minor units

describe('TC-SPL-15-01 (HO-0210, MO-015 emulator vector)', () => {
  const people = [person('me', true), person('budi'), person('sari')];
  const d = draft({
    people,
    items: [
      { key: 'ng', name: 'Nasi goreng', quantity: 2, unitPriceMinor: rp(25000), split: initialSplit('equal', people) },
      { key: 'et', name: 'Es teh', quantity: 3, unitPriceMinor: rp(5000), split: { method: 'byItem', people: ['budi', 'sari'], values: {} } },
    ],
    components: [
      comp({ type: 'discount', amountMinor: rp(5000) }),
      comp({ type: 'service', percentBp: 1000, beforeDiscount: false }),
    ],
  });

  it('gives [16.923, 24.539, 24.538] = 66.000 and every invariant holds', () => {
    const a = allocateDraft(d);
    if (!a.ok) throw new Error(JSON.stringify(a.error));
    expect(a.value.totals).toEqual([rp(16923), rp(24539), rp(24538)]);
    expect(a.value.grandTotal).toBe(rp(66000));
    // I1: obligations sum to the grand total
    expect(a.value.totals.reduce((s, v) => s + v, 0)).toBe(a.value.grandTotal);
    // I2: item shares sum to each item's net; I3: component shares sum to the component amount
    expect(a.value.itemShares.map(s => s.reduce((x, y) => x + y, 0))).toEqual([rp(50000), rp(15000)]);
    expect(a.value.components.map(c => [c.amount, c.shares.reduce((x: number, y: number) => x + y, 0)])).toEqual([
      [-rp(5000), -rp(5000)],
      [rp(6000), rp(6000)],
    ]);
    // I7: Me is not in es teh
    expect(a.value.itemShares[1][0]).toBe(0);
    // every share is a whole rupiah (quantum 100)
    for (const v of [...a.value.totals, ...a.value.itemShares.flat()]) expect(v % 100).toBe(0);
  });

  it('is deterministic over a JSON round trip (I5)', () => {
    const x = allocateDraft(d);
    const y = allocateDraft(JSON.parse(JSON.stringify(d)));
    expect(JSON.stringify(y)).toBe(JSON.stringify(x));
  });
});

describe('NEG-01 on the draft path (ST-SPL-03 AC6)', () => {
  const people = [person('me', true), person('a')];
  const items = (meItem: number) => [
    { key: 'x', name: 'X', quantity: 1, unitPriceMinor: rp(meItem), split: { method: 'byItem' as const, people: ['me'], values: {} } },
    { key: 'y', name: 'Y', quantity: 1, unitPriceMinor: rp(100), split: { method: 'byItem' as const, people: ['a'], values: {} } },
  ];
  const adj = comp({ type: 'adjustment', amountMinor: -rp(10), basis: 'onePerson', personId: 'me' });

  it('NEG-01: Me 0, A 100, adjustment -10 to Me -> blocked', () => {
    const a = allocateDraft(draft({ people, items: items(0), components: [adj] }));
    expect(a.ok).toBe(false);
  });
  it('NEG-01b: Me 10, A 100, adjustment -10 to Me -> totals [0, 100] allowed', () => {
    const a = allocateDraft(draft({ people, items: items(10), components: [adj] }));
    if (!a.ok) throw new Error(JSON.stringify(a.error));
    expect(a.value.totals).toEqual([0, rp(100)]);
  });
});
