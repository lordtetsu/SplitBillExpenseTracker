import {CurrencyMeta} from './currency';
import {Result, err, ok} from '../shared/result';

export const CALCULATION_VERSION = 1;
export const ROUNDING_POLICY_ID = 'LR-POS-BAL-1';

/** GV-15: limit for any single entered/stored amount and a bill grand total (ISO minor units). */
export const MAX_AMOUNT_MINOR = 999_999_999_999_999;

export type AmountError =
  | {code: 'AMOUNT_NOT_INTEGER'}
  | {code: 'AMOUNT_NEGATIVE'}
  | {code: 'AMOUNT_TOO_LARGE'}
  | {code: 'AMOUNT_NOT_WHOLE_QUANTUM'};

/** C-1: the largest whole number of quanta <= MAX_AMOUNT_MINOR (IDR 999,999,999,999,900). */
export function maxAmountMinor(currency: CurrencyMeta): number {
  return MAX_AMOUNT_MINOR - (MAX_AMOUNT_MINOR % currency.quantum);
}

/** Validates a non-negative stored amount (entered amount, item gross, payment, grand total). */
export function validateAmountMinor(minor: number, currency: CurrencyMeta): Result<number, AmountError> {
  if (!Number.isSafeInteger(minor)) {
    return err({code: 'AMOUNT_NOT_INTEGER'});
  }
  if (minor < 0) {
    return err({code: 'AMOUNT_NEGATIVE'});
  }
  if (minor > maxAmountMinor(currency)) {
    return err({code: 'AMOUNT_TOO_LARGE'});
  }
  if (minor % currency.quantum !== 0) {
    return err({code: 'AMOUNT_NOT_WHOLE_QUANTUM'});
  }
  return ok(minor);
}

/** C-3: totals across rows are unbounded and exact, so they are bigint and never rejected. */
export function sumMinor(values: Iterable<number | bigint>): bigint {
  let total = 0n;
  for (const v of values) {
    total += BigInt(v);
  }
  return total;
}
