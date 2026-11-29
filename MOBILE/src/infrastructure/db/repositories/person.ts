import type { PersonRepository } from '../../../application/ports/repositories';
import type { Person } from '../../../domain/people/person';
import { err, ok } from '../../../domain/shared/result';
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

const SELECT =
  'SELECT id, is_self, display_name, rev, created_at, updated_at, deleted_at FROM person';
const LIVE = 'SELECT 1 FROM person WHERE id = ? AND deleted_at IS NULL';

const toPerson = (r: Row): Person => ({
  id: idOf(r.id),
  isSelf: Number(r.is_self) === 1,
  displayName: String(r.display_name),
  rev: Number(r.rev),
  createdAt: Number(r.created_at),
  updatedAt: Number(r.updated_at),
  deletedAt: numOrNull(r.deleted_at),
});

export function makePersonRepository({
  db,
  ids,
  clock,
}: RepoDeps): PersonRepository {
  const get: PersonRepository['get'] = async (id, tx) => {
    const r = (await readSql(db, tx).execute(SELECT + ' WHERE id = ?', [id]))
      .rows[0];
    return r ? toPerson(r) : null;
  };
  const mustGet = async (...a: Parameters<typeof get>) =>
    (await get(...a)) as Person;

  return {
    // get() includes tombstoned people: old bills still show their names (K3).
    get,
    async getSelf(tx) {
      const r = (
        await readSql(db, tx).execute(
          SELECT + ' WHERE is_self = 1 AND deleted_at IS NULL',
        )
      ).rows[0];
      return r ? toPerson(r) : null;
    },
    async listLive(tx) {
      const { rows } = await readSql(db, tx).execute(
        SELECT +
          ' WHERE deleted_at IS NULL ORDER BY is_self DESC, display_name, created_at',
      );
      return rows.map(toPerson);
    },
    async insert(tx, p) {
      const now = clock.nowMs();
      const r = await writeSql(tx, 'person').execute(
        `INSERT INTO person (id, is_self, display_name, schema_version, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`,
        [p.id, p.isSelf ? 1 : 0, p.displayName, SCHEMA_VERSION, now, now],
      );
      if (r.rowsAffected !== 1) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      enqueue(tx, ids, 'person', p.id, 'upsert', 1);
      return ok(await mustGet(p.id, tx));
    },
    async rename(tx, id, expectedRev, displayName) {
      const sql = writeSql(tx, 'person');
      const r = await sql.execute(
        `UPDATE person SET display_name = ?, rev = rev + 1, updated_at = ?
         WHERE id = ? AND rev = ? AND deleted_at IS NULL`,
        [displayName, clock.nowMs(), id, expectedRev],
      );
      const g = await guarded(sql, r.rowsAffected, LIVE, id);
      if (!g.ok) {
        return g;
      }
      enqueue(tx, ids, 'person', id, 'upsert', expectedRev + 1);
      return ok(await mustGet(id, tx));
    },
    async tombstone(tx, id, expectedRev) {
      const sql = writeSql(tx, 'person');
      const now = clock.nowMs();
      const r = await sql.execute(
        `UPDATE person SET deleted_at = ?, rev = rev + 1, updated_at = ?
         WHERE id = ? AND rev = ? AND deleted_at IS NULL`,
        [now, now, id, expectedRev],
      );
      const g = await guarded(sql, r.rowsAffected, LIVE, id);
      if (g.ok) {
        enqueue(tx, ids, 'person', id, 'tombstone', expectedRev + 1);
      }
      return g;
    },
  };
}
