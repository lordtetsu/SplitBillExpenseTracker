import { checkRevision, type BillRevisionContent } from '../../src/domain/bill/bill';
import { getCurrency, moneyMetaOf } from '../../src/domain/money/currency';
import type { EntityId } from '../../src/domain/shared/entityId';
import { isLocalDate } from '../../src/domain/shared/sync';

const [me, a, b] = ['m', 'a', 'b'] as EntityId[];

// AC9 hybrid (M5) at quantum 1 in USD: items 120 → A, 100 equal; totals [34, 153, 33] before tax.
const valid: BillRevisionContent = {
  payerPersonId: me,
  totalMinor: 220,
  money: moneyMetaOf(getCurrency('USD')!),
  merchant: '',
  note: '',
  occurredOn: '2026-11-20',
  occurredTz: 'UTC',
  roundingPolicyId: 'LR-POS-BAL-1',
  calculationVersion: 1,
  registryRevision: 1,
  allocationInput: {
    items: [
      { split: { method: 'assign', participant: 1 } },
      { split: { method: 'equal', participants: [0, 1, 2] } },
    ],
    components: [],
  },
  participants: [
    { personId: me, position: 0, shareMinor: 34 },
    { personId: a, position: 1, shareMinor: 153 },
    { personId: b, position: 2, shareMinor: 33 },
  ],
  items: [
    { position: 0, label: '', quantity: 1, grossMinor: 120, discountMinor: 0, shares: [{ personId: a, shareMinor: 120 }] },
    {
      position: 1,
      label: '',
      quantity: 1,
      grossMinor: 100,
      discountMinor: 0,
      shares: [
        { personId: me, shareMinor: 34 },
        { personId: a, shareMinor: 33 },
        { personId: b, shareMinor: 33 },
      ],
    },
  ],
};

describe('checkRevision (persistence-boundary invariants, PRD §6.6)', () => {
  it('accepts a balanced revision', () => {
    expect(checkRevision(valid).ok).toBe(true);
  });

  it.each<[string, Partial<BillRevisionContent>, string]>([
    ['total ≠ Σ shares', { totalMinor: 221 }, 'SHARE_SUM'],
    ['one participant', { participants: valid.participants.slice(0, 1) }, 'PARTICIPANT_COUNT'],
    ['position gap', { participants: valid.participants.map((p, i) => ({ ...p, position: i * 2 })) }, 'PARTICIPANTS'],
    ['duplicate person', { participants: valid.participants.map(p => ({ ...p, personId: me })) }, 'PARTICIPANTS'],
    ['payer outside', { payerPersonId: 'x' as EntityId }, 'PAYER_NOT_PARTICIPANT'],
    ['currency meta drift', { money: { currency: 'USD', isoExponent: 2, appDigits: 0 } }, 'CURRENCY'],
    ['unknown currency', { money: { currency: 'XXX', isoExponent: 2, appDigits: 2 } }, 'CURRENCY'],
    ['bad date', { occurredOn: '2026-02-30' }, 'DATE'],
    ['float amount', { totalMinor: 220.5 }, 'AMOUNT'],
    ['discount above gross', { items: [{ ...valid.items[0], discountMinor: 121 }, valid.items[1]] }, 'ITEMS'],
    ['share for a non-participant', { items: [{ ...valid.items[0], shares: [{ personId: 'z' as EntityId, shareMinor: 120 }] }, valid.items[1]] }, 'ITEMS'],
    ['quantity 0', { items: [{ ...valid.items[0], quantity: 0 }, valid.items[1]] }, 'ITEMS'],
    ['item shares ≠ net', { items: [valid.items[0], { ...valid.items[1], discountMinor: 1 }] }, 'ITEM_SHARE_SUM'],
    // BE-006 A4: null is refused on new revisions; A1: one split per item.
    ['null allocation input', { allocationInput: null as never }, 'ALLOCATION_INPUT'],
    ['missing components', { allocationInput: { items: valid.allocationInput.items } as never }, 'ALLOCATION_INPUT'],
    ['one split short', { allocationInput: { ...valid.allocationInput, items: valid.allocationInput.items.slice(1) } }, 'ALLOCATION_INPUT'],
    ['malformed split', { allocationInput: { ...valid.allocationInput, items: [{ split: { method: 'equal' } }, valid.allocationInput.items[1]] } as never }, 'ALLOCATION_INPUT'],
    // A3: balanced rows that the stored input does not reproduce (shares moved between A and B).
    [
      'shares differ from recomputation',
      {
        participants: [valid.participants[0], { ...valid.participants[1], shareMinor: 154 }, { ...valid.participants[2], shareMinor: 32 }],
        items: [
          valid.items[0],
          { ...valid.items[1], shares: [{ personId: me, shareMinor: 34 }, { personId: a, shareMinor: 34 }, { personId: b, shareMinor: 32 }] },
        ],
      },
      'ALLOCATION_MISMATCH',
    ],
    ['split method differs', { allocationInput: { ...valid.allocationInput, items: [{ split: { method: 'assign', participant: 2 } }, valid.allocationInput.items[1]] } }, 'ALLOCATION_MISMATCH'],
  ])('rejects %s', (_label, over, code) => {
    const r = checkRevision({ ...valid, ...over });
    expect(r.ok ? null : r.error.code).toBe(code);
  });

  it('rejects an IDR amount that is not a whole quantum', () => {
    const idr = moneyMetaOf(getCurrency('IDR')!);
    const r = checkRevision({ ...valid, money: idr });
    expect(r.ok ? null : r.error.code).toBe('AMOUNT');
  });
});

it('isLocalDate validates calendar dates', () => {
  expect(['2024-02-29', '2026-12-31'].every(isLocalDate)).toBe(true);
  expect(['2026-02-29', '2100-02-29', '2026-13-01', '2026-1-01', ''].some(isLocalDate)).toBe(false);
});
