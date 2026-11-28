# Screen: Bill editor, step 3 Split (allocation)

Stories: ST-SPL-02, ST-SPL-03 · Flow: [SPL](../flows/SPL.md) §2 · Mockup: `split_bill_alokasi_peserta_*`

## Layout (reading order)
1. AppBar + Stepper (`bill.step.split` current).
2. Bill summary strip: merchant, `bill.grandTotal` amount with currency code.
3. Default method SegmentedControl (#15): `bill.split.method.equal` / `byItem` / `shares` / `percent` / `fixed` (scrollable segments at 200%; each ≥48dp) + text button `bill.split.applyAll`.
4. **Item allocation list** (LineItemRow #20 allocation variant): item name, total, method chip (when different from default = hybrid, `bill.split.method.hybrid` badge; hidden if cut-line 3), `bill.split.sharedBy` + ParticipantChips (#23) or `bill.split.everyone` (as one text line: `bill.split.sharedBy` + the names through the list formatter `list.*`, MICROCOPY §0, e.g. "Shared by Budi and Sari" / "Dibagi ke Budi dan Sari"; never joined with commas, HO-0209), per-person amount preview (engine output). Tap → item allocation sheet:
   - Equal / By item: ParticipantChips multi-select.
   - Shares: stepper per person (integer weights 0–100, empty = 0); error `bill.split.error.shares` (rev 8).
   - Percent: numeric field per person (up to 2 decimals, 0–100; a third decimal or a value over 100 is rejected with `bill.component.percentHint`, MONEY_RULES B5) + footer `bill.split.percentRemaining` / `percentOver` (signed gap, must be exactly 100.00 %, no auto-fix).
   - Fixed: MoneyInput per person (`txn.error.tooManyDecimals`, `money.error.tooLarge`) + footer `bill.split.fixedRemaining` / `fixedOver` + actions `bill.split.assignRest` (person picker) / `bill.split.splitRestEqually`.
5. **Components** (discount, tax, service, fees): row per component with `bill.split.componentBasis` and a selector `bill.split.basis.equal` / `proportional` (default for tax and service, B4) / `byItem` / `custom`. Proportional with a zero basis → row error `bill.split.basisZero`. **Adjustment** row (if any): selector `bill.adjust.basis` with `bill.adjust.proportional` (default) / `bill.adjust.equal` / `bill.adjust.onePerson` (B6).
6. **ExpandablePersonTotal** (#24) preview list: each person's running total (engine output). Rows are in bill position order ("Me" first; index rule README §2.1 G-3). The rounding marker `bill.split.roundingExtra` (icon `info` + text, a11y `a11y.bill.split.roundingExtra`) shows under the total **only when that person's `remainderMinor[i]` > 0** (signed net remainder units from the engine, HO-0118); `{amount}` = that value formatted. A value ≤ 0 shows no marker (see Rounding below). A negative total shows `bill.split.negativeTotal` under the total (error icon + text, `-error` child).
7. `bill.split.roundingNote` caption (one per bill, `{names}` = everyone with `remainderMinor[i]` > 0, position order) when at least one person has `remainderMinor[i]` > 0 (QA F-5, HO-0118).
8. **ReconciliationFooter** (#25): `bill.split.allAllocated` or the first blocking message (`bill.split.unallocated`, percent/fixed messages).
9. Sticky bar: `common.continue` → Review (disabled with `bill.confirm.blocked` while blocked).

## Validation (totals don't reconcile)
Blocking: percent ≠ 100.00 %, fixed over/under, a component or item with no participant (except zero-price items, A15), proportional basis of 0 (B4), any person's total below zero (`bill.split.negativeTotal` on that person's row and in the footer, with a link to the discount/adjustment row; G-3). Each blocking item shows an error marker on its row (icon + text) and is listed in the footer; tapping the footer scrolls/focuses the first one.

## States
| State | Design |
|---|---|
| Loading | Engine runs synchronously on change; if >150 ms, keep previous numbers and show a small inline `state.loading` text, never blank amounts. |
| Validation | above. |
| Success | `bill.split.allAllocated` with check. |
| Draft preserved | autosave. |
| Empty | n/a (step needs items + people). |

## Example (story ACs, engine output only)
100 equal among [Me, A, B] → 34/33/33; Me shows "+1 rounding" and the note lists "Me" (B2, position). Fee 101 at 50 %:50 % → 51/50. Items X = 1 and Y = 1, each equal [Me, A] → 1/1: each gets one extra unit, so both show the marker and the note reads "…: Me and A" (B3 balanced tie-break, GV-16).

## Rounding marker rule (HO-0118, two-way)
`remainderMinor[i]` is a signed net value in minor units: positive = rounding added cost, negative = an extra discount unit lowered that person's total (credit), 0 = none or cancelled out across components.
- **> 0:** marker on the row + name in `bill.split.roundingNote`.
- **< 0 (credit):** no marker, not in the note, no new string. The lower amount is already visible as that person's discount line in the Review breakdown (`bill.review.row.discount`), and a "minus rounding" label next to a total would read like an error. Example C-2a: discount 1 on [50, 50] → net [49, 50], `remainderMinor` [−1, 0] → no marker, no note.
- **= 0:** nothing.

## Mockup deltas
"Bagi Rata / Per Item / Proporsi / Custom" become the five v1.0 methods above. "Invariant OK" label becomes `bill.split.allAllocated`. "Host" badge becomes `bill.payer.badge`. "Simpan & Buat Pembagian" moves to Review as `bill.confirm`. "Bagikan" is on Bill detail only.

## A11y
Per-person amount previews are not live regions (too chatty); the footer is. Percent/fixed fields labelled "{name}, percent" / "{name}, amount in {code}".

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `bill-split-screen`; stepper `stepper-step-0`…`3`. **state** `bill-split-state-loading`, `bill-split-state-validation`, `bill-split-state-success`. **action** `bill-split-method-equal`, `-method-by-item`, `-method-shares`, `-method-percent`, `-method-fixed`, `bill-split-apply-all`, `bill-split-continue`, `bill-split-blocked-reason`; allocation sheet `allocation-sheet` (container), `allocation-sheet-method-<equal|by-item|shares|percent|fixed>`, `allocation-sheet-assign-rest-<j>` (one choice per person, `<j>` = bill position − 1), `allocation-sheet-split-rest`, `allocation-sheet-save`, `allocation-sheet-cancel`; component basis `bill-split-component-row-<i>-basis-<proportional|equal|one-person>` and, for one person, `bill-split-component-row-<i>-person-<j>`. **list** `bill-split-item-row-<i>` (+ `-error`), `bill-split-component-row-<i>` (+ `-basis`, `-error`), `bill-split-person-row-<i>` (+ `-rounding`, `-error`; `<i>` = bill position − 1, Me = 0), `allocation-sheet-person-row-<i>`. **field** `allocation-sheet-person-row-<i>-field-percent`, `-field-amount`, `-field-shares`, each with `-error`. **amount** `bill-split-amount-grand-total`, `bill-split-amount-person-<i>`, `bill-split-item-row-<i>-amount`, `allocation-sheet-amount-remaining`; text `bill-split-rounding-note`; footer `bill-split-footer` (+ `bill-split-footer-message`).
