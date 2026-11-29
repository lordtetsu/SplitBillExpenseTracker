import type { CategoryRepository } from '../../../application/ports/repositories';
import type { EntityId } from '../../../domain/shared/entityId';
import { err, ok } from '../../../domain/shared/result';
import type { Category } from '../../../domain/transaction/category';
import type { TransactionKind } from '../../../domain/transaction/transaction';
import { readSql, writeSql } from '../sqlUnitOfWork';
import {
  enqueue,
  guarded,
  idOf,
  numOrNull,
  SCHEMA_VERSION,
  type RepoDeps,
  type Row,
} from './common';

const SELECT = `SELECT id, kind, name, default_key, archived_at, rev, created_at, updated_at, deleted_at
  FROM category`;
const LIVE = 'SELECT 1 FROM category WHERE id = ? AND deleted_at IS NULL';
const RENAME = `UPDATE category SET name = ?, rev = rev + 1, updated_at = ?
  WHERE id = ? AND rev = ? AND deleted_at IS NULL`;
const ARCHIVE = `UPDATE category SET archived_at = ?, rev = rev + 1, updated_at = ?
  WHERE id = ? AND rev = ? AND deleted_at IS NULL`;

const toCategory = (r: Row): Category => ({
  id: idOf(r.id),
  kind: r.kind as TransactionKind,
  name: r.name == null ? null : String(r.name),
  defaultKey: r.default_key == null ? null : String(r.default_key),
  archivedAt: numOrNull(r.archived_at),
  rev: Number(r.rev),
  createdAt: Number(r.created_at),
  updatedAt: Number(r.updated_at),
  deletedAt: numOrNull(r.deleted_at),
});

/** ST-EXP-02. Categories are never hard-deleted; archive hides them from pickers only (A10). */
export function makeCategoryRepository({ db, ids, clock }: RepoDeps): CategoryRepository {
  const get = async (id: EntityId, tx?: Parameters<CategoryRepository['list']>[0]) => {
    const r = (await readSql(db, tx).execute(SELECT + ' WHERE id = ?', [id])).rows[0];
    return r ? toCategory(r) : null;
  };
  /** One optimistic mutation with a constant statement (RENAME or ARCHIVE). */
  const mutate = async (
    tx: Parameters<CategoryRepository['rename']>[0],
    id: EntityId,
    expectedRev: number,
    statement: string,
    value: string | number | null,
  ) => {
    const sql = writeSql(tx, 'category');
    const r = await sql.execute(statement, [value, clock.nowMs(), id, expectedRev]);
    const g = await guarded(sql, r.rowsAffected, LIVE, id);
    if (!g.ok) {
      return g;
    }
    enqueue(tx, ids, 'category', id, 'upsert', expectedRev + 1);
    return ok((await get(id, tx)) as Category);
  };
  return {
    async insert(tx, c) {
      const now = clock.nowMs();
      const r = await writeSql(tx, 'category').execute(
        `INSERT INTO category (id, kind, name, default_key, schema_version, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`,
        [c.id, c.kind, c.name, c.defaultKey, SCHEMA_VERSION, now, now],
      );
      if (r.rowsAffected !== 1) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      enqueue(tx, ids, 'category', c.id, 'upsert', 1);
      return ok((await get(c.id, tx)) as Category);
    },
    rename: (tx, id, expectedRev, name) => mutate(tx, id, expectedRev, RENAME, name),
    setArchived: (tx, id, expectedRev, archived) =>
      mutate(tx, id, expectedRev, ARCHIVE, archived ? clock.nowMs() : null),
    async list(tx) {
      const { rows } = await readSql(db, tx).execute(
        // Picker order: creation (defaults in table order), with the default "other" always last.
        SELECT + " WHERE deleted_at IS NULL ORDER BY (default_key IS 'other'), created_at, rowid",
      );
      return rows.map(toCategory);
    },
  };
}
