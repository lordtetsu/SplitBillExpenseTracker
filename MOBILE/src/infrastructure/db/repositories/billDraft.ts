import type { BillDraftRepository } from '../../../application/ports/repositories';
import type { BillDraft } from '../../../domain/bill/bill';
import { readSql, writeSql } from '../sqlUnitOfWork';
import { idOf, type RepoDeps, type Row } from './common';

const SELECT =
  'SELECT id, bill_id, payload, created_at, updated_at FROM bill_draft WHERE slot = 1';

const toDraft = (r: Row): BillDraft => ({
  id: idOf(r.id),
  billId: r.bill_id == null ? null : idOf(r.bill_id),
  payload: JSON.parse(String(r.payload)),
  createdAt: Number(r.created_at),
  updatedAt: Number(r.updated_at),
});

/** HO-0062: one device-local draft slot. Never synced, so nothing is enqueued. */
export function makeBillDraftRepository({
  db,
  clock,
}: Omit<RepoDeps, 'ids'>): BillDraftRepository {
  const get: BillDraftRepository['get'] = async tx => {
    const r = (await readSql(db, tx).execute(SELECT)).rows[0];
    return r ? toDraft(r) : null;
  };
  return {
    get,
    async save(tx, d) {
      const now = clock.nowMs();
      await writeSql(tx, 'bill_draft').execute(
        `INSERT INTO bill_draft (id, slot, bill_id, payload, created_at, updated_at) VALUES (?, 1, ?, ?, ?, ?)
         ON CONFLICT (slot) DO UPDATE SET
           created_at = CASE WHEN bill_draft.id = excluded.id THEN bill_draft.created_at ELSE excluded.created_at END,
           id = excluded.id, bill_id = excluded.bill_id, payload = excluded.payload, updated_at = excluded.updated_at`,
        [d.id, d.billId, JSON.stringify(d.payload ?? null), now, now],
      );
      return (await get(tx)) as BillDraft;
    },
    async clear(tx) {
      await writeSql(tx, 'bill_draft').execute('DELETE FROM bill_draft');
    },
  };
}
