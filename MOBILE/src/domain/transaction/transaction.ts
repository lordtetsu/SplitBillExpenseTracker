import type {MoneyMeta} from '../money/currency';
import type {LocalDate, SyncMeta, Tombstoned} from '../shared/sync';

export type TransactionKind = 'expense' | 'income';

export interface TransactionFields {
  readonly kind: TransactionKind;
  /** ISO minor units, safe integer 0..MAX_AMOUNT_MINOR. */
  readonly amountMinor: number;
  readonly money: MoneyMeta;
  readonly occurredOn: LocalDate;
  /** IANA timezone the date was entered in. */
  readonly occurredTz: string;
}

export interface Transaction extends SyncMeta, Tombstoned, TransactionFields {}
