/**
 * QA-owned Jest cases for HO-0218 (MO-016 settlement ledger). Independent of MO's payments.test.ts: the
 * expected numbers come from the QA reference `status()` in QA/tools/money-ref.mjs (copied below so Jest
 * needs no ESM import), not from the product. Run by copying into MOBILE/__tests__/qa/:
 *   cp QA/tests/jest/mo016.qa.test.ts MOBILE/__tests__/qa/ && (cd MOBILE && npx jest __tests__/qa)
 * Synthetic data only.
 */
import { confirmBill, newDraft } from '../../src/application/bills';
import { correctPayment, loadSettlements, recordPayment, type PaymentDeps } from '../../src/application/payments';
import { loadReport } from '../../src/application/report';
import type { BillEditorDraft } from '../../src/domain/bill/editor';
import { billPositions } from '../../src/domain/ledger/settlement';
import type { EntityId } from '../../src/domain/shared/entityId';
import { setupLedger, type Ledger } from '../helpers/sqliteDb';

const TODAY = '2026-11-23';

/** Same rule as money-ref.mjs status(): outstanding = obligation − Σ signed events. */
function ref(obligation: number, signed: number[]) {
  const paid = signed.reduce((a, v) => a + BigInt(v), 0n);
  const out = BigInt(obligation) - paid;
  return { outstanding: out, status: out === 0n ? 'PAID' : out < 0n ? 'OVERPAID' : paid > 0n ? 'PARTIAL' : 'UNPAID' };
}

/** Equal split of `total` over [Me, ...names] (or over existing people); payer index 0 = Me. */
async function bill(s: Ledger, names: string[], total: number, currency = 'USD', existing: EntityId[] = []) {
  const d = await newDraft(s, { currency, today: TODAY, timeZone: 'Asia/Jakarta', meName: 'Me' });
  const people = [
    ...d.people,
    ...existing.map(id => ({ id: id as string, name: 'Old', isSelf: false, isNew: false, linked: true })),
    ...names.map(name => ({ id: s.ids.newId() as string, name, isSelf: false, isNew: true, linked: false })),
  ];
  const draft: BillEditorDraft = {
    ...d, people, payerId: people[0].id as EntityId, merchant: 'QA',
    items: [{ key: 'i', name: 'x', quantity: 1, unitPriceMinor: total, split: { method: 'equal', people: null, values: {} } }],
  };
  const r = await confirmBill(s, draft);
  if (!r.ok) {
    throw new Error(JSON.stringify(r.error));
  }
  return { billId: r.value, ids: people.map(p => p.id as EntityId) };
}

const pay = (d: PaymentDeps, billId: EntityId, from: EntityId, amountMinor: number, overpayConfirmed = false) =>
  recordPayment(d, d.ids.newId(), {
    billId, fromPersonId: from, amountMinor, occurredOn: TODAY, occurredTz: 'Asia/Jakarta', today: TODAY, note: '', overpayConfirmed,
  });

async function pos(s: Ledger, billId: EntityId, person: EntityId) {
  const b = (await s.repos.bills.get(billId))!;
  return billPositions(b.current, await s.repos.payments.listByBill(billId)).find(p => p.personId === person)!;
}

describe('HO-0218 money-ref settlement vectors through the use cases (USD, q = 1)', () => {
  it('GV-06, GV-17, GV-18, GV-19 match QA reference status()', async () => {
    const s = await setupLedger();
    const { billId, ids: [, a] } = await bill(s, ['A', 'B'], 450); // A owes 150
    const signed: number[] = [];
    const check = async () => expect(await pos(s, billId, a)).toMatchObject(ref(150, signed));
    await check(); // UNPAID 150
    const first = await pay(s, billId, a, 50); signed.push(50);
    await check(); // GV-06 PARTIAL 100
    expect(first.ok).toBe(true);
    // GV-19: correct 50 -> 40 = [+50, -50, +40], outstanding 110
    const c = await correctPayment(s, { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
      { eventId: (first as { value: { id: EntityId } }).value.id, amountMinor: 40, overpayConfirmed: false });
    expect(c.ok).toBe(true); signed.push(-50, 40);
    await check();
    expect(ref(150, signed).outstanding).toBe(110n);
    expect(await s.count('payment_event')).toBe(3);
    // GV-17-style: pay the rest exactly -> PAID 0
    await pay(s, billId, a, 110); signed.push(110);
    await check();
    // GV-18: further 20 is an overpay: refused until confirmed, then OVERPAID 20, nothing credited
    expect(await pay(s, billId, a, 20)).toEqual({ ok: false, error: { code: 'OVERPAY', outstanding: 0n } });
    expect((await pay(s, billId, a, 20, true)).ok).toBe(true); signed.push(20);
    await check();
    expect((await pos(s, billId, a)).outstanding).toBe(-20n);
  });
});

describe('HO-0218 correction = reversal + new payment in ONE unit of work', () => {
  it('a failure while writing the new payment rolls back the reversal too (no half correction)', async () => {
    const s = await setupLedger();
    const { billId, ids: [, a] } = await bill(s, ['A'], 300);
    const first = await pay(s, billId, a, 50);
    if (!first.ok) {
      throw new Error('setup');
    }
    let n = 0;
    const failing: PaymentDeps = {
      ...s,
      repos: {
        ...s.repos,
        payments: {
          ...s.repos.payments,
          append: async (tx, e) => {
            if (++n === 2) {
              throw new Error('QA_INJECTED_FAILURE');
            }
            return s.repos.payments.append(tx, e);
          },
        },
      },
    };
    await expect(correctPayment(failing, { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
      { eventId: first.value.id, amountMinor: 40, overpayConfirmed: false })).rejects.toThrow('QA_INJECTED_FAILURE');
    expect(n).toBe(2);
    expect(await s.count('payment_event')).toBe(1);
    expect(await pos(s, billId, a)).toMatchObject({ outstanding: 100n, status: 'PARTIAL' });
    // and a clean retry still works
    expect((await correctPayment(s, { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
      { eventId: first.value.id, amountMinor: 40, overpayConfirmed: false })).ok).toBe(true);
    expect(await pos(s, billId, a)).toMatchObject({ outstanding: 110n, status: 'PARTIAL' });
  });

  it('events are insert-only: UPDATE and DELETE on payment_event are refused by the DB', async () => {
    const s = await setupLedger();
    const { billId, ids: [, a] } = await bill(s, ['A'], 300);
    await pay(s, billId, a, 50);
    await expect(s.db.execute('DELETE FROM payment_event')).rejects.toThrow();
    await expect(s.db.execute('UPDATE payment_event SET amount_minor = 1')).rejects.toThrow();
    expect(await s.count('payment_event')).toBe(1);
  });
});

describe('HO-0218 property: random payment/correction histories keep I9 (outstanding = obligation − Σ signed)', () => {
  it('300 seeded operations on a 3-way USD bill; every step matches the reference, nothing is deleted', async () => {
    let seed = 20261129;
    const rnd = (k: number) => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed % k);
    const s = await setupLedger();
    const { billId, ids: [, a, b] } = await bill(s, ['A', 'B'], 1001); // [334, 334, 333]: A 334, B 333
    const obligation = new Map([[a, 334], [b, 333]]);
    const signed = new Map<EntityId, number[]>([[a, []], [b, []]]);
    const live: { id: EntityId; who: EntityId; amount: number }[] = [];
    let events = 0;
    for (let step = 0; step < 300; step++) {
      const who = rnd(2) ? a : b;
      const mine = live.filter(x => x.who === who);
      if (mine.length && rnd(3) === 0) {
        const i = rnd(mine.length);
        const target = mine[i];
        const to = rnd(4) === 0 ? 0 : 1 + rnd(200);
        const r = await correctPayment(s, { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
          { eventId: target.id, amountMinor: to, overpayConfirmed: true });
        expect(r.ok).toBe(true);
        if (!r.ok) {
          return;
        }
        live.splice(live.indexOf(target), 1);
        signed.get(who)!.push(-target.amount);
        events += 1;
        if (r.value.correction) {
          live.push({ id: r.value.correction.id, who, amount: to });
          signed.get(who)!.push(to);
          events += 1;
        }
        // A20: the same original can never be reversed again
        expect(await correctPayment(s, { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
          { eventId: target.id, amountMinor: 1, overpayConfirmed: true })).toEqual({ ok: false, error: { code: 'ALREADY_REVERSED' } });
      } else {
        const amount = 1 + rnd(150);
        const want = ref(obligation.get(who)!, signed.get(who)!);
        const r = await pay(s, billId, who, amount, false);
        if (BigInt(amount) > want.outstanding) {
          expect(r).toEqual({ ok: false, error: { code: 'OVERPAY', outstanding: want.outstanding } });
          expect((await pay(s, billId, who, amount, true)).ok).toBe(true);
        } else {
          expect(r.ok).toBe(true);
        }
        const id = (await s.repos.payments.listByBill(billId)).at(-1)!.id;
        live.push({ id, who, amount });
        signed.get(who)!.push(amount);
        events += 1;
      }
      for (const p of [a, b]) {
        expect(await pos(s, billId, p)).toMatchObject(ref(obligation.get(p)!, signed.get(p)!));
      }
      expect(await s.count('payment_event')).toBe(events);
    }
  });
});

describe('HO-0218 no credit across bills, no netting across currencies (B7, IDN-014)', () => {
  it('Budi OVERPAID on IDR bill 2 does not reduce what he owes on IDR bill 1; USD stays separate', async () => {
    const s = await setupLedger();
    const b1 = await bill(s, ['Budi'], 10_000_000, 'IDR'); // Budi owes Rp50.000 (minor ×100)
    const budi = b1.ids[1];
    const b2 = await bill(s, [], 4_000_000, 'IDR', [budi]); // owes Rp20.000
    const b3 = await bill(s, [], 1_000, 'USD', [budi]); // owes USD 5.00
    expect((await pay(s, b2.billId, budi, 3_000_000, true)).ok).toBe(true); // overpays bill 2 by Rp10.000
    const v = await loadSettlements(s);
    expect(v.summary.totals).toEqual(expect.arrayContaining([
      { currency: 'IDR', owedToYou: 5_000_000n, youOwe: 0n },
      { currency: 'USD', owedToYou: 500n, youOwe: 0n },
    ]));
    expect(v.summary.totals).toHaveLength(2);
    const p = v.summary.people.find(x => x.personId === budi)!;
    expect(p.lines).toEqual(expect.arrayContaining([
      { currency: 'IDR', direction: 'owesYou', amount: 5_000_000n },
      { currency: 'USD', direction: 'owesYou', amount: 500n },
    ]));
    expect(p.lines).toHaveLength(2);
    expect(p.overpaid).toEqual([{ currency: 'IDR', amount: 1_000_000n }]);
    // combinedStatus: [UNPAID, OVERPAID, UNPAID] -> PARTIAL (something paid, something open). No spec rule for the
    // person badge with an overpaid bill; observed behaviour pinned here, question raised to PM/UX in the cycle 7b report.
    expect(p.status).toBe('PARTIAL');
    expect((await pos(s, b2.billId, budi))).toMatchObject({ outstanding: -1_000_000n, status: 'OVERPAID' });
    expect((await pos(s, b3.billId, budi))).toMatchObject({ outstanding: 500n, status: 'UNPAID' });
  });

  it('ST-EXP-04 AC5: recording, overpaying and correcting payments never changes income/expense', async () => {
    const s = await setupLedger();
    await s.uow.run(tx => s.repos.preferences.update(tx, { baseCurrency: 'IDR' }));
    const { billId, ids: [, a] } = await bill(s, ['A', 'B'], 30_000_000, 'IDR');
    const period = { from: '2026-11-01', to: '2026-11-30' };
    const before = await loadReport(s, period, 'IDR');
    const r = await pay(s, billId, a, 10_000_000);
    await pay(s, billId, a, 500_000, true);
    if (r.ok) {
      await correctPayment(s, { reversalId: s.ids.newId(), correctionId: s.ids.newId() },
        { eventId: r.value.id, amountMinor: 0, overpayConfirmed: false });
    }
    expect(await loadReport(s, period, 'IDR')).toEqual(before);
  });
});
