# Screen: Currency picker

Stories: ST-ONB-02 AC2, AC5; used by transaction form, bill Items step, filter, export. · CUR-001, LOC spec §6

Full-screen modal (not a small sheet: the list is ~150 rows and needs search).

## Layout (reading order)
1. App bar: close (`common.close`), title `currency.picker.title`.
2. Search field `currency.picker.search`, auto-focused, `search` icon, clear button.
3. Section `currency.picker.suggested`: device-region currency, base currency, last 3 used (deduped).
4. Section `currency.picker.all`: alphabetical by code. Row: code (`numeralSm`, fixed width 48 so names align) · name in UI language (`bodyMd`; CLDR display names bundled as data because Hermes has no `Intl.DisplayNames`: en keeps CLDR title case, e.g. "Indonesian Rupiah", and is not re-cased; id uses the CLDR id name; when CLDR id has no name the **en name** is shown, never the bare code; accepted cycle 7, HO-0221) · symbol (`caption`, end) · check icon when selected.
5. No sticky bar; tapping a row selects and closes.

Rows ≥56dp. Only entries with status active in the bundled registry, excluding X-codes (QA A3). Search: code prefix or name substring, case- and accent-insensitive, UI language and English.

## States
| State | Design |
|---|---|
| Loading | Registry is bundled; none. |
| Empty search | `currency.picker.noResults` (EmptyState compact, no action) |
| Error | Registry failed to load = build bug; show `state.error.*` with retry. |
| Selected | Check icon + `accessibilityState.selected`. |
| Disabled | In a bill with entered amounts, choosing a different currency triggers `bill.currency.change*` in the caller, not here. |

## A11y
Row label `a11y.currency.option`; selected state announced. Search results count announced politely after typing pauses (500 ms). RTL: code stays LTR inside its cell.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `currency-picker-screen`. **state** `currency-picker-state-empty`, `currency-picker-state-error`. **action** `currency-picker-close`. **field** `currency-picker-field-search`. **list** `currency-picker-suggested-row-<i>`, `currency-picker-all-row-<i>` (selected row carries `accessibilityState.selected`). Tests pick a currency by typing its code in search, then tapping `currency-picker-all-row-0`. **amount** none.
