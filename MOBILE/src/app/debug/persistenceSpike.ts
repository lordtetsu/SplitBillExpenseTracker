/**
 * MO-010 on-device evidence harness. DEBUG ONLY (called from index.js under __DEV__).
 * Logs only codes, counts and timings (tag [MO-010]); all rows are synthetic. Replaced by MO-011/MO-040 tests.
 */
import { open } from '@op-engineering/op-sqlite';
import NativeLtVault from '../../infrastructure/security/specs/NativeLtVault';
import { openLedgerDb } from '../../infrastructure/db/openLedgerDb';
import {
  SqlUnitOfWork,
  makeIdGenerator,
  sqlOf,
} from '../../infrastructure/db/sqlUnitOfWork';
import type { SqlDb, SqlTx } from '../../infrastructure/db/migrate';

const TAG = '[MO-010]';
const log = (...a: unknown[]) => console.log(TAG, ...a);

async function one(db: SqlTx, sql: string): Promise<unknown> {
  const row = (await db.execute(sql)).rows[0];
  return row ? Object.values(row)[0] : undefined;
}

async function expectAbort(
  db: SqlDb,
  label: string,
  sql: string,
  params: (string | number | null)[],
) {
  try {
    await db.execute(sql, params);
    log('probe', label, 'UNEXPECTED_OK');
  } catch (e) {
    const msg = String((e as Error).message ?? '');
    const reason =
      msg.match(
        /IMMUTABLE_ROW|SELF_IMMUTABLE|USE_TOMBSTONE|UNIQUE|CHECK|FOREIGN KEY/,
      )?.[0] ?? 'OTHER';
    log('probe', label, 'rejected', reason);
  }
}

export async function runPersistenceSpike(): Promise<void> {
  const t0 = Date.now();
  const opened = await openLedgerDb({
    vault: NativeLtVault,
    openDb: o => open(o) as unknown as SqlDb,
  });
  if (!opened.ok) {
    log('open', 'FAILED', JSON.stringify(opened.error));
    return;
  }
  const db = opened.value;
  log('open', 'OK', `${Date.now() - t0}ms`, 'file', NativeLtVault.dbFileName());
  log('cipher_version', await one(db, 'PRAGMA cipher_version'));
  log(
    'cipher_provider_version',
    await one(db, 'PRAGMA cipher_provider_version'),
  );
  log(
    'user_version',
    await one(db, 'PRAGMA user_version'),
    'foreign_keys',
    await one(db, 'PRAGMA foreign_keys'),
  );

  const counts = async (when: string) =>
    log(
      'counts',
      when,
      'person',
      await one(db, 'SELECT count(*) FROM person'),
      'bill',
      await one(db, 'SELECT count(*) FROM bill'),
      'payment_event',
      await one(db, 'SELECT count(*) FROM payment_event'),
      'txn',
      await one(db, 'SELECT count(*) FROM txn'),
    );
  await counts('before');

  const ids = makeIdGenerator(() => NativeLtVault.randomUuid());
  const uow = new SqlUnitOfWork(db);
  const now = Date.now();
  // One transaction across person, bill, bill_revision, bill_participant, payment_event, txn.
  await uow.run(async scope => {
    const tx = sqlOf(scope);
    let me = (
      await tx.execute(
        'SELECT id FROM person WHERE is_self = 1 AND deleted_at IS NULL',
      )
    ).rows[0]?.id as string | undefined;
    if (!me) {
      me = ids.newId();
      await tx.execute(
        'INSERT INTO person (id, is_self, display_name, schema_version, created_at, updated_at) VALUES (?, 1, ?, 1, ?, ?)',
        [me, 'Me', now, now],
      );
    }
    const other = ids.newId();
    await tx.execute(
      'INSERT INTO person (id, is_self, display_name, schema_version, created_at, updated_at) VALUES (?, 0, ?, 1, ?, ?)',
      [other, 'Spike friend', now, now],
    );
    const bill = ids.newId();
    await tx.execute(
      'INSERT INTO bill (id, schema_version, created_at, updated_at) VALUES (?, 1, ?, ?)',
      [bill, now, now],
    );
    const revId = ids.newId();
    await tx.execute(
      `INSERT INTO bill_revision (id, bill_id, bill_revision, payer_person_id, total_minor, currency, iso_exponent,
        app_digits, rounding_policy_id, calculation_version, registry_version, schema_version, created_at, updated_at)
        VALUES (?, ?, 1, ?, 2000000, 'IDR', 2, 0, 'lr-v1', 1, 1, 1, ?, ?)`,
      [revId, bill, me, now, now],
    );
    for (const [p, share] of [
      [me, 1000000],
      [other, 1000000],
    ] as const) {
      await tx.execute(
        `INSERT INTO bill_participant (id, bill_revision_id, person_id, share_minor, schema_version, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
        [ids.newId(), revId, p, share, now, now],
      );
    }
    await tx.execute(
      `INSERT INTO payment_event (id, bill_id, payer_person_id, payee_person_id, amount_minor, currency, iso_exponent,
        app_digits, occurred_at, schema_version, created_at, updated_at) VALUES (?, ?, ?, ?, 1000000, 'IDR', 2, 0, ?, 1, ?, ?)`,
      [ids.newId(), bill, other, me, now, now, now],
    );
    await tx.execute(
      `INSERT INTO txn (id, kind, amount_minor, currency, iso_exponent, app_digits, occurred_on, occurred_tz,
        schema_version, created_at, updated_at) VALUES (?, 'expense', 1000000, 'IDR', 2, 0, '2026-11-20', 'Asia/Jakarta', 1, ?, ?)`,
      [ids.newId(), now, now],
    );
  });
  await counts('after-commit');

  // Constraint probes (each must be rejected by the schema).
  const anyRev = (await one(
    db,
    'SELECT id FROM bill_revision LIMIT 1',
  )) as string;
  const anyPay = (await one(
    db,
    'SELECT id FROM payment_event LIMIT 1',
  )) as string;
  const meId = (await one(
    db,
    'SELECT id FROM person WHERE is_self = 1',
  )) as string;
  await expectAbort(
    db,
    'second-self',
    'INSERT INTO person (id, is_self, display_name, schema_version, created_at, updated_at) VALUES (?, 1, ?, 1, 0, 0)',
    [ids.newId(), 'Me 2'],
  );
  await expectAbort(
    db,
    'unflag-self',
    'UPDATE person SET is_self = 0 WHERE id = ?',
    [meId],
  );
  await expectAbort(
    db,
    'tombstone-self',
    'UPDATE person SET deleted_at = 1 WHERE id = ?',
    [meId],
  );
  await expectAbort(
    db,
    'update-payment-event',
    'UPDATE payment_event SET amount_minor = 1 WHERE id = ?',
    [anyPay],
  );
  await expectAbort(
    db,
    'delete-payment-event',
    'DELETE FROM payment_event WHERE id = ?',
    [anyPay],
  );
  await expectAbort(
    db,
    'update-bill-revision',
    'UPDATE bill_revision SET total_minor = 1 WHERE id = ?',
    [anyRev],
  );
  await expectAbort(
    db,
    'dup-participant',
    `INSERT INTO bill_participant (id, bill_revision_id, person_id, share_minor, schema_version, created_at, updated_at)
     VALUES (?, ?, ?, 1, 1, 0, 0)`,
    [ids.newId(), anyRev, meId],
  );
  await expectAbort(
    db,
    'float-amount',
    `INSERT INTO txn (id, kind, amount_minor, currency, iso_exponent, app_digits, occurred_on, occurred_tz,
      schema_version, created_at, updated_at) VALUES (?, 'expense', 10.5, 'IDR', 2, 0, '2026-11-20', 'UTC', 1, 0, 0)`,
    [ids.newId()],
  );
  await db.execute(
    'INSERT OR IGNORE INTO bill_draft (id, payload, created_at, updated_at) VALUES (?, ?, 0, 0)',
    [ids.newId(), '{}'],
  );
  await expectAbort(
    db,
    'second-draft',
    'INSERT INTO bill_draft (id, payload, created_at, updated_at) VALUES (?, ?, 0, 0)',
    [ids.newId(), '{}'],
  );

  // Rollback probe: a throw inside the UoW leaves no partial rows.
  const before = await one(db, 'SELECT count(*) FROM bill');
  try {
    await uow.run(async scope => {
      await sqlOf(scope).execute(
        'INSERT INTO bill (id, schema_version, created_at, updated_at) VALUES (?, 1, 0, 0)',
        [ids.newId()],
      );
      throw new Error('SPIKE_ABORT');
    });
  } catch {
    log(
      'rollback',
      'bill count unchanged',
      (await one(db, 'SELECT count(*) FROM bill')) === before,
    );
  }

  // 10k insert + filtered query inside one transaction, then rolled back so the bench leaves no rows.
  try {
    await uow.run(async scope => {
      const tx = sqlOf(scope);
      const b0 = Date.now();
      for (let i = 0; i < 10000; i++) {
        const day = String(1 + (i % 28)).padStart(2, '0');
        await tx.execute(
          `INSERT INTO txn (id, kind, amount_minor, currency, iso_exponent, app_digits, occurred_on, occurred_tz,
            schema_version, created_at, updated_at) VALUES (?, 'expense', ?, 'IDR', 2, 0, ?, 'UTC', 1, 0, 0)`,
          [ids.newId(), (i + 1) * 100, `2026-10-${day}`],
        );
      }
      const b1 = Date.now();
      const q = await tx.execute(
        `SELECT count(*) AS n, sum(amount_minor) AS s FROM txn
         WHERE deleted_at IS NULL AND occurred_on BETWEEN '2026-10-01' AND '2026-10-07'`,
      );
      log(
        'bench',
        'insert10k',
        `${b1 - b0}ms`,
        'filteredQuery',
        `${Date.now() - b1}ms`,
        'rows',
        q.rows[0]?.n,
      );
      throw new Error('BENCH_ROLLBACK');
    });
  } catch {
    log(
      'bench',
      'rolled back, txn count',
      await one(db, 'SELECT count(*) FROM txn'),
    );
  }
  log('done', `${Date.now() - t0}ms`);
}
