import {sumMinor} from '../money/amount';

export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERPAID';

/**
 * R4 / I9: outstanding = obligation − Σ payment events (a reversal is a negative event).
 * Paying more than the obligation is OVERPAID with no credit (IDN-014). Exact bigint (C-3).
 * shortcut: status only; payment validation, events and revisions land with the ledger (MO-016).
 */
export function paymentStatus(
  obligationMinor: number,
  eventsMinor: readonly number[],
): {outstanding: bigint; status: PaymentStatus} {
  const paid = sumMinor(eventsMinor);
  const outstanding = BigInt(obligationMinor) - paid;
  const status =
    outstanding === 0n ? 'PAID' : outstanding < 0n ? 'OVERPAID' : paid > 0n ? 'PARTIAL' : 'UNPAID';
  return {outstanding, status};
}
