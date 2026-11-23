// Period totals per currency (ST-EXP-04, R3, R6, GV-23, C-3). Pure: inputs are repository rows.
// Currencies are never combined; a bill counts only Me's share; payments are not income or expense.
import type {EntityId} from '../domain/shared/entityId';
import type {DateRange} from '../domain/shared/period';
import type {TransactionKind} from '../domain/transaction/transaction';
import type {BillShareRow, TransactionCategoryTotal} from './ports/repositories';
import type {TxnDeps} from './transactions';

export interface CategoryLine {
  /** null = rows saved before categories existed; 'billShares' = Me's bill shares. */
  readonly categoryId: EntityId | null | 'billShares';
  readonly kind: TransactionKind;
  readonly totalMinor: bigint;
  /** Whole percent of this currency's spending (or income), half up. */
  readonly percent: number;
}

export interface CurrencySection {
  readonly currency: string;
  /** Not the base currency: shown with status.conversionPending (v1.0 has no FX). */
  readonly pending: boolean;
  readonly incomeMinor: bigint;
  readonly expenseMinor: bigint;
  readonly netMinor: bigint;
  readonly lines: readonly CategoryLine[];
}

const percentOf = (part: bigint, whole: bigint) => (whole === 0n ? 0 : Number((part * 200n + whole) / (2n * whole)));

/** Sections: base currency first (always present when base is set), then others by code. */
export function buildReport(
  totals: readonly TransactionCategoryTotal[],
  billShares: readonly BillShareRow[],
  baseCurrency: string | null,
): CurrencySection[] {
  const raw = new Map<string, {kind: TransactionKind; categoryId: CategoryLine['categoryId']; total: bigint}[]>();
  const add = (currency: string, kind: TransactionKind, categoryId: CategoryLine['categoryId'], total: bigint) => {
    const list = raw.get(currency) ?? [];
    const line = list.find(l => l.kind === kind && l.categoryId === categoryId);
    if (line) {
      line.total += total;
    } else {
      list.push({kind, categoryId, total});
    }
    raw.set(currency, list);
  };
  totals.forEach(t => add(t.currency, t.kind, t.categoryId, t.totalMinor));
  billShares.forEach(s => add(s.money.currency, 'expense', 'billShares', BigInt(s.shareMinor)));
  if (baseCurrency && !raw.has(baseCurrency)) {
    raw.set(baseCurrency, []);
  }
  const codes = [...raw.keys()].sort((a, b) => (a === baseCurrency ? -1 : b === baseCurrency ? 1 : a.localeCompare(b)));
  return codes.map(currency => {
    const list = raw.get(currency)!;
    const sum = (k: TransactionKind) => list.filter(l => l.kind === k).reduce((a, l) => a + l.total, 0n);
    const [incomeMinor, expenseMinor] = [sum('income'), sum('expense')];
    return {
      currency,
      pending: baseCurrency != null && currency !== baseCurrency,
      incomeMinor,
      expenseMinor,
      netMinor: incomeMinor - expenseMinor,
      lines: list
        .filter(l => l.total !== 0n)
        .sort((a, b) => (a.kind === b.kind ? (b.total > a.total ? 1 : b.total < a.total ? -1 : 0) : a.kind === 'expense' ? -1 : 1))
        .map(l => ({
          categoryId: l.categoryId,
          kind: l.kind,
          totalMinor: l.total,
          percent: percentOf(l.total, l.kind === 'expense' ? expenseMinor : incomeMinor),
        })),
    };
  });
}

/** Dashboard / Report read for one period (stored local dates, B8). */
export async function loadReport(d: Pick<TxnDeps, 'repos'>, range: DateRange, baseCurrency: string | null) {
  const [totals, shares] = await Promise.all([
    d.repos.transactions.totalsByCategory(range),
    d.repos.bills.listMeShares(range),
  ]);
  return buildReport(totals, shares, baseCurrency);
}
