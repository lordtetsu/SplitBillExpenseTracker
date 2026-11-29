// MO-016 settlement ledger (ST-SET-01..03, R2, R4, R5, MONEY_RULES B7, C-3). Pure: no storage, no UI.
import type {BillRevision} from '../bill/bill';
import type {MoneyMeta} from '../money/currency';
import type {EntityId} from '../shared/entityId';
import type {LocalDate} from '../shared/sync';
import type {PaymentEvent} from './paymentEvent';
import {paymentStatus, type PaymentStatus} from './paymentStatus';

/** R4: a reversal counts negative, so an event and its reversal net to zero. */
export const signedMinor = (e: Pick<PaymentEvent, 'amountMinor' | 'reversesEventId'>): number =>
  e.reversesEventId ? -e.amountMinor : e.amountMinor;

/** A19 / G-7: ISO local dates compare as strings. */
export const isAfterDay = (date: LocalDate, today: LocalDate): boolean => date > today;

export interface Position {
  /** The debtor; owes the bill payer (R2). */
  personId: EntityId;
  obligationMinor: number;
  /** Σ signed events, exact (C-3). */
  paid: bigint;
  /** Negative = overpaid by that much; never a credit (IDN-014). */
  outstanding: bigint;
  status: PaymentStatus;
}

/**
 * Each non-payer of the current revision, then anyone else with payments on the bill (removed in a
 * later revision, R5): obligation 0, so they show OVERPAID by what they paid (GV-20, A16).
 */
export function billPositions(
  rev: Pick<BillRevision, 'payerPersonId' | 'participants'>,
  events: readonly PaymentEvent[],
): Position[] {
  const obligations = new Map<EntityId, number>();
  for (const p of rev.participants) {
    if (p.personId !== rev.payerPersonId) {
      obligations.set(p.personId, p.shareMinor);
    }
  }
  for (const e of events) {
    if (!obligations.has(e.payerPersonId)) {
      obligations.set(e.payerPersonId, 0);
    }
  }
  return [...obligations].map(([personId, obligationMinor]) => {
    const mine = events.filter(e => e.payerPersonId === personId).map(signedMinor);
    const {outstanding, status} = paymentStatus(obligationMinor, mine);
    return {personId, obligationMinor, paid: BigInt(obligationMinor) - outstanding, outstanding, status};
  });
}

/** IDs of events that a later reversal cancelled (badge `payment.event.reversed`). */
export const reversedIds = (events: readonly PaymentEvent[]): Set<EntityId> =>
  new Set(events.flatMap(e => (e.reversesEventId ? [e.reversesEventId] : [])));

export interface BillBalance {
  billId: EntityId;
  merchant: string;
  occurredOn: LocalDate;
  money: MoneyMeta;
  payerPersonId: EntityId;
  positions: Position[];
}

export interface PersonLine {
  currency: string;
  direction: 'owesYou' | 'youOwe';
  amount: bigint;
}

export interface PersonBalance {
  personId: EntityId;
  /** Per currency and direction; never netted across currencies or directions. */
  lines: PersonLine[];
  /** Excess paid, per currency (no credit). */
  overpaid: {currency: string; amount: bigint}[];
  status: PaymentStatus;
  bills: {bill: BillBalance; position: Position; direction: 'owesYou' | 'youOwe'}[];
}

export interface CurrencyTotals {
  currency: string;
  owedToYou: bigint;
  youOwe: bigint;
}

/** Several positions → one badge: anything still open wins, then overpaid, then paid. */
export function combinedStatus(statuses: readonly PaymentStatus[]): PaymentStatus {
  if (statuses.some(s => s === 'UNPAID' || s === 'PARTIAL')) {
    return statuses.every(s => s === 'UNPAID') ? 'UNPAID' : 'PARTIAL';
  }
  return statuses.some(s => s === 'OVERPAID') ? 'OVERPAID' : 'PAID';
}

function addTo<K>(m: Map<K, bigint>, k: K, v: bigint) {
  m.set(k, (m.get(k) ?? 0n) + v);
}

/**
 * ST-SET-03: Me's position per currency and per counterpart (grouped by person ID, B7). Only debts
 * where Me is the payer or the debtor count; overpaid excess is never subtracted from a debt.
 */
export function summarize(
  bills: readonly BillBalance[],
  selfId: EntityId | null,
): {totals: CurrencyTotals[]; people: PersonBalance[]} {
  const owed = new Map<string, bigint>();
  const owe = new Map<string, bigint>();
  const people = new Map<EntityId, PersonBalance>();
  for (const bill of bills) {
    const currency = bill.money.currency;
    for (const position of bill.positions) {
      const direction =
        bill.payerPersonId === selfId ? 'owesYou' : position.personId === selfId ? 'youOwe' : null;
      if (!direction) {
        continue;
      }
      const other = direction === 'owesYou' ? position.personId : bill.payerPersonId;
      const p = people.get(other) ?? {personId: other, lines: [], overpaid: [], status: 'PAID', bills: []};
      people.set(other, p);
      p.bills.push({bill, position, direction});
      const open = position.outstanding > 0n ? position.outstanding : 0n;
      addTo(owed, currency, direction === 'owesYou' ? open : 0n);
      addTo(owe, currency, direction === 'youOwe' ? open : 0n);
      if (open > 0n) {
        const line = p.lines.find(l => l.currency === currency && l.direction === direction);
        if (line) {
          line.amount += open;
        } else {
          p.lines.push({currency, direction, amount: open});
        }
      } else if (position.outstanding < 0n) {
        const o = p.overpaid.find(x => x.currency === currency);
        if (o) {
          o.amount -= position.outstanding;
        } else {
          p.overpaid.push({currency, amount: -position.outstanding});
        }
      }
    }
  }
  for (const p of people.values()) {
    p.status = combinedStatus(p.bills.map(b => b.position.status));
  }
  const currencies = [...new Set([...owed.keys(), ...owe.keys()])];
  return {
    totals: currencies.map(currency => ({
      currency,
      owedToYou: owed.get(currency) ?? 0n,
      youOwe: owe.get(currency) ?? 0n,
    })),
    people: [...people.values()],
  };
}
