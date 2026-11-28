/**
 * Composition root (ADR-MO-002, MO-054): opens the ledger once and builds the adapters that
 * presentation gets through ServicesContext. Wiring only, no logic.
 */
import { open } from '@op-engineering/op-sqlite';
import type { Clock, DbOpenResult } from '../application/ports/persistence';
import type { SqlDb } from '../infrastructure/db/migrate';
import { fromOpSqlite } from '../infrastructure/db/opSqlite';
import { openLedgerDb } from '../infrastructure/db/openLedgerDb';
import { makeSqlRepositories } from '../infrastructure/db/repositories';
import {
  makeIdGenerator,
  SqlUnitOfWork,
} from '../infrastructure/db/sqlUnitOfWork';
import NativeLtVault from '../infrastructure/security/specs/NativeLtVault';
import { makeVaultLifecycle } from '../infrastructure/security/vault';
import type { AppServices } from '../presentation/session';

export interface Services extends AppServices {
  close(): void;
}

const clock: Clock = { nowMs: () => Date.now() };
const ids = makeIdGenerator(() => NativeLtVault.randomUuid());

function openDriver(o: { name: string; encryptionKey: string }): SqlDb {
  const db = fromOpSqlite(open(o));
  // Fault hooks exist only in debug bundles; Metro folds __DEV__ and drops the require in release.
  return __DEV__ ? require('./debug/dbFaults').withDbFaults(db) : db;
}

/** Opens with the stored key. Never wipes or regenerates a key over an existing DB (HO-0159). */
export async function openServices(): Promise<DbOpenResult<Services>> {
  const r = await openLedgerDb({ vault: NativeLtVault, openDb: openDriver });
  if (__DEV__) {
    // HO-0224: the debug harness reuses this connection instead of racing a second open.
    require('./debug/persistenceSpike').adoptAppDb(r.ok ? r.value : null);
  }
  if (!r.ok) {
    return r;
  }
  const db = r.value;
  return {
    ok: true,
    value: {
      repos: makeSqlRepositories({ db, ids, clock }),
      uow: new SqlUnitOfWork(db),
      ids,
      clock,
      close: () => db.close(),
    },
  };
}

/** Installed applicationId from native, never a literal (RELEASE/IDENTITY R3/R6, MO-057). */
export const appPackageName = (): string => NativeLtVault.packageName();

/** Delete all data (DAT §3): closes the DB, then native wipes DB → files → wrapped key → alias. */
export function wipeAppData(services: Services | null): Promise<void> {
  return makeVaultLifecycle(NativeLtVault, () => services?.close()).wipeAll();
}
