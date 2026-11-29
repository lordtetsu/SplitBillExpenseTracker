/**
 * QA-owned Jest cases for HO-0176 (PER-05 steps 3 and 5, PER-06 step 4). Kept under QA/ and run by copying
 * into MOBILE/__tests__/qa/ (imports are relative to that folder):
 *   cp QA/tests/jest/ho0176.qa.test.ts MOBILE/__tests__/qa/ && (cd MOBILE && npx jest __tests__/qa)
 * MO may adopt it into the suite as is. Synthetic data only.
 */
import { type AllocationInput, type BillRevisionContent } from '../../src/domain/bill/bill';
import { CALCULATION_VERSION, ROUNDING_POLICY_ID } from '../../src/domain/money/amount';
import { CURRENCY_REGISTRY_REVISION, getCurrency, moneyMetaOf } from '../../src/domain/money/currency';
import type { EntityId } from '../../src/domain/shared/entityId';
import { allocateBill, type Split } from '../../src/domain/split/engine';
import { formatLocalDate, todayIn } from '../../src/presentation/format/dates';
import { setupLedger, type Ledger } from '../helpers/sqliteDb';

const IDR = moneyMetaOf(getCurrency('IDR')!);
const USD = moneyMetaOf(getCurrency('USD')!);
const equal = (...participants: number[]): Split => ({ method: 'equal', participants });

async function people(s: Ledger, n: number): Promise<EntityId[]> {
  const ids = Array.from({ length: n }, () => s.ids.newId());
  await s.uow.run(async tx => {
    for (const [i, id] of ids.entries()) {
      await s.repos.people.insert(tx, { id, isSelf: i === 0, displayName: `P${i}` });
    }
  });
  return ids;
}

/** A revision whose rows are exactly what the engine computes from `input` (same recipe as MO's m004 test). */
function content(persons: EntityId[], money: typeof USD, net: number, input: AllocationInput, merchant = ''): BillRevisionContent {
  const r = allocateBill({
    participantCount: persons.length,
    quantum: 10 ** (money.isoExponent - money.appDigits),
    items: [{ net, split: input.items[0].split }],
    components: input.components,
  });
  if (!r.ok) {
    throw new Error(r.error.code);
  }
  return {
    payerPersonId: persons[0], totalMinor: r.value.grandTotal, money, merchant, note: '',
    occurredOn: '2026-11-23', occurredTz: 'Asia/Jakarta',
    roundingPolicyId: ROUNDING_POLICY_ID, calculationVersion: CALCULATION_VERSION, registryRevision: CURRENCY_REGISTRY_REVISION,
    allocationInput: input,
    participants: persons.map((personId, position) => ({ personId, position, shareMinor: r.value.totals[position] })),
    items: [{
      position: 0, label: 'item 0', quantity: 1, grossMinor: net, discountMinor: 0,
      shares: r.value.itemShares[0].map((shareMinor, pos) => ({ personId: persons[pos], shareMinor })).filter(x => x.shareMinor !== 0),
    }],
  };
}

const TABLES = ['bill', 'bill_revision', 'bill_participant', 'bill_item', 'bill_item_share'];
const counts = async (s: Ledger) => Promise.all(TABLES.map(t => s.count(t)));

describe('PER-05 (HO-0176): a revision whose allocation_input does not reproduce the stored shares is rejected', () => {
  it('step 1+3: IDR 100.000 equal over [Me, A, B] saves; the same rows with input participants [0, 1] are rejected, nothing written', async () => {
    const s = await setupLedger();
    const p = await people(s, 3);
    const good = content(p, IDR, 10_000_000, { items: [{ split: equal(0, 1, 2) }], components: [] });
    expect(good.participants.map(x => x.shareMinor)).toEqual([3_333_400, 3_333_300, 3_333_300]);
    expect(await s.uow.run(tx => s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, good)))
      .toMatchObject({ ok: true });
    const before = await counts(s);
    const lying = { ...good, allocationInput: { items: [{ split: equal(0, 1) }], components: [] } };
    expect(await s.uow.run(tx => s.repos.bills.create(tx, { billId: s.ids.newId(), revisionId: s.ids.newId() }, lying)))
      .toEqual({ ok: false, error: { code: 'ALLOCATION_MISMATCH' } });
    expect(await counts(s)).toEqual(before);
  });

  it('step 5: addRevision with shares moved by one quantum is rejected; revision 1 stays current and identical', async () => {
    const s = await setupLedger();
    const p = await people(s, 3);
    const billId = s.ids.newId();
    const c = content(p, USD, 100, { items: [{ split: equal(0, 1, 2) }], components: [] }); // [34, 33, 33]
    await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, c));
    const rev1 = (await s.repos.bills.get(billId))!;
    const before = await counts(s);
    const moved: BillRevisionContent = {
      ...c,
      merchant: 'edited',
      participants: c.participants.map((x, i) => ({ ...x, shareMinor: [33, 34, 33][i] })),
      items: [{ ...c.items[0], shares: c.items[0].shares.map((x, i) => ({ ...x, shareMinor: [33, 34, 33][i] })) }],
    };
    expect(await s.uow.run(tx => s.repos.bills.addRevision(tx, billId, 1, s.ids.newId(), moved)))
      .toEqual({ ok: false, error: { code: 'ALLOCATION_MISMATCH' } });
    expect(await counts(s)).toEqual(before);
    expect(await s.repos.bills.get(billId)).toEqual(rev1);
  });
});

describe('PER-06 (HO-0176, G-7): a payment entered 23:30 in Asia/Jakarta keeps its local date when viewed in Asia/Tokyo', () => {
  const at = Date.UTC(2026, 10, 23, 16, 30); // 23:30 WIB = 01:30 JST next day
  // Jest workers ignore runtime changes to process.env.TZ, so the zones are passed explicitly (todayIn takes the zone).
  it('stores occurred_on 2026-11-23 / Asia/Jakarta and shows 23 Nov from a Tokyo device', async () => {
    expect(todayIn('Asia/Jakarta', at)).toBe('2026-11-23');
    const s = await setupLedger();
    const [me, a] = await people(s, 2);
    const billId = s.ids.newId();
    await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() },
      content([me, a], IDR, 10_000_000, { items: [{ split: equal(0, 1) }], components: [] })));
    const id = s.ids.newId();
    await s.uow.run(tx => s.repos.payments.append(tx, {
      id, billId, payerPersonId: a, payeePersonId: me, amountMinor: 5_000_000, money: IDR,
      occurredAt: at, occurredOn: todayIn('Asia/Jakarta', at), occurredTz: 'Asia/Jakarta', reversesEventId: null,
      correctsEventId: null, note: '', // m006 (MO-016) fields
    }));

    // The viewer's phone is now in Tokyo, where "today" is already the 24th.
    expect(todayIn('Asia/Tokyo', at)).toBe('2026-11-24');
    const ev = (await s.repos.payments.listByBill(billId))[0];
    expect(ev).toMatchObject({ occurredOn: '2026-11-23', occurredTz: 'Asia/Jakarta', occurredAt: at });
    expect(formatLocalDate(ev.occurredOn, 'en-US')).toBe('Nov 23, 2026');
    expect(formatLocalDate(ev.occurredOn, 'id-ID')).toBe('23 Nov 2026');
    const raw = (await s.db.execute('SELECT occurred_on, occurred_tz FROM payment_event')).rows;
    expect(raw).toEqual([{ occurred_on: '2026-11-23', occurred_tz: 'Asia/Jakarta' }]);
  });
});
