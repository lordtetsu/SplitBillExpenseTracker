# Screen: Period overview (the "Report" screen, title `report.title`)

Stories: ST-EXP-04, ST-ONB-02 AC5 (pending rows) · Flow: [EXP](../flows/EXP.md) §4 · Rules: R3, R6 · Opened from Home (PRD §4.1).

## Layout (reading order)
1. AppBar nested: `report.title`.
2. `report.period`: SegmentedControl Week / Month / Custom (labels via the date formatter) + previous/next IconButtons `report.period.prev` / `report.period.next` (mirror in RTL). Week follows `prefs.weekStart`.
3. Caption `report.shareNote` (always) and `report.notCombined` (only when >1 currency).
4. One **CurrencySection** per currency, base first, then others by code. Header `report.perCurrency`; non-base header carries `status.conversionPending`.
   - Three StatTiles: `report.income`, `report.expense`, `report.net` (net with sign + word).
   - `report.byCategory`: rows with category name, amount, percent of spending, and a thin bar (`radius.xxs`). The bar is decorative; the numbers carry the meaning.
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
Tiles read "{label}, {amount}" with direction words. Category rows are one focus stop: "{category}, {amount}, {percent} of spending". 200%: tiles stack vertically.
