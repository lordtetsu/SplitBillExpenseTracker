# Screen: Bill editor, step 2 People

Stories: ST-SPL-01 · Flow: [SPL](../flows/SPL.md) §1 · Rules: R1, R2 · Mockup: participant strip of `split_bill_alokasi_peserta_*`

## Layout (reading order)
1. AppBar + Stepper (`bill.step.people` current).
2. `bill.people.title` (header).
3. Add field: text input `bill.people.namePlaceholder` + Button `bill.people.add` (also IME "done"). Below while typing: `bill.people.suggestions` list (saved People, MONEY_RULES B7), max 5, tap to add.
4. **Participant list** in order added; "Me" (`common.me`) first. Row (≥56dp): Avatar (#13) initial + name; Payer radio (`bill.payer.title` group) with `bill.payer.badge` chip on the selected one; overflow: `bill.people.rename`, `bill.people.remove`.
5. Payer section header `bill.payer.title` + `bill.payer.hint` sits above the list; the radio is in each row.
6. Sticky bar: `common.continue`.

## Validation
- `bill.people.error.nameRequired`, `nameTooLong` (`{max}`=40, after trim), `bill.people.error.min` (fewer than 2), `bill.people.error.max` (`{max}`=20), `bill.people.error.duplicate` (same saved person twice). MONEY_RULES A12, B7.
- Remove payer → `bill.people.removePayerBlocked` (inline under the row).
- **Matching (B7):** the typed name is normalised (trim, collapse spaces, NFC, case-fold, no accent folding). Exactly one saved match → the row is linked and shows caption `bill.people.linked` with text button `bill.people.notSame` (≥48dp, label `a11y.bill.people.notSame`); tapping it creates a new person and the caption disappears. No match → new person, no caption.
- **Same name, different people:** shown as `person.nameWithIndex` ("Budi", "Budi (2)") in this list, pickers, Review, Bill detail and Settlements. The suffix is text, not only an avatar difference.
- Removal after allocation → snackbar `bill.people.removed` (+ Undo).

## States
| State | Design |
|---|---|
| Empty | Never: "Me" is always pre-added; if the user removed Me, the min error shows until 2 people exist. |
| Loading | none (in-memory draft). |
| Draft preserved | autosave. |
| Error | n/a (no I/O until confirm). |

## A11y
Payer selection is a radio group labelled `bill.payer.title`. Each row: "{name}, payer" when selected. Overflow button labelled `a11y.common.moreFor`. RTL: avatar at start.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `bill-people-screen`; stepper `stepper-step-0`…`3`. **state** `bill-people-state-validation`. **action** `bill-people-add`, `bill-people-continue`, `bill-people-blocked-reason`. **list** `bill-people-suggestion-row-<i>`; `bill-people-person-row-<i>` (0 = Me when present; + `-payer` radio, `-more`, `-rename`, `-remove`, `-linked`, `-not-same`, `-error`). **field** `bill-people-field-name` (+ `-error`). **amount** none.
