import type {MoneyMeta} from '../money/currency';
import type {EntityId} from '../shared/entityId';
import type {LocalDate} from '../shared/sync';

/** C5: insert-only; a correction is a new event whose reversesEventId points at the original. */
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
}

export interface PaymentEvent extends PaymentEventFields {
  readonly id: EntityId;
  readonly rev: 1;
  readonly createdAt: number;
}
