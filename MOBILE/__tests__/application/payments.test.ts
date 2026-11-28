/**
 * MO-016 settlement use cases on node:sqlite with the shipped migrations (ST-SET-01..03, R3, R4, R5,
 * GV-06, GV-17..21, VC-06, A19, A20). USD (q = 1) so amounts are the frozen vector units; GV-21 in IDR.
 * Synthetic data only.
 */
import { confirmBill, newDraft } from '../../src/application/bills';
import {
  correctPayment,
  loadSettlements,
  recordPayment,
  type PaymentInput,
} from '../../src/application/payments';
import { loadReport } from '../../src/application/report';
import { checkRevision } from '../../src/domain/bill/bill';
import {
  allocateDraft,
  toRevisionContent,
  type BillEditorDraft,
} from '../../src/domain/bill/editor';
import { billPositions } from '../../src/domain/ledger/settlement';
import type { EntityId } from '../../src/domain/shared/entityId';
import { setupLedger, type Ledger } from '../helpers/sqliteDb';

const TODAY = '2026-11-23';

/** Equal split of `total` over [Me, ...names]; `payer` is an index into that list (0 = Me). */
async function bill(
  s: Ledger,
  names: string[],
  total: number,
  o: { currency?: string; payer?: number } = {},
) {
  const d = await newDraft(s, {
    currency: o.currency ?? 'USD',
    today: TODAY,
    timeZone: 'Asia/Jakarta',
    meName: 'Me',
  });
  const self = await s.repos.people.getSelf();
  const people = [
    ...d.people,
    ...names.map(name => ({
      id: s.ids.newId() as string,
      name,
      isSelf: false,
      isNew: true,
      linked: false,
    })),
  ];
  const ids = people.map(p => p.id as EntityId);
  const draft: BillEditorDraft = {
    ...d,
    people,
    payerId: ids[o.payer ?? 0],
    merchant: 'Warung',
    items: [
      {
        key: 'i1',
        name: 'Food',
        quantity: 1,
        unitPriceMinor: total,
        split: { method: 'equal', people: null, values: {} },
      },
    ],
  };
  const r = await confirmBill(s, draft);
  if (!r.ok) {
    throw new Error(JSON.stringify(r.error));
  }
  return { billId: r.value, ids, me: (self?.id ?? ids[0]) as EntityId, draft };
}

const pay = (
  s: Ledger,
  billId: EntityId,
  from: EntityId,
  amountMinor: number,
  over: Partial<PaymentInput> = {},
  id: EntityId = s.ids.newId(),
) =>
  recordPayment(s, id, {
    billId,
    fromPersonId: from,
    amountMinor,
    occurredOn: TODAY,
    occurredTz: 'Asia/Jakarta',
    today: TODAY,
    note: '',
    overpayConfirmed: false,
    ...over,
  });

async function position(s: Ledger, billId: EntityId, person: EntityId) {
  const b = (await s.repos.bills.get(billId))!;
  const events = await s.repos.payments.listByBill(billId);
  return billPositions(b.current, events).find(p => p.personId === person)!;
}

describe('ST-SET-01 record payments', () => {
  it('GV-06 obligation 150, pay 50 -> 100 PARTIAL; GV-17 pay 100 -> 0 PAID', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A', 'B'], 450);
    const a = ids[1];
    expect(await position(s, billId, a)).toMatchObject({ outstanding: 150n, status: 'UNPAID' });
    expect((await pay(s, billId, a, 50, { note: 'transfer' })).ok).toBe(true);
    expect(await position(s, billId, a)).toMatchObject({ outstanding: 100n, status: 'PARTIAL' });
    expect((await pay(s, billId, a, 100)).ok).toBe(true);
    expect(await position(s, billId, a)).toMatchObject({ outstanding: 0n, status: 'PAID' });
    const [first] = await s.repos.payments.listByBill(billId);
    // DEC-PAY-02, R2: bill currency, debtor -> payer, note kept, local date + zone (G-7).
    expect(first).toMatchObject({
      payerPersonId: a,
      payeePersonId: ids[0],
      money: { currency: 'USD' },
      note: 'transfer',
      occurredOn: TODAY,
      occurredTz: 'Asia/Jakarta',
    });
  });

  it('GV-18 outstanding 100, pay 120 needs confirmation, then OVERPAID 20 with no credit', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A', 'B'], 450);
    const a = ids[1];
    await pay(s, billId, a, 50);
    expect(await pay(s, billId, a, 120)).toEqual({
      ok: false,
      error: { code: 'OVERPAY', outstanding: 100n },
    });
    expect(await s.count('payment_event')).toBe(1);
    expect((await pay(s, billId, a, 120, { overpayConfirmed: true })).ok).toBe(true);
    expect(await position(s, billId, a)).toMatchObject({ outstanding: -20n, status: 'OVERPAID' });
    // No credit anywhere: the other debtor and the totals are untouched by the excess.
    const v = await loadSettlements(s);
    expect(v.summary.totals).toEqual([{ currency: 'USD', owedToYou: 150n, youOwe: 0n }]);
    expect(v.summary.people.find(p => p.personId === a)).toMatchObject({
      status: 'OVERPAID',
      lines: [],
      overpaid: [{ currency: 'USD', amount: 20n }],
    });
  });

  it('VC-06 / A19: 0, > MAX, payer to self, non-debtor, date after today are blocked', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A'], 300);
    const other = await bill(s, ['Z'], 300);
    const a = ids[1];
    const code = async (p: Promise<{ ok: boolean; error?: { code: string } }>) => (await p).error?.code;
    expect(await code(pay(s, billId, a, 0))).toBe('AMOUNT');
    expect(await code(pay(s, billId, a, 1_000_000_000_000_000))).toBe('AMOUNT');
    expect(await code(pay(s, billId, ids[0], 10))).toBe('SELF_PAYMENT');
    expect(await code(pay(s, billId, other.ids[1], 10))).toBe('NOT_DEBTOR');
    expect(await code(pay(s, billId, a, 10, { occurredOn: '2026-11-24' }))).toBe('FUTURE_DATE');
    expect(await code(pay(s, billId, a, 10, { occurredOn: '23/11/2026' }))).toBe('DATE');
    expect(await code(pay(s, billId, a, 10, { note: 'x'.repeat(2001) }))).toBe('NOTE');
    expect(await s.count('payment_event')).toBe(0);
    // Today itself is fine, and Me may be the debtor when someone else paid.
    expect((await pay(s, billId, a, 10)).ok).toBe(true);
    const budiPaid = await bill(s, ['Budi'], 300, { payer: 1 });
    expect((await pay(s, budiPaid.billId, budiPaid.me, 150)).ok).toBe(true);
  });

  it('a retry with the same caller-held ID never records twice', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A'], 300);
    const id = s.ids.newId();
    const first = await pay(s, billId, ids[1], 50, {}, id);
    const again = await pay(s, billId, ids[1], 50, {}, id);
    expect(again).toEqual(first);
    expect(await s.count('payment_event')).toBe(1);
  });
});

describe('ST-SET-02 corrections (R4)', () => {
  it('GV-19 obligation 150, pay 50, correct to 40 -> [+50, -50, +40], outstanding 110', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A', 'B'], 450);
    const a = ids[1];
    const p = await pay(s, billId, a, 50, { note: 'cash' });
    const orig = (p as { value: { id: EntityId } }).value.id;
    const cids = { reversalId: s.ids.newId(), correctionId: s.ids.newId() };
    const r = await correctPayment(s, cids, { eventId: orig, amountMinor: 40, overpayConfirmed: false });
    expect(r.ok).toBe(true);
    const events = await s.repos.payments.listByBill(billId);
    expect(events.map(e => [e.amountMinor, e.reversesEventId, e.correctsEventId])).toEqual([
      [50, null, null],
      [50, orig, null],
      [40, null, orig],
    ]);
    expect(events[2].note).toBe('cash');
    expect(await position(s, billId, a)).toMatchObject({ outstanding: 110n, status: 'PARTIAL' });
    // Idempotent retry of the same correction.
    expect(await correctPayment(s, cids, { eventId: orig, amountMinor: 40, overpayConfirmed: false })).toEqual(r);
    expect(await s.count('payment_event')).toBe(3);
  });

  it('A20: correct to 0 is a reversal only; a reversal cannot be reversed; an event reverses once', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A'], 300);
    const p = await pay(s, billId, ids[1], 150);
    const orig = (p as { value: { id: EntityId } }).value.id;
    const r = await correctPayment(
      s,
      { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
      { eventId: orig, amountMinor: 0, overpayConfirmed: false },
    );
    expect(r.ok && r.value.correction).toBeNull();
    expect(await position(s, billId, ids[1])).toMatchObject({ outstanding: 150n, status: 'UNPAID' });
    const reversalId = (r as { value: { reversal: { id: EntityId } } }).value.reversal.id;
    const again = (eventId: EntityId) =>
      correctPayment(s, { reversalId: s.ids.newId(), correctionId: s.ids.newId() }, {
        eventId,
        amountMinor: 0,
        overpayConfirmed: false,
      });
    expect(await again(reversalId)).toEqual({ ok: false, error: { code: 'REVERSAL_FINAL' } });
    expect(await again(orig)).toEqual({ ok: false, error: { code: 'ALREADY_REVERSED' } });
    // The schema backs it up: a second reversal row for the same event is refused.
    const raw = (await s.repos.payments.get(reversalId))!;
    await expect(
      s.uow.run(tx =>
        s.repos.payments.append(tx, { ...raw, id: s.ids.newId() }),
      ),
    ).rejects.toThrow();
    // Nothing is deleted, and the bill stays undeletable (ST-SPL-04 AC5).
    expect(await s.count('payment_event')).toBe(2);
  });

  it('a correction above the outstanding needs the overpay confirmation', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A'], 300);
    const p = await pay(s, billId, ids[1], 100);
    const eventId = (p as { value: { id: EntityId } }).value.id;
    const ids2 = { reversalId: s.ids.newId(), correctionId: s.ids.newId() };
    expect(await correctPayment(s, ids2, { eventId, amountMinor: 160, overpayConfirmed: false })).toEqual({
      ok: false,
      error: { code: 'OVERPAY', outstanding: 150n },
    });
    expect((await correctPayment(s, ids2, { eventId, amountMinor: 160, overpayConfirmed: true })).ok).toBe(true);
    expect(await position(s, billId, ids[1])).toMatchObject({ outstanding: -10n, status: 'OVERPAID' });
  });
});

describe('R5 revisions and ST-SET-03 balances', () => {
  it('GV-20 obligation 150 paid 150, revision lowers to 100 -> OVERPAID 50; revision 1 unchanged', async () => {
    const s = await setupLedger();
    const { billId, ids, draft } = await bill(s, ['A', 'B'], 450);
    await pay(s, billId, ids[1], 150);
    const lower: BillEditorDraft = { ...draft, items: [{ ...draft.items[0], unitPriceMinor: 300 }] };
    const a = allocateDraft(lower);
    const content = a.ok ? toRevisionContent(lower, a.value) : null;
    const checked = content?.ok ? checkRevision(content.value) : null;
    if (!checked?.ok) {
      throw new Error('revision 2 rejected');
    }
    const b = (await s.repos.bills.get(billId))!;
    await s.uow.run(tx => s.repos.bills.addRevision(tx, billId, b.rev, s.ids.newId(), checked.value));
    expect(await position(s, billId, ids[1])).toMatchObject({ outstanding: -50n, status: 'OVERPAID' });
    const revs = await s.repos.bills.listRevisions(billId);
    expect(revs[0].participants.map(p => p.shareMinor)).toEqual([150, 150, 150]);
  });

  it('A16 / R5: a removed participant keeps payments, obligation 0, OVERPAID by what they paid', () => {
    const rev = {
      payerPersonId: 'me' as EntityId,
      participants: [{ personId: 'me' as EntityId, shareMinor: 100 }] as never,
    };
    const event = { payerPersonId: 'gone' as EntityId, amountMinor: 70, reversesEventId: null } as never;
    expect(billPositions(rev, [event])).toEqual([
      { personId: 'gone', obligationMinor: 0, paid: 70n, outstanding: -70n, status: 'OVERPAID' },
    ]);
  });

  it('GV-21 + R3: Me paid Rp300.000 equal [Me, A, B] -> receivable 200.000; payments are not income', async () => {
    const s = await setupLedger();
    await s.uow.run(tx => s.repos.preferences.update(tx, { baseCurrency: 'IDR' }));
    const { billId, ids } = await bill(s, ['A', 'B'], 30_000_000, { currency: 'IDR' });
    const before = await loadReport(s, { from: '2026-11-01', to: '2026-11-30' }, 'IDR');
    expect(before[0]).toMatchObject({ incomeMinor: 0n, expenseMinor: 10_000_000n });
    let v = await loadSettlements(s);
    expect(v.summary.totals).toEqual([{ currency: 'IDR', owedToYou: 20_000_000n, youOwe: 0n }]);
    await pay(s, billId, ids[1], 5_000_000);
    v = await loadSettlements(s);
    expect(v.summary.totals).toEqual([{ currency: 'IDR', owedToYou: 15_000_000n, youOwe: 0n }]);
    expect(await loadReport(s, { from: '2026-11-01', to: '2026-11-30' }, 'IDR')).toEqual(before);
  });

  it('B7: one line per person per currency and direction; never netted across currencies', async () => {
    const s = await setupLedger();
    const usd = await bill(s, ['Budi'], 300); // Budi owes Me 150 USD
    const budi = usd.ids[1];
    // Same Budi (person ID) paid an IDR bill: Me owes Budi Rp50.000.
    const d = await newDraft(s, { currency: 'IDR', today: TODAY, timeZone: 'Asia/Jakarta', meName: 'Me' });
    const r = await confirmBill(s, {
      ...d,
      people: [...d.people, { id: budi, name: 'Budi', isSelf: false, isNew: false, linked: true }],
      payerId: budi,
      items: [{ key: 'i', name: 'x', quantity: 1, unitPriceMinor: 10_000_000, split: { method: 'equal', people: null, values: {} } }],
    });
    expect(r.ok).toBe(true);
    const v = await loadSettlements(s);
    expect(v.summary.totals).toEqual(
      expect.arrayContaining([
        { currency: 'USD', owedToYou: 150n, youOwe: 0n },
        { currency: 'IDR', owedToYou: 0n, youOwe: 5_000_000n },
      ]),
    );
    expect(v.summary.people).toHaveLength(1);
    expect(v.summary.people[0].lines).toEqual(
      expect.arrayContaining([
        { currency: 'USD', direction: 'owesYou', amount: 150n },
        { currency: 'IDR', direction: 'youOwe', amount: 5_000_000n },
      ]),
    );
    expect(v.summary.people[0].bills).toHaveLength(2);
  });

  it('ST-SET-03 AC1: two bills with Budi sum per person (Rp50.000 + Rp20.000 = Rp70.000)', async () => {
    const s = await setupLedger();
    const b1 = await bill(s, ['Budi'], 10_000_000, { currency: 'IDR' });
    const budi = b1.ids[1];
    const d = await newDraft(s, { currency: 'IDR', today: TODAY, timeZone: 'Asia/Jakarta', meName: 'Me' });
    await confirmBill(s, {
      ...d,
      people: [...d.people, { id: budi, name: 'Budi', isSelf: false, isNew: false, linked: true }],
      items: [{ key: 'i', name: 'x', quantity: 1, unitPriceMinor: 4_000_000, split: { method: 'equal', people: null, values: {} } }],
    });
    const v = await loadSettlements(s);
    expect(v.summary.people[0]).toMatchObject({
      personId: budi,
      status: 'UNPAID',
      lines: [{ currency: 'IDR', direction: 'owesYou', amount: 7_000_000n }],
    });
  });
});

describe('m007 payment link shape (MO-077, REVIEW-MIGRATION-004-006 R1)', () => {
  /** Raw insert, bypassing the use case as a v1.3 remote apply could: a copy of `from` with overrides. */
  async function insertLike(s: Ledger, from: EntityId, over: Record<string, unknown>) {
    const row: Record<string, unknown> = {
      ...(await s.db.execute('SELECT * FROM payment_event WHERE id = ?', [from])).rows[0],
      id: s.ids.newId(),
      ...over,
    };
    const cols = Object.keys(row);
    await s.db.execute(
      `INSERT INTO payment_event (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
      cols.map(c => row[c] as never),
    );
  }

  it('refuses the 6 bad rows of the probe; valid reversals and corrections still pass', async () => {
    const s = await setupLedger();
    const { billId, ids } = await bill(s, ['A', 'B'], 450);
    const p = ((await pay(s, billId, ids[1], 50)) as { value: { id: EntityId } }).value.id;
    const cA = { reversalId: s.ids.newId(), correctionId: s.ids.newId() };
    expect((await correctPayment(s, cA, { eventId: p, amountMinor: 40, overpayConfirmed: false })).ok).toBe(true);
    const [rA, pA] = [cA.reversalId, cA.correctionId];
    const none = { reverses_event_id: null, corrects_event_id: null };

    // Second reversal of P (m006) and second correction of P (m007 unique index).
    await expect(insertLike(s, p, { reverses_event_id: p })).rejects.toThrow(/UNIQUE/);
    await expect(insertLike(s, pA, { ...none, corrects_event_id: p })).rejects.toThrow(/UNIQUE/);
    // Reversal with another amount, reversal of a reversal, both links, correction of a reversal.
    await expect(insertLike(s, pA, { ...none, reverses_event_id: pA, amount_minor: 39 })).rejects.toThrow('PAYMENT_LINK');
    await expect(insertLike(s, rA, { ...none, reverses_event_id: rA })).rejects.toThrow('PAYMENT_LINK');
    await expect(insertLike(s, pA, { reverses_event_id: pA, corrects_event_id: pA })).rejects.toThrow('PAYMENT_LINK');
    await expect(insertLike(s, rA, { ...none, corrects_event_id: rA })).rejects.toThrow('PAYMENT_LINK');
    // Other shape breaks: a different payee, other money meta, a missing target.
    await expect(insertLike(s, pA, { ...none, reverses_event_id: pA, payer_person_id: ids[2] })).rejects.toThrow('PAYMENT_LINK');
    await expect(insertLike(s, pA, { ...none, corrects_event_id: pA, currency: 'EUR' })).rejects.toThrow('PAYMENT_LINK');
    await expect(insertLike(s, pA, { ...none, reverses_event_id: s.ids.newId() })).rejects.toThrow();
    expect(await s.count('payment_event')).toBe(3);

    // Valid: reversal of P'_A, then a correction of P'_A with a new amount (through the use case too).
    const cB = { reversalId: s.ids.newId(), correctionId: s.ids.newId() };
    expect((await correctPayment(s, cB, { eventId: pA, amountMinor: 30, overpayConfirmed: false })).ok).toBe(true);
    expect(await s.count('payment_event')).toBe(5);
    await insertLike(s, cB.correctionId, { ...none, reverses_event_id: cB.correctionId });
    expect(await s.count('payment_event')).toBe(6);
  });
});
