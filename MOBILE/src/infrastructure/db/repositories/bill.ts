import type { TxScope } from '../../../application/ports/persistence';
import type { BillRepository } from '../../../application/ports/repositories';
import {
  checkRevision,
  type Bill,
  type BillItem,
  type BillRevision,
  type BillRevisionContent,
} from '../../../domain/bill/bill';
import type { EntityId } from '../../../domain/shared/entityId';
import { err, ok } from '../../../domain/shared/result';
import type { SqlExec } from '../migrate';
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

const LIVE = 'SELECT 1 FROM bill WHERE id = ? AND deleted_at IS NULL';
const REVISION_COLS = `id, bill_id, bill_revision, payer_person_id, total_minor, currency, iso_exponent,
  app_digits, rounding_policy_id, calculation_version, registry_version, merchant, note, occurred_on,
  occurred_tz, allocation_input, created_at`;

async function loadRevision(sql: SqlExec, r: Row): Promise<BillRevision> {
  const id = idOf(r.id);
  const participants = (
    await sql.execute(
      'SELECT id, person_id, position, share_minor FROM bill_participant WHERE bill_revision_id = ? ORDER BY position',
      [id],
    )
  ).rows.map(p => ({
    id: idOf(p.id),
    personId: idOf(p.person_id),
    position: Number(p.position),
    shareMinor: Number(p.share_minor),
  }));
  const shares = (
    await sql.execute(
      `SELECT s.id, s.bill_item_id, s.person_id, s.share_minor FROM bill_item_share s
       JOIN bill_item i ON i.id = s.bill_item_id JOIN bill_participant p
         ON p.bill_revision_id = i.bill_revision_id AND p.person_id = s.person_id
       WHERE i.bill_revision_id = ? ORDER BY i.position, p.position`,
      [id],
    )
  ).rows;
  const items: BillItem[] = (
    await sql.execute(
      `SELECT id, position, label, quantity, gross_minor, discount_minor FROM bill_item
       WHERE bill_revision_id = ? ORDER BY position`,
      [id],
    )
  ).rows.map(i => ({
    id: idOf(i.id),
    position: Number(i.position),
    label: String(i.label),
    quantity: Number(i.quantity),
    grossMinor: Number(i.gross_minor),
    discountMinor: Number(i.discount_minor),
    shares: shares
      .filter(s => s.bill_item_id === i.id)
      .map(s => ({
        id: idOf(s.id),
        personId: idOf(s.person_id),
        shareMinor: Number(s.share_minor),
      })),
  }));
  return {
    id,
    billId: idOf(r.bill_id),
    billRevision: Number(r.bill_revision),
    payerPersonId: idOf(r.payer_person_id),
    totalMinor: Number(r.total_minor),
    money: moneyOf(r),
    merchant: String(r.merchant),
    note: String(r.note),
    occurredOn: String(r.occurred_on),
    occurredTz: String(r.occurred_tz),
    roundingPolicyId: String(r.rounding_policy_id),
    calculationVersion: Number(r.calculation_version),
    registryRevision: Number(r.registry_version),
    allocationInput: JSON.parse(String(r.allocation_input)) as BillRevision['allocationInput'],
    createdAt: Number(r.created_at),
    participants,
    items,
  };
}

export function makeBillRepository({
  db,
  ids,
  clock,
}: RepoDeps): BillRepository {
  /** Writes one immutable revision and its children; content must already pass checkRevision. */
  async function insertRevision(
    tx: TxScope,
    billId: EntityId,
    revisionId: EntityId,
    billRevision: number,
    c: BillRevisionContent,
    now: number,
  ) {
    await writeSql(tx, 'bill_revision').execute(
      `INSERT INTO bill_revision (id, bill_id, bill_revision, payer_person_id, total_minor, currency,
         iso_exponent, app_digits, rounding_policy_id, calculation_version, registry_version, merchant,
         note, occurred_on, occurred_tz, allocation_input, schema_version, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        revisionId,
        billId,
        billRevision,
        c.payerPersonId,
        c.totalMinor,
        ...moneyParams(c.money),
        c.roundingPolicyId,
        c.calculationVersion,
        c.registryRevision,
        c.merchant,
        c.note,
        c.occurredOn,
        c.occurredTz,
        JSON.stringify(c.allocationInput),
        SCHEMA_VERSION,
        now,
        now,
      ],
    );
    await writeSql(tx, 'bill_participant').executeMany(
      `INSERT INTO bill_participant (id, bill_revision_id, person_id, position, share_minor,
         schema_version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      c.participants.map(p => [
        ids.newId(),
        revisionId,
        p.personId,
        p.position,
        p.shareMinor,
        SCHEMA_VERSION,
        now,
        now,
      ]),
    );
    const itemIds = c.items.map(() => ids.newId());
    await writeSql(tx, 'bill_item').executeMany(
      `INSERT INTO bill_item (id, bill_revision_id, position, label, quantity, gross_minor,
         discount_minor, schema_version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c.items.map((i, k) => [
        itemIds[k],
        revisionId,
        i.position,
        i.label,
        i.quantity,
        i.grossMinor,
        i.discountMinor,
        SCHEMA_VERSION,
        now,
        now,
      ]),
    );
    await writeSql(tx, 'bill_item_share').executeMany(
      `INSERT INTO bill_item_share (id, bill_item_id, person_id, share_minor, schema_version,
         created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      c.items.flatMap((i, k) =>
        i.shares.map(s => [
          ids.newId(),
          itemIds[k],
          s.personId,
          s.shareMinor,
          SCHEMA_VERSION,
          now,
          now,
        ]),
      ),
    );
  }

  const revisionExists = async (tx: TxScope, id: EntityId) =>
    (
      await readSql(db, tx).execute(
        'SELECT 1 FROM bill_revision WHERE id = ?',
        [id],
      )
    ).rows.length > 0;

  const get: BillRepository['get'] = async (billId, tx) => {
    const sql = readSql(db, tx);
    const b = (
      await sql.execute(
        'SELECT id, rev, created_at, updated_at, deleted_at FROM bill WHERE id = ? AND deleted_at IS NULL',
        [billId],
      )
    ).rows[0];
    const r = (
      await sql.execute(
        `SELECT ${REVISION_COLS} FROM bill_revision WHERE bill_id = ? ORDER BY bill_revision DESC LIMIT 1`,
        [billId],
      )
    ).rows[0];
    if (!b || !r) {
      return null;
    }
    return {
      id: idOf(b.id),
      rev: Number(b.rev),
      createdAt: Number(b.created_at),
      updatedAt: Number(b.updated_at),
      deletedAt: numOrNull(b.deleted_at),
      current: await loadRevision(sql, r),
    };
  };

  return {
    get,
    async create(tx, { billId, revisionId }, content) {
      const checked = checkRevision(content);
      if (!checked.ok) {
        return checked;
      }
      if (await revisionExists(tx, revisionId)) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      const now = clock.nowMs();
      const r = await writeSql(tx, 'bill').execute(
        `INSERT INTO bill (id, schema_version, created_at, updated_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (id) DO NOTHING`,
        [billId, SCHEMA_VERSION, now, now],
      );
      if (r.rowsAffected !== 1) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      await insertRevision(tx, billId, revisionId, 1, content, now);
      enqueue(tx, ids, 'bill', billId, 'upsert', 1);
      // E1: the immutable revision aggregate travels as its own never-coalesced append op.
      enqueue(tx, ids, 'bill_revision', revisionId, 'append', 1);
      return ok((await get(billId, tx)) as Bill);
    },
    async addRevision(tx, billId, expectedRev, revisionId, content) {
      const checked = checkRevision(content);
      if (!checked.ok) {
        return checked;
      }
      // A retried save with the same revision ID is reported, never written twice.
      if (await revisionExists(tx, revisionId)) {
        return err({ code: 'ALREADY_EXISTS' });
      }
      const sql = writeSql(tx, 'bill');
      const now = clock.nowMs();
      const r = await sql.execute(
        `UPDATE bill SET rev = rev + 1, updated_at = ? WHERE id = ? AND rev = ? AND deleted_at IS NULL`,
        [now, billId, expectedRev],
      );
      const g = await guarded(sql, r.rowsAffected, LIVE, billId);
      if (!g.ok) {
        return g;
      }
      const next = Number(
        (
          await sql.execute(
            'SELECT max(bill_revision) + 1 AS n FROM bill_revision WHERE bill_id = ?',
            [billId],
          )
        ).rows[0].n,
      );
      await insertRevision(tx, billId, revisionId, next, content, now);
      enqueue(tx, ids, 'bill', billId, 'upsert', expectedRev + 1);
      enqueue(tx, ids, 'bill_revision', revisionId, 'append', 1);
      return ok((await get(billId, tx)) as Bill);
    },
    async tombstone(tx, billId, expectedRev) {
      const sql = writeSql(tx, 'bill');
      const now = clock.nowMs();
      const r = await sql.execute(
        `UPDATE bill SET deleted_at = ?, rev = rev + 1, updated_at = ?
         WHERE id = ? AND rev = ? AND deleted_at IS NULL`,
        [now, now, billId, expectedRev],
      );
      const g = await guarded(sql, r.rowsAffected, LIVE, billId);
      if (g.ok) {
        enqueue(tx, ids, 'bill', billId, 'tombstone', expectedRev + 1);
      }
      return g;
    },
    async listRevisions(billId, tx) {
      const sql = readSql(db, tx);
      const { rows } = await sql.execute(
        `SELECT ${REVISION_COLS} FROM bill_revision WHERE bill_id = ? ORDER BY bill_revision`,
        [billId],
      );
      const out: BillRevision[] = [];
      for (const r of rows) {
        out.push(await loadRevision(sql, r));
      }
      return out;
    },
    async listLive(tx) {
      const { rows } = await readSql(db, tx).execute(
        `SELECT b.id, b.rev, r.bill_revision, r.merchant, r.occurred_on, r.currency, r.total_minor
         FROM bill b JOIN bill_revision r ON r.bill_id = b.id
           AND r.bill_revision = (SELECT max(bill_revision) FROM bill_revision WHERE bill_id = b.id)
         WHERE b.deleted_at IS NULL ORDER BY r.occurred_on DESC, b.created_at DESC`,
      );
      return rows.map(r => ({
        billId: idOf(r.id),
        rev: Number(r.rev),
        billRevision: Number(r.bill_revision),
        merchant: String(r.merchant),
        occurredOn: String(r.occurred_on),
        currency: String(r.currency),
        totalMinor: Number(r.total_minor),
      }));
    },
    async listMeShares({ from, to }, tx) {
      const { rows } = await readSql(db, tx).execute(
        `SELECT b.id, b.created_at, r.merchant, r.note, r.occurred_on, r.currency, r.iso_exponent, r.app_digits,
           p.share_minor
         FROM bill b JOIN bill_revision r ON r.bill_id = b.id
           AND r.bill_revision = (SELECT max(bill_revision) FROM bill_revision WHERE bill_id = b.id)
         JOIN bill_participant p ON p.bill_revision_id = r.id
         JOIN person me ON me.id = p.person_id AND me.is_self = 1
         WHERE b.deleted_at IS NULL AND r.occurred_on BETWEEN ? AND ?
         ORDER BY r.occurred_on DESC, b.created_at DESC`,
        [from, to],
      );
      return rows.map(r => ({
        billId: idOf(r.id),
        merchant: String(r.merchant),
        note: String(r.note),
        occurredOn: String(r.occurred_on),
        money: moneyOf(r),
        shareMinor: Number(r.share_minor),
        createdAt: Number(r.created_at),
      }));
    },
  };
}
