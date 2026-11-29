# Testability review — UX-002 screen states and UX-006 microcopy keys

**Reviewer:** lt-qa-engineer · **Date:** 2026-11-20 · **Re:** HO-0063, UX-002, UX-006, QA-006 · **Reviewed:** `DESIGN/specs/flows/*.md` (7), `DESIGN/specs/screens/*.md` (16), `DESIGN/specs/MICROCOPY.md`, `DESIGN/specs/COMPONENTS.md`

**Verdict.**
- The **states are well defined and manually testable.** Every screen has a States table, and the shared state recipes in flows/README §2 are concrete.
- The specs are **not yet automation-ready.** Only one state has a testID (`onboarding-localOnly-body`). No screen root, state container, button or amount has a stable hook, so the Maestro P0 flows (QA-006) would have to select by visible text. Text changes with en, id and pseudo-RTL, so selecting by text would break those runs.
- This blocks QA-006, not engineering. It is fixed by one convention plus one hook list per screen (F-1).
- **Microcopy keys pass the stability checks:**
  - All 450 keys are unique.
  - Every row has both en and id text.
  - Every literal key used in the specs exists in MICROCOPY.
  - What is missing is a written stability rule (F-7) and three key-content problems (F-3, F-5, F-6).

## Method (reproducible)
```
grep -o '^| `[^`]*`' DESIGN/specs/MICROCOPY.md | sed 's/^| `//; s/`$//' | sort -u > defined.txt     # 450 keys, 0 duplicates
grep -ohE '`[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+(\.\*)?`' DESIGN/specs/{flows,screens}/*.md DESIGN/specs/COMPONENTS.md | tr -d '`' | sort -u > used.txt
comm -23 used.txt defined.txt   # only radius.*, space.md, accessibilityState.selected: tokens/props, not strings
grep -c -i testID DESIGN/specs/{flows,screens}/*.md   # 1 hit total (onboarding.md)
```
There are 23 wildcard families (e.g. `state.saveFailed.*`, `bill.adjust.*`). The check cannot expand them, so they were checked by eye and all exist.

## Findings

| # | Sev | Finding | Required change | Owner |
|---|---|---|---|---|
| F-1 | S2 (blocks QA-006 automation) | No testID convention. 15 of 16 screens have no hook for the screen root, its states, its primary actions or its amounts | Add a convention to flows/README §2 and a "Test hooks" line to each screen spec (proposal below) | UX, then MO-004 implements |
| F-2 | S3 | Timing-based and fault-only states can't be triggered on demand: skeleton after 300 ms, split "loading > 150 ms", local read error, save failed, disk full, DbKeyMissing | MO debug-only hooks (TEST_STRATEGY §9): injected latency, failing read, failing write (`storage` variant), missing key. UX lists which state each hook triggers | MO (QA-001 §9) |
| F-3 | S3 | Stories DoD-5 uses `error.amount.tooLarge`, but MICROCOPY only has `txn.error.amountTooLarge`. Bill item, fixed share and payment amounts need the same message | One shared key, e.g. `money.error.tooLarge`, referenced by every MoneyInput | UX + PM |
| F-4 | S3 | `bill.adjust.*` still offers `toPayer` / `equal` behind PENDING-B6. B6 decided **proportional by default**, then equal or one person, and no copy exists for the default | Add `bill.adjust.proportional` (default) and `bill.adjust.onePerson`; drop the payer-only framing (UX-008) | UX |
| F-5 | S3 | `bill.split.roundingNote` takes one `{name}`. GV-09 (2 among 3 → Me and A) and every multi-item bill under B3's balanced tie-break hand out extra units to several people, so the note would be wrong or unverifiable | Use an ICU list (`{names}`) or a per-person "+1 rounding" marker on ExpandablePersonTotal, driven by engine output | UX + MO-012 |
| F-6 | S4 | `a11y.money.discount` says "Discount, minus {amount}" in en, which contradicts MICROCOPY §0 ("never 'minus'") | "Discount of {amount}" / "Diskon {amount}" | UX |
| F-7 | S3 | No stated key-stability rule. Tests, MO-005 resources and RELEASE privacy wording all reference keys | Add to §0: "A key is never renamed or reused for a different meaning after it is referenced by a test or shipped. Changed meaning = new key; old key is marked deprecated for one release." QA adds the key-diff check above to CI (a QA task, later) | UX |
| F-8 | S3 | PENDING-B1…B8 flags remain although B1–B8 are decided (e.g. `txn.error.tooManyDecimals` "depends on PENDING-B1") | UX-008 (already on board) | UX |
| F-9 | Info | The A1 hook is confirmed: `onboarding.localOnly.body` exists in en and id, with testID `onboarding-localOnly-body` on the body text | None. ST-ONB-01 AC2 is automatable | — |
| F-10 | Info | The Offline state is "nothing shown" everywhere. That is testable as an absence: in airplane mode, assert that no `state.error.*` text and no network dialog appear on any P0 screen | None | QA |

## F-1 proposal: testID convention (two-way door, UX to accept or amend)

- **Format:** kebab case, `<screen>-<element>[-<qualifier>]`, ASCII only, stable across locales and RTL.
- **Screen root:** `<screen>-screen` (e.g. `bill-split-screen`).
- **State container:** `<screen>-state-<loading|empty|filtered-empty|error|save-failed|validation|success|draft|permission-denied>`. Exactly one is present at a time.
- **Primary and secondary actions:** `<screen>-<action>` (e.g. `bill-review-confirm`, `onboarding-finish`).
- **Lists:** `<list>-row-<index>`, 0-based, in display order. Never use a person, merchant or amount in an ID.
- **Amounts:** `<screen>-amount-<role>[-<index>]` (e.g. `bill-split-amount-person-0`, `bill-review-amount-grand-total`). The text node is the formatted string. Its accessibility label is the `a11y.money.*` text, so QA asserts both.
- **Fields and their errors:** `<screen>-field-<name>` and `<screen>-field-<name>-error`.
- **Footer messages:** `bill-split-footer` for ReconciliationFooter, plus its blocking message.
- **Privacy:** on Android, testIDs show up as view resource IDs in accessibility dumps and crash breadcrumbs, so they must never contain user data (names, amounts, merchant, OCR text). This is DoD-4.

## Minimum hook list per screen (needed for J1–J5)

| Screen | Hooks |
|---|---|
| onboarding | screen; step indicator; `onboarding-localOnly-body`; `onboarding-localOnly-ack`; base-currency row + its error; `onboarding-finish`; `dbkeymissing-reset` |
| home | screen; states loading, empty, error; quick actions; recent rows; hero amounts |
| transaction-form | screen; field amount, currency, date, category, note, each with -error; save; delete |
| transactions | screen; states empty, filtered-empty, error; rows; filter open/apply/clear |
| bill-items / people / split / review | screen; step indicator; item rows; participant rows; method segments; per-person amounts; footer; continue / confirm; `bill.confirm.blocked` reason |
| bill-detail / record-payment / settlements | screen; per-person status badge; outstanding amounts; record; correct; amount field + error |
| export / settings | screen; CSV / JSON buttons; empty reason; delete-all step 1 and step 2 confirm |
| receipt-source | screen; camera, image, manual, permission banner, rejection dialog |

## Accessibility checks this enables (M1)
With the hooks in place, QA-006 asserts these on every P0 screen:
- The `a11y.money.*` label is present for every amount.
- Field errors are announced. Maestro can't hear TalkBack, so it checks that the error text node is focused and has the live-region attribute. The spoken result is checked manually on D3.
- The step indicator label is present.
- Touch targets are at least 48 dp. Maestro can't check this; it is covered by Accessibility Scanner or Test Lab Robo.
