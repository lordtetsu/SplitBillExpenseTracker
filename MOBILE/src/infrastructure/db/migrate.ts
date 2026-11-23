import type { DbOpenResult } from '../../application/ports/persistence';
import type { Migration } from './migrations';

export type SqlValue = string | number | null;
export interface SqlResult {
  rows: Array<Record<string, unknown>>;
  rowsAffected?: number;
}
/** S1: values only ever go through `?` parameters; SQL text is constant. */
export interface SqlExec {
  execute(sql: string, params?: SqlValue[]): Promise<SqlResult>;
}
export interface SqlTx extends SqlExec {
  /** Bulk path: one prepared statement bound once per row, inside the open transaction. */
  executeMany(sql: string, rows: readonly SqlValue[][]): Promise<void>;
}
export interface SqlDb extends SqlExec {
  transaction(fn: (tx: SqlTx) => Promise<void>): Promise<void>;
  close(): void;
}

/**
 * Forward-only runner on PRAGMA user_version. Each migration and its version bump commit in one
 * transaction, so a crash leaves the DB at the previous version. A DB newer than the app is refused.
 */
export async function migrate(
  db: SqlDb,
  migrations: readonly Migration[],
): Promise<DbOpenResult<number[]>> {
  migrations.forEach((m, i) => {
    if (m.version !== i + 1) {
      throw new Error(`MIGRATIONS_NOT_CONTIGUOUS at index ${i}`);
    }
  });
  const supported = migrations.length;
  const found = Number(
    (await db.execute('PRAGMA user_version')).rows[0]?.user_version ?? 0,
  );
  if (found > supported) {
    return {
      ok: false,
      error: { code: 'DB_SCHEMA_TOO_NEW', found, supported },
    };
  }
  const applied: number[] = [];
  for (const m of migrations.slice(found)) {
    await db.transaction(async tx => {
      for (const sql of m.statements) {
        await tx.execute(sql);
      }
      await tx.execute(`PRAGMA user_version = ${m.version}`);
    });
    applied.push(m.version);
  }
  return { ok: true, value: applied };
}
