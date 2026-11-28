/**
 * DEBUG ONLY fault hooks (HO-0071, HO-0107 b). Required only behind `__DEV__`, so Metro drops this
 * module from release bundles. Wiring in the composition root:
 *   if (__DEV__) db = require('./debug/dbFaults').withDbFaults(db);
 * Controlled from the harness: ltdebug://db/fault?read=1&write=full|io&latency=<ms>&attach=1
 * and ltdebug://fault/uow-kill?after=<n> (MO-070, PER-02/PRV-14).
 */
import { TurboModuleRegistry, type TurboModule } from 'react-native';
import type { SqlDb, SqlExec } from '../../infrastructure/db/migrate';

export interface DbFaults {
  /** SELECTs fail with SQLITE_IOERR. */
  readFail: boolean;
  /** The next units of work fail at commit time, so nothing in them is saved (DoD-3). */
  writeFail: null | 'full' | 'io';
  /** Added before every statement and unit of work. */
  latencyMs: number;
  /** Attachment/working-copy deletion fails (TC-SPL-04-05, PRV-14). */
  attachmentDeleteFail: boolean;
}

export const dbFaults: DbFaults = {
  readFail: false,
  writeFail: null,
  latencyMs: 0,
  attachmentDeleteFail: false,
};

export function clearDbFaults() {
  Object.assign(dbFaults, {
    readFail: false,
    writeFail: null,
    latencyMs: 0,
    attachmentDeleteFail: false,
  });
}

/**
 * MO-070: SIGKILL the process right after the n-th statement of a unit of work, counted per unit
 * (execute and executeMany each count 1). 0 = off. Not reset by `db/fault`; the process death
 * clears it. `kill` is the debug-only native LtDebug module, swappable in tests.
 */
export const uowKill = {
  after: 0,
  kill: (): void => ltDebug().kill(),
};

/** Debug-only native module (android/app/src/debug, LtDebugPackage). */
interface LtDebug extends TurboModule {
  kill(): void;
  armWipeKill(after: number): void;
}
export const ltDebug = () => TurboModuleRegistry.getEnforcing<LtDebug>('LtDebug');

// Same shape as op-sqlite errors: SQLite primary result code + message.
const sqliteError = (code: number, message: string) =>
  Object.assign(new Error(message), { code });

const lag = () =>
  dbFaults.latencyMs > 0
    ? new Promise<void>(r => setTimeout(r, dbFaults.latencyMs))
    : Promise.resolve();

function faultyExec<T extends SqlExec>(target: T): T['execute'] {
  return async (sql, params) => {
    await lag();
    if (dbFaults.readFail && /^\s*SELECT/i.test(sql)) {
      throw sqliteError(10, 'disk I/O error');
    }
    return target.execute(sql, params);
  };
}

export function withDbFaults(db: SqlDb): SqlDb {
  return {
    execute: faultyExec(db),
    async transaction(fn) {
      await lag();
      await db.transaction(async tx => {
        let n = 0;
        const counted =
          <A extends unknown[], R>(run: (...a: A) => Promise<R>) =>
          async (...a: A): Promise<R> => {
            const r = await run(...a);
            if (uowKill.after > 0 && ++n === uowKill.after) {
              // SQL verb + table only; parameters (user data) are never logged.
              console.log('[MO-070] uow-kill after statement', n, String(a[0]).trim().split(/\s+/).slice(0, 3).join(' '));
              uowKill.kill();
              await new Promise<never>(() => {}); // never reaches the next statement or COMMIT
            }
            return r;
          };
        await fn({ execute: counted(faultyExec(tx)), executeMany: counted(tx.executeMany) });
        if (dbFaults.writeFail) {
          throw dbFaults.writeFail === 'full'
            ? sqliteError(13, 'database or disk is full')
            : sqliteError(10, 'disk I/O error');
        }
      });
    },
    close: () => db.close(),
  };
}

/** Wraps any delete function (today MediaSource.deleteWorkingCopy, MO-031's attachment delete). */
export function withDeleteFault<A extends unknown[]>(
  del: (...a: A) => Promise<void>,
): (...a: A) => Promise<void> {
  return async (...a) => {
    if (dbFaults.attachmentDeleteFail) {
      throw Object.assign(new Error('DELETE_FAILED'), { code: 'DELETE_FAILED' });
    }
    return del(...a);
  };
}
