import type {
  Clock,
  IdGenerator,
  TxScope,
} from '../../../application/ports/persistence';
import type { UpdateError } from '../../../application/ports/repositories';
import type { IsoExponent, MoneyMeta } from '../../../domain/money/currency';
import type { EntityId } from '../../../domain/shared/entityId';
import { err, ok, type Result } from '../../../domain/shared/result';
import type { SqlExec, SqlValue } from '../migrate';

export type Row = Record<string, unknown>;

export interface RepoDeps {
  /** Connection for reads outside a unit of work. */
  db: SqlExec;
  ids: IdGenerator;
  clock: Clock;
}

/** Every entity type is at schema_version 1 in migration 001/002 (C2). */
export const SCHEMA_VERSION = 1;

export const idOf = (v: unknown) => v as EntityId;
export const numOrNull = (v: unknown) => (v == null ? null : Number(v));

export const moneyOf = (r: Row): MoneyMeta => ({
  currency: String(r.currency),
  isoExponent: Number(r.iso_exponent) as IsoExponent,
  appDigits: Number(r.app_digits),
});

export const moneyParams = (m: MoneyMeta): SqlValue[] => [
  m.currency,
  m.isoExponent,
  m.appDigits,
];

/**
 * Optimistic update result: one row changed → ok. Otherwise tell a missing/tombstoned row from a
 * stale rev. `liveSql` selects the live row by id.
 */
export async function guarded(
  sql: SqlExec,
  changed: number | undefined,
  liveSql: string,
  id: EntityId,
): Promise<Result<void, UpdateError>> {
  if (changed === 1) {
    return ok(undefined);
  }
  const live = (await sql.execute(liveSql, [id])).rows.length > 0;
  return err(live ? { code: 'REV_CONFLICT' } : { code: 'NOT_FOUND' });
}

/** C7: every syncable write hands its op to the unit (a no-op in v1.0). */
export function enqueue(
  tx: TxScope,
  ids: IdGenerator,
  entityType: string,
  entityId: EntityId,
  kind: 'upsert' | 'tombstone' | 'append',
  newRev: number,
) {
  tx.enqueue({
    opId: ids.newId(),
    entityType,
    entityId,
    kind,
    baseRev: newRev - 1,
    newRev,
  });
}
