// Bill split engine, policy LR-POS-BAL-1, calculation_version 1 (MONEY_RULES B1-B6, rev 2).
// Participants are identified by bill position (0 = first added; "Me" when included, B2).
// Inputs and outputs are ISO minor units (safe integers); all arithmetic is exact bigint (GV-15).
// The engine works in allocation units (minor / quantum, B1) and multiplies back on output.
import {MAX_AMOUNT_MINOR} from '../money/amount';
import {largestRemainder, percentHalfUp} from '../money/largestRemainder';
import {Result, err, ok} from '../shared/result';

export const MIN_PARTICIPANTS = 2;
export const MAX_PARTICIPANTS = 20;
export const MAX_SHARE_WEIGHT = 100;

export type Split =
  | {readonly method: 'equal'; readonly participants: readonly number[]}
  /** Multi-share: integer 0-100 per position (0 = not included). */
  | {readonly method: 'shares'; readonly shares: readonly number[]}
  /** Basis points per position, must sum to exactly 10000 (B5). */
  | {readonly method: 'percent'; readonly bp: readonly number[]}
  | {readonly method: 'assign'; readonly participant: number}
  /** Fixed minor amounts per position; must add up to the amount exactly (A14). */
  | {readonly method: 'fixed'; readonly amounts: readonly number[]}
  /** Bill components only: proportional to the component's basis (B4, B6, Q-2). */
  | {readonly method: 'proportional'};

export interface ItemInput {
  /** Item net (after item discount), minor units, >= 0. */
  readonly net: number;
  readonly split: Split;
}

export type ComponentKind = 'discount' | 'service' | 'tax' | 'fee' | 'adjustment';

export interface ComponentInput {
  readonly kind: ComponentKind;
  /** fixed: minor units (>= 0; only an adjustment may be negative). percentBp: 0-10000. */
  readonly amount: {readonly fixed: number} | {readonly percentBp: number};
  /** Percentage base and proportional basis use item shares before the transaction discount. */
  readonly beforeDiscount?: boolean;
  /** Tax only: the base and basis include the service charge (PB1, B4, Q-2). */
  readonly includeService?: boolean;
  readonly split: Split;
}

export interface BillInput {
  readonly participantCount: number;
  /** Allocation quantum of the bill currency (CurrencyMeta.quantum; IDR 100). */
  readonly quantum: number;
  readonly items: readonly ItemInput[];
  readonly components: readonly ComponentInput[];
}

export interface BillAllocation {
  /** [item][position] */
  readonly itemShares: number[][];
  /** In input order. Amount and shares are signed: a discount is negative, an adjustment keeps its sign. */
  readonly components: {readonly amount: number; readonly shares: number[]}[];
  readonly totals: number[];
  readonly grandTotal: number;
  /**
   * Per position: net signed rounding effect in minor units (remainder units won × quantum, minus
   * the extra credit from subtractive components). Feeds bill.split.roundingNote / roundingExtra.
   */
  readonly remainderMinor: number[];
}

export type Where = {readonly where: 'item' | 'component'; readonly index: number};

export type BillError =
  | {code: 'PARTICIPANT_COUNT'}
  | ({code: 'INVALID_AMOUNT'} & Where)
  | ({code: 'INVALID_SPLIT'} & Where)
  /** gapBp > 0: "Remaining", < 0: "Over by" (B5, VC-01). */
  | ({code: 'PERCENT_SUM'; gapBp: number} & Where)
  /** gapMinor > 0: unassigned rest (VC-02), < 0: over-allocated (VC-03). */
  | ({code: 'FIXED_SUM'; gapMinor: number} & Where)
  /** Amount > 0 with nobody to pay it (VC-04). */
  | ({code: 'UNASSIGNED'} & Where)
  /** Proportional basis sums to 0 (B4, TX-08). */
  | ({code: 'PROPORTIONAL_BASIS_ZERO'} & Where)
  /** Item subtotal or grand total above MAX_AMOUNT_MINOR (GV-15). */
  | {code: 'BILL_TOO_LARGE'}
  /** G-3: these positions' totals (or net basis after a discount) are below zero. */
  | {code: 'NEGATIVE_TOTAL'; participants: number[]};

// Bill components are computed in this order; output keeps input order.
const KIND_ORDER: readonly ComponentKind[] = ['discount', 'service', 'tax', 'fee', 'adjustment'];

const isCount = (x: number, max: number) => Number.isSafeInteger(x) && x >= 0 && x <= max;

export function allocateBill(input: BillInput): Result<BillAllocation, BillError> {
  const n = input.participantCount;
  if (!Number.isInteger(n) || n < MIN_PARTICIPANTS || n > MAX_PARTICIPANTS) {
    return err({code: 'PARTICIPANT_COUNT'});
  }
  const q = BigInt(input.quantum);
  const zeros = () => Array<bigint>(n).fill(0n);
  const toUnits = (minor: number, allowNegative: boolean): bigint | undefined =>
    Number.isSafeInteger(minor) &&
    Math.abs(minor) <= MAX_AMOUNT_MINOR &&
    (allowNegative || minor >= 0) &&
    BigInt(minor) % q === 0n
      ? BigInt(minor) / q
      : undefined;

  // Resolve a split to weights, or to fixed per-position units.
  type Resolved = {weights: bigint[]} | {fixed: bigint[]} | {proportional: true};
  const resolve = (split: Split, amount: bigint, at: Where): Result<Resolved, BillError> => {
    const weights = zeros();
    const isPosition = (p: number) => Number.isInteger(p) && p >= 0 && p < n;
    const invalid = err<BillError>({code: 'INVALID_SPLIT', ...at});
    switch (split.method) {
      case 'equal':
        if (!split.participants.every(isPosition) || new Set(split.participants).size !== split.participants.length) {
          return invalid;
        }
        split.participants.forEach(p => (weights[p] = 1n));
        return ok({weights});
      case 'shares':
        return split.shares.length === n && split.shares.every(s => isCount(s, MAX_SHARE_WEIGHT))
          ? ok({weights: split.shares.map(BigInt)})
          : invalid;
      case 'percent': {
        if (split.bp.length !== n || !split.bp.every(b => isCount(b, 10000))) {
          return invalid;
        }
        const gapBp = 10000 - split.bp.reduce((a, b) => a + b, 0);
        return gapBp === 0 ? ok({weights: split.bp.map(BigInt)}) : err({code: 'PERCENT_SUM', gapBp, ...at});
      }
      case 'assign':
        if (!isPosition(split.participant)) {
          return invalid;
        }
        weights[split.participant] = 1n;
        return ok({weights});
      case 'fixed': {
        const units = split.amounts.map(a => toUnits(a, false));
        if (amount < 0n || units.length !== n || units.some(u => u === undefined)) {
          return invalid;
        }
        const fixed = units as bigint[];
        // |gap| <= 20 × MAX: may exceed 2^53 only in an absurd over-allocation, and only in the message.
        const gap = amount - fixed.reduce((a, u) => a + u, 0n);
        return gap === 0n ? ok({fixed}) : err({code: 'FIXED_SUM', gapMinor: Number(gap * q), ...at});
      }
      case 'proportional':
        return at.where === 'component' ? ok({proportional: true}) : invalid;
    }
  };

  const remainder = zeros();

  // B3 step 1: items in item order, balanced tie-break (fewest earlier remainder units, then position).
  const received = Array<number>(n).fill(0);
  const itemShares: bigint[][] = [];
  for (const [index, item] of input.items.entries()) {
    const at: Where = {where: 'item', index};
    const net = toUnits(item.net, false);
    if (net === undefined) {
      return err({code: 'INVALID_AMOUNT', ...at});
    }
    const r = resolve(item.split, net, at);
    if (!r.ok) {
      return r;
    }
    if ('fixed' in r.value) {
      itemShares.push(r.value.fixed);
      continue;
    }
    const weights = 'weights' in r.value ? r.value.weights : zeros();
    if (net === 0n) {
      itemShares.push(zeros()); // A15: zero-price item never blocks
      continue;
    }
    if (weights.every(w => w === 0n)) {
      return err({code: 'UNASSIGNED', ...at});
    }
    const a = largestRemainder(net, weights, i => [received[i], i]);
    a.extra.forEach((e, i) => {
      if (e) {
        received[i] += 1; // Q-1: every remainder unit counts, however it was won
        remainder[i] += 1n;
      }
    });
    itemShares.push(a.shares);
  }
  const itemTotals = zeros().map((_, i) => itemShares.reduce((a, s) => a + s[i], 0n));
  if (itemTotals.reduce((a, v) => a + v, 0n) * q > BigInt(MAX_AMOUNT_MINOR)) {
    return err({code: 'BILL_TOO_LARGE'});
  }

  // B3 step 2: each bill component allocated once, directly to participants; ties by position.
  const compAmounts: bigint[] = [];
  const compShares: bigint[][] = [];
  const sumByKind = (kind: ComponentKind) =>
    zeros().map((_, i) =>
      input.components.reduce((a, c, k) => (c.kind === kind && compShares[k] ? a + compShares[k][i] : a), 0n),
    );
  for (const kind of KIND_ORDER) {
    for (const [index, c] of input.components.entries()) {
      if (c.kind !== kind) {
        continue;
      }
      const at: Where = {where: 'component', index};
      // Basis: item shares (Q-2), minus the discount unless "before discount", plus service for PB1 tax.
      const discountShares = kind === 'discount' || c.beforeDiscount ? zeros() : sumByKind('discount');
      const service = kind === 'tax' && c.includeService ? sumByKind('service') : zeros();
      const basis = itemTotals.map((v, i) => v + discountShares[i] + service[i]);
      const usesBasis = 'percentBp' in c.amount || c.split.method === 'proportional';
      const belowZero = positionsBelowZero(basis);
      if (usesBasis && belowZero.length > 0) {
        return err({code: 'NEGATIVE_TOTAL', participants: belowZero}); // G-3: a discount made someone's net < 0
      }

      const amount =
        'fixed' in c.amount
          ? toUnits(c.amount.fixed, kind === 'adjustment')
          : isCount(c.amount.percentBp, 10000)
          ? percentHalfUp(basis.reduce((a, b) => a + b, 0n), c.amount.percentBp)
          : undefined;
      if (amount === undefined) {
        return err({code: 'INVALID_AMOUNT', ...at});
      }
      const r = resolve(c.split, amount, at);
      if (!r.ok) {
        return r;
      }
      // C-2: allocate |x| as a positive amount, then apply the sign.
      const sign = kind === 'discount' || amount < 0n ? -1n : 1n;
      const magnitude = amount < 0n ? -amount : amount;
      let shares: bigint[];
      if ('fixed' in r.value) {
        shares = r.value.fixed;
      } else if (magnitude === 0n) {
        shares = zeros();
      } else {
        const weights = 'weights' in r.value ? r.value.weights : basis;
        if (weights.every(w => w === 0n)) {
          return err({code: 'weights' in r.value ? 'UNASSIGNED' : 'PROPORTIONAL_BASIS_ZERO', ...at});
        }
        const a = largestRemainder(magnitude, weights);
        a.extra.forEach((e, i) => {
          if (e) {
            remainder[i] += sign;
          }
        });
        shares = a.shares;
      }
      compAmounts[index] = magnitude * sign;
      compShares[index] = shares.map(s => s * sign);
    }
  }

  const totals = itemTotals.map((v, i) => compShares.reduce((a, s) => a + s[i], v));
  const negative = positionsBelowZero(totals);
  if (negative.length > 0) {
    return err({code: 'NEGATIVE_TOTAL', participants: negative});
  }
  const grandTotal = totals.reduce((a, t) => a + t, 0n);
  if (grandTotal * q > BigInt(MAX_AMOUNT_MINOR)) {
    return err({code: 'BILL_TOO_LARGE'});
  }
  // Every value below is bounded by the checks above, so Number() is exact.
  const minor = (v: bigint) => Number(v * q);
  return ok({
    itemShares: itemShares.map(s => s.map(minor)),
    components: compAmounts.map((amount, k) => ({
      amount: minor(amount),
      shares: compShares[k].map(minor),
    })),
    totals: totals.map(minor),
    grandTotal: minor(grandTotal),
    remainderMinor: remainder.map(minor),
  });
}

const positionsBelowZero = (values: readonly bigint[]) =>
  values.flatMap((v, i) => (v < 0n ? [i] : []));
