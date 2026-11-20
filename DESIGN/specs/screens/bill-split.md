# Screen: Bill editor, step 3 Split (allocation)

Stories: ST-SPL-02, ST-SPL-03 · Flow: [SPL](../flows/SPL.md) §2 · Mockup: `split_bill_alokasi_peserta_*`

## Layout (reading order)
1. AppBar + Stepper (`bill.step.split` current).
2. Bill summary strip: merchant, `bill.grandTotal` amount with currency code.
3. Default method SegmentedControl (#15): `bill.split.method.equal` / `byItem` / `shares` / `percent` / `fixed` (scrollable segments at 200%; each ≥48dp) + text button `bill.split.applyAll`.
4. **Item allocation list** (LineItemRow #20 allocation variant): item name, total, method chip (when different from default = hybrid, `bill.split.method.hybrid` badge; hidden if cut-line 3), `bill.split.sharedBy` + ParticipantChips (#23) or `bill.split.everyone`, per-person amount preview (engine output). Tap → item allocation sheet:
   - Equal / By item: ParticipantChips multi-select.
   - Shares: stepper per person (integer weights ≥0).
   - Percent: numeric field per person (up to 2 decimals, PENDING-B5) + footer `bill.split.percentRemaining` / `percentOver`.
   - Fixed: MoneyInput per person + footer `bill.split.fixedRemaining` / `fixedOver` + actions `bill.split.assignRest` (person picker) / `bill.split.splitRestEqually`.
5. **Components** (discount, tax, service, fees, adjustment): row per component with `bill.split.componentBasis` and a selector `bill.split.basis.equal` / `proportional` / `byItem` / `custom`.
6. **ExpandablePersonTotal** (#24) preview list: each person's running total (engine output).
7. `bill.split.roundingNote` caption when the engine assigned a remainder.
8. **ReconciliationFooter** (#25): `bill.split.allAllocated` or the first blocking message (`bill.split.unallocated`, percent/fixed messages).
9. Sticky bar: `common.continue` → Review (disabled with `bill.confirm.blocked` while blocked).

## Validation (totals don't reconcile)
Blocking: percent ≠ 100.00 %, fixed over/under, a component or item with no participant (except zero-price items, A15). Each blocking item shows an error marker on its row (icon + text) and is listed in the footer; tapping the footer scrolls/focuses the first one.

## States
| State | Design |
|---|---|
| Loading | Engine runs synchronously on change; if >150 ms, keep previous numbers and show a small inline `state.loading` text, never blank amounts. |
| Validation | above. |
| Success | `bill.split.allAllocated` with check. |
| Draft preserved | autosave. |
| Empty | n/a (step needs items + people). |

## Example (story ACs, engine output only)
100 equal among [Me, A, B] → 34/33/33, note "extra 1 goes to Me" (if PENDING-B2 = position). Fee 101 at 50 %:50 % → 51/50.

## Mockup deltas
"Bagi Rata / Per Item / Proporsi / Custom" become the five v1.0 methods above. "Invariant OK" label becomes `bill.split.allAllocated`. "Host" badge becomes `bill.payer.badge`. "Simpan & Buat Pembagian" moves to Review as `bill.confirm`. "Bagikan" is on Bill detail only.

## A11y
Per-person amount previews are not live regions (too chatty); the footer is. Percent/fixed fields labelled "{name}, percent" / "{name}, amount in {code}".
