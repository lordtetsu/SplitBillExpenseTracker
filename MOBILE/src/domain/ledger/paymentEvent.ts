import type {MoneyMeta} from '../money/currency';
import type {EntityId} from '../shared/entityId';
import type {LocalDate} from '../shared/sync';

/**
 * C5: insert-only. A correction (R4, ST-SET-02) is a reversal (reversesEventId = original, counts
 * negative) plus, unless corrected to 0, a new payment (correctsEventId = original). A reversal only
 * cancels the record; it never means money moved back.
 */
export interface PaymentEventFields {
  readonly billId: EntityId;
  readonly payerPersonId: EntityId;
  readonly payeePersonId: EntityId;
  readonly amountMinor: number;
  readonly money: MoneyMeta;
  /** UTC epoch milliseconds. Informational; dates and filters use occurredOn (G-7, B8). */
  readonly occurredAt: number;
  /** Device-local date at entry (MONEY_RULES G-7). */
  readonly occurredOn: LocalDate;
  /** Device IANA time zone at entry. */
  readonly occurredTz: string;
  readonly reversesEventId: EntityId | null;
  /** The new payment written by a correction (label only; counts like any payment). */
  readonly correctsEventId: EntityId | null;
  /** Optional evidence note, max MAX_PAYMENT_NOTE. Never logged. */
  readonly note: string;
}

export const MAX_PAYMENT_NOTE = 2000;

export interface PaymentEvent extends PaymentEventFields {
  readonly id: EntityId;
  readonly rev: 1;
  readonly createdAt: number;
}
