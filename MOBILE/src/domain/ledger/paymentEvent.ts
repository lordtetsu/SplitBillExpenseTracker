import type {MoneyMeta} from '../money/currency';
import type {EntityId} from '../shared/entityId';

/** C5: insert-only; a correction is a new event whose reversesEventId points at the original. */
export interface PaymentEventFields {
  readonly billId: EntityId;
  readonly payerPersonId: EntityId;
  readonly payeePersonId: EntityId;
  readonly amountMinor: number;
  readonly money: MoneyMeta;
  /** UTC epoch milliseconds. */
  readonly occurredAt: number;
  readonly reversesEventId: EntityId | null;
}

export interface PaymentEvent extends PaymentEventFields {
  readonly id: EntityId;
  readonly rev: 1;
  readonly createdAt: number;
}
