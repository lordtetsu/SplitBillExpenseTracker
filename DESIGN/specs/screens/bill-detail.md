# Screen: Bill detail

Stories: ST-SPL-04 (history, edit entry), ST-SET-01/02 (entry), ST-RCP-04, ST-DAT-02 · Flows: [SPL](../flows/SPL.md) §4, [SET](../flows/SET.md), [RCP](../flows/RCP.md) §4, [DAT](../flows/DAT.md) §2

## Layout (reading order)
1. AppBar nested: back, merchant name; actions `common.edit`, overflow (`bill.revision.history`, `bill.delete.cta`). With any payment event, `bill.delete.cta` is shown disabled with `bill.delete.blockedPayments` as its secondary text (read by TalkBack, not color only).
2. Summary card: date, `bill.paidBy` (rev 8; never `bill.payer.title` + name), `bill.grandTotal` (`numeralLg`, currency code), payer, StatusBadges `status.confirmed` / `status.revised`, SplitSummaryBar (#9) with `settle.progress`.
3. **People** (ParticipantSettlementCard #16, compact): name, `settle.share`, `settle.paidSoFar`, `settle.outstanding`, status badge (`settle.status.*`), Button `payment.record.cta` (hidden for payer and for paid rows).
4. **Items** (collapsed by default): LineItemRow read-only + component rows + grand total.
5. **`payment.history`**: ledger events newest first: `payment.event.payment` / `payment.event.reversal` / `payment.event.correction`, each with from → to, amount, date; original reversed events carry `payment.event.reversed`. Action `payment.correct.cta` on non-reversed payment events.
6. **`bill.detail.attachment`**: thumbnail(s) with page chips `bill.detail.attachment.page`, source caption (`bill.detail.attachment.source.*`), `receipt.viewPhoto`, destructive text button `attachment.delete.cta`. After deletion: `attachment.none`.
7. Button (secondary, full width) `bill.share.cta` + caption `state.offline.share`.

## Revision history (sheet)
List `bill.revision.label` per revision with date and grand total; tap shows that snapshot read-only (same layout as Review, no actions).

## States
| State | Design |
|---|---|
| Loading | Skeleton summary + 3 people rows. |
| Error | ErrorState + retry. |
| All paid | `settle.allSettled` in the summary card. |
| Overpaid | Badge with amount + `bill.overpaid.explain` under that person. |
| Attachment delete | ConfirmDialog `attachment.delete.*` → snackbar `attachment.deleted`. |
| Delete failed | Inline error line with `error` icon (16, decorative) + `bill.delete.failed` (rev 8), `accessibilityLiveRegion="polite"`; the bill stays. Retry = open the overflow and delete again (no extra button). testID `bill-detail-state-save-failed`. |
| Bill delete | Destructive ConfirmDialog `bill.delete.title` / `bill.delete.body` / `bill.delete.confirm` + `common.cancel` → back to origin, snackbar `bill.deleted`. Says what goes; the attachment-only delete stays the separate, lighter option. |
| Offline | Nothing. |

## A11y
Ledger events: "{type}, `a11y.payment.fromTo`, {amount}, {date}[, `payment.event.reversed`]" (the visible "→" is never spoken; rev 8). The event row is one focus stop: the type and from/date Texts are hidden from TalkBack, the amount carries the full label. Strikethrough is never the only marker for a reversed event (badge text). Images have `a11y.receipt.photo`.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `bill-detail-screen`. **state** `bill-detail-state-loading`, `bill-detail-state-error`, `bill-detail-state-success` (all settled). **action** `bill-detail-edit`, `bill-detail-more`, `bill-detail-items-toggle`, `bill-detail-attachment-view`, `bill-detail-attachment-delete`, `bill-detail-share`, `bill-detail-delete` (+ `-reason` when disabled); dialogs `dialog-attachment-delete`, `dialog-bill-delete`; sheet `revision-sheet`, `revision-sheet-row-<i>`. **list** `bill-detail-person-row-<i>` (+ `-status`, `-record`), `bill-detail-event-row-<i>` (+ `-status`, `-correct`), `bill-detail-attachment-page-row-<i>`. **text** `bill-detail-status`, `bill-detail-attachment-none`. Added cycle 7 (HO-0209): **state** `bill-detail-state-save-failed` (delete failed); **action** `bill-detail-retry` = the ErrorState retry when the bill fails to load (never on screen together with `-state-save-failed`). **amount** `bill-detail-amount-grand-total`, `bill-detail-person-row-<i>-amount-share`, `-amount-paid`, `-amount-outstanding`, `bill-detail-event-row-<i>-amount`. **field** none.
