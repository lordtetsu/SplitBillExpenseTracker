# Screen: Settlements

Stories: ST-SET-03, ST-SET-01 (entry) · Flow: [SET](../flows/SET.md) · Mockup: `settlements_ledger_*`

## Layout (reading order)
1. AppBar root: `settle.title`, `privacy.localOnly.chip`.
2. Summary: per currency (base first), two StatTiles `settle.owedToYou` (positive, `call_received`) and `settle.youOwe` (negative, `call_made`). More than one currency → horizontally stacked cards, one per currency, each labelled with its code; never a combined figure.
3. SegmentedControl `settle.view.perPerson` / `settle.view.perBill` (selection remembered per session).
4. **By person** (PENDING-B7 grouping): ParticipantSettlementCard (#16) per person: name, per-currency line `settle.owesYou` or `settle.youOweTo`, status badge, SplitSummaryBar + `settle.progress`. Expand → their bills (merchant, date, outstanding, `payment.record.cta`).
5. **By bill**: card per bill: merchant, date, payer, people rows with status and outstanding; tap → [bill-detail](bill-detail.md).
6. Collapsed section for fully paid items (`settle.status.paid`).
7. Optional caption `settle.noSuggestions`.

## States
| State | Design |
|---|---|
| Loading | Skeleton tiles + 3 cards after 300 ms. |
| Empty | `settle.empty.title` / `body` + Button `home.quick.splitManual`. |
| All settled | Success line `settle.allSettled`; paid section expanded. |
| Error | ErrorState + retry. |
| Offline | Nothing. |

## Mockup deltas (remove for v1.0)
"Ledger Synchronized", "Auto-saved local DB", "Kirim Pengingat", "Tagih WhatsApp", "Lunas sepenuhnya via QRIS BCA", "Reconciled … Lihat Bukti" (payment evidence is v1.1), "Audit Trail ID … SHA-256", "Export PDF", "Jatuh tempo" (no due dates), payment-method radio in the sheet, "Surplus/Posisi Bersih" net card (would add receivable and payable; keep the two tiles instead). Export moves to Settings.

## A11y, money
Rows read `a11y.money.owedToYou` / `a11y.money.youOwe`. Status text precedes amounts in the reading order (COMPONENTS #16). 200%: the 3-column numeral row becomes 3 stacked label/value lines.
