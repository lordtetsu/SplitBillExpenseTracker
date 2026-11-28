# Screen: Record payment / Correct payment (bottom sheet)

Stories: ST-SET-01, ST-SET-02 · Flow: [SET](../flows/SET.md) §1–2 · Rule: R4 · Mockup: sheet in `settlements_ledger_*` ("Catat Pelunasan Manual")

## Record (layout, reading order)
1. Sheet header `payment.record.title` with a start `close` IconButton (48 dp, label `common.close`), the same pattern as the currency picker (UX-005 F8; `ScreenFrame close`). Not a full-width text button.
2. InfoBanner (**info** recipe: `primary` at 15%, `info` icon, text `onSurface`; not dismissible) `payment.disclaimer`.
3. `payment.field.from` (person picker, non-payers with outstanding on this bill) → `payment.field.to` (payer, read-only text).
4. MoneyInput with the currency **locked**: code shown as text, caption `payment.field.currency.fixed`. Quick chip `payment.payFull`.
5. Outstanding line: `settle.outstanding` {amount} (updates when From changes).
6. `payment.field.date` (default today), `payment.field.note`.
7. Sticky: `payment.record.cta`.

## Correct (same sheet, prefilled)
Header `payment.correct.title`; body `payment.correct.body`; amount prefilled; hint `payment.correct.toZero`; CTA `payment.correct.confirm`. From/To/currency read-only.

## Validation and dialogs
`payment.error.amountPositive` (except 0 in correction), `txn.error.tooManyDecimals`, `money.error.tooLarge`, `payment.error.selfPayment` (From = payer, `SELF_PAYMENT`), `payment.error.fromRequired` (no From chosen, or `NOT_DEBTOR`; rev 8), `payment.error.futureDate` (A19: date picker max = today, the device's local date, G-7). From picker shows same-name people as `person.nameWithIndex`. Over outstanding → ConfirmDialog `payment.overpay.title` / `body` / `payment.overpay.confirm`.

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

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `record-payment-screen` (record), `record-payment-correct-screen` (correct). **state** `record-payment-state-loading` (saving), `record-payment-state-validation`, `record-payment-state-save-failed`. **action** `record-payment-close`, `record-payment-pay-full`, `record-payment-save` (record and correct); dialog `dialog-payment-overpay`. **text** `record-payment-disclaimer`. **field** `record-payment-field-from`, `-field-amount`, `-field-date`, `-field-note`, each with `-error`. **amount** `record-payment-amount-outstanding`, `record-payment-amount-original` (correct mode). Added cycle 7 (HO-0217, as implemented): **state** `record-payment-state-loading-bill` (bill still loading), `record-payment-state-error` (+ `record-payment-retry`, bill failed to load); **action** `record-payment-retry-save` (inside `-state-save-failed`); **list** `record-payment-field-from-row-<i>` (From choices, bill position order of debtors); **text** `record-payment-to` (payer name); **field** `record-payment-field-currency` (locked code inside the amount field).
