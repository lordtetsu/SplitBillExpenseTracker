# Screen: Bill editor, step 1 Items (manual entry and OCR draft review)

Stories: ST-SPL-01 AC1, ST-SPL-03 (entry of components), ST-RCP-03, ST-RCP-01 AC3 · Flows: [SPL](../flows/SPL.md) §1, [RCP](../flows/RCP.md) §3 · Mockup: `split_bill_ocr_review_*`

## Layout (reading order)
1. AppBar nested: back, `bill.new.title` / `bill.edit.title`, `privacy.localOnly.chip`.
2. Stepper (#37): `bill.step.items` (current), `bill.step.people`, `bill.step.split`, `bill.step.review`; `state.draft.savedHint` caption.
3. **Draft only:** InfoBanner (warning) `receipt.draft.banner` + StatusBadge `receipt.draft.badge`. Not dismissible. Share-in with several files adds InfoBanner (info) `receipt.shared.firstOnly` under `receipt.shared.title`.
4. **Header card:** `bill.field.merchant`, `bill.field.date`, `bill.field.currency` (MoneyInput currency button), `bill.field.note`; draft adds `bill.field.branchAddress`, `bill.field.phone`, each with provenance caption `receipt.draft.fromReceipt`. Receipt thumbnail with `receipt.viewPhoto` (opens full screen viewer, label `a11y.receipt.photo`).
5. SectionHeader `bill.items.title` with count badge.
6. **LineItemRow** list (#20, editable): name, qty chip, unit price, total; low-confidence fields show `receipt.draft.check` (tertiary, icon + text); unreadable fields show `receipt.draft.unreadable`. Row actions: edit (opens item sheet: `bill.item.name`, `bill.item.qty`, `bill.item.unitPrice`, `bill.item.discount`, computed `bill.item.total`), delete (snackbar `bill.item.deleted` + Undo), reorder (drag handle + a11y actions `bill.item.reorder`).
7. AddRowButton (#21) `bill.items.add`.
8. **Components** (BreakdownRow #22, editable): `bill.subtotal` (computed) → `bill.component.discount` (minus sign) → `bill.component.tax` → `bill.component.service` → `bill.component.delivery` → `bill.component.otherFee` → `bill.adjust.line` (if any) → `bill.grandTotal` (`numeralMd`, primary). `bill.component.add` adds a row. Component sheet (MONEY_RULES B4): for tax and service, segmented `bill.component.inputAmount` (first, default) / `bill.component.inputPercent`; discounts and fees are amount only. Amount mode: MoneyInput; on an OCR draft, caption `bill.component.amountWins`. Percent mode: field with `bill.component.percentHint` (2 decimals, 0–100), `bill.component.basis` selector (`afterDiscount` default / `beforeDiscount`), and for tax only the switch `bill.component.includeService` (default off) + `.hint`; computed value `bill.component.computed` from the engine.
9. Draft only: `bill.receiptTotal` (editable, from OCR).
10. **ReconciliationFooter** (#25), draft only: `bill.reconcile.match` or `bill.reconcile.diff` + `bill.reconcile.diffBody` + Button `bill.adjust.cta`.
11. Sticky bar: `common.continue` → People.

## Validation (totals don't reconcile)
- Continue disabled with `bill.confirm.blocked` when: no items; receipt total ≠ computed grand total (draft); invalid amount in any row.
- `bill.adjust.cta` → ConfirmDialog `bill.adjust.title` (signed amount) / `bill.adjust.body` + radio group `bill.adjust.basis`: `bill.adjust.proportional` (preselected) / `bill.adjust.equal` / `bill.adjust.onePerson` (person picker; disabled until People exist, then it reads "choose in the Split step") → adds the Adjustment line; footer turns to match. The basis can be changed later on the Adjustment row in the Split step (MONEY_RULES B6).
- Amounts: every MoneyInput uses `txn.error.tooManyDecimals`, `money.error.tooLarge` (also for qty × price) and `txn.error.amountFormat`; quantity uses `bill.item.error.qty` (whole 1–999, M7).
- Bill limit (R3-2): when the engine returns `BILL_TOO_LARGE` (item subtotal or grand total above the max, even if a discount brings the grand total under it, GV-15e), `bill.error.totalTooLarge` shows under `bill.grandTotal` in both cases (the engine returns one code, and the copy names "the bill", not a row; error icon + text, hook `bill-items-total-too-large`); Continue is disabled with `bill.confirm.blocked`. The UI does not compute or truncate the over-limit figure (README §3); it shows whatever the engine returns, else `—` with the message as its label.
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

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `bill-items-screen`; stepper `stepper-step-0`…`3`; `appbar-local-only-chip`. **state** `bill-items-state-loading` (OCR row, + `bill-items-ocr-cancel`), `bill-items-state-empty`, `bill-items-state-ocr-failed` (+ `bill-items-ocr-manual`, `bill-items-ocr-retake`), `bill-items-state-validation`, `bill-items-state-success` (reconciled), `bill-items-state-draft` (the `receipt.draft.banner`); `bill-items-shared-first-only`. **action** `bill-items-add`, `bill-items-component-add`, `bill-items-adjust`, `bill-items-view-photo`, `bill-items-continue`, `bill-items-blocked-reason`; dialogs `dialog-bill-adjust` (+ `-basis-proportional`, `-basis-equal`, `-basis-one-person`, `-confirm`, `-cancel`), `dialog-bill-currency-change`; item sheet `item-sheet` (container), `item-sheet-save`, `item-sheet-cancel`; component sheet `component-sheet` (container), `component-sheet-type-<type>` with `<type>` in kebab case: `discount`, `tax`, `service`, `delivery`, `other-fee` (README §2.1 A3; **not** `otherFee`), `component-sheet-mode-amount`, `-mode-percent`, `-basis-after-discount`, `-basis-before-discount`, `-include-service`, `component-sheet-save`. **list** `bill-items-item-row-<i>` (+ `-edit`, `-delete`, `-up`, `-down`, `-check`, `-unreadable`), `bill-items-component-row-<i>` (+ `-delete`). Item name error key: `bill.item.error.nameRequired` (rev 8). **field** `bill-items-field-merchant`, `-field-date`, `-field-currency`, `-field-note`, `-field-branch-address`, `-field-phone`, `-field-receipt-total`; `item-sheet-field-name`, `-field-qty`, `-field-unit-price`, `-field-discount`; `component-sheet-field-value`; each with `-error`. **amount** `bill-items-amount-subtotal`, `bill-items-amount-grand-total`, `bill-items-amount-difference`, `bill-items-item-row-<i>-amount`, `bill-items-component-row-<i>-amount`, `item-sheet-amount-total`, `component-sheet-amount-computed`; footer `bill-items-footer`.
