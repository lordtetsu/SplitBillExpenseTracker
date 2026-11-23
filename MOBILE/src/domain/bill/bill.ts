// Bill aggregate (ST-SPL-01..04). A bill is a mutable header (sync rev, tombstone) plus immutable
// business revisions (C3, R5). Child rows (participants, items, shares) inherit the revision's money
// metadata (MONEY_RULES B1).
import {MAX_AMOUNT_MINOR} from '../money/amount';
import {getCurrency, type MoneyMeta} from '../money/currency';
import type {EntityId} from '../shared/entityId';
import {err, ok, type Result} from '../shared/result';
import {isLocalDate, type LocalDate, type SyncMeta, type Tombstoned} from '../shared/sync';
import {
  allocateBill,
  MAX_PARTICIPANTS,
  MIN_PARTICIPANTS,
  type ComponentInput,
  type Split,
} from '../split/engine';

export interface NewBillParticipant {
  readonly personId: EntityId;
  /** Engine position: 0 = first added ("Me" when included, B2). */
  readonly position: number;
  /** Obligation for this revision, ISO minor units. */
  readonly shareMinor: number;
}

export interface NewBillItemShare {
  readonly personId: EntityId;
  readonly shareMinor: number;
}

export interface NewBillItem {
  readonly position: number;
  readonly label: string;
  /** M7: integer 1-999; a weighed item is qty 1 with its line total. */
  readonly quantity: number;
  /** Line total before the item discount. Net = gross - discount. */
  readonly grossMinor: number;
  readonly discountMinor: number;
  readonly shares: readonly NewBillItemShare[];
}

/**
 * BE-006 F2 / A1: the part of the engine input (BillInput) that rows do not hold. items[k] belongs to
 * the bill_item at position k. Positions only, never person IDs or names. participantCount comes from
 * participant rows, item net from gross - discount, quantum from the stored iso_exponent/app_digits.
 * Format version = bill_revision.schema_version (A2).
 */
export interface AllocationInput {
  readonly items: readonly {readonly split: Split}[];
  readonly components: readonly ComponentInput[];
}

export interface BillRevisionContent {
  readonly payerPersonId: EntityId;
  readonly totalMinor: number;
  readonly money: MoneyMeta;
  readonly merchant: string;
  readonly note: string;
  readonly occurredOn: LocalDate;
  readonly occurredTz: string;
  readonly roundingPolicyId: string;
  readonly calculationVersion: number;
  readonly registryRevision: number;
  /** A4: required on every new revision. */
  readonly allocationInput: AllocationInput;
  readonly participants: readonly NewBillParticipant[];
  readonly items: readonly NewBillItem[];
}

type WithId<T> = T & {readonly id: EntityId};

export interface BillItem extends WithId<Omit<NewBillItem, 'shares'>> {
  readonly shares: readonly WithId<NewBillItemShare>[];
}

export interface BillRevision extends Omit<BillRevisionContent, 'participants' | 'items' | 'allocationInput'> {
  /** null only on pre-002 debug rows (A4). */
  readonly allocationInput: AllocationInput | null;
  readonly id: EntityId;
  readonly billId: EntityId;
  /** Business revision number (1, 2, ...), not the sync rev. */
  readonly billRevision: number;
  readonly createdAt: number;
  readonly participants: readonly WithId<NewBillParticipant>[];
  readonly items: readonly BillItem[];
}

export interface Bill extends SyncMeta, Tombstoned {
  readonly current: BillRevision;
}

/** HO-0062: the single open bill draft; device-local, never synced. Payload is the editor's state. */
export interface BillDraft {
  readonly id: EntityId;
  readonly billId: EntityId | null;
  readonly payload: unknown;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export type BillRevisionError =
  | {code: 'PARTICIPANT_COUNT'}
  /** Positions are not exactly 0..n-1, or a person appears twice. */
  | {code: 'PARTICIPANTS'}
  | {code: 'PAYER_NOT_PARTICIPANT'}
  /** Currency unknown, or its metadata differs from the registry. */
  | {code: 'CURRENCY'}
  | {code: 'DATE'}
  /** An amount is not a whole number of quanta in 0..MAX_AMOUNT_MINOR. */
  | {code: 'AMOUNT'}
  /** Item positions, quantity, discount above gross, or a share for a non-participant. */
  | {code: 'ITEMS'}
  /** PRD §6.6: Σ item shares = item net. */
  | {code: 'ITEM_SHARE_SUM'; item: number}
  /** PRD §6.6: Σ participant obligations = grand total. */
  | {code: 'SHARE_SUM'}
  /** A1/A4: allocation input missing, malformed, or rejected by the engine. */
  | {code: 'ALLOCATION_INPUT'}
  /** A3: recomputing from allocation input does not give the stored shares and total (I5). */
  | {code: 'ALLOCATION_MISMATCH'};

const isPositions = (ps: readonly number[]) => [...ps].sort((a, b) => a - b).every((p, i) => p === i);

/** Persistence-boundary guard: a revision is saved only if it balances exactly (AC1, AC10). */
export function checkRevision(c: BillRevisionContent): Result<BillRevisionContent, BillRevisionError> {
  const currency = getCurrency(c.money.currency);
  if (!currency || currency.isoExponent !== c.money.isoExponent || currency.appDigits !== c.money.appDigits) {
    return err({code: 'CURRENCY'});
  }
  if (!isLocalDate(c.occurredOn)) {
    return err({code: 'DATE'});
  }
  const amountOk = (m: number) =>
    Number.isSafeInteger(m) && m >= 0 && m <= MAX_AMOUNT_MINOR && m % currency.quantum === 0;
  const n = c.participants.length;
  if (n < MIN_PARTICIPANTS || n > MAX_PARTICIPANTS) {
    return err({code: 'PARTICIPANT_COUNT'});
  }
  const people = new Set(c.participants.map(p => p.personId));
  if (people.size !== n || !isPositions(c.participants.map(p => p.position))) {
    return err({code: 'PARTICIPANTS'});
  }
  if (!people.has(c.payerPersonId)) {
    return err({code: 'PAYER_NOT_PARTICIPANT'});
  }
  const amounts = [
    c.totalMinor,
    ...c.participants.map(p => p.shareMinor),
    ...c.items.flatMap(i => [i.grossMinor, i.discountMinor, ...i.shares.map(s => s.shareMinor)]),
  ];
  if (!amounts.every(amountOk)) {
    return err({code: 'AMOUNT'});
  }
  if (
    !isPositions(c.items.map(i => i.position)) ||
    c.items.some(
      i =>
        !Number.isInteger(i.quantity) ||
        i.quantity < 1 ||
        i.quantity > 999 ||
        i.discountMinor > i.grossMinor ||
        new Set(i.shares.map(s => s.personId)).size !== i.shares.length ||
        i.shares.some(s => !people.has(s.personId)),
    )
  ) {
    return err({code: 'ITEMS'});
  }
  for (const item of c.items) {
    const sum = item.shares.reduce((a, s) => a + BigInt(s.shareMinor), 0n);
    if (sum !== BigInt(item.grossMinor - item.discountMinor)) {
      return err({code: 'ITEM_SHARE_SUM', item: item.position});
    }
  }
  const total = c.participants.reduce((a, p) => a + BigInt(p.shareMinor), 0n);
  if (total !== BigInt(c.totalMinor)) {
    return err({code: 'SHARE_SUM'});
  }
  return checkAllocation(c);
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Structural check only; the engine validates every split and amount itself. */
function isAllocationInput(v: unknown, itemCount: number): v is AllocationInput {
  return (
    isObject(v) &&
    Array.isArray(v.items) &&
    v.items.length === itemCount &&
    v.items.every(i => isObject(i) && isObject(i.split) && typeof i.split.method === 'string') &&
    Array.isArray(v.components) &&
    v.components.every(x => isObject(x) && isObject(x.amount) && isObject(x.split))
  );
}

/**
 * A3: rebuild BillInput from the rows plus allocation input, run allocateBill, and require that it
 * reproduces the stored item shares, participant shares and grand total exactly. The quantum comes
 * from the revision's stored money metadata, never from today's registry (A1).
 */
export function checkAllocation(c: BillRevisionContent): Result<BillRevisionContent, BillRevisionError> {
  const input: unknown = c.allocationInput;
  if (!isAllocationInput(input, c.items.length)) {
    return err({code: 'ALLOCATION_INPUT'});
  }
  const items = [...c.items].sort((a, b) => a.position - b.position);
  const byPosition = [...c.participants].sort((a, b) => a.position - b.position);
  let r: ReturnType<typeof allocateBill>;
  try {
    r = allocateBill({
      participantCount: byPosition.length,
      quantum: 10 ** (c.money.isoExponent - c.money.appDigits),
      items: items.map((i, k) => ({net: i.grossMinor - i.discountMinor, split: input.items[k].split})),
      components: input.components,
    });
  } catch {
    // A malformed split shape (e.g. from a future remote payload) is a rejected input, not a crash.
    return err({code: 'ALLOCATION_INPUT'});
  }
  if (!r.ok) {
    return err({code: 'ALLOCATION_INPUT'});
  }
  const a = r.value;
  const same =
    a.grandTotal === c.totalMinor &&
    byPosition.every((p, pos) => a.totals[pos] === p.shareMinor) &&
    items.every((item, k) => {
      const stored = new Map(item.shares.map(s => [s.personId, s.shareMinor]));
      return byPosition.every((p, pos) => a.itemShares[k][pos] === (stored.get(p.personId) ?? 0));
    });
  return same ? ok(c) : err({code: 'ALLOCATION_MISMATCH'});
}
