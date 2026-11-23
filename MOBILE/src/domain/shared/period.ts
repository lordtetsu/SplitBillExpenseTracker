// Calendar periods on stored local dates (B8, ST-EXP-04). Pure Y-M-D arithmetic through Date.UTC, so
// the device time zone never shifts a date.
import {isLocalDate, type LocalDate} from './sync';

export interface DateRange {
  /** Inclusive. */
  readonly from: LocalDate;
  readonly to: LocalDate;
}

export type PeriodKind = 'week' | 'month';

const DAY = 86_400_000;
const toMs = (d: LocalDate) => Date.UTC(Number(d.slice(0, 4)), Number(d.slice(5, 7)) - 1, Number(d.slice(8, 10)));
const fromMs = (ms: number): LocalDate => new Date(ms).toISOString().slice(0, 10);

export function addDays(d: LocalDate, days: number): LocalDate {
  return fromMs(toMs(d) + days * DAY);
}

/** ISO weekday of a local date: 1 = Monday .. 7 = Sunday. */
export function isoWeekday(d: LocalDate): number {
  return ((new Date(toMs(d)).getUTCDay() + 6) % 7) + 1;
}

export function monthOf(d: LocalDate): DateRange {
  const [y, m] = [Number(d.slice(0, 4)), Number(d.slice(5, 7))];
  return {from: `${d.slice(0, 7)}-01`, to: fromMs(Date.UTC(y, m, 0))};
}

/** The week containing d that starts on weekStart (ISO 1..7, ST-ONB-02 week-start preference). */
export function weekOf(d: LocalDate, weekStart: number): DateRange {
  const back = (isoWeekday(d) - weekStart + 7) % 7;
  const from = addDays(d, -back);
  return {from, to: addDays(from, 6)};
}

export function periodOf(kind: PeriodKind, d: LocalDate, weekStart: number): DateRange {
  return kind === 'week' ? weekOf(d, weekStart) : monthOf(d);
}

/** The previous (-1) or next (+1) period of the same kind. */
export function shiftPeriod(kind: PeriodKind, r: DateRange, step: -1 | 1, weekStart: number): DateRange {
  return step < 0 ? periodOf(kind, addDays(r.from, -1), weekStart) : periodOf(kind, addDays(r.to, 1), weekStart);
}

/** A valid inclusive range, or null (from > to or not a date). */
export function rangeOf(from: string, to: string): DateRange | null {
  return isLocalDate(from) && isLocalDate(to) && from <= to ? {from, to} : null;
}

/** Every stored row (open-ended list: Home recent, Transactions without a date filter). */
export const ALL_DATES: DateRange = {from: '0000-01-01', to: '9999-12-31'};
