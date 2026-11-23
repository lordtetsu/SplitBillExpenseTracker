// MO-011 repository ports (ADR-MO-002 Decision 5, Decision 9 C1-C7).
// Writes take the UnitOfWork's TxScope (C6). Reads take an optional scope to read inside a unit.
// IDs come from the caller's IdGenerator, so a retried write with the same ID never duplicates:
// it returns ALREADY_EXISTS (AGENTS.md idempotency). Updates are guarded by the expected sync rev.
import type {
  Bill,
  BillDraft,
  BillRevision,
  BillRevisionContent,
  BillRevisionError,
} from '../../domain/bill/bill';
import type { PaymentEvent, PaymentEventFields } from '../../domain/ledger/paymentEvent';
import type { MoneyMeta } from '../../domain/money/currency';
import type { Person } from '../../domain/people/person';
import type { EntityId } from '../../domain/shared/entityId';
import type { Result } from '../../domain/shared/result';
import type { DateRange } from '../../domain/shared/period';
import type { LocalDate } from '../../domain/shared/sync';
import type {
  Transaction,
  TransactionFields,
  TransactionKind,
} from '../../domain/transaction/transaction';
import type { Category } from '../../domain/transaction/category';
import type { TxScope } from './persistence';

export type InsertError = { code: 'ALREADY_EXISTS' };
/** NOT_FOUND also covers tombstoned rows. REV_CONFLICT: the row changed since it was read. */
export type UpdateError = { code: 'NOT_FOUND' } | { code: 'REV_CONFLICT' };

export interface PersonRepository {
  insert(
    tx: TxScope,
    p: { id: EntityId; isSelf: boolean; displayName: string },
  ): Promise<Result<Person, InsertError>>;
  rename(
    tx: TxScope,
    id: EntityId,
    expectedRev: number,
    displayName: string,
  ): Promise<Result<Person, UpdateError>>;
  /** Me cannot be tombstoned (schema trigger SELF_IMMUTABLE). */
  tombstone(
    tx: TxScope,
    id: EntityId,
    expectedRev: number,
  ): Promise<Result<void, UpdateError>>;
  /** Includes tombstoned people: old bills still show their names (K3). */
  get(id: EntityId, tx?: TxScope): Promise<Person | null>;
  getSelf(tx?: TxScope): Promise<Person | null>;
  listLive(tx?: TxScope): Promise<Person[]>;
}

/** Inclusive local dates (ST-EXP-03 AC1). */
export type { DateRange };

export interface TransactionTotal {
  currency: string;
  kind: TransactionKind;
  /** C-3: exact and unbounded; read from SQL as TEXT. */
  totalMinor: bigint;
}

export interface TransactionCategoryTotal extends TransactionTotal {
  categoryId: EntityId | null;
}

/** SQL-side filters (ST-EXP-03, B8). Text search runs in the use case (translated category labels). */
export interface TransactionQuery {
  range: DateRange;
  kind?: TransactionKind;
  categoryIds?: readonly EntityId[];
  /** B8: one currency; inclusive bounds in ISO minor units. */
  amount?: { currency: string; minMinor?: number; maxMinor?: number };
}

export interface TransactionRepository {
  insert(
    tx: TxScope,
    t: TransactionFields & { id: EntityId },
  ): Promise<Result<Transaction, InsertError>>;
  /** Bulk path (import/restore): one prepared statement, inside the caller's unit. */
  insertMany(
    tx: TxScope,
    rows: readonly (TransactionFields & { id: EntityId })[],
  ): Promise<void>;
  update(
    tx: TxScope,
    id: EntityId,
    expectedRev: number,
    fields: TransactionFields,
  ): Promise<Result<Transaction, UpdateError>>;
  tombstone(
    tx: TxScope,
    id: EntityId,
    expectedRev: number,
  ): Promise<Result<void, UpdateError>>;
  /** Undo of a tombstone (EXP §1 snackbar); bumps rev like any mutation. */
  restore(
    tx: TxScope,
    id: EntityId,
    expectedRev: number,
  ): Promise<Result<Transaction, UpdateError>>;
  get(id: EntityId, tx?: TxScope): Promise<Transaction | null>;
  /** Live rows, newest date first. */
  listByDate(range: DateRange, tx?: TxScope): Promise<Transaction[]>;
  search(q: TransactionQuery, tx?: TxScope): Promise<Transaction[]>;
  totalsByDate(range: DateRange, tx?: TxScope): Promise<TransactionTotal[]>;
  totalsByCategory(range: DateRange, tx?: TxScope): Promise<TransactionCategoryTotal[]>;
  countLive(tx?: TxScope): Promise<number>;
}

export interface CategoryRepository {
  insert(
    tx: TxScope,
    c: { id: EntityId; kind: TransactionKind; name: string | null; defaultKey: string | null },
  ): Promise<Result<Category, InsertError>>;
  rename(tx: TxScope, id: EntityId, expectedRev: number, name: string): Promise<Result<Category, UpdateError>>;
  setArchived(
    tx: TxScope,
    id: EntityId,
    expectedRev: number,
    archived: boolean,
  ): Promise<Result<Category, UpdateError>>;
  /** Live categories incl. archived (they still label old rows, A10), in creation order, default "other" last. */
  list(tx?: TxScope): Promise<Category[]>;
}

/** One bill row in Me's view (R3, A11): Me's share of the current revision of a live bill. */
export interface BillShareRow {
  billId: EntityId;
  merchant: string;
  note: string;
  occurredOn: LocalDate;
  money: MoneyMeta;
  shareMinor: number;
  createdAt: number;
}

export interface BillSummary {
  billId: EntityId;
  rev: number;
  billRevision: number;
  merchant: string;
  occurredOn: LocalDate;
  currency: string;
  totalMinor: number;
}

export interface BillRepository {
  /** Bill header + revision 1, after checkRevision. */
  create(
    tx: TxScope,
    ids: { billId: EntityId; revisionId: EntityId },
    content: BillRevisionContent,
  ): Promise<Result<Bill, InsertError | BillRevisionError>>;
  /** New immutable revision n+1 (R5); bumps the bill's sync rev. */
  addRevision(
    tx: TxScope,
    billId: EntityId,
    expectedRev: number,
    revisionId: EntityId,
    content: BillRevisionContent,
  ): Promise<Result<Bill, UpdateError | InsertError | BillRevisionError>>;
  /** Soft delete (C4). Whether a bill may be deleted (no payments, ST-SPL-04 AC5) is the use case's rule. */
  tombstone(
    tx: TxScope,
    billId: EntityId,
    expectedRev: number,
  ): Promise<Result<void, UpdateError>>;
  get(billId: EntityId, tx?: TxScope): Promise<Bill | null>;
  /** All revisions, oldest first (bill history, JSON export revisions[]). */
  listRevisions(billId: EntityId, tx?: TxScope): Promise<BillRevision[]>;
  /** Live bills with their current revision header, newest date first. */
  listLive(tx?: TxScope): Promise<BillSummary[]>;
  /** AC6: bills where Me is not a participant give no row. Newest date first. */
  listMeShares(range: DateRange, tx?: TxScope): Promise<BillShareRow[]>;
}

export interface PaymentEventRepository {
  /** C5: the only write. */
  append(
    tx: TxScope,
    e: PaymentEventFields & { id: EntityId },
  ): Promise<Result<PaymentEvent, InsertError>>;
  get(id: EntityId, tx?: TxScope): Promise<PaymentEvent | null>;
  /** Oldest first. */
  listByBill(billId: EntityId, tx?: TxScope): Promise<PaymentEvent[]>;
}

export interface BillDraftRepository {
  /** Replaces the single draft slot (HO-0062). */
  save(
    tx: TxScope,
    d: { id: EntityId; billId: EntityId | null; payload: unknown },
  ): Promise<BillDraft>;
  get(tx?: TxScope): Promise<BillDraft | null>;
  clear(tx: TxScope): Promise<void>;
}

/** Device preferences (MO-013). Device-local, never synced, so nothing is enqueued. */
export interface Preferences {
  baseCurrency: string | null;
  r8AcknowledgedAt: number | null;
  onboardedAt: number | null;
  /** UI language; null = follow the device, English fallback (ST-ONB-02 AC1). */
  language: string | null;
  /** Number/date format locale; null = same as the UI language. */
  formatLocale: string | null;
  /** IANA zone for "today" and new entries; null = the phone's zone. */
  timeZone: string | null;
  /** ISO weekday 1 = Monday .. 7 = Sunday; null = format-locale default. */
  weekStart: number | null;
}

export interface PreferencesRepository {
  /** Defaults (all null) when the row does not exist yet. */
  get(tx?: TxScope): Promise<Preferences>;
  /** Merges the given fields into the single row. */
  update(tx: TxScope, patch: Partial<Preferences>): Promise<Preferences>;
}
