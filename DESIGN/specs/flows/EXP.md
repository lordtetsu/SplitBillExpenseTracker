# Flow EXP: Expense and income

Stories: ST-EXP-01…04 · Rules: R3, R6 · Screens: [home](../screens/home.md), [transactions](../screens/transactions.md), [transaction-form](../screens/transaction-form.md), [period-overview](../screens/period-overview.md), [settings](../screens/settings.md) §Categories

## 1. Add, edit, delete (ST-EXP-01)

**Add.** Entry: Home quick action `home.quick.add`, or Transactions FAB-less "+" in the app bar. Form opens with type segmented (Expense default / Income), amount focused, currency = base, date = today in the user's time zone.
1. Enter amount → live parse preview `txn.amount.preview` (LOC spec §6).
2. Category (required), note (optional).
3. Save → validation → atomic write → back to the origin screen; the new row is visible there without refresh (QA A6); snackbar `txn.saved`.

**Validation (blocked save):** empty/≤0 amount, too many decimals for the currency's `app_digits` (rejected, not rounded, B1), too large (`money.error.tooLarge`), missing category or date. Focus to first invalid field, `txn.error.summary` announced.

**Edit.** Transactions row → transaction form in edit mode (same layout, title `txn.edit.title`, Delete in the overflow). Save writes in place (transactions are not ledger events; only bills have revisions).

**Delete.** Form overflow → `txn.delete.*` dialog → removed from list and reports → snackbar `txn.deleted` with `common.undo` (4 s, restores identical values).

**Bill-share rows (R3, A11: shown, one row per bill with Me's share):** "Your share of a bill" rows are read-only. Tapping opens [bill-detail](../screens/bill-detail.md), not the form.

**Durability:** saved data survives force-close and reboot (NFR-007). An unsaved form is kept while backgrounded and after a failed save; it is not restored after process death.

## 2. Categories (ST-EXP-02)

Settings → Categories → list grouped Expense / Income, archived in a collapsed section. Add (name, type) / Rename / Archive / Restore. Default categories show in the current UI language (translated by key) unless renamed. Archived categories disappear from the picker in the form but still label old rows and reports (QA A10). Duplicate name in the same type → `category.error.duplicate`.

## 3. Search and filter (ST-EXP-03)

Transactions → search field (notes and category names, local) and Filter button → filter sheet: date range (inclusive, stored local date), type, category (multi), amount min/max, enabled only after a currency is picked, inclusive, bill rows matched on Me's share (B8) → `common.apply`. Active filters show as removable chips plus `filter.active`. No match → filtered-empty state with `common.clear`.

## 4. Reports (ST-EXP-04)

Home hero or `home.reports` → Report. Period selector (week/month/custom; week uses the week-start preference). One section per currency (`report.perCurrency`), base currency first, others marked `status.conversionPending`; caption `report.notCombined` whenever there is more than one section. Each section: income, spending, net, by-category list. Bills count only Me's share (`report.shareNote`); receivable/payable totals link to Settlements. Empty period → `report.empty`.
