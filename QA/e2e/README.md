# QA e2e — Maestro plan (QA-006, HO-0081)

**Owner:** lt-qa-engineer · 2026-11-20 · **Status:** Plan only. **No flow YAML is committed yet, on purpose.**

## Why there is no YAML here yet

`.github/workflows/nightly.yml` (OPS-006) turns the emulator job on as soon as this shell test matches:
```
ls QA/e2e/maestro/*.yaml
```
**Any** top-level `.yaml` in `QA/e2e/maestro/`, including a Maestro `config.yaml`, turns the job on. The app has no testIDs yet (MO-004 is Todo), so every flow would fail every night, and that is noise, not signal. Rules until MO-004 ships the README §2.1 hooks:
- Do not create `QA/e2e/maestro/*.yaml`, and do not create `config.yaml` there either.
- Drafts live outside that folder. Subflows live in `QA/e2e/maestro/subflows/`, which the glob does not match and `maestro test <dir>` does not run as top-level flows. Add subflows only together with the first real flow.
- The first flow is committed only after it has passed **3 local runs in a row** on the API 36 emulator against a debug build that has the hooks. Then the nightly gate opens with a green flow.

## Contract with OPS-006 (HO-0081, acknowledged)

| Item | Contract | QA side |
|---|---|---|
| Flow location | `QA/e2e/maestro/*.yaml`, run as `maestro test QA/e2e/maestro --include-tags P0` | One file per journey, `j1-onboarding.yaml` … `j5-payment.yaml` |
| Tags | P0 flows carry `tags: [P0]` | J1–J5 = P0. J6–J8 = `P1`, not run nightly until promoted |
| Property tests | Jest reads `FC_NUM_RUNS` and `FC_SEED` (nightly sets 10,000 and a random seed and prints it) | When MO-012 installs fast-check 4.10.2 with the first property test (HO-0078), the QA property setup calls `fc.configureGlobal({ numRuns: Number(process.env.FC_NUM_RUNS ?? 100), ...(process.env.FC_SEED && { seed: Number(process.env.FC_SEED) }) })`. To replay a failing seed: `FC_SEED=<n> FC_NUM_RUNS=10000 npm test -- invariants`. Each failing seed becomes a GV row (`QA/cases/money-split.md` §5) |
| Bundled variant | Today the job runs a debug APK that loads JS from Metro (`shortcut:` in nightly.yml) | If the dev overlay, LogBox or Metro reload makes a flow flaky (2 or more non-reproducible failures in 10 runs), QA raises a request to MO for a bundled e2e variant (JS bundled, dev menu off, debug hooks on). The same variant is needed for airplane-mode runs if `adb reverse` to Metro breaks while airplane mode is on; that is checked in the first dry run |

## Selector rules

- Use `id:` only, from README §2.1 hooks. Never visible text, so the same flow runs in en, id and pseudo-RTL. The only exception is system UI (the Photo Picker and the camera app). That is why J6 is P1.
- Shared UI IDs (`stepper-step-*`, `appbar-*`, `snackbar`) exist once per stacked screen. Select them under the screen root: `childOf: { id: "<screen>-screen" }` (UX-010 review G-4).
- Assert amounts on **both** the text and the label: `assertVisible: { id: "bill-split-amount-person-0", text: "..." }`. TalkBack wording (`a11y.money.*`) is checked with `assertVisible` on the accessibility text as well.
- Each flow starts with `launchApp: { clearState: true }`, except J2, which relaunches without clearing.
- Airplane mode: `setAirplaneMode: enabled` as the first step (Maestro command), with `adb shell cmd connectivity airplane-mode enable` set by the runner as a fallback.
- No user data in IDs or in flow variables that end up in the JUnit report. Fixture names are `QA-*`.

## Flow skeletons (to write when MO-004 lands)

| File | Steps (hooks) | Asserts | Story / AC |
|---|---|---|---|
| `j1-onboarding.yaml` | airplane on → `onboarding-start` → `onboarding-local-only-body` visible → `onboarding-local-only-ack` → `onboarding-field-base-currency` → `currency-picker-field-search` "IDR" → `currency-picker-all-row-0` → `onboarding-finish` → `home-quick-add` → `transaction-form-field-amount` "12.500" (id locale) → `transaction-form-save` | `home-screen`; `home-recent-row-0-amount` = "Rp12.500"; no `*-state-error` anywhere | AC-001, ST-ONB-01/02 |
| `j2-durability.yaml` | runFlow J1 setup → `stopApp` → `launchApp` (no clear) | `home-recent-row-0-amount` unchanged; `transactions-list-row-0` present | AC-008, NFR-007 |
| `j3-equal-split.yaml` | `home-quick-split-manual` → `bill-items-add` item 100 → `bill-items-continue` → `bill-people-add` ×2 → `bill-people-continue` → `bill-split-method-equal` → `bill-split-continue` → `bill-review-confirm` | `bill-split-amount-person-0/1/2` = 34/33/33 (GV-01); `bill-split-rounding-note` present; `bill-review-amount-grand-total` = 100 | AC-004, AC-006, ST-SPL-02 |
| `j4-composite.yaml` | Me item 100, A item 300; `bill-items-component-add` discount 40, tax 10 % after discount, fee 15 equal | `bill-review-person-row-0-amount-total` = 107, `-1-` = 304, `bill-review-amount-grand-total` = 411 (GV-14); `bill-review-sum-check` | AC-005, ST-SPL-03 |
| `j5-payment.yaml` | bill obligation 150 → `bill-detail-person-row-1-record` → `record-payment-field-amount` 50 → `record-payment-save` → `bill-detail-event-row-0-correct` → 40 → save | status PARTIAL, outstanding 100 then 110; events +50, −50, +40 (GV-06, GV-19) | AC-007, ST-SET-01/02 |
| `j6-receipt.yaml` (P1) | fixture pushed with `adb push` + media scan → `receipt-source-image` → picker | `bill-items-item-row-0` present | AC-002/003 |
| `j7-export.yaml` (P1) | `export-format-csv` → `export-save`; runner `adb pull` | CSV hash vs fixture | AC-009 |
| `j8-delete-all.yaml` (P1) | `settings-delete-all` → `dialog-data-delete-step1-confirm` → word → `settings-delete-step2-confirm` | `onboarding-welcome-screen` | ST-DAT-03; file check is PRV-13 (manual adb) |
| `neg-01.yaml` (P1) | TC-SPL-03-06 | `bill-split-blocked-reason`; needs `bill-split-person-row-<i>-error` (UX-010 G-1) | ST-SPL-03 AC6 |

## Dry run (QA-006 exit criteria)

1. Use the local API 36 emulator (D2) and the API 24 emulator (D5, minSdk floor).
2. Run `maestro test QA/e2e/maestro --include-tags P0 --format junit` 3 times on each emulator, with airplane mode on.
3. Report in `QA/reports/<date>-qa006-dryrun.md`: commands, Maestro and emulator versions, pass/fail per flow per run, and the reason for each flake.
4. Only then commit the YAML. That turns on the nightly job.
