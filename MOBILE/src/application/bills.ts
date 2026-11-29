// MO-015 / MO-038 use cases for the manual bill editor (ST-SPL-01..04). Presentation calls these; they own
// the draft slot (HO-0062), the confirm unit of work and the delete rule (ST-SPL-04 AC5).
import { checkRevision, type BillRevisionError } from '../domain/bill/bill';
import {
  allocateDraft,
  asDraft,
  DRAFT_VERSION,
  toRevisionContent,
  type BillEditorDraft,
  type ContentError,
} from '../domain/bill/editor';
import type { PaymentEvent } from '../domain/ledger/paymentEvent';
import type { Person } from '../domain/people/person';
import type { EntityId } from '../domain/shared/entityId';
import { err, ok, type Result } from '../domain/shared/result';
import type { BillError } from '../domain/split/engine';
import type { Bill } from '../domain/bill/bill';
import type { IdGenerator, UnitOfWork } from './ports/persistence';
import type {
  BillDraftRepository,
  BillRepository,
  PaymentEventRepository,
  PersonRepository,
  UpdateError,
} from './ports/repositories';

export interface BillDeps {
  uow: UnitOfWork;
  ids: IdGenerator;
  repos: {
    bills: BillRepository;
    billDraft: BillDraftRepository;
    people: PersonRepository;
    payments: PaymentEventRepository;
  };
}

/** Tables whose commits change the bill detail (feeds useLiveQuery). */
export const BILL_TABLES = [
  'bill',
  'bill_revision',
  'payment_event',
  'person',
] as const;

/** A fresh draft: Me first and payer (R1, R2). Me is created with the bill when the vault has none (K1). */
export async function newDraft(
  d: BillDeps,
  o: { currency: string; today: string; timeZone: string; meName: string },
): Promise<BillEditorDraft> {
  const self = await d.repos.people.getSelf();
  const me = self
    ? {
        id: self.id,
        name: self.displayName,
        isSelf: true,
        isNew: false,
        linked: false,
      }
    : {
        id: d.ids.newId(),
        name: o.meName,
        isSelf: true,
        isNew: true,
        linked: false,
      };
  return {
    v: DRAFT_VERSION,
    billId: d.ids.newId(),
    revisionId: d.ids.newId(),
    step: 0,
    merchant: '',
    occurredOn: o.today,
    occurredTz: o.timeZone,
    currency: o.currency,
    note: '',
    items: [],
    components: [],
    people: [me],
    payerId: me.id,
    receiptTotalMinor: null,
    defaultMethod: 'equal',
  };
}

export async function loadDraft(d: BillDeps): Promise<BillEditorDraft | null> {
  return asDraft((await d.repos.billDraft.get())?.payload);
}

/** Autosave (~500 ms debounce, and on background). Device-local, never enqueued. */
export function saveDraft(
  d: BillDeps,
  draft: BillEditorDraft,
): Promise<unknown> {
  return d.uow.run(tx =>
    d.repos.billDraft.save(tx, {
      id: draft.billId as EntityId,
      billId: null,
      payload: draft,
    }),
  );
}

export function discardDraft(d: BillDeps): Promise<void> {
  return d.uow.run(tx => d.repos.billDraft.clear(tx));
}

export type ConfirmError =
  | { code: 'ALLOCATION'; error: BillError }
  | ContentError
  | { code: 'REVISION'; error: BillRevisionError };

/**
 * Confirm (ST-SPL-04 AC1): new people, the bill, revision 1, participants, items, item shares and the
 * allocation input commit in one unit of work with their outbox ops, and the draft is cleared in it.
 * The guard (checkRevision, incl. the A3 recompute) runs before any write. A retry after a committed
 * confirm returns the same bill (the draft holds the bill ID).
 */
export async function confirmBill(
  d: BillDeps,
  draft: BillEditorDraft,
): Promise<Result<EntityId, ConfirmError>> {
  const billId = draft.billId as EntityId;
  const a = allocateDraft(draft);
  if (!a.ok) {
    return err({ code: 'ALLOCATION', error: a.error });
  }
  const content = toRevisionContent(draft, a.value);
  if (!content.ok) {
    return content;
  }
  const checked = checkRevision(content.value);
  if (!checked.ok) {
    return err({ code: 'REVISION', error: checked.error });
  }
  return d.uow.run(async tx => {
    if (await d.repos.bills.get(billId, tx)) {
      await d.repos.billDraft.clear(tx);
      return ok(billId);
    }
    for (const p of draft.people.filter(x => x.isNew)) {
      const r = await d.repos.people.insert(tx, {
        id: p.id as EntityId,
        isSelf: p.isSelf,
        displayName: p.name,
      });
      if (!r.ok) {
        throw new Error('PERSON_ID_COLLISION');
      }
    }
    const r = await d.repos.bills.create(
      tx,
      { billId, revisionId: draft.revisionId as EntityId },
      checked.value,
    );
    if (!r.ok) {
      // Throwing rolls back the people inserted above: all of the bill or nothing (A17).
      throw new Error(`BILL_CREATE_${r.error.code}`);
    }
    await d.repos.billDraft.clear(tx);
    return ok(billId);
  });
}

export interface BillDetail {
  bill: Bill;
  /** By person ID, includes tombstoned people (K3). */
  people: Map<string, Person>;
  payments: PaymentEvent[];
}

export async function loadBillDetail(
  d: BillDeps,
  billId: EntityId,
): Promise<BillDetail | null> {
  const bill = await d.repos.bills.get(billId);
  if (!bill) {
    return null;
  }
  const people = new Map<string, Person>();
  for (const p of bill.current.participants) {
    const person = await d.repos.people.get(p.personId);
    if (person) {
      people.set(person.id, person);
    }
  }
  return { bill, people, payments: await d.repos.payments.listByBill(billId) };
}

/** ST-SPL-04 AC5: only a bill with no payment events (incl. reversals) can be deleted. */
export async function deleteBill(
  d: BillDeps,
  billId: EntityId,
  expectedRev: number,
): Promise<Result<void, { code: 'HAS_PAYMENTS' } | UpdateError>> {
  return d.uow.run(async tx => {
    if ((await d.repos.payments.listByBill(billId, tx)).length > 0) {
      return err({ code: 'HAS_PAYMENTS' } as const);
    }
    return d.repos.bills.tombstone(tx, billId, expectedRev);
  });
}
