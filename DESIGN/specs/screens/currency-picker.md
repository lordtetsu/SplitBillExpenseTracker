# Screen: Currency picker

Stories: ST-ONB-02 AC2, AC5; used by transaction form, bill Items step, filter, export. · CUR-001, LOC spec §6

Full-screen modal (not a small sheet: the list is ~150 rows and needs search).

## Layout (reading order)
1. App bar: close (`common.close`), title `currency.picker.title`.
2. Search field `currency.picker.search`, auto-focused, `search` icon, clear button.
3. Section `currency.picker.suggested`: device-region currency, base currency, last 3 used (deduped).
4. Section `currency.picker.all`: alphabetical by code. Row: code (`numeralSm`, fixed width 48 so names align) · name in UI language (`bodyMd`) · symbol (`caption`, end) · check icon when selected.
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
