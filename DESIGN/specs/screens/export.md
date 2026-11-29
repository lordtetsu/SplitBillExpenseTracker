# Screen: Export data

Stories: ST-DAT-01 · Flow: [DAT](../flows/DAT.md) §1

## Layout (reading order)
1. AppBar nested: `export.title`.
2. `export.format`: radio cards `export.format.csv` / `export.format.json`.
3. `export.range`: `export.range.all` or two date fields (inclusive, `filter.dateRange.hint`).
4. `export.filters` (collapsed): same controls as the Transactions filter sheet (`filter.*`).
5. `export.timezoneNote`.
6. `export.preview` (polite live region).
7. InfoBanner (warning, tertiary, icon `lock_open`): `export.warning.title` (bold) + `export.warning.body`. Always visible, above the buttons.
8. Sticky: `export.save` (primary), `export.share` (secondary) + caption `state.offline.share`.

## States
| State | Design |
|---|---|
| Loading | Count shows `state.loading` until computed. Preparing: buttons disabled, progress row `export.preparing`. |
| Empty | `export.empty`; both buttons disabled with that text as the reason. |
| Error | `export.failed` dialog with `common.retry`. |
| Cancelled | Snackbar `export.cancelled`. |
| Success | Snackbar `export.done`. |
| Permission | None (SAF / share sheet). |
| Offline | Nothing. |

## A11y
Warning banner is read before the buttons (order). Format cards are a radio group.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `export-screen`. **state** `export-state-loading` (preparing), `export-state-empty` (holds the `export.empty` reason), `export-state-error`, `export-state-success`. **action** `export-format-csv`, `export-format-json`, `export-range-all`, `export-filters` (expander; inside, the `filter-*` hooks from [transactions](transactions.md)), `export-save`, `export-share`. **text** `export-preview`, `export-warning`, `export-timezone-note`. **field** `export-field-date-from`, `export-field-date-to` (+ `-error`). **amount** none.
