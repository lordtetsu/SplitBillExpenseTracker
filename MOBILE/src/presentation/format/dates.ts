// Local-date helpers for presentation (B8, ST-ONB-02). Intl is used only for labels and "today";
// stored dates are never derived from it beyond the moment of entry.
import {isLocalDate, type LocalDate} from '../../domain/shared/sync';

/** The phone's IANA zone (falls back to UTC if the engine cannot tell). */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** True when the engine accepts `tz` as a time zone. */
export function isSupportedTimeZone(tz: string): boolean {
  try {
    return new Intl.DateTimeFormat('en-US', {timeZone: tz}).resolvedOptions().timeZone.length > 0;
  } catch {
    return false;
  }
}

/** "Today" in the preferred zone at the moment of entry (EXP §1, G-7). */
export function todayIn(timeZone: string, nowMs: number): LocalDate {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(nowMs));
    const part = (type: string) => parts.find(p => p.type === type)?.value ?? '';
    const d = `${part('year')}-${part('month')}-${part('day')}`;
    if (isLocalDate(d)) {
      return d;
    }
  } catch {
    // Engine without zone support: fall through to the device's own calendar date.
  }
  const n = new Date(nowMs);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}

const utcNoon = (d: LocalDate) =>
  new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)), 12));

/** Stored local date in the format locale; formatted in UTC so the date never shifts. */
export function formatLocalDate(d: LocalDate, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'}).format(
      utcNoon(d),
    );
  } catch {
    return d;
  }
}

/** Weekday name for ISO 1 (Monday) .. 7 (Sunday). 2024-01-01 was a Monday. */
export function weekdayName(iso: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {weekday: 'long', timeZone: 'UTC'}).format(
      utcNoon(`2024-01-0${iso}`),
    );
  } catch {
    return String(iso);
  }
}

/** Locale default week start: Sunday for en-US, Monday otherwise (CLDR firstDay for v1.0 locales). */
export function defaultWeekStart(formatLocale: string): number {
  return /^en(-US)?$/i.test(formatLocale) ? 7 : 1;
}
