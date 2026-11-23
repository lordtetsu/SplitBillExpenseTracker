// Bill aggregate (ST-SPL-01..04). A bill is a mutable header (sync rev, tombstone) plus immutable
// business revisions (C3, R5). Child rows (participants, items, shares) inherit the revision's money
// metadata (MONEY_RULES B1).
import {MAX_AMOUNT_MINOR} from '../money/amount';
import {getCurrency, type MoneyMeta} from '../money/currency';
import type {EntityId} from '../shared/entityId';
import {err, ok, type Result} from '../shared/result';
import {isLocalDate, type LocalDate, type SyncMeta, type Tombstoned} from '../shared/sync';
import {MAX_PARTICIPANTS, MIN_PARTICIPANTS} from '../split/engine';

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
  /** Engine input not normalised into rows (item split specs, components). Positions only, no names. */
  readonly allocationInput: unknown;
  readonly participants: readonly NewBillParticipant[];
  readonly items: readonly NewBillItem[];
}

type WithId<T> = T & {readonly id: EntityId};

export interface BillItem extends WithId<Omit<NewBillItem, 'shares'>> {
  readonly shares: readonly WithId<NewBillItemShare>[];
}

export interface BillRevision extends Omit<BillRevisionContent, 'participants' | 'items'> {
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
  | {code: 'SHARE_SUM'};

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
  return total === BigInt(c.totalMinor) ? ok(c) : err({code: 'SHARE_SUM'});
}
