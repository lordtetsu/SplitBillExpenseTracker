# Screen: Transaction form (add / edit expense or income)

Stories: ST-EXP-01, ST-EXP-02 (picker side) · Flow: [EXP](../flows/EXP.md) §1 · PRD Journey B (payment method and attachment are **not** v1.0: FR-034 is v1.1)

## Layout (reading order)
1. AppBar nested: back, title `txn.add.title.expense` / `txn.add.title.income` / `txn.edit.title`; edit mode has overflow with `common.delete`.
2. Type SegmentedControl (#15): `txn.type.expense` / `txn.type.income` (add mode only; edit mode shows type as text).
3. **MoneyInput** (#38): currency button (code, opens [currency-picker](currency-picker.md)) + amount field (`numeralLg`, numeric keyboard with the locale decimal separator, no auto-formatting while typing) + preview `txn.amount.preview` under it once parseable.
4. `txn.field.date` (date picker, default today).
5. `txn.field.category` (grid of category chips for the chosen type, archived excluded; "+ `category.add`" chip opens a small inline sheet: `category-sheet`, name field, `common.cancel` / `common.save`). Default categories are listed below.
6. `txn.field.note` (multiline, `common.optional`).
7. Sticky bar: `common.save` (loading → `common.saving`).

## Validation (blocked save, QA A7)
On Save: errors under fields (`txn.error.amountRequired`, `amountPositive`, `money.error.tooLarge`, `txn.error.amountFormat` (also a leading `+`/`-`), `tooManyDecimals`, `categoryRequired`, `dateRequired`), focus to first, `txn.error.summary` announced. Fraction digits beyond the currency's `app_digits` are rejected, never rounded (MONEY_RULES B1: IDR 0, USD 2). Currency change after typing: the digits stay, preview updates; no silent reinterpretation without the preview.

## States
| State | Design |
|---|---|
| Loading (edit) | Skeleton fields after 300 ms. |
| Validation | as above. |
| Save failed | `state.saveFailed.*` / `.storage`; form kept. |
| Draft preserved | In-memory while backgrounded; discard dialog `dialog.discard.*` on back with edits. |
| Success | Back to origin, snackbar `txn.saved`. |
| Delete | `txn.delete.*` → back, snackbar `txn.deleted` + Undo. |

## Default categories (permanent keys, ST-EXP-02 AC1, HO-0197)
Seeded once on first launch (Mobile migration/seed), one row per kind. `default_key` is stored on the row; the label is `category.default.<default_key>` in the current UI language, so it follows a language change. When the user renames a default, `name` is set and wins over the key (the label stops following the language). Archiving a default works like any category.

**Permanent once seeded (from the first build that seeds them):** a `default_key` is never renamed, reused or deleted; its label may be re-translated. A new default in a later release gets a new key and is seeded only if missing. Keys are lower-case ASCII, unique per kind. Picker order = table order; `other` is always last. Glyphs are Material Symbols (Rounded), decorative (the label carries the meaning).

| Order | Kind | `default_key` | Label key | en | id | Glyph |
|---|---|---|---|---|---|---|
| 1 | expense | `food` | `category.default.food` | Food & drink | Makan & minum | `restaurant` |
| 2 | expense | `groceries` | `category.default.groceries` | Groceries | Kebutuhan dapur | `local_grocery_store` |
| 3 | expense | `transport` | `category.default.transport` | Transport | Transportasi | `directions_bus` |
| 4 | expense | `utilities` | `category.default.utilities` | Bills & utilities | Tagihan rutin | `receipt_long` |
| 5 | expense | `shopping` | `category.default.shopping` | Shopping | Belanja | `shopping_bag` |
| 6 | expense | `entertainment` | `category.default.entertainment` | Entertainment | Hiburan | `movie` |
| 7 | expense | `health` | `category.default.health` | Health | Kesehatan | `medical_services` |
| 8 | expense | `education` | `category.default.education` | Education | Pendidikan | `school` |
| 9 | expense | `other` | `category.default.other` | Other | Lainnya | `more_horiz` |
| 1 | income | `salary` | `category.default.salary` | Salary | Gaji | `payments` |
| 2 | income | `gift` | `category.default.gift` | Gift | Hadiah | `redeem` |
| 3 | income | `refund` | `category.default.refund` | Refund | Pengembalian dana | `undo` |
| 4 | income | `other` | `category.default.other` | Other | Lainnya | `more_horiz` |

Duplicate check (`category.error.duplicate`) compares a new or renamed name, case-insensitive and trimmed, with the **displayed** label of every live category of the same kind, including unrenamed defaults in the current UI language.

## A11y, money
Amount field label "{txn.field.amount}, {currency code}"; preview is a polite live region. Category chips are radio buttons. 200%: chips wrap; currency button moves above the amount field.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `transaction-form-screen`. **state** `transaction-form-state-loading`, `transaction-form-state-validation` (holds `txn.error.summary`), `transaction-form-state-save-failed`. **action** `transaction-form-type-expense`, `transaction-form-type-income`, `transaction-form-save`, `transaction-form-more`, `transaction-form-delete`, `transaction-form-category-add`; inline add sheet `category-sheet`, `category-sheet-cancel`, `category-sheet-save`, field `category-sheet-field-name` (+ `-error`) (same IDs as in [settings](settings.md)); dialogs `dialog-txn-delete`, `dialog-discard`. **field** `transaction-form-field-amount`, `-field-currency`, `-field-date`, `-field-category`, `-field-note`, each with `-error`; category chips `transaction-form-category-row-<i>`. **amount** `transaction-form-amount-preview` (the `txn.amount.preview` text).
