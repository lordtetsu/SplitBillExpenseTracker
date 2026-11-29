import type { EntityId } from '../../domain/shared/entityId';

/** Typed DB open failures (ADR-MO-004). Presentation maps `code` to the explicit reset screen. */
export type DbOpenError =
  | { code: 'DB_KEY_MISSING' } // DB file exists, key material gone (e.g. Keystore alias deleted)
  | { code: 'DB_KEY_INVALID' } // key material present but cannot unwrap, or the DB rejects the key
  | { code: 'DB_SCHEMA_TOO_NEW'; found: number; supported: number } // forward-only: no downgrade
  // Retryable: unknown driver errors and transient Keystore errors (native KEYSTORE_FAILED, K1).
  // Never routes to the reset screen.
  | { code: 'DB_OPEN_FAILED' };

export type DbOpenResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: DbOpenError };

/** v1.3 outbox op shape (REVIEW-ADR-MO-002 S1). v1.0 adapter drops it (C7). */
export interface OutboxOp {
  opId: EntityId;
  entityType: string;
  entityId: EntityId;
  kind: 'upsert' | 'tombstone' | 'append';
  baseRev: number;
  newRev: number;
}

/** Opaque transaction handle; only infrastructure repositories can use it for SQL (C6). */
export interface TxScope {
  enqueue(op: OutboxOp): void;
}

export interface UnitOfWork {
  /** One atomic transaction for a financial mutation and its outbox op (AGENTS.md). */
  run<T>(work: (tx: TxScope) => Promise<T>): Promise<T>;
  /** Called after each commit with the tables it wrote (feeds useLiveQuery). Returns unsubscribe. */
  subscribe(listener: (tables: ReadonlySet<string>) => void): () => void;
}

export interface IdGenerator {
  newId(): EntityId;
}

export interface Clock {
  /** UTC epoch milliseconds. */
  nowMs(): number;
}

/** Delete-all data: closes the DB, then wipes in the order DB → files → wrapped key → Keystore alias. */
export interface VaultLifecycle {
  wipeAll(): Promise<void>;
}
