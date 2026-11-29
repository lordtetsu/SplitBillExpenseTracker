import type {
  Preferences,
  PreferencesRepository,
} from '../../../application/ports/repositories';
import { readSql, writeSql } from '../sqlUnitOfWork';
import { numOrNull, type RepoDeps } from './common';

const SELECT = `SELECT base_currency, r8_acknowledged_at, onboarded_at, language, format_locale, time_zone,
  week_start FROM preferences WHERE slot = 1`;
const str = (v: unknown) => (v == null ? null : String(v));

const EMPTY: Preferences = {
  baseCurrency: null,
  r8AcknowledgedAt: null,
  onboardedAt: null,
  language: null,
  formatLocale: null,
  timeZone: null,
  weekStart: null,
};

/** One device-local row (MO-013); the table CHECKs reject an onboarded row without currency/ack. */
export function makePreferencesRepository({
  db,
  clock,
}: Omit<RepoDeps, 'ids'>): PreferencesRepository {
  const get: PreferencesRepository['get'] = async tx => {
    const r = (await readSql(db, tx).execute(SELECT)).rows[0];
    return r
      ? {
          baseCurrency: str(r.base_currency),
          r8AcknowledgedAt: numOrNull(r.r8_acknowledged_at),
          onboardedAt: numOrNull(r.onboarded_at),
          language: str(r.language),
          formatLocale: str(r.format_locale),
          timeZone: str(r.time_zone),
          weekStart: numOrNull(r.week_start),
        }
      : EMPTY;
  };
  return {
    get,
    async update(tx, patch) {
      const next = { ...(await get(tx)), ...patch };
      await writeSql(tx, 'preferences').execute(
        `INSERT INTO preferences (slot, base_currency, r8_acknowledged_at, onboarded_at, language,
           format_locale, time_zone, week_start, updated_at)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (slot) DO UPDATE SET base_currency = excluded.base_currency,
           r8_acknowledged_at = excluded.r8_acknowledged_at, onboarded_at = excluded.onboarded_at,
           language = excluded.language, format_locale = excluded.format_locale,
           time_zone = excluded.time_zone, week_start = excluded.week_start,
           updated_at = excluded.updated_at`,
        [
          next.baseCurrency,
          next.r8AcknowledgedAt,
          next.onboardedAt,
          next.language,
          next.formatLocale,
          next.timeZone,
          next.weekStart,
          clock.nowMs(),
        ],
      );
      return next;
    },
  };
}
