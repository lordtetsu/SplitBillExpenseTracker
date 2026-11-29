# Screen: Bill editor, step 4 Review and confirm (also revision diff)

Stories: ST-SPL-02 AC7, ST-SPL-03 AC3, ST-SPL-04 · Flow: [SPL](../flows/SPL.md) §3–4

## Layout (reading order)
1. AppBar + Stepper (`bill.step.review` current).
2. `bill.review.title` (header); merchant, date, currency code, payer.
3. `bill.review.perPerson`: one ExpandablePersonTotal (#24) per person in bill position order ("Me" first; index rule README §2.1 G-3). Collapsed: avatar, name, total (`numeralMd`), `bill.review.isPayer` or `bill.review.owesPayer`. Expanded breakdown (BreakdownRow #22): `bill.review.row.subtotal`, `bill.review.row.discount` (minus), `bill.review.row.tax`, `bill.review.row.fees`, `bill.adjust.line` (if any), `bill.review.row.total`. Expanded by default when ≤3 people.
4. `bill.split.roundingNote` if any person has `remainderMinor[i]` > 0 (`{names}` list); each such person row also shows `bill.split.roundingExtra`. Credits (< 0) show no marker; same rule as [bill-split](bill-split.md#rounding-marker-rule-ho-0118-two-way) (HO-0118).
5. Invariant line: `bill.review.sumCheck` (check icon + text) — or `bill.review.sumMismatch` (error, blocks confirm).
6. **Edit mode only:** `bill.revision.changes` list: per person "before → after" totals and outstanding; `bill.revision.noChange`; overpaid rows show `status.overpaid` + `bill.overpaid.explain`.
7. Sticky bar: `bill.confirm` (new) or `bill.revision.save` with `{n}` (edit).

## Confirm
New bill: tap → `common.saving` → Bill detail + `bill.confirmed`. Edit: tap → ConfirmDialog `bill.revision.title` / `bill.revision.body` → save → Bill detail showing `status.revised`.

## States
| State | Design |
|---|---|
| Loading | Saving state on the button; inputs locked. |
| Save failed | `state.saveFailed.*` / `.storage` dialog; still on Review; draft intact. |
| Validation | Invariant mismatch (defensive). Item subtotal or grand total above the max (engine `BILL_TOO_LARGE`, R3-2) → `bill.error.totalTooLarge` under the grand total, hook `bill-review-total-too-large` (GV-15, GV-15e; was `money.error.tooLarge` before MICROCOPY rev 4). Any upstream block disables confirm and links back to the step with `bill.review.fixIn`. Defensive: if a person's total is below zero (should already be blocked on Split), that row shows `bill.split.negativeTotal` (error icon + text, `-error` child). |
| Success | Navigate to Bill detail. |
| Draft preserved | autosave until confirm succeeds. |

## A11y, money
Each person row: "{name}, total {amount}, owes {payer}". Discount row reads `a11y.money.discount`. 200%: breakdown values drop under labels; totals never truncate. Before → after uses the word "to" in the a11y label, not an arrow glyph.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `bill-review-screen`; stepper `stepper-step-0`…`3`. **state** `bill-review-state-loading` (saving), `bill-review-state-validation`, `bill-review-state-save-failed`. **action** `bill-review-confirm` (also `bill.revision.save`), `bill-review-blocked-reason`, `bill-review-fix-in`; dialog `dialog-bill-revision`. **list** `bill-review-person-row-<i>` (expand toggle; + `-rounding`, `-error`; `<i>` = bill position − 1, Me = 0), `bill-review-change-row-<i>`. **amount** `bill-review-amount-grand-total`, `bill-review-amount-person-<i>`, breakdown `bill-review-person-row-<i>-amount-subtotal`, `-amount-discount`, `-amount-tax`, `-amount-fees`, `-amount-adjustment`, `-amount-total`; `bill-review-change-row-<i>-amount-before`, `-amount-after`; text `bill-review-sum-check`, `bill-review-rounding-note`. **field** none.
