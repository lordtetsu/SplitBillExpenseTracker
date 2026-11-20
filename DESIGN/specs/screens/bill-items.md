# Screen: Bill editor, step 1 Items (manual entry and OCR draft review)

Stories: ST-SPL-01 AC1, ST-SPL-03 (entry of components), ST-RCP-03, ST-RCP-01 AC3 · Flows: [SPL](../flows/SPL.md) §1, [RCP](../flows/RCP.md) §3 · Mockup: `split_bill_ocr_review_*`

## Layout (reading order)
1. AppBar nested: back, `bill.new.title` / `bill.edit.title`, `privacy.localOnly.chip`.
2. Stepper (#37): `bill.step.items` (current), `bill.step.people`, `bill.step.split`, `bill.step.review`; `state.draft.savedHint` caption.
3. **Draft only:** InfoBanner (warning) `receipt.draft.banner` + StatusBadge `receipt.draft.badge`. Not dismissible.
4. **Header card:** `bill.field.merchant`, `bill.field.date`, `bill.field.currency` (MoneyInput currency button), `bill.field.note`; draft adds `bill.field.branchAddress`, `bill.field.phone`, each with provenance caption `receipt.draft.fromReceipt`. Receipt thumbnail with `receipt.viewPhoto` (opens full screen viewer, label `a11y.receipt.photo`).
5. SectionHeader `bill.items.title` with count badge.
6. **LineItemRow** list (#20, editable): name, qty chip, unit price, total; low-confidence fields show `receipt.draft.check` (tertiary, icon + text); unreadable fields show `receipt.draft.unreadable`. Row actions: edit (opens item sheet: `bill.item.name`, `bill.item.qty`, `bill.item.unitPrice`, `bill.item.discount`, computed `bill.item.total`), delete (snackbar `bill.item.deleted` + Undo), reorder (drag handle + a11y actions `bill.item.reorder`).
7. AddRowButton (#21) `bill.items.add`.
8. **Components** (BreakdownRow #22, editable): `bill.subtotal` (computed) → `bill.component.discount` (minus sign) → `bill.component.tax` → `bill.component.service` → `bill.component.delivery` → `bill.component.otherFee` → `bill.adjust.line` (if any) → `bill.grandTotal` (`numeralMd`, primary). `bill.component.add` adds a row. Component sheet: `bill.component.inputPercent` / `bill.component.inputAmount` segmented, value, `bill.component.basis` selector (PENDING-B4), `bill.component.computed`.
9. Draft only: `bill.receiptTotal` (editable, from OCR).
10. **ReconciliationFooter** (#25), draft only: `bill.reconcile.match` or `bill.reconcile.diff` + `bill.reconcile.diffBody` + Button `bill.adjust.cta`.
11. Sticky bar: `common.continue` → People.

## Validation (totals don't reconcile)
- Continue disabled with `bill.confirm.blocked` when: no items; receipt total ≠ computed grand total (draft); invalid amount in any row.
- `bill.adjust.cta` → ConfirmDialog `bill.adjust.title` / `bill.adjust.body` (+ `bill.adjust.assignTo` with `bill.adjust.toPayer` / `bill.adjust.equal` if PENDING-B6 keeps a choice) → adds the Adjustment line; footer turns to match.
- Currency change with amounts entered → `bill.currency.changeTitle` / `changeBody`.

## States
| State | Design |
|---|---|
| Loading | OCR processing row ([receipt-source](receipt-source.md) §5) in place of the list; header card shows skeleton. |
| Empty | `bill.items.empty` + AddRowButton. |
| OCR failed | EmptyState error variant `receipt.ocr.failed.title` / `body`, actions `receipt.ocr.failed.manual` (primary) and `receipt.ocr.failed.retake`. Header card stays (merchant empty). |
| Draft preserved | autosave; restore via DraftBanner elsewhere. |
| Validation | above. |
| Success (reconciled) | Footer success state with check icon + text. |
| Offline | Nothing. |

## Mockup deltas
Remove the "Journey A • FR-010..016" eyebrow, "100% OK" overlay chips as status (keep overlays decorative only), "Siap Dibagi" participant strip (people are the next step), "cameraswitch" action. "Kalkulasi 100% Sesuai / 0 SELISIH" becomes `bill.reconcile.match`.

## A11y
Rows read `a11y.bill.itemRow`; discount reads `a11y.money.discount`. Reconciliation footer is a polite live region. 200%: row becomes two lines (name/qty, then prices); BreakdownRow value drops under the label.
