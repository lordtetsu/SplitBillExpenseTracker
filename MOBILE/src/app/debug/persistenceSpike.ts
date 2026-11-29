/**
 * MO-010/MO-011/MO-046 on-device evidence harness and QA hooks. DEBUG ONLY (called from index.js
 * under __DEV__; the ltdebug:// intent filter exists only in the debug manifest). The app's own
 * connection is opened by the composition root (MO-054); `fault` acts on it too, because
 * withDbFaults reads the shared dbFaults flags. Harness-only actions need `open` first:
 * adb shell am start -d 'ltdebug://db/<action>[?query]'
 *   open        waits for the app's launch open, then reuses the app's connection (HO-0224: a
 *               second open racing the launch open could fail with DB_OPEN_FAILED). Only when the
 *               app has no connection does it open its own, and on failure logs the native vault
 *               code (K1: KEYSTORE_FAILED vs reset codes)
 *   roundtrip   write + read back one of each entity through the repositories (synthetic rows)
 *   counts      row counts per table (HO-0107 d)
 *   bench       10k transaction inserts via insertMany in one unit, then rolled back
 *   fault       ?read=1&write=full|io&latency=<ms>&attach=1 ; no query clears all (HO-0071)
 *   wipe        Delete all data path (close DB → native wipe); then check aliases (HO-0112 3)
 *   user-version ?v=<n> set PRAGMA user_version on its own raw connection (no migration), then
 *               close. v > supported makes the next launch show DbSchemaTooNew (MO-057, HO-0190);
 *               v = supported restores it. Force-stop the app first so no other connection is open.
 *   reload      reload JS in the same process, so the app relaunches (MO-054) while native debug
 *               flags such as unwrap-fault-on survive (a force-stop would clear them)
 * and 'ltdebug://fault/uow-kill?after=<n>' (MO-070, PER-02/PRV-14): SIGKILL right after the n-th
 *   SQL statement of the next unit of work (payment, bill confirm, …), or after the n-th delete
 *   step of Delete all (native wipe; steps logged under tag LtDebug). after=0 disarms.
 * Logs codes, counts and timings only (tag [MO-011]). All rows are synthetic.
 */
import { open } from '@op-engineering/op-sqlite';
import { DevSettings, Linking } from 'react-native';
import type { EntityId } from '../../domain/shared/entityId';
import {
  CURRENCY_REGISTRY_REVISION,
  getCurrency,
  moneyMetaOf,
} from '../../domain/money/currency';
import {
  CALCULATION_VERSION,
  ROUNDING_POLICY_ID,
} from '../../domain/money/amount';
import type { SqlDb } from '../../infrastructure/db/migrate';
import { fromOpSqlite } from '../../infrastructure/db/opSqlite';
import { openLedgerDb } from '../../infrastructure/db/openLedgerDb';
import { makeSqlRepositories } from '../../infrastructure/db/repositories';
import {
  makeIdGenerator,
  SqlUnitOfWork,
} from '../../infrastructure/db/sqlUnitOfWork';
import NativeLtVault from '../../infrastructure/security/specs/NativeLtVault';
import { makeVaultLifecycle } from '../../infrastructure/security/vault';
import { clearDbFaults, dbFaults, ltDebug, uowKill, withDbFaults } from './dbFaults';

const TAG = '[MO-011]';
const log = (...a: unknown[]) => console.log(TAG, ...a);
const TABLES = [
  'person',
  'txn',
  'bill',
  'bill_revision',
  'bill_participant',
  'bill_item',
  'bill_item_share',
  'payment_event',
  'bill_draft',
];

let db: SqlDb | null = null;
const ids = makeIdGenerator(() => NativeLtVault.randomUuid());
const clock = { nowMs: () => Date.now() };

// HO-0224: the composition root's connection, set once its launch open settles (null = failed).
let appDb: SqlDb | null = null;
let appOpenSettled!: () => void;
const appOpened = new Promise<void>(r => (appOpenSettled = r));
/** Called by container.openServices in debug builds only. */
export function adoptAppDb(d: SqlDb | null) {
  appDb = d;
  appOpenSettled();
}

async function openDb() {
  await appOpened;
  if (db !== appDb) {
    db?.close(); // the harness's own connection, never the app's
  }
  db = null;
  if (appDb) {
    db = appDb;
    log('open', 'OK', 'app connection', 'user_version', await one('PRAGMA user_version'), 'cipher_provider_version', await one('PRAGMA cipher_provider_version'));
    return;
  }
  const t0 = Date.now();
  const r = await openLedgerDb({
    vault: NativeLtVault,
    openDb: o => withDbFaults(fromOpSqlite(open(o))),
  });
  if (r.ok) {
    db = r.value;
    log('open', 'OK', `${Date.now() - t0}ms`, 'user_version', await one('PRAGMA user_version'), 'cipher_provider_version', await one('PRAGMA cipher_provider_version'));
    return;
  }
  // Native code only; the resolved key is discarded unseen.
  const native = await NativeLtVault.loadDbKey().then(
    () => 'OK',
    e => String((e as { code?: unknown })?.code),
  );
  log('open', 'FAILED', r.error.code, 'native', native, 'reset-eligible', /^DB_KEY_/.test(r.error.code));
}

async function rawOne(d: SqlDb, sql: string): Promise<unknown> {
  return Object.values((await d.execute(sql)).rows[0] ?? {})[0];
}

async function one(sql: string): Promise<unknown> {
  const row = (await (db as SqlDb).execute(sql)).rows[0];
  return row ? Object.values(row)[0] : undefined;
}

async function counts() {
  const out: string[] = [];
  for (const t of TABLES) {
    out.push(`${t}=${await one('SELECT count(*) FROM ' + t)}`);
  }
  log('counts', out.join(' '));
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

async function roundtrip(d: SqlDb) {
  const repos = makeSqlRepositories({ db: d, ids, clock });
  const uow = new SqlUnitOfWork(d);
  const idr = moneyMetaOf(getCurrency('IDR')!);
  const check = (entity: string, ok: boolean) => log('roundtrip', entity, ok ? 'PASS' : 'FAIL');

  let me = (await repos.people.getSelf())?.id;
  if (!me) {
    const id = ids.newId();
    await uow.run(tx => repos.people.insert(tx, { id, isSelf: true, displayName: 'Me' }));
    me = id;
  }
  const friend = ids.newId();
  await uow.run(tx => repos.people.insert(tx, { id: friend, isSelf: false, displayName: 'Harness friend' }));
  const p = await repos.people.get(friend);
  check('person', !!p && p.displayName === 'Harness friend' && !p.isSelf && p.rev === 1 && (await repos.people.getSelf())?.id === me);

  const txnId = ids.newId();
  const fields = { kind: 'expense' as const, amountMinor: 1250000, money: idr, occurredOn: '2026-11-23', occurredTz: 'Asia/Jakarta', categoryId: null, note: '' };
  await uow.run(tx => repos.transactions.insert(tx, { id: txnId, ...fields }));
  const t = await repos.transactions.get(txnId);
  const retry = await uow.run(tx => repos.transactions.insert(tx, { id: txnId, ...fields }));
  check('transaction', !!t && same({ ...t, id: undefined, rev: undefined, createdAt: undefined, updatedAt: undefined, deletedAt: undefined }, { ...fields }) && !retry.ok);

  const billId = ids.newId();
  const content = {
    payerPersonId: me as EntityId,
    totalMinor: 2000000,
    money: idr,
    merchant: 'Harness',
    note: '',
    occurredOn: '2026-11-23',
    occurredTz: 'Asia/Jakarta',
    roundingPolicyId: ROUNDING_POLICY_ID,
    calculationVersion: CALCULATION_VERSION,
    registryRevision: CURRENCY_REGISTRY_REVISION,
    allocationInput: { items: [{ split: { method: 'equal' as const, participants: [0, 1] } }], components: [] },
    participants: [
      { personId: me as EntityId, position: 0, shareMinor: 1000000 },
      { personId: friend, position: 1, shareMinor: 1000000 },
    ],
    items: [
      {
        position: 0,
        label: 'Item',
        quantity: 2,
        grossMinor: 2000000,
        discountMinor: 0,
        shares: [
          { personId: me as EntityId, shareMinor: 1000000 },
          { personId: friend, shareMinor: 1000000 },
        ],
      },
    ],
  };
  const created = await uow.run(tx => repos.bills.create(tx, { billId, revisionId: ids.newId() }, content));
  const b = await repos.bills.get(billId);
  check(
    'bill+items+participants+shares',
    created.ok &&
      !!b &&
      b.current.billRevision === 1 &&
      same(b.current.participants.map(x => [x.personId, x.position, x.shareMinor]), content.participants.map(x => [x.personId, x.position, x.shareMinor])) &&
      same(b.current.items[0].shares.map(x => [x.personId, x.shareMinor]), content.items[0].shares.map(x => [x.personId, x.shareMinor])),
  );
  const rev2 = await uow.run(tx => repos.bills.addRevision(tx, billId, 1, ids.newId(), { ...content, merchant: 'Harness 2' }));
  const history = await repos.bills.listRevisions(billId);
  check('bill_revision', rev2.ok && rev2.value.rev === 2 && same(history.map(h => [h.billRevision, h.merchant]), [[1, 'Harness'], [2, 'Harness 2']]));

  const ev = ids.newId();
  const evFields = { billId, payerPersonId: friend, payeePersonId: me as EntityId, amountMinor: 500000, money: idr, occurredAt: clock.nowMs(), occurredOn: '2026-11-23', occurredTz: 'Asia/Jakarta', reversesEventId: null, correctsEventId: null, note: '' };
  await uow.run(tx => repos.payments.append(tx, { id: ev, ...evFields }));
  const events = await repos.payments.listByBill(billId);
  check('payment_event', events.length === 1 && events[0].id === ev && events[0].amountMinor === 500000 && events[0].rev === 1);

  const draftId = ids.newId();
  await uow.run(tx => repos.billDraft.save(tx, { id: draftId, billId: null, payload: { step: 'participants' } }));
  const dr = await repos.billDraft.get();
  check('bill_draft', !!dr && dr.id === draftId && same(dr.payload, { step: 'participants' }));
}

async function bench(d: SqlDb) {
  const repos = makeSqlRepositories({ db: d, ids, clock });
  const idr = moneyMetaOf(getCurrency('IDR')!);
  const rows = Array.from({ length: 10000 }, (_, i) => ({
    id: ids.newId(),
    kind: 'expense' as const,
    amountMinor: (i + 1) * 100,
    money: idr,
    occurredOn: `2026-10-${String(1 + (i % 28)).padStart(2, '0')}`,
    occurredTz: 'UTC',
    categoryId: null,
    note: '',
  }));
  try {
    await new SqlUnitOfWork(d).run(async tx => {
      const b0 = Date.now();
      await repos.transactions.insertMany(tx, rows);
      const b1 = Date.now();
      const listed = await repos.transactions.listByDate({ from: '2026-10-01', to: '2026-10-07' }, tx);
      const totals = await repos.transactions.totalsByDate({ from: '2026-10-01', to: '2026-10-31' }, tx);
      log('bench', 'insertMany10k', `${b1 - b0}ms`, 'filteredQuery', `${Date.now() - b1}ms`, 'rows', listed.length, 'totalIDR', String(totals[0]?.totalMinor));
      throw new Error('BENCH_ROLLBACK');
    });
  } catch (e) {
    log('bench', 'rolled back', (e as Error).message, 'txn', await one('SELECT count(*) FROM txn'));
  }
}

async function run(url?: string | null) {
  const m = url?.match(/^ltdebug:\/\/(db|fault)\/([\w-]+)(?:\?(.*))?$/);
  if (!m) {
    return;
  }
  const [, host, action, query = ''] = m;
  const q = (k: string) => new RegExp(`(?:^|&)${k}=([^&]*)`).exec(query)?.[1];
  if (host === 'fault') {
    const n = Number(q('after'));
    if (action !== 'uow-kill' || !Number.isInteger(n) || n < 0) {
      return log(action, 'SKIPPED', 'expected uow-kill?after=<n>=0..');
    }
    uowKill.after = n;
    ltDebug().armWipeKill(n);
    return log('uow-kill', n === 0 ? 'OFF' : `armed after=${n}`);
  }
  if (action === 'open') {
    return openDb();
  }
  if (action === 'reload') {
    return DevSettings.reload();
  }
  if (action === 'fault') {
    clearDbFaults();
    dbFaults.readFail = q('read') === '1';
    dbFaults.writeFail = q('write') === 'full' || q('write') === 'io' ? (q('write') as 'full' | 'io') : null;
    dbFaults.latencyMs = Math.max(0, Number(q('latency') ?? 0) || 0);
    dbFaults.attachmentDeleteFail = q('attach') === '1';
    return log('fault', JSON.stringify(dbFaults));
  }
  if (action === 'user-version') {
    const v = Number(q('v'));
    if (!Number.isInteger(v) || v < 0) {
      return log('user-version', 'SKIPPED', 'bad v');
    }
    db?.close();
    db = null;
    const raw = fromOpSqlite(open({ name: NativeLtVault.dbFileName(), encryptionKey: await NativeLtVault.loadDbKey() }));
    try {
      await raw.execute(`PRAGMA user_version = ${v}`); // v is a validated integer
      // Fold the WAL into the main file, so a later "DB unchanged" check compares settled bytes.
      await raw.execute('PRAGMA wal_checkpoint(TRUNCATE)');
      return log('user-version', 'set', await rawOne(raw, 'PRAGMA user_version'));
    } finally {
      raw.close();
    }
  }
  if (action === 'wipe') {
    await makeVaultLifecycle(NativeLtVault, () => {
      db?.close();
      db = null;
    }).wipeAll();
    return log('wipe', 'OK');
  }
  if (!db) {
    return log(action, 'SKIPPED', 'db not open');
  }
  const t0 = Date.now();
  try {
    if (action === 'roundtrip') {
      await roundtrip(db);
    } else if (action === 'counts') {
      await counts();
    } else if (action === 'bench') {
      await bench(db);
    }
    log(action, 'done', `${Date.now() - t0}ms`);
  } catch (e) {
    // Codes only: fault-injected and constraint errors carry no user data.
    log(action, 'FAILED', String((e as { code?: unknown })?.code ?? ''), String((e as Error)?.message).slice(0, 80));
  }
}

/** Name kept for index.js. */
export async function runPersistenceSpike(): Promise<void> {
  const fail = (e: unknown) => log('harness error', String((e as Error)?.message).slice(0, 80));
  // No open at start: a second key unwrap here would race the composition root's launch (MO-054).
  Linking.addEventListener('url', ({ url }) => {
    run(url).catch(fail);
  });
  const initial = await Linking.getInitialURL();
  // The launch URL survives a reload, so `reload` from it would loop forever.
  if (!initial?.startsWith('ltdebug://db/reload')) {
    await run(initial);
  }
}
