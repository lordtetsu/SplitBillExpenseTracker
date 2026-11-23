import {IsoExponent} from '../../domain/money/currency';
import {NumberSymbols, formatMinor} from '../../domain/money/decimal';

export interface MoneyDigits {
  readonly code: string;
  readonly isoExponent: IsoExponent;
  readonly appDigits: number;
}

/**
 * Display string "IDR 12.500" / "USD -12.50" / "IDR +12.500" (README §2 money baseline).
 * Number and sign come from the domain formatter; this only adds the code and the explicit plus.
 */
export function formatMoney(
  minor: number | bigint,
  money: MoneyDigits,
  symbols: NumberSymbols,
  signDisplay: 'auto' | 'exceptZero' = 'auto',
): string {
  const n = formatMinor(minor, money, symbols);
  const plus = signDisplay === 'exceptZero' && BigInt(minor) > 0n ? '+' : '';
  return `${money.code} ${plus}${n}`;
}
