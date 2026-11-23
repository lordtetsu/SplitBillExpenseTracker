/**
 * Shared node:sqlite harness (Node >= 22.13, no new dependency): an in-memory SqlDb with op-sqlite's
 * transaction semantics, opened through the real openLedgerDb + shipped migrations.
 */
import type { SqlDb, SqlValue } from '../../src/infrastructure/db/migrate';
import { openLedgerDb } from '../../src/infrastructure/db/openLedgerDb';
import { makeSqlRepositories } from '../../src/infrastructure/db/repositories';
import { makeIdGenerator, SqlUnitOfWork } from '../../src/infrastructure/db/sqlUnitOfWork';

type Stmt = {
  columns(): unknown[];
  all(...p: SqlValue[]): Record<string, unknown>[];
  run(...p: SqlValue[]): { changes: number | bigint };
};
type NodeSqlite = {
  DatabaseSync: new (path: string) => { prepare(sql: string): Stmt; exec(sql: string): void; close(): void };
};
declare const process: { getBuiltinModule?: (m: string) => unknown };
const sqlite = process.getBuiltinModule?.('node:sqlite') as NodeSqlite | undefined;
export const { randomUUID } = process.getBuiltinModule?.('node:crypto') as { randomUUID(): string };

export function memoryDb(): SqlDb {
  if (!sqlite) {
    throw new Error('These tests need Node >= 22.13 (MOBILE/.nvmrc) for node:sqlite');
  }
  const d = new sqlite.DatabaseSync(':memory:');
  const execute = async (sql: string, params: SqlValue[] = []) => {
    const st = d.prepare(sql);
    return st.columns().length > 0
      ? { rows: st.all(...params) }
      : { rows: [], rowsAffected: Number(st.run(...params).changes) };
  };
  return {
    execute,
    async transaction(fn) {
      d.exec('BEGIN');
      try {
        await fn({
          execute,
          async executeMany(sql, rows) {
            const st = d.prepare(sql);
            rows.forEach(r => st.run(...r));
          },
        });
        d.exec('COMMIT');
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
    close: () => d.close(),
  };
}

/** Fully migrated ledger with real repositories and unit of work; `raw` skips openLedgerDb. */
export async function setupLedger(raw: SqlDb = memoryDb()) {
  const opened = await openLedgerDb({
    vault: {
      dbFileName: () => 'ledger.db',
      loadDbKey: async () => "x'00'",
      wipeVault: async () => {},
      randomUuid: randomUUID,
    },
    openDb: () => raw,
  });
  if (!opened.ok) {
    throw new Error(opened.error.code);
  }
  const db = opened.value;
  let t = 1_700_000_000_000;
  const ids = makeIdGenerator(randomUUID);
  const clock = { nowMs: () => ++t };
  const repos = makeSqlRepositories({ db, ids, clock });
  const uow = new SqlUnitOfWork(db);
  const count = async (table: string) =>
    Number((await db.execute('SELECT count(*) AS n FROM ' + table)).rows[0].n);
  return { db, ids, clock, repos, uow, count };
}
export type Ledger = Awaited<ReturnType<typeof setupLedger>>;

/** Composition-root stand-in backed by the real repositories (UI tests without op-sqlite). */
export async function sqliteServices(prefs: Partial<import('../../src/application/ports/repositories').Preferences> = {}) {
  const l = await setupLedger();
  await l.uow.run(tx => l.repos.preferences.update(tx, prefs));
  return { ...l, close: () => {} };
}
