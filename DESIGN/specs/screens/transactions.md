# Screen: Transactions (list, search, filter)

Stories: ST-EXP-01 (list side), ST-EXP-03 · Flow: [EXP](../flows/EXP.md) §1, §3 · No mockup (built from dashboard TransactionTile)

## Layout (reading order)
1. AppBar `nav.transactions`; end action "+" (IconButton #18, label `home.quick.add`) → [transaction-form](transaction-form.md).
2. Search field `txn.search.placeholder` (local, 300 ms debounce).
3. Filter row: Button (outline) `filter.title` with count `filter.active`; active filter chips (removable, label `a11y.filter.remove`).
4. List grouped by date (SectionHeader: `common.today`, `common.yesterday`, else formatted date in the user's time zone). Rows: TransactionTile (#12) variants expense / income / bill share (title = merchant, subtitle `txn.type.billShare`; with no merchant the title is `txn.type.billShare` and there is **no** subtitle, so the text is never shown or spoken twice, HO-0226; Me's share, A11) / foreign (`status.conversionPending`).
5. Tap row → edit form; bill-share row → [bill-detail](bill-detail.md).

## Filter sheet (bottom sheet, sheet elevation)
v1.0 also accepts an **inline expandable panel** under the filter row instead of a bottom sheet (HO-0197), with the same order, the same actions at its end, and the same testID `filter-sheet`. Focus moves to its first field on open and back to `transactions-filter-open` on close.
Order: `filter.dateRange` (header; two date fields `common.dateFrom` / `common.dateTo`, `filter.dateRange.hint`) → `filter.type` (segmented `filter.type.all` / `txn.type.expense` / `txn.type.income`) → `filter.category` (multi-select chips incl. archived, archived marked `category.archived`) → `filter.amount`: `filter.amount.currency` (opens currency picker; **min/max stay disabled until a currency is picked**, MONEY_RULES B8), `filter.amount.min`, `filter.amount.max` (MoneyInput compact: `txn.error.tooManyDecimals`, `money.error.tooLarge`), hints `filter.amount.hint` + `filter.amount.billShareHint` → sticky: `common.clear`, `common.apply`.
Validation: bound set without currency → `filter.amount.currencyRequired`; min > max → swap is not automatic; show `filter.amount.minMax` under "To". Date "To" before "From" → `common.dateRange.order` under the "To" date; no swap.

## States
| State | Design |
|---|---|
| Loading | 6 skeleton rows after 300 ms. |
| Empty (no data) | `txn.list.empty.*` + primary Button `home.quick.add`. |
| Filtered empty | `txn.list.noResults.*` + `common.clear`. |
| Error | ErrorState + retry; search/filter controls stay. |
| Success | Deleted row disappears; snackbar `txn.deleted` + `common.undo`. |
| Offline | Nothing shown. |

## A11y
Filter chips are buttons with "Remove" in the label. Result count announced politely after apply. Date headers are `header` role. 200%: row wraps, amount on its own line under the title.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `transactions-screen`. **state** `transactions-state-loading`, `transactions-state-empty`, `transactions-state-filtered-empty`, `transactions-state-error`. **action** `transactions-add`, `transactions-filter-open`, `transactions-clear` (filtered-empty), active chips `transactions-filter-chip-row-<i>`; sheet `filter-sheet`, `filter-apply`, `filter-clear`, `filter-type-all`, `filter-type-expense`, `filter-type-income`, `filter-category-row-<i>`. **field** `transactions-field-search`; `filter-field-date-from`, `filter-field-date-to`, `filter-field-amount-currency`, `filter-field-amount-min`, `filter-field-amount-max`, each with `-error`. **list** `transactions-list-row-<i>` (+ `-amount`, `-status`), date headers `transactions-header-row-<i>`. **amount** `transactions-list-row-<i>-amount`.
