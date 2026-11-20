# Screen: Record payment / Correct payment (bottom sheet)

Stories: ST-SET-01, ST-SET-02 · Flow: [SET](../flows/SET.md) §1–2 · Rule: R4 · Mockup: sheet in `settlements_ledger_*` ("Catat Pelunasan Manual")

## Record (layout, reading order)
1. Sheet header `payment.record.title` + close.
2. InfoBanner (info, not dismissible) `payment.disclaimer`.
3. `payment.field.from` (person picker, non-payers with outstanding on this bill) → `payment.field.to` (payer, read-only text).
4. MoneyInput with the currency **locked**: code shown as text, caption `payment.field.currency.fixed`. Quick chip `payment.payFull`.
5. Outstanding line: `settle.outstanding` {amount} (updates when From changes).
6. `payment.field.date` (default today), `payment.field.note`.
7. Sticky: `payment.record.cta`.

## Correct (same sheet, prefilled)
Header `payment.correct.title`; body `payment.correct.body`; amount prefilled; hint `payment.correct.toZero`; CTA `payment.correct.confirm`. From/To/currency read-only.

## Validation and dialogs
`payment.error.amountPositive` (except 0 in correction), `txn.error.tooManyDecimals`, `txn.error.amountTooLarge`, `payment.error.selfPayment`, `payment.error.futureDate` (pending A19). Over outstanding → ConfirmDialog `payment.overpay.title` / `body` / `payment.overpay.confirm`.

## States
| State | Design |
|---|---|
| Loading | Button `common.saving`. |
| Save failed | Inline InfoBanner (error) `state.saveFailed.body` + `common.retry`; values kept. |
| Success | Sheet closes; `payment.recorded` / `payment.corrected`; status badge on the origin row updates in place. |
| Validation | as above. |

## Mockup deltas
Remove "Metode Transaksi" (Transfer BCA / QRIS / Tunai) and "Audit Lampiran B PD-05 • Rekonsiliasi Kas" caption. Remove the editable "Rp" prefix; currency is locked.

## A11y
Sheet traps focus; initial focus on the disclaimer so it is read first. Disclaimer uses no "important" styling that would be skipped; it is plain text.
