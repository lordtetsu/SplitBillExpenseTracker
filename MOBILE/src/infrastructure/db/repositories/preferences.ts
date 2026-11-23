import type {
  Preferences,
  PreferencesRepository,
} from '../../../application/ports/repositories';
import { readSql, writeSql } from '../sqlUnitOfWork';
import { numOrNull, type RepoDeps } from './common';

const SELECT =
  'SELECT base_currency, r8_acknowledged_at, onboarded_at FROM preferences WHERE slot = 1';

const EMPTY: Preferences = {
  baseCurrency: null,
  r8AcknowledgedAt: null,
  onboardedAt: null,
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
          baseCurrency: r.base_currency == null ? null : String(r.base_currency),
          r8AcknowledgedAt: numOrNull(r.r8_acknowledged_at),
          onboardedAt: numOrNull(r.onboarded_at),
        }
      : EMPTY;
  };
  return {
    get,
    async update(tx, patch) {
      const next = { ...(await get(tx)), ...patch };
      await writeSql(tx, 'preferences').execute(
        `INSERT INTO preferences (slot, base_currency, r8_acknowledged_at, onboarded_at, updated_at)
         VALUES (1, ?, ?, ?, ?)
         ON CONFLICT (slot) DO UPDATE SET base_currency = excluded.base_currency,
           r8_acknowledged_at = excluded.r8_acknowledged_at, onboarded_at = excluded.onboarded_at,
           updated_at = excluded.updated_at`,
        [next.baseCurrency, next.r8AcknowledgedAt, next.onboardedAt, clock.nowMs()],
      );
      return next;
    },
  };
}
