// MO-014 use cases for personal expense/income (ST-EXP-01..03, MONEY_RULES B1, B8, R3).
// Presentation calls these; they own validation and the unit of work. Each mutation and its outbox op
// commit together (the repository enqueues inside the same unit).
import {validateAmountMinor, type AmountError} from '../domain/money/amount';
import {getCurrency, moneyMetaOf} from '../domain/money/currency';
import type {EntityId} from '../domain/shared/entityId';
import type {DateRange} from '../domain/shared/period';
import {ALL_DATES} from '../domain/shared/period';
import {err, ok, type Result} from '../domain/shared/result';
import {isLocalDate, isTimeZoneName, type LocalDate} from '../domain/shared/sync';
import {DEFAULT_CATEGORIES, normalizeCategoryName, type Category} from '../domain/transaction/category';
import type {Transaction, TransactionFields, TransactionKind} from '../domain/transaction/transaction';
import type {IdGenerator, TxScope, UnitOfWork} from './ports/persistence';
import type {
  BillRepository,
  BillShareRow,
  CategoryRepository,
  TransactionRepository,
  UpdateError,
} from './ports/repositories';

export interface TxnDeps {
  uow: UnitOfWork;
  ids: IdGenerator;
  repos: {transactions: TransactionRepository; categories: CategoryRepository; bills: BillRepository};
}

/** Tables whose commits change what these reads return (feeds the live queries). */
export const ACTIVITY_TABLES = ['txn', 'category', 'bill', 'bill_revision', 'bill_participant'] as const;

export const MAX_NOTE = 2000;

export interface TransactionInput {
  kind: TransactionKind;
  /** ISO minor units from domain parseAmount. */
  amountMinor: number;
  currency: string;
  occurredOn: LocalDate;
  occurredTz: string;
  categoryId: EntityId | null;
  note: string;
}

export type SaveTransactionError =
  | {code: 'AMOUNT'; reason: AmountError['code'] | 'AMOUNT_ZERO'}
  | {code: 'CURRENCY'}
  | {code: 'DATE'}
  | {code: 'TIME_ZONE'}
  | {code: 'CATEGORY'}
  | {code: 'NOTE'}
  | UpdateError;

/**
 * Validates a form input against the registry and the live categories. An archived category is
 * accepted only when the edited row already has it (A10: it still labels old rows).
 */
export function validateTransaction(
  input: TransactionInput,
  categories: readonly Category[],
  current?: Transaction,
): Result<TransactionFields, SaveTransactionError> {
  const currency = getCurrency(input.currency);
  if (!currency) {
    return err({code: 'CURRENCY'});
  }
  if (input.amountMinor === 0) {
    return err({code: 'AMOUNT', reason: 'AMOUNT_ZERO'});
  }
  const amount = validateAmountMinor(input.amountMinor, currency);
  if (!amount.ok) {
    return err({code: 'AMOUNT', reason: amount.error.code});
  }
  if (!isLocalDate(input.occurredOn)) {
    return err({code: 'DATE'});
  }
  if (!isTimeZoneName(input.occurredTz)) {
    return err({code: 'TIME_ZONE'});
  }
  const cat = categories.find(c => c.id === input.categoryId);
  if (!cat || cat.kind !== input.kind || (cat.archivedAt != null && current?.categoryId !== cat.id)) {
    return err({code: 'CATEGORY'});
  }
  if (input.note.length > MAX_NOTE) {
    return err({code: 'NOTE'});
  }
  return ok({
    kind: input.kind,
    amountMinor: amount.value,
    money: moneyMetaOf(currency),
    occurredOn: input.occurredOn,
    occurredTz: input.occurredTz,
    categoryId: cat.id,
    note: input.note.trim(),
  });
}

/**
 * Create with a caller-held ID: the form keeps the same ID across retries, so a retry after a
 * committed save returns the saved row instead of a second expense (AGENTS.md idempotency).
 */
export async function createTransaction(
  d: TxnDeps,
  id: EntityId,
  input: TransactionInput,
): Promise<Result<Transaction, SaveTransactionError>> {
  return d.uow.run(async tx => {
    const fields = validateTransaction(input, await d.repos.categories.list(tx));
    if (!fields.ok) {
      return fields;
    }
    const r = await d.repos.transactions.insert(tx, {id, ...fields.value});
    if (!r.ok) {
      const existing = await d.repos.transactions.get(id, tx);
      return existing ? ok(existing) : err({code: 'NOT_FOUND'} as const);
    }
    return r;
  });
}

/** Edit in place (transactions are not ledger events; only bills have revisions, EXP §1). */
export async function editTransaction(
  d: TxnDeps,
  id: EntityId,
  expectedRev: number,
  input: TransactionInput,
): Promise<Result<Transaction, SaveTransactionError>> {
  return d.uow.run(async tx => {
    const current = await d.repos.transactions.get(id, tx);
    if (!current) {
      return err({code: 'NOT_FOUND'} as const);
    }
    const fields = validateTransaction(input, await d.repos.categories.list(tx), current);
    if (!fields.ok) {
      return fields;
    }
    return d.repos.transactions.update(tx, id, expectedRev, fields.value);
  });
}

/** Tombstone (C4). Returns the new rev, which the Undo snackbar passes to restoreTransaction. */
export async function deleteTransaction(
  d: TxnDeps,
  id: EntityId,
  expectedRev: number,
): Promise<Result<number, UpdateError>> {
  const r = await d.uow.run(tx => d.repos.transactions.tombstone(tx, id, expectedRev));
  return r.ok ? ok(expectedRev + 1) : r;
}

export function restoreTransaction(d: TxnDeps, id: EntityId, rev: number) {
  return d.uow.run(tx => d.repos.transactions.restore(tx, id, rev));
}

/**
 * Seeds the default categories that are missing (by kind + default_key), in table order, inside the
 * caller's unit (onboarding Finish). Idempotent: a retry or a second call inserts nothing.
 */
export async function seedDefaultCategories(
  tx: TxScope,
  categories: CategoryRepository,
  ids: IdGenerator,
): Promise<number> {
  const live = await categories.list(tx);
  const has = new Set(live.map(c => `${c.kind}:${c.defaultKey}`));
  let added = 0;
  for (const d of DEFAULT_CATEGORIES) {
    if (has.has(`${d.kind}:${d.key}`)) {
      continue;
    }
    const r = await categories.insert(tx, {id: ids.newId(), kind: d.kind, name: null, defaultKey: d.key});
    if (!r.ok) {
      throw new Error('CATEGORY_ID_COLLISION');
    }
    added++;
  }
  return added;
}

export type AddCategoryError = {code: 'NAME_REQUIRED'} | {code: 'DUPLICATE'};

/** Inline "+ Add category" (transaction form). Duplicate = same kind, same folded name (EXP §2). */
export async function addCategory(
  d: TxnDeps,
  kind: TransactionKind,
  rawName: string,
  labelOf: (c: Category) => string,
): Promise<Result<Category, AddCategoryError>> {
  const name = normalizeCategoryName(rawName);
  if (!name) {
    return err({code: 'NAME_REQUIRED'});
  }
  return d.uow.run(async tx => {
    const fold = (s: string) => s.normalize('NFC').toLowerCase();
    const live = await d.repos.categories.list(tx);
    if (live.some(c => c.kind === kind && fold(labelOf(c)) === fold(name))) {
      return err({code: 'DUPLICATE'} as const);
    }
    const r = await d.repos.categories.insert(tx, {id: d.ids.newId(), kind, name, defaultKey: null});
    if (!r.ok) {
      throw new Error('CATEGORY_ID_COLLISION');
    }
    return r;
  });
}

export interface ActivityFilter {
  range?: DateRange;
  kind?: TransactionKind;
  categoryIds?: readonly EntityId[];
  /** B8: one currency, inclusive bounds in ISO minor units. */
  amount?: {currency: string; minMinor?: number; maxMinor?: number};
  /** Local search over notes and category names (bills: merchant and note). */
  text?: string;
}

export type ActivityRow =
  | {type: 'txn'; txn: Transaction; category: Category | null}
  /** R3, A11: one read-only row per bill with Me's share; it is spending, never income. */
  | {type: 'billShare'; share: BillShareRow};

const rowDate = (r: ActivityRow) => (r.type === 'txn' ? r.txn.occurredOn : r.share.occurredOn);
const rowCreated = (r: ActivityRow) => (r.type === 'txn' ? r.txn.createdAt : r.share.createdAt);

/** List with search and filters, newest date first (ST-EXP-03). Payments are never listed (R3). */
export async function listActivity(
  d: TxnDeps,
  f: ActivityFilter,
  labelOf: (c: Category) => string,
): Promise<ActivityRow[]> {
  const range = f.range ?? ALL_DATES;
  const [txns, categories] = await Promise.all([
    d.repos.transactions.search({range, kind: f.kind, categoryIds: f.categoryIds, amount: f.amount}),
    d.repos.categories.list(),
  ]);
  const byId = new Map(categories.map(c => [c.id, c]));
  const rows: ActivityRow[] = txns.map(txn => ({
    type: 'txn',
    txn,
    category: txn.categoryId ? byId.get(txn.categoryId) ?? null : null,
  }));
  // Bill rows have no category and are expenses: a category or income filter excludes them.
  if (f.kind !== 'income' && !f.categoryIds?.length) {
    const shares = (await d.repos.bills.listMeShares(range)).filter(
      s =>
        !f.amount ||
        (s.money.currency === f.amount.currency &&
          (f.amount.minMinor == null || s.shareMinor >= f.amount.minMinor) &&
          (f.amount.maxMinor == null || s.shareMinor <= f.amount.maxMinor)),
    );
    rows.push(...shares.map(share => ({type: 'billShare' as const, share})));
  }
  const q = f.text?.trim().toLowerCase();
  const matches = (r: ActivityRow) =>
    !q ||
    (r.type === 'txn'
      ? [r.txn.note, r.category ? labelOf(r.category) : ''].some(s => s.toLowerCase().includes(q))
      : [r.share.merchant, r.share.note].some(s => s.toLowerCase().includes(q)));
  return rows
    .filter(matches)
    .sort((a, b) => rowDate(b).localeCompare(rowDate(a)) || rowCreated(b) - rowCreated(a));
}

/** ONB §3: the base-currency change dialog shows only when any transaction or bill exists. */
export async function hasRecords(d: Pick<TxnDeps, 'repos'>): Promise<boolean> {
  return (await d.repos.transactions.countLive()) > 0 || (await d.repos.bills.listLive()).length > 0;
}
