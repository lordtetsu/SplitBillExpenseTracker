// Golden vectors from QA/cases/money-split.md rev 2 (calculation_version 1, LR-POS-BAL-1) plus the PM
// rev 2 additions (C-3, C-4, TX-09, NEG-01). Expected values are frozen: a failure here is an S1 bug
// in the engine, never a reason to edit the expectation.
import {
  CALCULATION_VERSION,
  MAX_AMOUNT_MINOR,
  ROUNDING_POLICY_ID,
  sumMinor,
  validateAmountMinor,
} from '../../src/domain/money/amount';
import {CURRENCY_REGISTRY_VERSION, getCurrency, listCurrencyCodes} from '../../src/domain/money/currency';
import {formatMinor, numberSymbolsFor, parseAmount, parsePercentBp} from '../../src/domain/money/decimal';
import {largestRemainder, percentHalfUp} from '../../src/domain/money/largestRemainder';
import {
  allocateBill,
  BillAllocation,
  BillInput,
  ComponentInput,
  ItemInput,
  Split,
} from '../../src/domain/split/engine';
import {paymentStatus} from '../../src/domain/ledger/paymentStatus';
import {personNameKey, validatePersonName} from '../../src/domain/people/personName';
import {runMoneySelfCheck} from '../../src/app/devMoneySelfCheck';

const equal = (...participants: number[]): Split => ({method: 'equal', participants});
const all = (n: number): Split => equal(...Array.from({length: n}, (_, i) => i));
const assign = (participant: number): Split => ({method: 'assign', participant});
const proportional: Split = {method: 'proportional'};
const item = (net: number, split: Split): ItemInput => ({net, split});

function bill(
  participantCount: number,
  items: ItemInput[],
  components: ComponentInput[] = [],
  quantum = 1,
): BillInput {
  return {participantCount, quantum, items, components};
}

function run(input: BillInput): BillAllocation {
  const r = allocateBill(input);
  if (!r.ok) {
    throw new Error(`expected ok, got ${r.error.code}`);
  }
  return r.value;
}

const errorOf = (input: BillInput) => {
  const r = allocateBill(input);
  return r.ok ? undefined : r.error;
};

/** One allocation of `net` among n participants, as the item's shares. */
const split = (n: number, net: number, s: Split) => run(bill(n, [item(net, s)])).itemShares[0];

describe('§1 golden vectors (allocation units)', () => {
  test('GV-01 100 equal [Me, A, B] -> [34, 33, 33]', () => {
    const r = run(bill(3, [item(100, all(3))]));
    expect(r.totals).toEqual([34, 33, 33]);
    expect(r.remainderMinor).toEqual([1, 0, 0]);
  });
  test('GV-02 90 weights 1:2 -> [30, 60]', () => {
    expect(split(2, 90, {method: 'shares', shares: [1, 2]})).toEqual([30, 60]);
  });
  test('GV-03 101 at 50.00 %:50.00 % -> [51, 50]', () => {
    expect(split(2, 101, {method: 'percent', bp: [5000, 5000]})).toEqual([51, 50]);
  });
  test('GV-04 item 100, item discount 10, equal 3 -> [30, 30, 30]', () => {
    expect(split(3, 100 - 10, all(3))).toEqual([30, 30, 30]);
  });
  test('GV-05 item nets 100, 300; txn discount 40 proportional -> [10, 30]', () => {
    const r = run(bill(2, [item(100, assign(0)), item(300, assign(1))], [
      {kind: 'discount', amount: {fixed: 40}, split: proportional},
    ]));
    expect(r.components[0]).toEqual({amount: -40, shares: [-10, -30]});
  });
  test('GV-07 item 0 equal 3 -> [0, 0, 0], confirm allowed', () => {
    const r = run(bill(3, [item(0, all(3))]));
    expect(r.totals).toEqual([0, 0, 0]);
  });
  test('GV-08 1 equal 3 -> [1, 0, 0]', () => expect(split(3, 1, all(3))).toEqual([1, 0, 0]));
  test('GV-09 2 equal 3 -> [1, 1, 0]', () => expect(split(3, 2, all(3))).toEqual([1, 1, 0]));
  test('GV-10 7 weights 3:3:4 -> [2, 2, 3]', () => {
    expect(split(3, 7, {method: 'shares', shares: [3, 3, 4]})).toEqual([2, 2, 3]);
  });
  test('GV-11 100 at 33.33/33.33/33.34 % -> [33, 33, 34]', () => {
    expect(split(3, 100, {method: 'percent', bp: [3333, 3333, 3334]})).toEqual([33, 33, 34]);
  });
  test('GV-12 10000 at 33.33/33.33/33.34 % -> [3333, 3333, 3334]', () => {
    expect(split(3, 10000, {method: 'percent', bp: [3333, 3333, 3334]})).toEqual([3333, 3333, 3334]);
  });
  test('GV-13 5 equal among 7 -> [1, 1, 1, 1, 1, 0, 0]', () => {
    expect(split(7, 5, all(7))).toEqual([1, 1, 1, 1, 1, 0, 0]);
  });
  test('GV-14 composite -> totals [107, 304], grand total 411', () => {
    const r = run(bill(2, [item(100, assign(0)), item(300, assign(1))], [
      {kind: 'discount', amount: {fixed: 40}, split: proportional},
      {kind: 'tax', amount: {percentBp: 1000}, split: proportional},
      {kind: 'fee', amount: {fixed: 15}, split: all(2)},
    ]));
    expect(r.components).toEqual([
      {amount: -40, shares: [-10, -30]},
      {amount: 36, shares: [9, 27]},
      {amount: 15, shares: [8, 7]},
    ]);
    expect(r.totals).toEqual([107, 304]);
    expect(r.grandTotal).toBe(411);
  });
  test('GV-15 10,000,000,000,000 at weights 1:999 -> exact', () => {
    const a = largestRemainder(10_000_000_000_000n, [1n, 999n]);
    expect(a.shares).toEqual([10_000_000_000n, 9_990_000_000_000n]);
    expect(10_000_000_000_000n * 999n > 2n ** 53n).toBe(true);
    // Same ratio through the engine (multi-share weights are capped at 100, so as 0.10 % : 99.90 %).
    expect(split(2, 10_000_000_000_000, {method: 'percent', bp: [10, 9990]})).toEqual([
      10_000_000_000, 9_990_000_000_000,
    ]);
  });
  test('GV-15b item of 1,000,000,000,000,000 -> rejected', () => {
    const usd = getCurrency('USD')!;
    expect(validateAmountMinor(1_000_000_000_000_000, usd)).toEqual({ok: false, error: {code: 'AMOUNT_TOO_LARGE'}});
    expect(errorOf(bill(2, [item(1_000_000_000_000_000, all(2))]))?.code).toBe('INVALID_AMOUNT');
  });
  test('GV-15c item of 999,999,999,999,999 (= MAX) -> accepted', () => {
    expect(validateAmountMinor(MAX_AMOUNT_MINOR, getCurrency('USD')!).ok).toBe(true);
    expect(run(bill(2, [item(MAX_AMOUNT_MINOR, all(2))])).grandTotal).toBe(MAX_AMOUNT_MINOR);
  });
  test('GV-15d MAX among 20 people, weights 100..81 -> sums exactly to MAX', () => {
    const shares = Array.from({length: 20}, (_, i) => 100 - i);
    const r = run(bill(20, [item(MAX_AMOUNT_MINOR, {method: 'shares', shares})]));
    expect(sumMinor(r.totals)).toBe(BigInt(MAX_AMOUNT_MINOR));
  });
  test('GV-16 items X = 1, Y = 1, each equal [Me, A] -> [1, 1]', () => {
    expect(run(bill(2, [item(1, all(2)), item(1, all(2))])).totals).toEqual([1, 1]);
  });
  test('GV-24 1.000 KWD (1000 minor) equal 3 -> [334, 333, 333]', () => {
    expect(getCurrency('KWD')).toMatchObject({isoExponent: 3, appDigits: 3, quantum: 1});
    expect(split(3, 1000, all(3))).toEqual([334, 333, 333]);
  });
  test('BT-01 three items of 10000 equal 3 -> [10000, 10000, 10000]', () => {
    const r = run(bill(3, [1, 2, 3].map(() => item(10000, all(3)))));
    expect(r.totals).toEqual([10000, 10000, 10000]);
    expect(r.remainderMinor).toEqual([1, 1, 1]);
  });
  test('BT-02 (Q-1) item 1 = 1 weights 2:1:1, item 2 = 1 equal -> [1, 1, 0]', () => {
    const r = run(bill(3, [item(1, {method: 'shares', shares: [2, 1, 1]}), item(1, all(3))]));
    expect(r.totals).toEqual([1, 1, 0]);
  });
  test('BT-03 eligibility subsets -> [1, 1, 1]', () => {
    const r = run(bill(3, [item(1, equal(0, 1)), item(1, equal(1, 2)), item(1, all(3))]));
    expect(r.totals).toEqual([1, 1, 1]);
  });
  test('HY-01 item by person + equal item + tax 10 % -> totals [38, 168, 36] = 242', () => {
    const r = run(bill(3, [item(120, assign(1)), item(100, all(3))], [
      {kind: 'tax', amount: {percentBp: 1000}, split: proportional},
    ]));
    expect(r.itemShares.reduce((a, s) => a.map((v, i) => v + s[i]))).toEqual([34, 153, 33]);
    expect(r.components[0]).toEqual({amount: 22, shares: [4, 15, 3]});
    expect(r.totals).toEqual([38, 168, 36]);
    expect(r.grandTotal).toBe(242);
  });
  const adj = (fixed: number) =>
    run(bill(2, [item(100, assign(0)), item(300, assign(1))], [
      {kind: 'adjustment', amount: {fixed}, split: proportional},
    ]));
  test('ADJ-01 adjustment +11 proportional -> [3, 8]', () => {
    expect(adj(11).components[0].shares).toEqual([3, 8]);
  });
  test('ADJ-02 adjustment -7 proportional -> [-2, -5]', () => {
    const r = adj(-7);
    expect(r.components[0]).toEqual({amount: -7, shares: [-2, -5]});
    expect(r.grandTotal).toBe(393);
  });
  // QA/cases/money-split.md rev 4 §7b (fingerprint 79edfd8d633cacc4), MONEY_RULES R3-1, R3-2, R3-8.
  const cx = [item(1, equal(0, 2)), item(2, assign(0)), item(5, all(4))];
  test('I8-CX [Me, A, B, C]: 1 equal {Me, B}; 2 to Me; 5 equal all -> [4, 2, 1, 1]', () => {
    expect(run(bill(4, cx)).totals).toEqual([4, 2, 1, 1]);
  });
  test('I8-CX rev: same items reversed -> [4, 1, 2, 1] (item order is input)', () => {
    const rev = run(bill(4, [...cx].reverse())).totals;
    expect(rev).toEqual([4, 1, 2, 1]);
    // I8-CX I8a: each participant moves by at most 1 unit between the two orders.
    expect(rev.every((v, i) => Math.abs(v - [4, 2, 1, 1][i]) <= 1)).toBe(true);
  });
  test('ADJ-03 txn discount 40 to A, adjustment +36 proportional -> [10, 26], totals [110, 286] = 396', () => {
    const r = run(bill(2, [item(100, assign(0)), item(300, assign(1))], [
      {kind: 'discount', amount: {fixed: 40}, split: assign(1)},
      {kind: 'adjustment', amount: {fixed: 36}, split: proportional},
    ]));
    expect(r.components).toEqual([
      {amount: -40, shares: [0, -40]},
      {amount: 36, shares: [10, 26]},
    ]);
    expect(r.components[1].shares).not.toEqual([9, 27]); // ADJ-03 contrast: before-discount basis is wrong
    expect(r.totals).toEqual([110, 286]);
    expect(r.grandTotal).toBe(396);
  });
  test('GV-15e items 2 × 600T, txn discount 300T -> BILL_TOO_LARGE (subtotal 1.2Q > MAX)', () => {
    const input = bill(2, [item(600_000_000_000_000, all(2)), item(600_000_000_000_000, all(2))], [
      {kind: 'discount', amount: {fixed: 300_000_000_000_000}, split: proportional},
    ]);
    expect(errorOf(input)).toEqual({code: 'BILL_TOO_LARGE'});
  });
  test('GV-15e control: item = MAX, txn discount 1 -> accepted, grand total MAX - 1', () => {
    const r = run(bill(2, [item(MAX_AMOUNT_MINOR, all(2))], [
      {kind: 'discount', amount: {fixed: 1}, split: proportional},
    ]));
    expect(r.grandTotal).toBe(999_999_999_999_998);
  });
  test('B1-EX Rp100.000 equal 3 -> stored [3333400, 3333300, 3333300]', () => {
    const idr = getCurrency('IDR')!;
    const r = run(bill(3, [item(10_000_000, all(3))], [], idr.quantum));
    expect(r.totals).toEqual([3333400, 3333300, 3333300]);
    expect(r.remainderMinor).toEqual([100, 0, 0]);
  });
  test('B5-EX Rp100.000 at 33.33/33.33/33.34 % -> [33330, 33330, 33340] (Rp units)', () => {
    const r = run(bill(3, [item(10_000_000, {method: 'percent', bp: [3333, 3333, 3334]})], [], 100));
    expect(r.totals).toEqual([3_333_000, 3_333_000, 3_334_000]);
  });
});

describe('§2 tax / service vectors (B4)', () => {
  test('TX-01 10 % of 12,345 -> 1,235', () => expect(percentHalfUp(12345n, 1000)).toBe(1235n));
  test('TX-02 11 % of 50,005 -> 5,501', () => expect(percentHalfUp(50005n, 1100)).toBe(5501n));
  const discounted = (beforeDiscount: boolean) =>
    run(bill(2, [item(100, assign(0)), item(300, assign(1))], [
      {kind: 'discount', amount: {fixed: 40}, split: proportional},
      {kind: 'tax', amount: {percentBp: 1000}, beforeDiscount, split: proportional},
    ])).components[1];
  test('TX-03 tax 10 % before discount -> 40 on gross [10, 30]', () => {
    expect(discounted(true)).toEqual({amount: 40, shares: [10, 30]});
  });
  test('TX-04 tax 10 % after discount -> 36 [9, 27]', () => {
    expect(discounted(false)).toEqual({amount: 36, shares: [9, 27]});
  });
  test('TX-05 IDR PB1: service Rp10.000, tax Rp21.000, grand total Rp231.000', () => {
    const r = run(bill(2, [item(20_000_000, all(2))], [
      {kind: 'tax', amount: {percentBp: 1000}, includeService: true, split: proportional},
      {kind: 'service', amount: {percentBp: 500}, split: proportional},
    ], 100));
    expect(r.components.map(c => c.amount)).toEqual([2_100_000, 1_000_000]);
    expect(r.grandTotal).toBe(23_100_000);
  });
  test('TX-06 10 % of 5 -> 1', () => expect(percentHalfUp(5n, 1000)).toBe(1n));
  test('TX-07 0.01 % of 4,999 -> 0', () => expect(percentHalfUp(4999n, 1)).toBe(0n));
  test('TX-08 proportional basis sums to 0 -> blocked', () => {
    const e = errorOf(bill(2, [item(0, all(2))], [{kind: 'fee', amount: {fixed: 10}, split: proportional}]));
    expect(e).toEqual({code: 'PROPORTIONAL_BASIS_ZERO', where: 'component', index: 0});
  });
  test('TX-09 (Q-2) service 40 equal, tax 10 % incl. service -> 44 [12, 32]', () => {
    const r = run(bill(2, [item(100, assign(0)), item(300, assign(1))], [
      {kind: 'service', amount: {fixed: 40}, split: all(2)},
      {kind: 'tax', amount: {percentBp: 1000}, includeService: true, split: proportional},
    ]));
    expect(r.components).toEqual([
      {amount: 40, shares: [20, 20]},
      {amount: 44, shares: [12, 32]},
    ]);
  });
  test('NEG-01 (G-3) Me item 0, A item 100, adjustment -10 to Me -> blocked', () => {
    const e = errorOf(bill(2, [item(0, assign(0)), item(100, assign(1))], [
      {kind: 'adjustment', amount: {fixed: -10}, split: assign(0)},
    ]));
    expect(e).toEqual({code: 'NEGATIVE_TOTAL', participants: [0]});
  });
});

describe('§3 settlement vectors', () => {
  const s = (obligation: number, events: number[]) => {
    const r = paymentStatus(obligation, events);
    return [r.outstanding, r.status];
  };
  test('GV-06 obligation 150, pay 50 -> 100 PARTIAL', () => expect(s(150, [50])).toEqual([100n, 'PARTIAL']));
  test('GV-17 outstanding 100, pay 100 -> PAID', () => expect(s(100, [100])).toEqual([0n, 'PAID']));
  test('GV-18 outstanding 100, pay 120 -> OVERPAID 20', () => expect(s(100, [120])).toEqual([-20n, 'OVERPAID']));
  test('GV-19 pay 50, correct to 40 -> events [+50, -50, +40], 110 PARTIAL', () => {
    expect(s(150, [50, -50, 40])).toEqual([110n, 'PARTIAL']);
  });
  test('GV-20 paid 150, revision lowers to 100 -> OVERPAID 50', () => {
    expect(s(100, [150])).toEqual([-50n, 'OVERPAID']);
  });
  test('GV-21 Me paid Rp300.000 equal 3 -> Me 100,000, receivable 200,000 (×100 stored)', () => {
    const r = run(bill(3, [item(30_000_000, all(3))], [], 100));
    expect(r.totals[0]).toBe(10_000_000);
    expect(r.grandTotal - r.totals[0]).toBe(20_000_000);
  });
  test.todo('GV-22 / GV-23 reporting rules (MO-014)');
});

describe('§4 parse / format vectors', () => {
  const en = numberSymbolsFor('en-US')!;
  const id = numberSymbolsFor('id')!;
  const IDR = getCurrency('IDR')!;
  const USD = getCurrency('USD')!;
  const KWD = getCurrency('KWD')!;
  const value = (r: ReturnType<typeof parseAmount>) => (r.ok ? r.value : r.error.code);

  test.each([
    ['PF-01', id, IDR, '12.500', 1250000],
    ['PF-02', en, USD, '12.50', 1250],
    ['PF-03', id, USD, '12,50', 1250],
    ['PF-04', id, USD, '1.234.567,89', 123456789],
    ['PF-05', en, USD, '12.505', 'PARSE_TOO_MANY_FRACTION_DIGITS'],
    ['PF-06', id, IDR, '12,5', 'PARSE_TOO_MANY_FRACTION_DIGITS'],
    ['PF-07a', en, USD, '0', 'AMOUNT_ZERO'],
    ['PF-07a id', id, IDR, '0', 'AMOUNT_ZERO'],
    ['PF-07b', en, USD, '-5', 'PARSE_SIGN_NOT_ALLOWED'],
    ['PF-07b id', id, IDR, '-5', 'PARSE_SIGN_NOT_ALLOWED'],
    ['PF-07c', en, USD, '', 'PARSE_EMPTY'],
    ['PF-07c id', id, IDR, '   ', 'PARSE_EMPTY'],
    ['PF-08', en, KWD, '1.234', 1234],
    ['PF-09', en, USD, '10,000,000,000,000.00', 'AMOUNT_TOO_LARGE'],
    ['PF-10', en, IDR, '12,500', 1250000],
    ['PF-11', en, USD, '  12  ', 1200],
    ['PF-12', en, USD, '+12', 'PARSE_SIGN_NOT_ALLOWED'],
    ['PF-12 id', id, IDR, '+12', 'PARSE_SIGN_NOT_ALLOWED'],
    ['PF-13', en, USD, '9,999,999,999,999.99', 999999999999999],
    ['PF-14', id, IDR, '9.999.999.999.999', 999999999999900],
    ['PF-15', id, IDR, '10.000.000.000.000', 'AMOUNT_TOO_LARGE'],
    ['PF-16', id, IDR, '12.50', 'PARSE_INVALID'],
  ])('%s parse', (_id, symbols, currency, input, expected) => {
    expect(value(parseAmount(input, symbols, currency))).toBe(expected);
  });

  test('PF-01 shown 12.500 (number part; currency affix is MO-005)', () => {
    expect(formatMinor(1250000, IDR, id)).toBe('12.500');
  });
  test('PF-13 / PF-04 shown with app digits', () => {
    expect(formatMinor(999999999999999, USD, en)).toBe('9,999,999,999,999.99');
    expect(formatMinor(123456789, USD, id)).toBe('1.234.567,89');
    expect(formatMinor(1234, KWD, en)).toBe('1.234');
    expect(formatMinor(-700, IDR, id)).toBe('-7');
  });
  test('A15 zero-price item may be entered when the caller allows zero', () => {
    expect(value(parseAmount('0', en, USD, {allowZero: true}))).toBe(0);
  });
});

describe('§5 validation cases', () => {
  test('VC-01 percentages 50 + 49.99 -> blocked, remaining 0.01 %', () => {
    expect(errorOf(bill(2, [item(100, {method: 'percent', bp: [5000, 4999]})]))).toEqual({
      code: 'PERCENT_SUM', gapBp: 1, where: 'item', index: 0,
    });
  });
  test('VC-01b 33.333 rejected on input; 33.33 accepted', () => {
    const en = numberSymbolsFor('en')!;
    expect(parsePercentBp('33.333', en)).toEqual({ok: false, error: {code: 'PARSE_TOO_MANY_FRACTION_DIGITS'}});
    expect(parsePercentBp('33.33', en)).toEqual({ok: true, value: 3333});
    expect(parsePercentBp('100.01', en)).toEqual({ok: false, error: {code: 'PERCENT_OUT_OF_RANGE'}});
  });
  test('VC-02 fixed 40 + 50 on 100 -> blocked, 10 unassigned', () => {
    expect(errorOf(bill(2, [item(100, {method: 'fixed', amounts: [40, 50]})]))).toMatchObject({
      code: 'FIXED_SUM', gapMinor: 10,
    });
  });
  test('VC-03 fixed 60 + 50 on 100 -> over by 10', () => {
    expect(errorOf(bill(2, [item(100, {method: 'fixed', amounts: [60, 50]})]))).toMatchObject({
      code: 'FIXED_SUM', gapMinor: -10,
    });
  });
  test('VC-04 fee 15 assigned to nobody -> blocked', () => {
    expect(errorOf(bill(2, [item(100, all(2))], [{kind: 'fee', amount: {fixed: 15}, split: equal()}]))).toEqual({
      code: 'UNASSIGNED', where: 'component', index: 0,
    });
  });
  test('VC-05 (price part) negative price -> blocked', () => {
    expect(errorOf(bill(2, [item(-1, all(2))]))?.code).toBe('INVALID_AMOUNT');
  });
  test.todo('VC-05 quantity 0 / 1000 / 1.5 (bill item entity, MO-011)');
  test('VC-06 (amount part) payment 0 or > MAX -> blocked', () => {
    const USD = getCurrency('USD')!;
    expect(parseAmount('0', numberSymbolsFor('en')!, USD).ok).toBe(false);
    expect(validateAmountMinor(MAX_AMOUNT_MINOR + 1, USD).ok).toBe(false);
  });
  test.todo('VC-06 payer to self, date after today (ledger, MO-016)');
  test('VC-08 remove A from [Me, A, B], equal 100 -> [Me 50, B 50]', () => {
    expect(split(2, 100, all(2))).toEqual([50, 50]);
  });
  test('VC-10 snapshot metadata: IDR iso 2 / app 0, LR-POS-BAL-1, calculation_version 1', () => {
    expect(getCurrency('IDR')).toEqual({code: 'IDR', isoExponent: 2, appDigits: 0, quantum: 100});
    expect(ROUNDING_POLICY_ID).toBe('LR-POS-BAL-1');
    expect(CALCULATION_VERSION).toBe(1);
  });
  test('VC-11 1 or 21 participants, 41-char name -> blocked', () => {
    expect(errorOf(bill(1, [item(1, all(1))]))?.code).toBe('PARTICIPANT_COUNT');
    expect(errorOf(bill(21, [item(1, all(21))]))?.code).toBe('PARTICIPANT_COUNT');
    expect(validatePersonName('x'.repeat(41)).ok).toBe(false);
    expect(validatePersonName(` ${'x'.repeat(40)} `).ok).toBe(true);
    expect(validatePersonName('   ').ok).toBe(false);
  });
  test.todo('VC-11 same person twice in a bill (bill entity, MO-011)');
});

describe('PM rev 2 additions', () => {
  test('C-3 total of 1,000 × MAX = 999,999,999,999,999,000 exact', () => {
    const total = sumMinor(Array(1000).fill(MAX_AMOUNT_MINOR));
    expect(total).toBe(999_999_999_999_999_000n);
    expect(formatMinor(total, getCurrency('USD')!, numberSymbolsFor('en')!)).toBe('9,999,999,999,999,990.00');
  });
  test('C-4 "İstanbul" ≠ "istanbul", "ISTANBUL" = "istanbul"', () => {
    expect(personNameKey('İstanbul')).not.toBe(personNameKey('istanbul'));
    expect(personNameKey('ISTANBUL')).toBe(personNameKey('istanbul'));
    expect(personNameKey('  budi  ')).toBe(personNameKey('Budi'));
    expect(personNameKey('Budí')).not.toBe(personNameKey('Budi'));
  });
  test('C-1 IDR maximum is in whole quanta', () => {
    const IDR = getCurrency('IDR')!;
    expect(validateAmountMinor(999_999_999_999_900, IDR).ok).toBe(true);
    expect(validateAmountMinor(999_999_999_999_999, IDR)).toEqual({ok: false, error: {code: 'AMOUNT_TOO_LARGE'}});
    expect(validateAmountMinor(1250050, IDR)).toEqual({ok: false, error: {code: 'AMOUNT_NOT_WHOLE_QUANTUM'}});
  });
});

describe('dev self-check (Hermes) vectors', () => {
  test('every embedded vector passes on Node', () => {
    expect(runMoneySelfCheck()).toEqual({passed: 15, total: 15, failed: []});
  });
});

describe('currency registry', () => {
  test('ISO 4217 List One 2026-09-17, active non-fund codes', () => {
    expect(CURRENCY_REGISTRY_VERSION).toBe('iso4217-2026-09-17+app-1');
    expect(listCurrencyCodes()).toHaveLength(155);
    expect(getCurrency('JPY')).toMatchObject({isoExponent: 0, appDigits: 0, quantum: 1});
    expect(getCurrency('XAU')).toBeUndefined();
    expect(getCurrency('CLF')).toBeUndefined();
    // B1: IDR is the only override in v1.0.
    const overridden = listCurrencyCodes().filter(c => getCurrency(c)!.quantum !== 1);
    expect(overridden).toEqual(['IDR']);
  });
});
