# Screen: Bill editor, step 2 People

Stories: ST-SPL-01 · Flow: [SPL](../flows/SPL.md) §1 · Rules: R1, R2 · Mockup: participant strip of `split_bill_alokasi_peserta_*`

## Layout (reading order)
1. AppBar + Stepper (`bill.step.people` current).
2. `bill.people.title` (header).
3. Add field: text input `bill.people.namePlaceholder` + Button `bill.people.add` (also IME "done"). Below while typing: `bill.people.suggestions` list (PENDING-B7), max 5, tap to add.
4. **Participant list** in order added; "Me" (`common.me`) first. Row (≥56dp): Avatar (#13) initial + name; Payer radio (`bill.payer.title` group) with `bill.payer.badge` chip on the selected one; overflow: `bill.people.rename`, `bill.people.remove`.
5. Payer section header `bill.payer.title` + `bill.payer.hint` sits above the list; the radio is in each row.
6. Sticky bar: `common.continue`.

## Validation
- `bill.people.error.nameRequired`, `nameTooLong` (`{max}`=40), `bill.people.error.min` (fewer than 2), `bill.people.error.max` (`{max}`=20). Pending A12 confirmation.
- Remove payer → `bill.people.removePayerBlocked` (inline under the row).
- Duplicate names: allowed and shown as typed, unless PM decides otherwise (A12). Avatars use the same initial; the list order tells them apart.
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
