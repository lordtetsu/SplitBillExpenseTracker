# Screen: Transaction form (add / edit expense or income)

Stories: ST-EXP-01, ST-EXP-02 (picker side) · Flow: [EXP](../flows/EXP.md) §1 · PRD Journey B (payment method and attachment are **not** v1.0: FR-034 is v1.1)

## Layout (reading order)
1. AppBar nested: back, title `txn.add.title.expense` / `txn.add.title.income` / `txn.edit.title`; edit mode has overflow with `common.delete`.
2. Type SegmentedControl (#15): `txn.type.expense` / `txn.type.income` (add mode only; edit mode shows type as text).
3. **MoneyInput** (#38): currency button (code, opens [currency-picker](currency-picker.md)) + amount field (`numeralLg`, numeric keyboard with the locale decimal separator, no auto-formatting while typing) + preview `txn.amount.preview` under it once parseable.
4. `txn.field.date` (date picker, default today).
5. `txn.field.category` (grid of category chips for the chosen type, archived excluded; "+ `category.add`" chip opens a small inline sheet).
6. `txn.field.note` (multiline, `common.optional`).
7. Sticky bar: `common.save` (loading → `common.saving`).

## Validation (blocked save, QA A7)
On Save: errors under fields (`txn.error.amountRequired`, `amountPositive`, `amountTooLarge`, `amountFormat`, `tooManyDecimals`, `categoryRequired`, `dateRequired`), focus to first, `txn.error.summary` announced. Fraction digits beyond the currency exponent are rejected, never rounded (PENDING-B1 decides the IDR exponent). Currency change after typing: the digits stay, preview updates; no silent reinterpretation without the preview.

## States
| State | Design |
|---|---|
| Loading (edit) | Skeleton fields after 300 ms. |
| Validation | as above. |
| Save failed | `state.saveFailed.*` / `.storage`; form kept. |
| Draft preserved | In-memory while backgrounded; discard dialog `dialog.discard.*` on back with edits. |
| Success | Back to origin, snackbar `txn.saved`. |
| Delete | `txn.delete.*` → back, snackbar `txn.deleted` + Undo. |

## A11y, money
Amount field label "{txn.field.amount}, {currency code}"; preview is a polite live region. Category chips are radio buttons. 200%: chips wrap; currency button moves above the amount field.
