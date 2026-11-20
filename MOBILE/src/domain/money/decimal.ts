// Locale-aware parsing and formatting of amounts and percentages (ST-EXP-01, B1, B5, A9, PF-*).
// Own implementation on digit strings + bigint, not Intl.NumberFormat: Hermes' Intl is backed by
// the Android platform ICU and differs across SDK levels, and Intl.NumberFormat on a JS number
// cannot represent C-3 totals above 2^53 exactly. Output here is byte-identical on every device.
import {CurrencyMeta, IsoExponent} from './currency';
import {maxAmountMinor} from './amount';
import {Result, err, ok} from '../shared/result';

export interface NumberSymbols {
  readonly group: string;
  readonly decimal: string;
}

// shortcut: only en and id are mapped (PF vectors); MO-005 adds the other launch formatting locales.
const SYMBOLS: Readonly<Record<string, NumberSymbols>> = {
  en: {group: ',', decimal: '.'},
  id: {group: '.', decimal: ','},
};

/** Separators for a BCP 47 formatting locale, or undefined if not supported yet. */
export function numberSymbolsFor(formatLocale: string): NumberSymbols | undefined {
  return SYMBOLS[formatLocale.toLowerCase().split(/[-_]/)[0]];
}

export type ParseError =
  | {code: 'PARSE_EMPTY'}
  | {code: 'PARSE_SIGN_NOT_ALLOWED'}
  | {code: 'PARSE_INVALID'}
  | {code: 'PARSE_TOO_MANY_FRACTION_DIGITS'}
  | {code: 'AMOUNT_ZERO'}
  | {code: 'AMOUNT_TOO_LARGE'}
  | {code: 'PERCENT_OUT_OF_RANGE'};

/** Parses to an integer scaled by 10^scale. More than maxFraction digits is rejected, never rounded. */
function parseScaled(
  input: string,
  symbols: NumberSymbols,
  maxFraction: number,
  scale: number,
): Result<bigint, ParseError> {
  const s = input.trim();
  if (s === '') {
    return err({code: 'PARSE_EMPTY'});
  }
  if (s[0] === '+' || s[0] === '-') {
    return err({code: 'PARSE_SIGN_NOT_ALLOWED'});
  }
  const parts = s.split(symbols.decimal);
  if (parts.length > 2 || (parts.length === 2 && parts[1] === '')) {
    return err({code: 'PARSE_INVALID'});
  }
  const [intPart, frac = ''] = parts;
  const groups = intPart.split(symbols.group);
  const groupingOk =
    groups.length === 1 ||
    (/^\d{1,3}$/.test(groups[0]) && groups.slice(1).every(g => /^\d{3}$/.test(g)));
  const digits = groups.join('');
  if (!groupingOk || !/^\d+$/.test(digits) || !/^\d*$/.test(frac)) {
    return err({code: 'PARSE_INVALID'});
  }
  if (frac.length > maxFraction) {
    return err({code: 'PARSE_TOO_MANY_FRACTION_DIGITS'});
  }
  return ok(BigInt(digits) * 10n ** BigInt(scale) + BigInt(frac.padEnd(scale, '0') || '0'));
}

/** User input -> stored ISO amount_minor. PF-07: zero is rejected unless allowZero (A15 zero-price item). */
export function parseAmount(
  input: string,
  symbols: NumberSymbols,
  currency: CurrencyMeta,
  options: {allowZero?: boolean} = {},
): Result<number, ParseError> {
  const parsed = parseScaled(input, symbols, currency.appDigits, currency.isoExponent);
  if (!parsed.ok) {
    return parsed;
  }
  if (parsed.value > BigInt(maxAmountMinor(currency))) {
    return err({code: 'AMOUNT_TOO_LARGE'});
  }
  if (parsed.value === 0n && !options.allowZero) {
    return err({code: 'AMOUNT_ZERO'});
  }
  return ok(Number(parsed.value));
}

/** "33,33" / "33.33" -> 3333 basis points (B5: max 2 decimals, 0.00-100.00 %). */
export function parsePercentBp(input: string, symbols: NumberSymbols): Result<number, ParseError> {
  const parsed = parseScaled(input, symbols, 2, 2);
  if (!parsed.ok) {
    return parsed;
  }
  return parsed.value > 10000n ? err({code: 'PERCENT_OUT_OF_RANGE'}) : ok(Number(parsed.value));
}

/**
 * Formats ISO minor units with appDigits fraction digits (number part only, no currency affix).
 * Pass the row's stored isoExponent/appDigits (C-1b), not today's registry. Accepts bigint totals (C-3).
 */
export function formatMinor(
  minor: number | bigint,
  digits: {readonly isoExponent: IsoExponent; readonly appDigits: number},
  symbols: NumberSymbols,
): string {
  let v = BigInt(minor);
  const negative = v < 0n;
  if (negative) {
    v = -v;
  }
  const q = 10n ** BigInt(digits.isoExponent - digits.appDigits);
  if (v % q !== 0n) {
    throw new RangeError('formatMinor: amount is not a whole number of display units');
  }
  const s = (v / q).toString().padStart(digits.appDigits + 1, '0');
  const cut = s.length - digits.appDigits;
  const intPart = s.slice(0, cut).replace(/\B(?=(\d{3})+(?!\d))/g, symbols.group);
  return (negative ? '-' : '') + intPart + (digits.appDigits > 0 ? symbols.decimal + s.slice(cut) : '');
}
