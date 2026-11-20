# Screen: Bill editor, step 4 Review and confirm (also revision diff)

Stories: ST-SPL-02 AC7, ST-SPL-03 AC3, ST-SPL-04 · Flow: [SPL](../flows/SPL.md) §3–4

## Layout (reading order)
1. AppBar + Stepper (`bill.step.review` current).
2. `bill.review.title` (header); merchant, date, currency code, payer.
3. `bill.review.perPerson`: one ExpandablePersonTotal (#24) per person in order added. Collapsed: avatar, name, total (`numeralMd`), `bill.review.isPayer` or `bill.review.owesPayer`. Expanded breakdown (BreakdownRow #22): `bill.review.row.subtotal`, `bill.review.row.discount` (minus), `bill.review.row.tax`, `bill.review.row.fees`, `bill.adjust.line` (if any), `bill.review.row.total`. Expanded by default when ≤3 people.
4. `bill.split.roundingNote` if applicable.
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
| Validation | Invariant mismatch (defensive). Any upstream block disables confirm and links back to the step with `bill.review.fixIn`. |
| Success | Navigate to Bill detail. |
| Draft preserved | autosave until confirm succeeds. |

## A11y, money
Each person row: "{name}, total {amount}, owes {payer}". Discount row reads `a11y.money.discount`. 200%: breakdown values drop under labels; totals never truncate. Before → after uses the word "to" in the a11y label, not an arrow glyph.
