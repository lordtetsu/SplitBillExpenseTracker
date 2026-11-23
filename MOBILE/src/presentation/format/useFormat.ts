import {useCallback, useMemo} from 'react';
import type {MoneyMeta} from '../../domain/money/currency';
import {getCurrency} from '../../domain/money/currency';
import {numberSymbolsFor, type NumberSymbols} from '../../domain/money/decimal';
import type {LocalDate} from '../../domain/shared/sync';
import {useI18n} from '../i18n';
import {useSession} from '../session';
import {defaultWeekStart, deviceTimeZone, formatLocalDate, todayIn} from './dates';
import {formatMoney, type MoneyDigits} from './money';

/** v1.0 format locales (decimal.ts maps en and id; MO-005 adds the rest). */
export const FORMAT_LOCALES = ['en-US', 'id-ID'] as const;

export const formatLocaleFor = (pref: string | null, language: string) =>
  pref ?? (language === 'id' ? 'id-ID' : 'en-US');

export const symbolsFor = (locale: string): NumberSymbols =>
  numberSymbolsFor(locale) ?? (numberSymbolsFor('en') as NumberSymbols);

/** Row money (stored digits, C-1b) or a currency code (totals: today's registry digits). */
export function digitsOf(m: MoneyMeta | string): MoneyDigits {
  if (typeof m !== 'string') {
    return {code: m.currency, isoExponent: m.isoExponent, appDigits: m.appDigits};
  }
  const c = getCurrency(m);
  return c ? {code: c.code, isoExponent: c.isoExponent, appDigits: c.appDigits} : {code: m, isoExponent: 2, appDigits: 2};
}

/** Effective format locale, separators, zone and week start from the saved preferences. */
export function useFormat() {
  const {prefs, services} = useSession();
  const {language} = useI18n();
  const locale = formatLocaleFor(prefs.formatLocale, language);
  const timeZone = prefs.timeZone ?? deviceTimeZone();
  const weekStart = prefs.weekStart ?? defaultWeekStart(locale);
  const symbols = useMemo(() => symbolsFor(locale), [locale]);
  const money = useCallback(
    (minor: number | bigint, m: MoneyMeta | string, sign: 'auto' | 'exceptZero' = 'auto') =>
      formatMoney(minor, digitsOf(m), symbols, sign),
    [symbols],
  );
  const date = useCallback((d: LocalDate) => formatLocalDate(d, locale), [locale]);
  const today = useCallback(() => todayIn(timeZone, services.clock.nowMs()), [timeZone, services]);
  return {locale, symbols, timeZone, weekStart, money, date, today};
}
