# Flow SPL: Split bill

Stories: ST-SPL-01…04 (and the bill side of RCP-03) · Rules: R1, R2, R5, R7 · Screens: [bill-items](../screens/bill-items.md), [bill-people](../screens/bill-people.md), [bill-split](../screens/bill-split.md), [bill-review](../screens/bill-review.md), [bill-detail](../screens/bill-detail.md)

## 0. Decision: a 4-step editor, one order for both sources

Answer to the stories' open question ("one screen or a stepper at 200% font"): **a stepper**, `Items → People → Split → Review`. One screen with items, people and allocation does not fit a 360dp phone at 200% font without nested scrolling. The order is the same for manual and receipt bills, which follows PRD Journey A (review items before people). Manual bills enter merchant, date, currency and note at the top of the Items step, so ST-SPL-01's field set is unchanged.

- Stepper header (#37): 4 labelled steps, current step announced (`onboarding.step` pattern). Completed steps are tappable to go back; future steps are not.
- Sticky bar (#26): `common.continue` (Review: `bill.confirm`). Disabled with a reason while the step is invalid.
- **Draft preserved:** autosave to a local draft after every step change and field blur; `state.draft.savedHint` under the stepper. Leaving (back on step 1, tab switch, app kill) never asks; the draft is kept. Re-entry via the Split bill FAB or Home shows `state.draft.restored` with Continue / Discard. Only one open draft in v1.0 (a new bill while a draft exists asks first).

## 1. Create manually (ST-SPL-01)

Entry: FAB → [receipt-source](../screens/receipt-source.md) → `receipt.source.manual`, or Home `home.quick.splitManual`.
1. **Items:** merchant, date (today), currency (base), note; items (name, qty, unit price, optional item discount); bill-level discount, tax, service, delivery, other fee. Continue needs ≥1 item and a valid currency.
2. **People:** "Me" pre-added first and pre-selected as payer (R1, R2). Add people by name only. Rename/remove before confirm; allocations recalc (`bill.people.removed`). Bounds: 2–20 people incl. Me, names 1–40 after trim (MONEY_RULES A12). Names match saved People (B7): exactly one match links and shows `bill.people.linked` + `bill.people.notSame`; same-name people display as `person.nameWithIndex`. Removing the payer is blocked until another payer is chosen (A13). Removing "Me" is allowed (R1: user only organises); if "Me" was payer, pick another first.
3. **Split** (§2). 4. **Review** (§3).

## 2. Allocate (ST-SPL-02, ST-SPL-03)

- Default method for all items: `bill.split.method.equal` among everyone. Per item: tap the row → item sheet with method (Equal / By item / Shares / Percent / Fixed) and participant selection. `bill.split.applyAll` copies a method to all items. Hybrid = different methods per item (cut-line 3: if cut, `applyAll` is forced on and the per-item method picker is hidden).
- Bill-level components (discount, tax, service, fees, adjustment): each has a basis selector `bill.split.componentBasis` (Equal / Each person's items / Specific items / Custom); tax and service default to Each person's items (B4). The Adjustment row uses `bill.adjust.basis` (proportional default / equal / one person, B6).
- Live footer (#25): `bill.split.allAllocated` (success) or the first blocking issue: percent remaining/over (B5: exact 100.00 %, no auto-fix), fixed remaining/over with `bill.split.assignRest` / `bill.split.splitRestEqually` (A14), unallocated component (`bill.split.unallocated`), proportional basis of 0 (`bill.split.basisZero`), a person's total below zero (`bill.split.negativeTotal`, G-3). Zero-price items never block (A15).
- Rounding: when any person's signed net `remainderMinor[i]` > 0, one caption `bill.split.roundingNote` lists all of them (`{names}`), and each such person's total carries `bill.split.roundingExtra` (B2/B3; QA F-5). A credit (< 0) shows nothing (HO-0118, [bill-split](../screens/bill-split.md#rounding-marker-rule-ho-0118-two-way)).

## 3. Review and confirm (ST-SPL-04 AC1)

Review lists each person (order added): items subtotal, discount (with explicit minus), tax, fees, adjustment, total; payer marked `bill.review.isPayer`, others `bill.review.owesPayer`. Invariant line `bill.review.sumCheck` = grand total. `bill.confirm` → one atomic write (bill, items, allocations, obligations, currency, exponent, rounding policy, calculation_version) → Bill detail, snackbar `bill.confirmed`, draft deleted. Failure → `state.saveFailed.*`, still on Review, draft intact (A17).

## 4. Edit a confirmed bill (ST-SPL-04 AC2, AC3; R5)

Bill detail → `common.edit` → the same stepper titled `bill.edit.title`, prefilled. Review shows `bill.revision.changes`: per person old total → new total and the outstanding change (`bill.revision.noChange` when equal). `bill.revision.save` opens `bill.revision.title/body` → confirm → new revision, previous kept in `bill.revision.history`, payments untouched.

**Delete (ST-SPL-04 AC5).** Bill detail overflow → `bill.delete.cta` → destructive ConfirmDialog `bill.delete.title` / `bill.delete.body` / `bill.delete.confirm` → one local transaction removes the bill, revisions, items, shares and the attachment → back to the origin list, snackbar `bill.deleted`. A bill with any payment event shows the item disabled with `bill.delete.blockedPayments`. Anyone whose new obligation is below what they paid shows `status.overpaid` with `bill.overpaid.explain` (no auto credit). A removed participant who has payments stays visible with obligation 0 and OVERPAID (QA A16).

## 5. States summary

| State | Where | Handling |
|---|---|---|
| Draft preserved | all steps | autosave + restore banner (§0) |
| Validation (totals don't reconcile) | Items: receipt total ≠ items; Split: percent/fixed/unallocated | footer #25 in error state, CTA disabled + `bill.confirm.blocked`; adjustment path (B6) |
| Engine invariant failure | Review | `bill.review.sumMismatch`, confirm disabled; QA treats as S1 |
| Save failed / disk full | Review confirm, revision save | `state.saveFailed.*`, nothing written |
| Empty | Items with no items | `bill.items.empty` with `bill.items.add` |
| Loading | opening a draft or a bill for edit | skeleton after 300 ms |
| Success | after confirm | Bill detail + snackbar |
