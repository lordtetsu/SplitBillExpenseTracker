// MO-016 settlement use cases (ST-SET-01..03, R2, R4, R5, DEC-PAY-02, A19, A20, G-7). Presentation calls
// these; they own validation and the unit of work. Each event and its outbox op commit together (the
// repository enqueues inside the unit, C7). The caller holds the event IDs, so a retry never pays twice.
import { validateAmountMinor, type AmountError } from '../domain/money/amount';
import { getCurrency } from '../domain/money/currency';
import {
  MAX_PAYMENT_NOTE,
  type PaymentEvent,
} from '../domain/ledger/paymentEvent';
import {
  billPositions,
  isAfterDay,
  summarize,
  type BillBalance,
} from '../domain/ledger/settlement';
import type { Person } from '../domain/people/person';
import type { EntityId } from '../domain/shared/entityId';
import { err, ok, type Result } from '../domain/shared/result';
import { isLocalDate, isTimeZoneName, type LocalDate } from '../domain/shared/sync';
import type { Clock, IdGenerator, UnitOfWork } from './ports/persistence';
import type {
  BillRepository,
  PaymentEventRepository,
  PersonRepository,
} from './ports/repositories';

export interface PaymentDeps {
  uow: UnitOfWork;
  ids: IdGenerator;
  clock: Clock;
  repos: {
    bills: BillRepository;
    payments: PaymentEventRepository;
    people: PersonRepository;
  };
}

/** Tables whose commits change balances (feeds useLiveQuery). */
export const SETTLEMENT_TABLES = ['bill', 'bill_revision', 'payment_event', 'person'] as const;

export type PaymentError =
  | { code: 'NOT_FOUND' }
  | { code: 'AMOUNT'; reason: AmountError['code'] | 'AMOUNT_ZERO' }
  | { code: 'SELF_PAYMENT' }
  /** From is not a debtor on this bill. */
  | { code: 'NOT_DEBTOR' }
  | { code: 'DATE' }
  | { code: 'FUTURE_DATE' }
  | { code: 'TIME_ZONE' }
  | { code: 'NOTE' }
  /** Amount above outstanding needs the overpay confirmation (IDN-014). */
  | { code: 'OVERPAY'; outstanding: bigint }
  /** A20: a reversal cannot be reversed. */
  | { code: 'REVERSAL_FINAL' }
  | { code: 'ALREADY_REVERSED' };

export interface PaymentInput {
  billId: EntityId;
  /** The debtor paying the bill payer (R2). */
  fromPersonId: EntityId;
  amountMinor: number;
  occurredOn: LocalDate;
  occurredTz: string;
  /** Device-local date at entry (G-7); later dates are refused (A19). */
  today: LocalDate;
  note: string;
  overpayConfirmed: boolean;
}

function checkAmount(
  minor: number,
  currencyCode: string,
  allowZero: boolean,
): PaymentError | null {
  const currency = getCurrency(currencyCode);
  if (!currency) {
    return { code: 'NOT_FOUND' };
  }
  if (minor === 0 && !allowZero) {
    return { code: 'AMOUNT', reason: 'AMOUNT_ZERO' };
  }
  const r = validateAmountMinor(minor, currency);
  return r.ok ? null : { code: 'AMOUNT', reason: r.error.code };
}

/** ST-SET-01: one payment event in the bill currency (DEC-PAY-02). */
export async function recordPayment(
  d: PaymentDeps,
  id: EntityId,
  input: PaymentInput,
): Promise<Result<PaymentEvent, PaymentError>> {
  if (!isLocalDate(input.occurredOn)) {
    return err({ code: 'DATE' });
  }
  if (isAfterDay(input.occurredOn, input.today)) {
    return err({ code: 'FUTURE_DATE' });
  }
  if (!isTimeZoneName(input.occurredTz)) {
    return err({ code: 'TIME_ZONE' });
  }
  if (input.note.length > MAX_PAYMENT_NOTE) {
    return err({ code: 'NOTE' });
  }
  return d.uow.run(async tx => {
    const done = await d.repos.payments.get(id, tx);
    if (done) {
      return ok(done);
    }
    const bill = await d.repos.bills.get(input.billId, tx);
    if (!bill) {
      return err({ code: 'NOT_FOUND' } as const);
    }
    const rev = bill.current;
    if (input.fromPersonId === rev.payerPersonId) {
      return err({ code: 'SELF_PAYMENT' } as const);
    }
    if (!rev.participants.some(p => p.personId === input.fromPersonId)) {
      return err({ code: 'NOT_DEBTOR' } as const);
    }
    const bad = checkAmount(input.amountMinor, rev.money.currency, false);
    if (bad) {
      return err(bad);
    }
    const events = await d.repos.payments.listByBill(input.billId, tx);
    const outstanding =
      billPositions(rev, events).find(p => p.personId === input.fromPersonId)?.outstanding ?? 0n;
    if (BigInt(input.amountMinor) > outstanding && !input.overpayConfirmed) {
      return err({ code: 'OVERPAY', outstanding } as const);
    }
    const r = await d.repos.payments.append(tx, {
      id,
      billId: input.billId,
      payerPersonId: input.fromPersonId,
      payeePersonId: rev.payerPersonId,
      amountMinor: input.amountMinor,
      money: rev.money,
      occurredAt: d.clock.nowMs(),
      occurredOn: input.occurredOn,
      occurredTz: input.occurredTz,
      reversesEventId: null,
      correctsEventId: null,
      note: input.note,
    });
    if (!r.ok) {
      throw new Error('PAYMENT_ID_COLLISION');
    }
    return ok(r.value);
  });
}

/**
 * ST-SET-02: reversal of the original plus, unless the new amount is 0, a new payment that corrects it.
 * Both events commit in one unit. A retry with the same reversal ID returns the committed reversal.
 */
export async function correctPayment(
  d: PaymentDeps,
  ids: { reversalId: EntityId; correctionId: EntityId },
  input: { eventId: EntityId; amountMinor: number; overpayConfirmed: boolean },
): Promise<Result<{ reversal: PaymentEvent; correction: PaymentEvent | null }, PaymentError>> {
  return d.uow.run(async tx => {
    const done = await d.repos.payments.get(ids.reversalId, tx);
    if (done) {
      return ok({ reversal: done, correction: await d.repos.payments.get(ids.correctionId, tx) });
    }
    const orig = await d.repos.payments.get(input.eventId, tx);
    if (!orig) {
      return err({ code: 'NOT_FOUND' } as const);
    }
    if (orig.reversesEventId) {
      return err({ code: 'REVERSAL_FINAL' } as const);
    }
    const events = await d.repos.payments.listByBill(orig.billId, tx);
    if (events.some(e => e.reversesEventId === orig.id)) {
      return err({ code: 'ALREADY_REVERSED' } as const);
    }
    const bad = checkAmount(input.amountMinor, orig.money.currency, true);
    if (bad) {
      return err(bad);
    }
    const bill = await d.repos.bills.get(orig.billId, tx);
    if (!bill) {
      return err({ code: 'NOT_FOUND' } as const);
    }
    // A correction applies to the current revision (A20); outstanding once the original is reversed.
    const position = billPositions(bill.current, events).find(p => p.personId === orig.payerPersonId);
    const outstanding = (position?.outstanding ?? 0n) + BigInt(orig.amountMinor);
    if (BigInt(input.amountMinor) > outstanding && !input.overpayConfirmed) {
      return err({ code: 'OVERPAY', outstanding } as const);
    }
    const base = {
      billId: orig.billId,
      payerPersonId: orig.payerPersonId,
      payeePersonId: orig.payeePersonId,
      money: orig.money,
      occurredAt: d.clock.nowMs(),
      occurredOn: orig.occurredOn,
      occurredTz: orig.occurredTz,
    };
    const reversal = await d.repos.payments.append(tx, {
      ...base,
      id: ids.reversalId,
      amountMinor: orig.amountMinor,
      reversesEventId: orig.id,
      correctsEventId: null,
      note: '',
    });
    if (!reversal.ok) {
      throw new Error('PAYMENT_ID_COLLISION');
    }
    if (input.amountMinor === 0) {
      return ok({ reversal: reversal.value, correction: null });
    }
    const correction = await d.repos.payments.append(tx, {
      ...base,
      id: ids.correctionId,
      amountMinor: input.amountMinor,
      reversesEventId: null,
      correctsEventId: orig.id,
      note: orig.note,
    });
    if (!correction.ok) {
      throw new Error('PAYMENT_ID_COLLISION');
    }
    return ok({ reversal: reversal.value, correction: correction.value });
  });
}

export interface SettlementsView {
  bills: BillBalance[];
  people: Map<string, Person>;
  selfId: EntityId | null;
  summary: ReturnType<typeof summarize>;
}

/** ST-SET-03: balances of every live bill, newest first, with Me's position per currency. */
export async function loadSettlements(d: PaymentDeps): Promise<SettlementsView> {
  const self = await d.repos.people.getSelf();
  const bills: BillBalance[] = [];
  const people = new Map<string, Person>();
  // shortcut: one read per bill (fine for hundreds of bills); add a joined balance query if Settlements gets slow.
  for (const s of await d.repos.bills.listLive()) {
    const bill = await d.repos.bills.get(s.billId);
    if (!bill) {
      continue;
    }
    const rev = bill.current;
    const positions = billPositions(rev, await d.repos.payments.listByBill(s.billId));
    for (const id of [rev.payerPersonId, ...positions.map(p => p.personId)]) {
      if (!people.has(id)) {
        const p = await d.repos.people.get(id);
        if (p) {
          people.set(id, p);
        }
      }
    }
    bills.push({
      billId: s.billId,
      merchant: rev.merchant,
      occurredOn: rev.occurredOn,
      money: rev.money,
      payerPersonId: rev.payerPersonId,
      positions,
    });
  }
  const selfId = self?.id ?? null;
  return { bills, people, selfId, summary: summarize(bills, selfId) };
}
