import type {
  DbOpenError,
  DbOpenResult,
} from '../../application/ports/persistence';
import { mapVaultError, type VaultNative } from '../security/vault';
import { migrate, type SqlDb } from './migrate';
import { MIGRATIONS } from './migrations';

export interface OpenLedgerDeps {
  vault: VaultNative;
  /** op-sqlite `open`, injected so this module stays testable without the native driver. */
  openDb: (options: { name: string; encryptionKey: string }) => SqlDb;
}

const SQLITE_NOTADB = 26;

function isNotADb(e: unknown): boolean {
  const err = e as { code?: unknown; message?: unknown };
  return (
    err?.code === SQLITE_NOTADB ||
    /not a database/i.test(String(err?.message ?? ''))
  );
}

const fail = (error: DbOpenError): DbOpenResult<never> => ({
  ok: false,
  error,
});

/** Opens the SQLCipher ledger. Never creates a new key over an existing DB; key errors are typed. */
export async function openLedgerDb({
  vault,
  openDb,
}: OpenLedgerDeps): Promise<DbOpenResult<SqlDb>> {
  let key: string;
  try {
    key = await vault.loadDbKey();
  } catch (e) {
    return fail(mapVaultError(e));
  }

  let db: SqlDb;
  try {
    db = openDb({ name: vault.dbFileName(), encryptionKey: key });
  } catch {
    return fail({ code: 'DB_OPEN_FAILED' });
  }

  try {
    // SQLCipher checks the key lazily: the first read fails with SQLITE_NOTADB on a wrong key.
    await db.execute('SELECT count(*) AS n FROM sqlite_master');
  } catch (e) {
    db.close();
    return fail(
      isNotADb(e) ? { code: 'DB_KEY_INVALID' } : { code: 'DB_OPEN_FAILED' },
    );
  }

  try {
    // HO-0207: a DB newer than this build is refused before anything that could write to it
    // (journal_mode = WAL rewrites the header and creates -wal/-shm files).
    const found = Number((await db.execute('PRAGMA user_version')).rows[0]?.user_version ?? 0);
    if (found > MIGRATIONS.length) {
      db.close();
      return fail({ code: 'DB_SCHEMA_TOO_NEW', found, supported: MIGRATIONS.length });
    }
    await db.execute('PRAGMA foreign_keys = ON');
    await db.execute('PRAGMA journal_mode = WAL');
    const migrated = await migrate(db, MIGRATIONS);
    if (!migrated.ok) {
      db.close();
      return migrated;
    }
  } catch {
    db.close();
    return fail({ code: 'DB_OPEN_FAILED' });
  }
  return { ok: true, value: db };
}
