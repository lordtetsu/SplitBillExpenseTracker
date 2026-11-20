# Screen: Bill detail

Stories: ST-SPL-04 (history, edit entry), ST-SET-01/02 (entry), ST-RCP-04, ST-DAT-02 · Flows: [SPL](../flows/SPL.md) §4, [SET](../flows/SET.md), [RCP](../flows/RCP.md) §4, [DAT](../flows/DAT.md) §2

## Layout (reading order)
1. AppBar nested: back, merchant name; actions `common.edit`, overflow (`bill.revision.history`).
2. Summary card: date, `bill.grandTotal` (`numeralLg`, currency code), payer, StatusBadges `status.confirmed` / `status.revised`, SplitSummaryBar (#9) with `settle.progress`.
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
| Offline | Nothing. |

## A11y
Ledger events: "{type}, {from} to {to}, {amount}, {date}[, reversed]". Strikethrough is never the only marker for a reversed event (badge text). Images have `a11y.receipt.photo`.
