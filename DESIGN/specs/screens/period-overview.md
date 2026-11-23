# Screen: Period overview (the "Report" screen, title `report.title`)

Stories: ST-EXP-04, ST-ONB-02 AC5 (pending rows) · Flow: [EXP](../flows/EXP.md) §4 · Rules: R3, R6 · Opened from Home (PRD §4.1).

## Layout (reading order)
1. AppBar nested: `report.title`.
2. `report.period`: SegmentedControl `report.period.week` / `report.period.month` / `report.period.custom`; under it a caption with the selected range from the date formatter (format locale). Custom shows `common.dateFrom` / `common.dateTo` date fields (inclusive; `common.dateRange.order` under "To" if it is before "From") + previous/next IconButtons `report.period.prev` / `report.period.next` (mirror in RTL). Week follows `prefs.weekStart`.
3. Caption `report.shareNote` (always) and `report.notCombined` (only when >1 currency).
4. One **CurrencySection** per currency, base first, then others by code. Header `report.perCurrency`; non-base header carries `status.conversionPending`.
   - Three StatTiles: `report.income`, `report.expense`, `report.net` (net with sign + word).
   - `report.byCategory`: rows with category name, amount, percent of spending (`report.byCategory.percent`, or `report.byCategory.percentLessThanOne` when above 0 but rounding to 0; tabular numerals), and a thin bar (`radius.xxs`). The bar is decorative; the numbers carry the meaning.
   - `report.receivable` / `report.payable` rows (bills in this currency) → Settlements.
5. No other charts in v1.0.

## States
| State | Design |
|---|---|
| Loading | Skeleton section after 300 ms. |
| Empty period | `report.empty` (EmptyState compact, no action). |
| Error | ErrorState + `common.retry`. |
| Offline | Nothing. |

## Example (story AC)
IDR base; income 1,000,000 and expense 400,000 → tiles IDR 1.000.000 / IDR 400.000 / +IDR 600.000. A USD 10.00 expense → its own "Totals in USD" section with Conversion pending, never added to IDR. A 300,000 bill paid by Me split 3 ways → spending counts 100,000; `report.receivable` shows 200,000.

## A11y
Tiles read "{label}, {amount}" with direction words. Category rows are one focus stop: `a11y.report.categoryRow`. 200%: tiles stack vertically.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `period-overview-screen`. **state** `period-overview-state-loading`, `period-overview-state-empty`, `period-overview-state-error`. **action** `period-overview-period-week`, `-period-month`, `-period-custom`, `period-overview-prev`, `period-overview-next`, `period-overview-currency-row-<i>-receivable`, `-payable`. **list** `period-overview-currency-row-<i>` (base currency = 0, others by code; the index, never the code, is in the ID), categories `period-overview-currency-row-<i>-category-row-<j>`. **amount** `period-overview-currency-row-<i>-amount-income`, `-amount-expense`, `-amount-net`, `-amount-receivable`, `-amount-payable`; `...-category-row-<j>-amount`. **field** custom range `period-overview-field-date-from`, `-field-date-to`.
