# Review — UX-010 testIDs (HO-0098)

**Reviewer:** lt-qa-engineer · 2026-11-20 · **Scope:** `DESIGN/specs/flows/README.md` §2.1 / §2.2 and the **Test hooks** line in all 16 `DESIGN/specs/screens/*.md`, checked against QA F-1 (`QA/reviews/UX-002-testability.md`) and amendments A1–A3.

## Verdict

**QA-006 is unblocked.** Every hook on the F-1 minimum list exists, and A1–A3 are accepted. Five small gaps remain (G-1 to G-5 below). None blocks writing the J1–J5 flows. G-1 is needed before the NEG-01 flow (TC-SPL-03-06) can assert the per-person marker.

## Method (reproducible)

```
for f in DESIGN/specs/screens/*.md; do grep -h '^\*\*Test hooks\*\*' $f | grep -oE '`[^`]+`' | tr -d '`' \
  | sed "s|^|$(basename $f .md) |"; done > hooks.txt                      # 415 backticked tokens, 16/16 specs have the line
awk '{print $2}' hooks.txt | grep -vE '^-?[a-z0-9]+(-[a-z0-9<>]+)*(…|\.\.\.)?$'   # non-kebab tokens
awk '{print $2}' hooks.txt | grep '[A-Z]'                                    # camelCase left over
grep -rn "localOnly-body\|dbkeymissing-reset" DESIGN/specs                  # A3 rename leftovers
```
Results:
- All 16 specs have a Test hooks line.
- The only non-kebab tokens are microcopy keys or props quoted for context (`receipt.draft.banner`, `bill.revision.save`, `export.empty`, `txn.error.summary`, `txn.amount.preview`, `accessibilityState.selected`) plus the shorthands `filter-*` and `...-category-row-<j>-amount`. None of them is an ID.
- No camelCase segment is left in any ID. `onboarding-localOnly-body` appears only in the rename notes.
- Each of the 13 `dialog-*` names maps to an existing MICROCOPY key prefix (e.g. `dialog-data-delete-step1` → `dataDelete.step1.*`, `dialog-discard` → `dialog.discard.*`).

## F-1 minimum list → spec (all present)

| Screen group | F-1 needed | Found |
|---|---|---|
| onboarding | screen, step, local-only body + ack, base currency + error, finish, DbKeyMissing reset | `onboarding-*-screen`, `onboarding-step`, `onboarding-local-only-body` (A3), `onboarding-local-only-ack`, `onboarding-field-base-currency(-error)`, `onboarding-finish`, `db-key-missing-reset` |
| home | screen, loading/empty/error, quick actions, recent rows, hero amounts | all, plus `home-state-draft` |
| transaction-form | fields + errors, save, delete | all, plus `dialog-txn-delete` |
| transactions | empty, filtered-empty, error, rows, filter open/apply/clear | all |
| bill-items/people/split/review | screen, stepper, item and participant rows, method segments, per-person amounts, footer, continue/confirm, blocked reason | all (`*-blocked-reason` on all four steps) |
| bill-detail/record-payment/settlements | status badge, outstanding, record, correct, amount field + error | all |
| export/settings | CSV/JSON, empty reason, delete-all steps 1 and 2 | all, plus `settings-delete-step2-field-word` |
| receipt-source | camera, image, manual, permission banner, rejection dialog | all |

A1 (screen-prefixed rows), A2 (shared UI IDs) and A3 (full kebab case) are **accepted**. A1 is better than the original F-1 proposal.

## Gaps (non-blocking)

| # | Sev | Gap | Fix asked | Owner |
|---|---|---|---|---|
| G-1 | S3 | bill-split.md says the negative-total message sits "on that person's row", but `bill-split-person-row-<i>` has no `-error` child. Item and component rows have one | Add `bill-split-person-row-<i>-error` (and `bill-review-person-row-<i>-error` if review also shows it) | UX |
| G-2 | S4 | `receipt-source-camera-unavailable` is listed as a **state** but does not use the `<screen>-state-<name>` form | Rename it to `receipt-source-state-camera-unavailable`, or list it as text | UX |
| G-3 | S4 | bill-split/bill-review person rows say "in order added". Golden vectors are in **bill position** order | One line: person-row index = bill position − 1 (Me = 0 when present), same index on people, split, review and bill-detail | UX |
| G-4 | S4 (QA rule) | A2 shared IDs (`stepper-step-*`, `appbar-local-only-chip`, `appbar-back`) exist once per stacked screen, which is the same risk A1 fixed for rows | No spec change needed. QA flows select shared IDs under the screen root (`childOf: { id: <screen>-screen }`). Recorded in `QA/e2e/README.md` | QA |
| G-5 | S4 | MICROCOPY `bill.split.negativeTotal` traces to "ST-SPL-02 AC6", but the story is **ST-SPL-03 AC6** (ST-SPL-02 AC6 is zero price) | Fix the trace note | UX |

Inconsistencies left as they are (consistent within each sheet, so testable): the filter sheet uses a `filter-*` prefix while the item and component sheets use `item-sheet-*` and `component-sheet-*`. `revision-sheet-row-<i>` has no `<list>` segment.

## §2.2 debug fault hooks

The map of debug hook → state is complete for F-2. One addition for G5 and TC-SPL-04-05 step 8: a **failing file delete** hook (attachment unlink fails after the DB delete commits). It shows whether the app leaves an orphan file or retries on the next launch. Needed by MO (TEST_STRATEGY §9), not UX.
