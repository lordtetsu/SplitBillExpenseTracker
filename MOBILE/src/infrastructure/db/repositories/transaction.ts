import type { TransactionRepository } from '../../../application/ports/repositories';
import type { EntityId } from '../../../domain/shared/entityId';
import { err, ok } from '../../../domain/shared/result';
import type {
  Transaction,
  TransactionFields,
  TransactionKind,
} from '../../../domain/transaction/transaction';
import type { SqlValue } from '../migrate';
import { readSql, writeSql } from '../sqlUnitOfWork';
import {
  enqueue,
  guarded,
  idOf,
  moneyOf,
  moneyParams,
  numOrNull,
  SCHEMA_VERSION,
  type RepoDeps,
  type Row,
} from './common';

const SELECT = `SELECT id, kind, amount_minor, currency, iso_exponent, app_digits, occurred_on, occurred_tz,
  category_id, note, rev, created_at, updated_at, deleted_at FROM txn`;
const LIVE = 'SELECT 1 FROM txn WHERE id = ? AND deleted_at IS NULL';
const SEARCH = `${SELECT} WHERE deleted_at IS NULL AND occurred_on BETWEEN ? AND ?
  AND (? IS NULL OR kind = ?)
  AND (? IS NULL OR category_id IN (SELECT value FROM json_each(?)))
  AND (? IS NULL OR currency = ?)
  AND (? IS NULL OR amount_minor >= ?)
  AND (? IS NULL OR amount_minor <= ?)
  ORDER BY occurred_on DESC, created_at DESC`;
const INSERT = `INSERT INTO txn (id, kind, amount_minor, currency, iso_exponent, app_digits, occurred_on,
  occurred_tz, category_id, note, schema_version, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`;

const toTxn = (r: Row): Transaction => ({
  id: idOf(r.id),
  kind: r.kind as TransactionKind,
  amountMinor: Number(r.amount_minor),
  money: moneyOf(r),
  occurredOn: String(r.occurred_on),
  occurredTz: String(r.occurred_tz),
  categoryId: r.category_id == null ? null : idOf(r.category_id),
  note: String(r.note),
  rev: Number(r.rev),
  createdAt: Number(r.created_at),
  updatedAt: Number(r.updated_at),
  deletedAt: numOrNull(r.deleted_at),
});

const insertParams = (
  t: TransactionFields & { id: EntityId },
  now: number,
): SqlValue[] => [
  t.id,
  t.kind,
  t.amountMinor,
  ...moneyParams(t.money),
  t.occurredOn,
  t.occurredTz,
  t.categoryId,
  t.note,
  SCHEMA_VERSION,
  now,
  now,
];

export function makeTransactionRepository({
  db,
  ids,
  clock,
}: RepoDeps): TransactionRepository {
  const get: TransactionRepository['get'] = async (id, tx) => {
    const r = (
      await readSql(db, tx).execute(
        SELECT + ' WHERE id = ? AND deleted_at IS NULL',
        [id],
      )
    ).rows[0];
    return r ? toTxn(r) : null;
  };

  return {
    get,
    async insert(tx, t) {
      const r = await writeSql(tx, 'txn').execute(
        INSERT,
        insertParams(t, clock.nowMs()),
      );
      if (r.rowsAffected !== 1) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      enqueue(tx, ids, 'txn', t.id, 'upsert', 1);
      return ok((await get(t.id, tx)) as Transaction);
    },
    async insertMany(tx, rows) {
      const now = clock.nowMs();
      const sql = writeSql(tx, 'txn');
      // E2: existing IDs are skipped (a replayed import never duplicates) and get no op.
      const existing = new Set(
        (
          await sql.execute(
            'SELECT id FROM txn WHERE id IN (SELECT value FROM json_each(?))',
            [JSON.stringify(rows.map(t => t.id))],
          )
        ).rows.map(r => String(r.id)),
      );
      // A repeated ID inside one batch is also inserted once.
      const fresh = rows.filter(t => !existing.has(t.id) && !!existing.add(t.id));
      await sql.executeMany(
        INSERT,
        fresh.map(t => insertParams(t, now)),
      );
      fresh.forEach(t => enqueue(tx, ids, 'txn', t.id, 'upsert', 1));
    },
    async update(tx, id, expectedRev, f) {
      const sql = writeSql(tx, 'txn');
      const r = await sql.execute(
        `UPDATE txn SET kind = ?, amount_minor = ?, currency = ?, iso_exponent = ?, app_digits = ?,
           occurred_on = ?, occurred_tz = ?, category_id = ?, note = ?, rev = rev + 1, updated_at = ?
         WHERE id = ? AND rev = ? AND deleted_at IS NULL`,
        [
          f.kind,
          f.amountMinor,
          ...moneyParams(f.money),
          f.occurredOn,
          f.occurredTz,
          f.categoryId,
          f.note,
          clock.nowMs(),
          id,
          expectedRev,
        ],
      );
      const g = await guarded(sql, r.rowsAffected, LIVE, id);
      if (!g.ok) {
        return g;
      }
      enqueue(tx, ids, 'txn', id, 'upsert', expectedRev + 1);
      return ok((await get(id, tx)) as Transaction);
    },
    async tombstone(tx, id, expectedRev) {
      const sql = writeSql(tx, 'txn');
      const now = clock.nowMs();
      const r = await sql.execute(
        `UPDATE txn SET deleted_at = ?, rev = rev + 1, updated_at = ?
         WHERE id = ? AND rev = ? AND deleted_at IS NULL`,
        [now, now, id, expectedRev],
      );
      const g = await guarded(sql, r.rowsAffected, LIVE, id);
      if (g.ok) {
        enqueue(tx, ids, 'txn', id, 'tombstone', expectedRev + 1);
      }
      return g;
    },
    async restore(tx, id, expectedRev) {
      const sql = writeSql(tx, 'txn');
      const r = await sql.execute(
        `UPDATE txn SET deleted_at = NULL, rev = rev + 1, updated_at = ?
         WHERE id = ? AND rev = ? AND deleted_at IS NOT NULL`,
        [clock.nowMs(), id, expectedRev],
      );
      if (r.rowsAffected !== 1) {
        return err({ code: 'NOT_FOUND' });
      }
      enqueue(tx, ids, 'txn', id, 'upsert', expectedRev + 1);
      return ok((await get(id, tx)) as Transaction);
    },
    async search(q, tx) {
      // Constant SQL (S1): each optional filter is "? IS NULL OR ...". B8: an amount filter keeps only
      // rows in its one currency, inclusive bounds.
      const cats = q.categoryIds?.length ? JSON.stringify(q.categoryIds) : null;
      const cur = q.amount?.currency ?? null;
      const min = q.amount?.minMinor ?? null;
      const max = q.amount?.maxMinor ?? null;
      const kind = q.kind ?? null;
      const { rows } = await readSql(db, tx).execute(SEARCH, [
        q.range.from,
        q.range.to,
        kind,
        kind,
        cats,
        cats,
        cur,
        cur,
        min,
        min,
        max,
        max,
      ]);
      return rows.map(toTxn);
    },
    async totalsByCategory({ from, to }, tx) {
      const { rows } = await readSql(db, tx).execute(
        `SELECT currency, kind, category_id, CAST(SUM(amount_minor) AS TEXT) AS total FROM txn
         WHERE deleted_at IS NULL AND occurred_on BETWEEN ? AND ?
         GROUP BY currency, kind, category_id ORDER BY currency, kind`,
        [from, to],
      );
      return rows.map(r => ({
        currency: String(r.currency),
        kind: r.kind as TransactionKind,
        categoryId: r.category_id == null ? null : idOf(r.category_id),
        totalMinor: BigInt(String(r.total)),
      }));
    },
    async countLive(tx) {
      const { rows } = await readSql(db, tx).execute(
        'SELECT count(*) AS n FROM txn WHERE deleted_at IS NULL',
      );
      return Number(rows[0].n);
    },
    async listByDate({ from, to }, tx) {
      const { rows } = await readSql(db, tx).execute(
        SELECT +
          ' WHERE deleted_at IS NULL AND occurred_on BETWEEN ? AND ? ORDER BY occurred_on DESC, created_at DESC',
        [from, to],
      );
      return rows.map(toTxn);
    },
    async totalsByDate({ from, to }, tx) {
      // C-3: SUM read as TEXT, converted to bigint; never through a JS number.
      // shortcut: SQLite SUM is int64 and throws "integer overflow" past 9.2e18 (≈9,200 rows at MAX in
      // one currency); switch to a per-row bigint sum if that is ever reachable.
      const { rows } = await readSql(db, tx).execute(
        `SELECT currency, kind, CAST(SUM(amount_minor) AS TEXT) AS total FROM txn
         WHERE deleted_at IS NULL AND occurred_on BETWEEN ? AND ?
         GROUP BY currency, kind ORDER BY currency, kind`,
        [from, to],
      );
      return rows.map(r => ({
        currency: String(r.currency),
        kind: r.kind as TransactionKind,
        totalMinor: BigInt(String(r.total)),
      }));
    },
  };
}
