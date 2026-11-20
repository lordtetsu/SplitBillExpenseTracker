# Flow SET: Settlement ledger

Stories: ST-SET-01…03 · Rules: R2, R4 · Screens: [settlements](../screens/settlements.md), [record-payment](../screens/record-payment.md), [bill-detail](../screens/bill-detail.md)

## 1. Record a payment (ST-SET-01)

Entry points: Settlements row `payment.record.cta`; Bill detail per-person row `payment.record.cta`.
1. Sheet opens with `payment.disclaimer` at the top (always visible, not dismissible). From = the debtor tapped (changeable to any non-payer with outstanding > 0 on that bill). To = payer, read-only (R2). Currency fixed `payment.field.currency.fixed`. Date = today.
2. Amount: type, or tap `payment.payFull` to fill the outstanding.
3. `payment.record.cta` → if amount > outstanding: `payment.overpay.*` dialog (IDN-014) → confirm.
4. Append ledger event → sheet closes → status updates in place (Unpaid → Partly paid → Paid / Overpaid) → snackbar `payment.recorded`.

Validation: amount > 0 and ≤ max; self-payment impossible by construction (payer is never in From), error kept for safety; the date cannot be after today (A19; picker max = today, `payment.error.futureDate`).

## 2. Correct a payment (ST-SET-02, R4)

Bill detail → `payment.history` → event row → `payment.correct.cta` → correction sheet prefilled with the original amount and `payment.correct.body` → new amount (0 allowed, `payment.correct.toZero`) → `payment.correct.confirm`. History then shows: original (badge `payment.event.reversed`), `payment.event.reversal`, and the new `payment.event.correction`. Reversal rows have no Correct action (a reversal cannot be reversed, A20). Nothing is deleted.

## 3. Outstanding balances (ST-SET-03)

Settlements tab → summary tiles `settle.owedToYou` / `settle.youOwe` **per currency** → segmented `settle.view.perPerson` / `settle.view.perBill`.
- By person (grouped by person ID, per currency, B7; same names shown as `person.nameWithIndex`): name, per-currency net, status. Tap → expands to that person's bills (each with outstanding and Record payment).
- By bill: merchant, date, payer, per-person status rows.
No settle-up suggestions (v1.1).

## 4. States

| State | Handling |
|---|---|
| Empty (no confirmed bills) | `settle.empty.*` with action to Split bill |
| All settled | Success line `settle.allSettled` above the list; paid rows stay visible under a collapsed "Paid" section |
| Overpaid | Badge `settle.status.overpaid` with amount; never shown as negative debt |
| Save failed | `state.saveFailed.*` inside the sheet; amount kept |
| Loading | skeleton after 300 ms |
