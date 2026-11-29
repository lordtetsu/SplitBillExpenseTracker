import type {EntityId} from './entityId';

/** ADR-MO-002 Decision 9 C2: every syncable row. Times are UTC epoch milliseconds. */
export interface SyncMeta {
  readonly id: EntityId;
  /** Sync concurrency token (starts at 1, +1 per local mutation). Not the bill revision (C3). */
  readonly rev: number;
  readonly createdAt: number;
  readonly updatedAt: number;
}

/** C4: mutable entities are soft-deleted; reads hide tombstones by default. */
export interface Tombstoned {
  readonly deletedAt: number | null;
}

/** Local calendar date YYYY-MM-DD, stored as entered (never shifted by the device timezone). */
export type LocalDate = string;

export function isLocalDate(value: string): value is LocalDate {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) {
    return false;
  }
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const days = [31, y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= days[mo - 1];
}

/**
 * IANA zone name ("Asia/Jakarta", "America/Argentina/Buenos_Aires") or "UTC" (BE-006 S on occurred_tz).
 * Shape check only, deterministic on every engine; it is permanent on immutable rows.
 */
export function isTimeZoneName(value: string): boolean {
  return value === 'UTC' || /^[A-Za-z][A-Za-z_-]*(\/[A-Za-z0-9_+-]+){1,2}$/.test(value);
}
