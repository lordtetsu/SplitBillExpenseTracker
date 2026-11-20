// Property suite for TEST_STRATEGY §4.2 invariants. PR runs use 100 runs; the nightly job sets
// FC_NUM_RUNS (e.g. 10000) and may pin FC_SEED to replay a failure (HO-0081). Generated data is
// synthetic; a shrunk counterexample becomes a new golden vector and an S1 bug against MO.
import fc from 'fast-check';
import {MAX_AMOUNT_MINOR} from '../../src/domain/money/amount';
import {getCurrency, listCurrencyCodes} from '../../src/domain/money/currency';
import {formatMinor, numberSymbolsFor, parseAmount} from '../../src/domain/money/decimal';
import {largestRemainder} from '../../src/domain/money/largestRemainder';
import {allocateBill, BillInput, ComponentInput, ItemInput, Split} from '../../src/domain/split/engine';

// Jest runs on Node; the RN tsconfig has no Node types, and this is the only global we need.
declare const process: {env: Record<string, string | undefined>};
const numRuns = Number(process.env.FC_NUM_RUNS ?? 100);
const seed = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED);
fc.configureGlobal({numRuns, ...(seed === undefined ? {} : {seed})});
jest.setTimeout(Math.max(5000, numRuns * 20));

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Basis points for n people summing to exactly 10000. */
const percentArb = (n: number) =>
  fc
    .uniqueArray(fc.integer({min: 1, max: 9999}), {maxLength: n - 1})
    .map(cuts => {
      const c = [0, ...cuts.sort((a, b) => a - b), 10000];
      const bp = c.slice(1).map((v, i) => v - c[i]);
      return [...bp, ...Array(n - bp.length).fill(0)];
    })
    .chain(bp => fc.shuffledSubarray(bp, {minLength: n, maxLength: n}));

const splitArb = (n: number): fc.Arbitrary<Split> =>
  fc.oneof(
    fc
      .uniqueArray(fc.integer({min: 0, max: n - 1}), {minLength: 1, maxLength: n})
      .map(participants => ({method: 'equal' as const, participants})),
    fc
      .array(fc.integer({min: 0, max: 100}), {minLength: n, maxLength: n})
      .filter(s => s.some(x => x > 0))
      .map(shares => ({method: 'shares' as const, shares})),
    percentArb(n).map(bp => ({method: 'percent' as const, bp})),
    fc.integer({min: 0, max: n - 1}).map(participant => ({method: 'assign' as const, participant})),
  );

const billArb: fc.Arbitrary<BillInput> = fc
  .record({n: fc.integer({min: 2, max: 20}), quantum: fc.constantFrom(1, 100)})
  .chain(({n, quantum}) => {
    const units = (max: number) => fc.integer({min: 0, max}).map(u => u * quantum);
    const item: fc.Arbitrary<ItemInput> = fc.record({net: units(1e12), split: splitArb(n)});
    const component: fc.Arbitrary<ComponentInput> = fc.record({
      negate: fc.boolean(),
      kind: fc.constantFrom('discount', 'service', 'tax', 'fee', 'adjustment'),
      amount: fc.oneof(
        units(1e6).map(fixed => ({fixed})),
        fc.integer({min: 0, max: 10000}).map(percentBp => ({percentBp})),
      ),
      beforeDiscount: fc.boolean(),
      includeService: fc.boolean(),
      split: fc.oneof(splitArb(n), fc.constant({method: 'proportional'} as const)),
    }).map(({negate, ...c}) =>
      // Some adjustments are negative (B6).
      negate && c.kind === 'adjustment' && 'fixed' in c.amount ? {...c, amount: {fixed: -c.amount.fixed}} : c,
    );
    return fc.record({
      participantCount: fc.constant(n),
      quantum: fc.constant(quantum),
      items: fc.array(item, {minLength: 1, maxLength: 50}),
      components: fc.array(component, {maxLength: 6}),
    });
  });

const EXPECTED_BLOCKS = ['NEGATIVE_TOTAL', 'PROPORTIONAL_BASIS_ZERO', 'UNASSIGNED', 'BILL_TOO_LARGE'];

describe('split engine invariants', () => {
  test('I1-I4, I7: shares add up, are integers with the right sign, ineligible get 0', () => {
    let allocated = 0;
    fc.assert(
      fc.property(billArb, input => {
        const r = allocateBill(input);
        if (!r.ok) {
          expect(EXPECTED_BLOCKS).toContain(r.error.code);
          return;
        }
        allocated++;
        const {itemShares, components, totals, grandTotal} = r.value;
        // I1: Σ obligations = grand total = items + signed components.
        expect(sum(totals)).toBe(grandTotal);
        expect(grandTotal).toBe(sum(input.items.map(i => i.net)) + sum(components.map(c => c.amount)));
        expect(grandTotal).toBeLessThanOrEqual(MAX_AMOUNT_MINOR);
        input.items.forEach((it, k) => {
          // I2 per item, I7 ineligible participants get 0.
          expect(sum(itemShares[k])).toBe(it.net);
          const w = weightsOf(it.split, input.participantCount);
          itemShares[k].forEach((s, i) => {
            expect(Number.isSafeInteger(s) && s >= 0).toBe(true);
            expect(s % input.quantum).toBe(0);
            if (w[i] === 0) {
              expect(s).toBe(0);
            }
          });
        });
        input.components.forEach((c, k) => {
          // I3 per component, I4 sign.
          expect(sum(components[k].shares)).toBe(components[k].amount);
          for (const s of components[k].shares) {
            expect(Number.isSafeInteger(s)).toBe(true);
            if (c.kind === 'discount') {
              expect(s).toBeLessThanOrEqual(0);
            } else if (c.kind !== 'adjustment') {
              expect(s).toBeGreaterThanOrEqual(0);
            }
          }
        });
        // G-3: no confirmed bill has a negative participant total.
        totals.forEach(t => expect(t).toBeGreaterThanOrEqual(0));
      }),
    );
    // Guard against a generator that only produces blocked bills.
    expect(allocated).toBeGreaterThan(numRuns / 2);
  });

  test('I2 + balanced tie-break: per-item remainder units are spread before repeating anyone', () => {
    fc.assert(
      fc.property(
        fc.integer({min: 2, max: 20}),
        fc.integer({min: 1, max: 50}),
        fc.integer({min: 0, max: 1e9}),
        (n, count, net) => {
          // Identical equal-split items: totals differ by at most one unit (no position-1 bias).
          const all = Array.from({length: n}, (_, i) => i);
          const items = Array.from({length: count}, () => ({net, split: {method: 'equal' as const, participants: all}}));
          const r = allocateBill({participantCount: n, quantum: 1, items, components: []});
          expect(r.ok).toBe(true);
          if (r.ok) {
            expect(Math.max(...r.value.totals) - Math.min(...r.value.totals)).toBeLessThanOrEqual(1);
          }
        },
      ),
    );
  });

  test('I5: deterministic, also after a JSON round-trip of the input', () => {
    fc.assert(
      fc.property(billArb, input => {
        const a = JSON.stringify(allocateBill(input));
        expect(JSON.stringify(allocateBill(input))).toBe(a);
        expect(JSON.stringify(allocateBill(JSON.parse(JSON.stringify(input))))).toBe(a);
      }),
    );
  });

  test('GV-15 scale: amounts up to MAX, weights up to 100, 20 people, exact', () => {
    fc.assert(
      fc.property(
        fc.integer({min: 0, max: MAX_AMOUNT_MINOR}),
        fc.array(fc.integer({min: 0, max: 100}), {minLength: 20, maxLength: 20}).filter(s => s.some(x => x > 0)),
        (net, shares) => {
          const r = allocateBill({participantCount: 20, quantum: 1, items: [{net, split: {method: 'shares', shares}}], components: []});
          expect(r.ok && sum(r.value.totals) === net).toBe(true);
        },
      ),
    );
  });
});

describe('largest remainder (I6)', () => {
  const lrArb = fc.record({
    total: fc.bigInt({min: 0n, max: BigInt(MAX_AMOUNT_MINOR)}),
    weights: fc.array(fc.bigInt({min: 0n, max: 10000n}), {minLength: 1, maxLength: 20}).filter(w => w.some(x => x > 0n)),
  });

  test('|share − ideal| < 1 unit, and extra units go to the largest fractions first', () => {
    fc.assert(
      fc.property(lrArb, ({total, weights}) => {
        const W = weights.reduce((a, w) => a + w, 0n);
        const {shares, extra} = largestRemainder(total, weights);
        expect(shares.reduce((a, s) => a + s, 0n)).toBe(total);
        const rem = weights.map(w => (total * w) % W);
        shares.forEach((s, i) => {
          const diff = s * W - total * weights[i]; // (share − ideal) × W
          expect(diff > -W && diff < W).toBe(true);
          if (weights[i] === 0n) {
            expect(s).toBe(0n);
          }
        });
        weights.forEach((wi, i) =>
          weights.forEach((wj, j) => {
            if (extra[i] && !extra[j] && wj > 0n) {
              // i won over j: larger fraction, or equal fraction and lower position (B2).
              expect(rem[i] > rem[j] || (rem[i] === rem[j] && i < j)).toBe(true);
            }
          }),
        );
      }),
    );
  });
});

describe('parse / format (I12)', () => {
  test('format(parse(s)) = s and parse(format(x)) = x for every registry currency, en and id', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...listCurrencyCodes()),
        fc.constantFrom('en', 'id'),
        fc.integer({min: 1, max: MAX_AMOUNT_MINOR}),
        (code, locale, raw) => {
          const currency = getCurrency(code)!;
          const symbols = numberSymbolsFor(locale)!;
          const minor = raw - (raw % currency.quantum) || currency.quantum;
          const shown = formatMinor(minor, currency, symbols);
          const parsed = parseAmount(shown, symbols, currency);
          expect(parsed).toEqual({ok: true, value: minor});
        },
      ),
    );
  });
});

function weightsOf(split: Split, n: number): number[] {
  switch (split.method) {
    case 'equal':
      return Array.from({length: n}, (_, i) => (split.participants.includes(i) ? 1 : 0));
    case 'shares':
      return [...split.shares];
    case 'percent':
      return [...split.bp];
    case 'assign':
      return Array.from({length: n}, (_, i) => (i === split.participant ? 1 : 0));
    default:
      return Array(n).fill(1);
  }
}
