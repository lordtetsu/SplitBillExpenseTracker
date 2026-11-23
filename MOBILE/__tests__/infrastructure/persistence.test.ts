import { migrate, type SqlDb } from '../../src/infrastructure/db/migrate';
import {
  MIGRATIONS,
  type Migration,
} from '../../src/infrastructure/db/migrations';
import { openLedgerDb } from '../../src/infrastructure/db/openLedgerDb';
import {
  makeIdGenerator,
  SqlUnitOfWork,
  sqlOf,
} from '../../src/infrastructure/db/sqlUnitOfWork';
import {
  makeVaultLifecycle,
  mapVaultError,
  type VaultNative,
} from '../../src/infrastructure/security/vault';

/** Fake driver: records SQL, tracks user_version, applies statements only on commit. */
function fakeDb(
  opts: {
    userVersion?: number;
    failOn?: RegExp;
    firstReadError?: unknown;
  } = {},
) {
  let userVersion = opts.userVersion ?? 0;
  const committed: string[] = [];
  let closed = false;
  let reads = 0;
  const run = async (sql: string, sink: string[]) => {
    if (opts.failOn?.test(sql)) {
      throw new Error('boom');
    }
    if (/sqlite_master/.test(sql) && reads++ === 0 && opts.firstReadError) {
      throw opts.firstReadError;
    }
    const set = sql.match(/PRAGMA user_version = (\d+)/);
    if (sql === 'PRAGMA user_version') {
      return { rows: [{ user_version: userVersion }] };
    }
    sink.push(sql);
    if (set) {
      sink.push(`__uv:${set[1]}`);
    }
    return { rows: [] };
  };
  const db: SqlDb = {
    execute: sql => run(sql, committed),
    async transaction(fn) {
      const pending: string[] = [];
      await fn({
        execute: sql => run(sql, pending),
        executeMany: async sql => {
          pending.push(sql);
        },
      });
      for (const s of pending) {
        const uv = s.match(/^__uv:(\d+)$/);
        if (uv) {
          userVersion = Number(uv[1]);
        } else {
          committed.push(s);
        }
      }
    },
    close: () => {
      closed = true;
    },
  };
  return {
    db,
    committed,
    get userVersion() {
      return userVersion;
    },
    get closed() {
      return closed;
    },
  };
}

const two: Migration[] = [
  { version: 1, name: 'a', statements: ['CREATE TABLE a (x)'] },
  { version: 2, name: 'b', statements: ['CREATE TABLE b (x)'] },
];

describe('migrate (forward-only)', () => {
  it('applies pending migrations in order, each with its version bump', async () => {
    const f = fakeDb();
    expect(await migrate(f.db, two)).toEqual({ ok: true, value: [1, 2] });
    expect(f.userVersion).toBe(2);
    expect(f.committed.filter(s => s.startsWith('CREATE'))).toEqual([
      'CREATE TABLE a (x)',
      'CREATE TABLE b (x)',
    ]);
  });

  it('runs only the migrations newer than user_version (v1 → v2)', async () => {
    const f = fakeDb({ userVersion: 1 });
    expect(await migrate(f.db, two)).toEqual({ ok: true, value: [2] });
    expect(f.committed.some(s => s.includes('TABLE a'))).toBe(false);
  });

  it('refuses a DB newer than the app (no downgrade)', async () => {
    const f = fakeDb({ userVersion: 3 });
    expect(await migrate(f.db, two)).toEqual({
      ok: false,
      error: { code: 'DB_SCHEMA_TOO_NEW', found: 3, supported: 2 },
    });
  });

  it('leaves user_version unchanged when a migration fails', async () => {
    const f = fakeDb({ userVersion: 1, failOn: /TABLE b/ });
    await expect(migrate(f.db, two)).rejects.toThrow('boom');
    expect(f.userVersion).toBe(1);
  });

  it('rejects a non-contiguous migration list', async () => {
    await expect(migrate(fakeDb().db, [two[1]])).rejects.toThrow(
      'MIGRATIONS_NOT_CONTIGUOUS',
    );
  });

  it('ships a contiguous list whose schema has no REAL money columns', () => {
    MIGRATIONS.forEach((m, i) => expect(m.version).toBe(i + 1));
    const sql = MIGRATIONS.flatMap(m => m.statements).join('\n');
    expect(sql).not.toMatch(/\bREAL\b|\bFLOAT\b|\bDOUBLE\b/i);
    expect(sql).toMatch(
      /person_single_self ON person \(is_self\) WHERE is_self = 1 AND deleted_at IS NULL/,
    );
    // K3: participants reference person_id and store no name.
    const participant = MIGRATIONS[0].statements.find(s =>
      s.startsWith('CREATE TABLE bill_participant'),
    );
    expect(participant).toMatch(/person_id TEXT NOT NULL REFERENCES person/);
    expect(participant).not.toMatch(/name/);
  });
});

const vault = (over: Partial<VaultNative> = {}): VaultNative => ({
  dbFileName: () => 'ledger.db',
  loadDbKey: async () => "x'00'",
  wipeVault: async () => {},
  randomUuid: () => '3b241101-e2bb-4255-8caf-4136c566a962',
  ...over,
});

describe('openLedgerDb typed errors', () => {
  // K1 (REVIEW-ADR-MO-004): only DB_KEY_INVALID / DB_KEY_MISSING may reach the reset screen.
  // Transient Keystore errors (native KEYSTORE_FAILED) and anything unknown are retryable DB_OPEN_FAILED.
  it.each([
    ['DB_KEY_MISSING', 'DB_KEY_MISSING'],
    ['DB_KEY_INVALID', 'DB_KEY_INVALID'],
    ['KEYSTORE_FAILED', 'DB_OPEN_FAILED'],
    ['WIPE_FAILED', 'DB_OPEN_FAILED'],
    ['E_UNKNOWN', 'DB_OPEN_FAILED'],
    ['db_key_invalid', 'DB_OPEN_FAILED'],
  ])('maps native %s to %s', async (nativeCode, expected) => {
    const openDb = jest.fn();
    const r = await openLedgerDb({
      vault: vault({
        loadDbKey: () =>
          Promise.reject(
            Object.assign(new Error(nativeCode), { code: nativeCode }),
          ),
      }),
      openDb,
    });
    expect(r).toEqual({ ok: false, error: { code: expected } });
    expect(openDb).not.toHaveBeenCalled();
  });

  it('maps SQLITE_NOTADB on first read to DB_KEY_INVALID and closes the handle', async () => {
    const f = fakeDb({
      firstReadError: Object.assign(new Error('file is not a database'), {
        code: 26,
      }),
    });
    const r = await openLedgerDb({ vault: vault(), openDb: () => f.db });
    expect(r).toEqual({ ok: false, error: { code: 'DB_KEY_INVALID' } });
    expect(f.closed).toBe(true);
  });

  it('opens with the native file name and runs migrations', async () => {
    const f = fakeDb();
    const openDb = jest.fn(() => f.db);
    const r = await openLedgerDb({ vault: vault(), openDb });
    expect(r.ok).toBe(true);
    expect(openDb).toHaveBeenCalledWith({
      name: 'ledger.db',
      encryptionKey: "x'00'",
    });
    expect(f.userVersion).toBe(MIGRATIONS.length);
    expect(f.committed).toContain('PRAGMA foreign_keys = ON');
  });

  it('refuses a DB newer than the app before any pragma that writes (HO-0207, MO-071)', async () => {
    const f = fakeDb({ userVersion: MIGRATIONS.length + 3 });
    const r = await openLedgerDb({ vault: vault(), openDb: () => f.db });
    expect(r).toEqual({
      ok: false,
      error: { code: 'DB_SCHEMA_TOO_NEW', found: MIGRATIONS.length + 3, supported: MIGRATIONS.length },
    });
    // Only the key-check read ran: no journal_mode, foreign_keys or migration.
    expect(f.committed).toEqual(['SELECT count(*) AS n FROM sqlite_master']);
    expect(f.userVersion).toBe(MIGRATIONS.length + 3);
    expect(f.closed).toBe(true);
  });

  it('never maps an unknown error to a key error', () => {
    expect(mapVaultError(new Error('x'))).toEqual({ code: 'DB_OPEN_FAILED' });
    expect(mapVaultError(undefined)).toEqual({ code: 'DB_OPEN_FAILED' });
    // Only the code counts; a message naming a key error is not a key error.
    expect(
      mapVaultError(
        Object.assign(new Error('DB_KEY_INVALID'), { code: 'KEYSTORE_FAILED' }),
      ),
    ).toEqual({ code: 'DB_OPEN_FAILED' });
    expect(mapVaultError(new Error('DB_KEY_MISSING'))).toEqual({
      code: 'DB_OPEN_FAILED',
    });
  });

  it('a transient failure followed by a retry opens the same DB without a reset', async () => {
    const f = fakeDb();
    const loadDbKey = jest
      .fn()
      .mockRejectedValueOnce(
        Object.assign(new Error('KEYSTORE_FAILED'), { code: 'KEYSTORE_FAILED' }),
      )
      .mockResolvedValueOnce("x'00'");
    const wipeVault = jest.fn();
    const deps = { vault: vault({ loadDbKey, wipeVault }), openDb: () => f.db };
    expect(await openLedgerDb(deps)).toEqual({
      ok: false,
      error: { code: 'DB_OPEN_FAILED' },
    });
    expect((await openLedgerDb(deps)).ok).toBe(true);
    expect(wipeVault).not.toHaveBeenCalled();
  });
});

describe('unit of work and ids', () => {
  it('returns the work result and exposes SQL only for its own scope', async () => {
    const f = fakeDb();
    const uow = new SqlUnitOfWork(f.db);
    const out = await uow.run(async tx => {
      tx.enqueue({
        opId: 'a' as never,
        entityType: 't',
        entityId: 'b' as never,
        kind: 'upsert',
        baseRev: 0,
        newRev: 1,
      });
      await sqlOf(tx).execute('INSERT 1');
      return 42;
    });
    expect(out).toBe(42);
    expect(f.committed).toEqual(['INSERT 1']); // C7: enqueue writes nothing in v1.0
    expect(() => sqlOf({ enqueue: () => {} })).toThrow('FOREIGN_TX_SCOPE');
  });

  it('accepts only UUIDv4 ids', () => {
    expect(
      makeIdGenerator(() => '3B241101-E2BB-4255-8CAF-4136C566A962').newId(),
    ).toBe('3b241101-e2bb-4255-8caf-4136c566a962');
    expect(() =>
      makeIdGenerator(() => '017f22e2-79b0-7cc3-98c4-dc0c0c07398f').newId(),
    ).toThrow('ID_NOT_UUID_V4');
  });

  it('wipeAll closes the DB before the native wipe', async () => {
    const order: string[] = [];
    await makeVaultLifecycle(
      vault({
        wipeVault: async () => {
          order.push('wipe');
        },
      }),
      () => order.push('close'),
    ).wipeAll();
    expect(order).toEqual(['close', 'wipe']);
  });
});
