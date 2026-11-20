// Largest-remainder allocation (PRD §6.4, MONEY_RULES B2/B3, C-2). Exact bigint arithmetic (GV-15).

export interface Allocation {
  readonly shares: bigint[];
  /** extra[i] is true when i received one unit above its floor share. */
  readonly extra: boolean[];
}

/**
 * Splits a non-negative total by non-negative weights. Units left after the floor shares go to the
 * largest remainders; equal remainders are ordered by tieKey (lexicographic, lower wins).
 * Callers validate first: total < 0 or a zero weight sum is a programming error and throws.
 */
export function largestRemainder(
  total: bigint,
  weights: readonly bigint[],
  tieKey: (i: number) => readonly number[] = i => [i],
): Allocation {
  const sum = weights.reduce((a, w) => a + w, 0n);
  if (total < 0n || sum <= 0n || weights.some(w => w < 0n)) {
    throw new RangeError('largestRemainder: invalid total or weights');
  }
  const shares = weights.map(w => (total * w) / sum);
  const rem = weights.map(w => (total * w) % sum);
  const extra = weights.map(() => false);
  let left = total - shares.reduce((a, s) => a + s, 0n);
  const order = weights
    .map((_, i) => i)
    .filter(i => weights[i] > 0n)
    .sort((a, b) => (rem[a] !== rem[b] ? (rem[a] > rem[b] ? -1 : 1) : compareKeys(tieKey(a), tieKey(b))));
  for (const i of order) {
    if (left === 0n) {
      break;
    }
    shares[i] += 1n;
    extra[i] = true;
    left -= 1n;
  }
  return {shares, extra};
}

function compareKeys(a: readonly number[], b: readonly number[]): number {
  for (let k = 0; k < a.length; k++) {
    if (a[k] !== b[k]) {
      return a[k] - b[k];
    }
  }
  return 0;
}

/** B4: basis × rate (basis points), rounded half-up once. basis >= 0. */
export function percentHalfUp(basis: bigint, bp: number): bigint {
  return (basis * BigInt(bp) + 5000n) / 10000n;
}
