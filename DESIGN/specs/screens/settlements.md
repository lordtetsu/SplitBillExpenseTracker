# Screen: Settlements

Stories: ST-SET-03, ST-SET-01 (entry) · Flow: [SET](../flows/SET.md) · Mockup: `settlements_ledger_*`

## Layout (reading order)
1. AppBar root: `settle.title`, `privacy.localOnly.chip`.
2. Summary: per currency (base first), two StatTiles `settle.owedToYou` (positive, `call_received`) and `settle.youOwe` (negative, `call_made`). More than one currency → horizontally stacked cards, one per currency, each labelled with its code; never a combined figure.
3. SegmentedControl `settle.view.perPerson` / `settle.view.perBill` (selection remembered per session).
4. **By person** (grouped by person ID, per currency, MONEY_RULES B7; same names shown as `person.nameWithIndex`): ParticipantSettlementCard (#16) per person: name (card title), per-currency line = direction label `settle.owedToYou` / `settle.youOwe` at the start and the amount at the end (the name is already the title, so the line never repeats it or the amount; HO-0217). The label Text is hidden from TalkBack (`importantForAccessibility="no"`); the amount carries `a11y.money.owedToYou` / `a11y.money.youOwe` and is the single focus stop. Then status badge, SplitSummaryBar + `settle.progress`. Expand → their bills (merchant, date, outstanding, `payment.record.cta`).
5. **By bill**: card per bill: merchant, caption "{date} · `bill.paidBy`" (rev 8; never `bill.payer.title` + name), people rows with status and outstanding; tap → [bill-detail](bill-detail.md).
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

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `settlements-screen`, `appbar-local-only-chip`. **state** `settlements-state-loading`, `settlements-state-empty` (+ `settlements-split-bill`), `settlements-state-error`, `settlements-state-success` (all settled). **action** `settlements-view-person`, `settlements-view-bill`, `settlements-paid-toggle`. **list** `settlements-currency-row-<i>` (base = 0), `settlements-person-row-<i>` (+ `-status`, `-expand`, `-bill-row-<j>`, `-bill-row-<j>-record`), `settlements-bill-row-<i>` (+ `-person-row-<j>`). **amount** `settlements-currency-row-<i>-amount-owed-to-you`, `-amount-you-owe`; `settlements-person-row-<i>-amount-<j>` (one per currency line); `settlements-person-row-<i>-bill-row-<j>-amount`. **field** none.
