/**
 * MO-014 use cases on node:sqlite with the shipped migrations (ST-EXP-01..04, MONEY_RULES B8, R3, C-3).
 * Synthetic data only.
 */
import { buildReport, loadReport } from '../../src/application/report';
import {
  addCategory,
  createTransaction,
  deleteTransaction,
  editTransaction,
  hasRecords,
  listActivity,
  restoreTransaction,
  seedDefaultCategories,
  type TransactionInput,
} from '../../src/application/transactions';
import type { BillRevisionContent } from '../../src/domain/bill/bill';
import { CALCULATION_VERSION, MAX_AMOUNT_MINOR, ROUNDING_POLICY_ID } from '../../src/domain/money/amount';
import { CURRENCY_REGISTRY_REVISION, getCurrency, moneyMetaOf } from '../../src/domain/money/currency';
import type { EntityId } from '../../src/domain/shared/entityId';
import { addDays, isoWeekday, monthOf, shiftPeriod, weekOf } from '../../src/domain/shared/period';
import type { Category } from '../../src/domain/transaction/category';
import { setupLedger, type Ledger } from '../helpers/sqliteDb';

const label = (c: Category) => c.name ?? '';
const IDR = moneyMetaOf(getCurrency('IDR')!);

async function ledger() {
  const s = await setupLedger();
  const food = await addCategory(s, 'expense', 'Makan', label);
  const salary = await addCategory(s, 'income', 'Gaji', label);
  if (!food.ok || !salary.ok) {
    throw new Error('categories');
  }
  return { s, food: food.value.id, salary: salary.value.id };
}

const input = (over: Partial<TransactionInput> & Pick<TransactionInput, 'categoryId'>): TransactionInput => ({
  kind: 'expense',
  amountMinor: 5_000_000, // IDR 50.000
  currency: 'IDR',
  occurredOn: '2026-11-20',
  occurredTz: 'Asia/Jakarta',
  note: '',
  ...over,
});

async function create(s: Ledger, i: TransactionInput) {
  const r = await createTransaction(s, s.ids.newId(), i);
  if (!r.ok) {
    throw new Error(r.error.code);
  }
  return r.value;
}

/** Equal split of `total` (IDR minor) among Me and `others`, paid by `payer` (index into [Me, ...others]). */
async function bill(s: Ledger, total: number, opts: { meIn?: boolean; payer?: number; on?: string } = {}) {
  const meIn = opts.meIn ?? true;
  let me = (await s.repos.people.getSelf())?.id;
  if (!me) {
    me = s.ids.newId();
    const id = me;
    await s.uow.run(tx => s.repos.people.insert(tx, { id, isSelf: true, displayName: 'Me' }));
  }
  const [a, b] = [s.ids.newId(), s.ids.newId()];
  await s.uow.run(async tx => {
    await s.repos.people.insert(tx, { id: a, isSelf: false, displayName: 'A' });
    await s.repos.people.insert(tx, { id: b, isSelf: false, displayName: 'B' });
  });
  const persons = meIn ? [me, a, b] : [a, b];
  const per = total / persons.length; // test totals divide evenly
  const content: BillRevisionContent = {
    payerPersonId: persons[opts.payer ?? 0],
    totalMinor: total,
    money: IDR,
    merchant: 'Warung',
    note: '',
    occurredOn: opts.on ?? '2026-11-20',
    occurredTz: 'Asia/Jakarta',
    roundingPolicyId: ROUNDING_POLICY_ID,
    calculationVersion: CALCULATION_VERSION,
    registryRevision: CURRENCY_REGISTRY_REVISION,
    allocationInput: { items: [{ split: { method: 'equal', participants: persons.map((_, i) => i) } }], components: [] },
    participants: persons.map((personId, position) => ({ personId, position, shareMinor: per })),
    items: [
      {
        position: 0,
        label: 'Makan',
        quantity: 1,
        grossMinor: total,
        discountMinor: 0,
        shares: persons.map(personId => ({ personId, shareMinor: per })),
      },
    ],
  };
  const billId = s.ids.newId();
  const r = await s.uow.run(tx => s.repos.bills.create(tx, { billId, revisionId: s.ids.newId() }, content));
  if (!r.ok) {
    throw new Error(r.error.code);
  }
  return { billId, me, a, b };
}

describe('ST-EXP-01 create / edit / delete', () => {
  it('saves expense and income, and a retried save with the same ID never duplicates', async () => {
    const { s, food, salary } = await ledger();
    const id = s.ids.newId();
    const first = await createTransaction(s, id, input({ categoryId: food, note: ' lunch ' }));
    const retry = await createTransaction(s, id, input({ categoryId: food, note: ' lunch ' }));
    expect(first).toMatchObject({ ok: true, value: { id, amountMinor: 5_000_000, note: 'lunch', categoryId: food } });
    expect(retry).toEqual(first);
    await create(s, input({ kind: 'income', categoryId: salary, amountMinor: 100_000_000 }));
    expect(await s.count('txn')).toBe(2);
  });

  it.each<[string, Partial<TransactionInput>, string]>([
    ['zero amount', { amountMinor: 0 }, 'AMOUNT_ZERO'],
    ['IDR fraction (not a whole quantum)', { amountMinor: 1_250_050 }, 'AMOUNT_NOT_WHOLE_QUANTUM'],
    ['above MAX', { currency: 'USD', amountMinor: MAX_AMOUNT_MINOR + 1 }, 'AMOUNT_TOO_LARGE'],
  ])('rejects %s (A7)', async (_l, over, reason) => {
    const { s, food } = await ledger();
    const r = await createTransaction(s, s.ids.newId(), input({ categoryId: food, ...over }));
    expect(r).toEqual({ ok: false, error: { code: 'AMOUNT', reason } });
    expect(await s.count('txn')).toBe(0);
  });

  it('rejects a bad date, zone, currency, missing or wrong-kind category, long note', async () => {
    const { s, food, salary } = await ledger();
    const code = async (i: TransactionInput) => {
      const r = await createTransaction(s, s.ids.newId(), i);
      return r.ok ? 'ok' : r.error.code;
    };
    expect(await code(input({ categoryId: food, occurredOn: '2026-02-30' }))).toBe('DATE');
    expect(await code(input({ categoryId: food, occurredTz: 'GMT+7' }))).toBe('TIME_ZONE');
    expect(await code(input({ categoryId: food, currency: 'XXX' }))).toBe('CURRENCY');
    expect(await code(input({ categoryId: null as unknown as EntityId }))).toBe('CATEGORY');
    expect(await code(input({ categoryId: salary }))).toBe('CATEGORY'); // income category on an expense
    expect(await code(input({ categoryId: food, note: 'x'.repeat(2001) }))).toBe('NOTE');
    expect(await s.count('txn')).toBe(0);
  });

  it('edits in place by rev, refuses an archived category for new rows but keeps it on old rows', async () => {
    const { s, food } = await ledger();
    const t = await create(s, input({ categoryId: food }));
    const cat = (await s.repos.categories.list()).find(c => c.id === food)!;
    await s.uow.run(tx => s.repos.categories.setArchived(tx, food, cat.rev, true));
    expect(await createTransaction(s, s.ids.newId(), input({ categoryId: food }))).toEqual({
      ok: false,
      error: { code: 'CATEGORY' },
    });
    const edited = await editTransaction(s, t.id, 1, input({ categoryId: food, amountMinor: 7_500_000, note: 'n' }));
    expect(edited).toMatchObject({ ok: true, value: { rev: 2, amountMinor: 7_500_000, note: 'n' } });
    expect(await editTransaction(s, t.id, 1, input({ categoryId: food }))).toEqual({
      ok: false,
      error: { code: 'REV_CONFLICT' },
    });
  });

  it('deletes (tombstone) and Undo restores identical values', async () => {
    const { s, food } = await ledger();
    const t = await create(s, input({ categoryId: food, note: 'keep me' }));
    const del = await deleteTransaction(s, t.id, t.rev);
    expect(del).toEqual({ ok: true, value: 2 });
    expect(await listActivity(s, {}, label)).toEqual([]);
    const back = await restoreTransaction(s, t.id, 2);
    expect(back).toMatchObject({ ok: true, value: { ...t, rev: 3, updatedAt: expect.any(Number) } });
    expect((await listActivity(s, {}, label)).length).toBe(1);
  });
});

describe('ST-EXP-03 list, search and filter', () => {
  it('B8 example: IDR 50.000–150.000 keeps both IDR rows, never the USD row; date range inclusive', async () => {
    const { s, food } = await ledger();
    await create(s, input({ categoryId: food, amountMinor: 5_000_000, occurredOn: '2026-11-01' }));
    await create(s, input({ categoryId: food, amountMinor: 15_000_000, occurredOn: '2026-11-30' }));
    await create(s, input({ categoryId: food, currency: 'USD', amountMinor: 2000, occurredOn: '2026-11-15' }));
    await create(s, input({ categoryId: food, amountMinor: 5_000_000, occurredOn: '2026-12-01' }));
    const amounts = async (f: Parameters<typeof listActivity>[1]) =>
      (await listActivity(s, f, label)).map(r => (r.type === 'txn' ? [r.txn.money.currency, r.txn.amountMinor] : []));
    expect(
      await amounts({
        range: { from: '2026-11-01', to: '2026-11-30' },
        amount: { currency: 'IDR', minMinor: 5_000_000, maxMinor: 15_000_000 },
      }),
    ).toEqual([
      ['IDR', 15_000_000],
      ['IDR', 5_000_000],
    ]);
    expect((await amounts({ range: { from: '2026-11-01', to: '2026-11-30' } })).length).toBe(3);
  });

  it('filters by type and category, and searches notes and category names case-insensitively', async () => {
    const { s, food, salary } = await ledger();
    await create(s, input({ categoryId: food, note: 'Nasi Padang' }));
    await create(s, input({ kind: 'income', categoryId: salary, note: '' }));
    expect((await listActivity(s, { kind: 'income' }, label)).map(r => r.type === 'txn' && r.txn.kind)).toEqual(['income']);
    expect((await listActivity(s, { categoryIds: [food] }, label)).length).toBe(1);
    expect((await listActivity(s, { text: 'padang' }, label)).length).toBe(1);
    expect((await listActivity(s, { text: 'GAJI' }, label)).length).toBe(1);
    expect((await listActivity(s, { text: 'nothing' }, label)).length).toBe(0);
  });

  it('A11 / AC6: one read-only row per bill with Me\'s share; no row when Me is not a participant', async () => {
    const { s } = await ledger();
    const { billId } = await bill(s, 30_000_000); // IDR 300.000 equal 3
    await bill(s, 20_000_000, { meIn: false });
    const rows = await listActivity(s, {}, label);
    expect(rows).toEqual([{ type: 'billShare', share: expect.objectContaining({ billId, shareMinor: 10_000_000 }) }]);
    expect(await listActivity(s, { kind: 'income' }, label)).toEqual([]);
    expect((await listActivity(s, { amount: { currency: 'IDR', minMinor: 10_000_000, maxMinor: 10_000_000 } }, label)).length).toBe(1);
  });
});

describe('ST-EXP-04 report', () => {
  it('AC1, AC2, AC4, AC5: per-currency totals, Me\'s bill share only, payments never counted', async () => {
    const { s, food, salary } = await ledger();
    await create(s, input({ kind: 'income', categoryId: salary, amountMinor: 100_000_000 })); // 1.000.000
    await create(s, input({ categoryId: food, amountMinor: 40_000_000 })); // 400.000
    await create(s, input({ categoryId: food, currency: 'USD', amountMinor: 1000 })); // GV-23
    const { billId, me, a } = await bill(s, 30_000_000); // Me paid 300.000, equal 3
    // AC5: A pays Me back 100.000; the ledger event must not show up as income or expense.
    await s.uow.run(tx =>
      s.repos.payments.append(tx, {
        id: s.ids.newId(), billId, payerPersonId: a, payeePersonId: me, amountMinor: 10_000_000, money: IDR,
        occurredAt: 0, occurredOn: '2026-11-20', occurredTz: 'Asia/Jakarta', reversesEventId: null, correctsEventId: null, note: '',
      }),
    );
    const report = await loadReport(s, monthOf('2026-11-20'), 'IDR');
    expect(report.map(x => [x.currency, x.pending, x.incomeMinor, x.expenseMinor, x.netMinor])).toEqual([
      ['IDR', false, 100_000_000n, 50_000_000n, 50_000_000n],
      ['USD', true, 0n, 1000n, -1000n],
    ]);
    expect(report[0].lines.map(l => [l.categoryId, l.totalMinor, l.percent])).toEqual([
      [food, 40_000_000n, 80],
      ['billShares', 10_000_000n, 20],
      [salary, 100_000_000n, 100],
    ]);
    // Outside the period: nothing, but the base section is still shown with zeros.
    expect(await loadReport(s, monthOf('2026-10-01'), 'IDR')).toEqual([
      { currency: 'IDR', pending: false, incomeMinor: 0n, expenseMinor: 0n, netMinor: 0n, lines: [] },
    ]);
  });

  it('C-3: totals above 2^53 stay exact (1,000 x MAX)', () => {
    const r = buildReport(
      [{ currency: 'USD', kind: 'expense', categoryId: null, totalMinor: 999_999_999_999_999_000n }],
      [],
      'USD',
    );
    expect(r[0].netMinor).toBe(-999_999_999_999_999_000n);
  });

  it('hasRecords is true once any transaction or bill exists (ONB §3)', async () => {
    const { s, food } = await ledger();
    expect(await hasRecords(s)).toBe(false);
    await create(s, input({ categoryId: food }));
    expect(await hasRecords(s)).toBe(true);
  });
});

describe('periods on stored local dates', () => {
  it('month, week by preference, and prev/next', () => {
    expect(monthOf('2024-02-10')).toEqual({ from: '2024-02-01', to: '2024-02-29' });
    expect(isoWeekday('2026-11-23')).toBe(1);
    expect(weekOf('2026-11-25', 1)).toEqual({ from: '2026-11-23', to: '2026-11-29' });
    expect(weekOf('2026-11-25', 7)).toEqual({ from: '2026-11-22', to: '2026-11-28' });
    expect(shiftPeriod('month', monthOf('2026-01-15'), -1, 1)).toEqual({ from: '2025-12-01', to: '2025-12-31' });
    expect(shiftPeriod('week', weekOf('2026-12-30', 1), 1, 1)).toEqual({ from: '2027-01-04', to: '2027-01-10' });
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('default categories (HO-0204, transaction-form §Default categories)', () => {
  const en: Record<string, string> = { food: 'Food & drink', other: 'Other', salary: 'Salary' };
  const shown = (c: Category) => c.name ?? en[c.defaultKey ?? ''] ?? String(c.defaultKey);

  it('seeds once, keeps "other" last after user categories, and checks duplicates against displayed labels', async () => {
    const s = await setupLedger();
    expect(await s.uow.run(tx => seedDefaultCategories(tx, s.repos.categories, s.ids))).toBe(13);
    expect(await s.uow.run(tx => seedDefaultCategories(tx, s.repos.categories, s.ids))).toBe(0);
    const mine = await addCategory(s, 'expense', 'Coffee', shown);
    expect(mine.ok).toBe(true);
    const expense = (await s.repos.categories.list()).filter(c => c.kind === 'expense');
    expect(expense.map(c => c.defaultKey ?? c.name)).toEqual([
      'food', 'groceries', 'transport', 'utilities', 'shopping', 'entertainment', 'health', 'education', 'Coffee', 'other',
    ]);
    // An unrenamed default's label counts, case-insensitive and trimmed.
    expect(await addCategory(s, 'expense', '  food & DRINK ', shown)).toEqual({ ok: false, error: { code: 'DUPLICATE' } });
    // Same label in the other kind is fine only where that kind has no such label.
    expect(await addCategory(s, 'income', 'other', shown)).toEqual({ ok: false, error: { code: 'DUPLICATE' } });
    expect((await addCategory(s, 'income', 'Food & drink', shown)).ok).toBe(true);
  });
});
