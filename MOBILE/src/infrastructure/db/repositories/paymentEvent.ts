import type { PaymentEventRepository } from '../../../application/ports/repositories';
import type { PaymentEvent } from '../../../domain/ledger/paymentEvent';
import { err, ok } from '../../../domain/shared/result';
import { readSql, writeSql } from '../sqlUnitOfWork';
import {
  enqueue,
  idOf,
  moneyOf,
  moneyParams,
  SCHEMA_VERSION,
  type RepoDeps,
  type Row,
} from './common';

const SELECT = `SELECT id, bill_id, payer_person_id, payee_person_id, amount_minor, currency, iso_exponent,
  app_digits, occurred_at, occurred_on, occurred_tz, reverses_event_id, corrects_event_id, note, created_at
  FROM payment_event`;

const toEvent = (r: Row): PaymentEvent => ({
  id: idOf(r.id),
  rev: 1,
  billId: idOf(r.bill_id),
  payerPersonId: idOf(r.payer_person_id),
  payeePersonId: idOf(r.payee_person_id),
  amountMinor: Number(r.amount_minor),
  money: moneyOf(r),
  occurredAt: Number(r.occurred_at),
  occurredOn: String(r.occurred_on),
  occurredTz: String(r.occurred_tz),
  reversesEventId: r.reverses_event_id == null ? null : idOf(r.reverses_event_id),
  correctsEventId: r.corrects_event_id == null ? null : idOf(r.corrects_event_id),
  note: String(r.note),
  createdAt: Number(r.created_at),
});

/** C5: append-only. There is no update or delete path; the schema also aborts both. */
export function makePaymentEventRepository({
  db,
  ids,
  clock,
}: RepoDeps): PaymentEventRepository {
  const get: PaymentEventRepository['get'] = async (id, tx) => {
    const r = (await readSql(db, tx).execute(SELECT + ' WHERE id = ?', [id]))
      .rows[0];
    return r ? toEvent(r) : null;
  };
  return {
    get,
    async append(tx, e) {
      const now = clock.nowMs();
      const r = await writeSql(tx, 'payment_event').execute(
        `INSERT INTO payment_event (id, bill_id, payer_person_id, payee_person_id, amount_minor, currency,
           iso_exponent, app_digits, occurred_at, occurred_on, occurred_tz, reverses_event_id, corrects_event_id,
           note, schema_version, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`,
        [
          e.id,
          e.billId,
          e.payerPersonId,
          e.payeePersonId,
          e.amountMinor,
          ...moneyParams(e.money),
          e.occurredAt,
          e.occurredOn,
          e.occurredTz,
          e.reversesEventId,
          e.correctsEventId,
          e.note,
          SCHEMA_VERSION,
          now,
          now,
        ],
      );
      if (r.rowsAffected !== 1) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      enqueue(tx, ids, 'payment_event', e.id, 'append', 1);
      return ok((await get(e.id, tx)) as PaymentEvent);
    },
    async listByBill(billId, tx) {
      const { rows } = await readSql(db, tx).execute(
        SELECT + ' WHERE bill_id = ? ORDER BY occurred_at, created_at, rowid',
        [billId],
      );
      return rows.map(toEvent);
    },
  };
}
