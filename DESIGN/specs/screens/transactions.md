# Screen: Transactions (list, search, filter)

Stories: ST-EXP-01 (list side), ST-EXP-03 · Flow: [EXP](../flows/EXP.md) §1, §3 · No mockup (built from dashboard TransactionTile)

## Layout (reading order)
1. AppBar `nav.transactions`; end action "+" (IconButton #18, label `home.quick.add`) → [transaction-form](transaction-form.md).
2. Search field `txn.search.placeholder` (local, 300 ms debounce).
3. Filter row: Button (outline) `filter.title` with count `filter.active`; active filter chips (removable, label `a11y.filter.remove`).
4. List grouped by date (SectionHeader: `common.today`, `common.yesterday`, else formatted date in the user's time zone). Rows: TransactionTile (#12) variants expense / income / bill share (`txn.type.billShare`, PENDING A11) / foreign (`status.conversionPending`).
5. Tap row → edit form; bill-share row → [bill-detail](bill-detail.md).

## Filter sheet (bottom sheet, sheet elevation)
Order: `filter.dateRange` (two date fields, `filter.dateRange.hint`) → `filter.type` (segmented `filter.type.all` / `txn.type.expense` / `txn.type.income`) → `filter.category` (multi-select chips incl. archived, archived marked `category.archived`) → `filter.amount`: `filter.amount.currency` (opens currency picker), `filter.amount.min`, `filter.amount.max`, hint `filter.amount.hint` → sticky: `common.clear`, `common.apply`.
Validation: bound set without currency → `filter.amount.currencyRequired`; min > max → swap is not automatic; show `filter.amount.minMax` under "To".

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
