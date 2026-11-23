# Flow ONB: Onboarding and preferences

Stories: ST-ONB-01, ST-ONB-02 · Rules: R8, LOC-007 · Screens: [onboarding](../screens/onboarding.md), [currency-picker](../screens/currency-picker.md), [settings](../screens/settings.md) · Shared states: [README §2](README.md#2-shared-state-patterns-apply-to-every-screen)

## 1. First launch (ST-ONB-01)

**Entry:** fresh install, or after Delete all data (ST-DAT-03), or after "Start fresh" from DbKeyMissing. **Exit:** Home (empty state).

| # | Screen / step | User action | System | Notes |
|---|---|---|---|---|
| 1 | Welcome | `onboarding.welcome.start` | Language defaults to device language if `id` or legacy `in`, else English (LOC-007, QA A2). | No sign-in, no network call, no error if offline. |
| 2 | Data notice (R8) | Reads, taps `onboarding.localOnly.ack` | Stores `r8_acknowledged_at`. | Continue is the ack button itself; there is no skip. If the app is killed before ack, the notice shows again next launch (QA A1). |
| 3 | Preferences | Chooses base currency (required), may change language, format locale, time zone, week start | Validates base currency. | Continue blocked until a base currency is chosen: `onboarding.prefs.baseCurrencyMissing`. |
| 4 | Finish | `onboarding.finish` | Writes all five preferences atomically; creates default categories in the UI language (ST-EXP-02). | Lands on Home empty state. |

Back from step 2/3 returns to the previous step. Back from step 1 exits the app (Android default). Progress is kept in memory only; killing the app before step 4 restarts at step 1 (with the ack still required if not stored).

**States:** language change on step 3 re-renders onboarding immediately in the new language (no restart). Preference write fails → `state.saveFailed.*` dialog, stay on step 3 with values kept.

## 2. Change preferences later (ST-ONB-02 AC3, AC4)

Settings → row → picker (sheet or [currency-picker](../screens/currency-picker.md)) → value saved immediately → snackbar `prefs.saved`. Language and format locale changes re-render labels and number/date formats; stored amounts, currencies and dates are untouched. All five survive restart.

## 3. Change base currency with existing data (ST-ONB-02 AC5)

1. Settings → Base currency → picker → user picks `{code}`.
2. If any transaction or bill exists: dialog `prefs.baseCurrency.changeTitle` / `changeBody` with `prefs.baseCurrency.changeConfirm` and `common.cancel`. No data exists → save directly.
3. Confirm → saved; reports now mark rows whose currency ≠ new base as `status.conversionPending` and keep per-currency totals (QA A5).

## 4. Launch with DB key missing (privacy review row 8)

Launch opens the DB and routes by result (HO-0134, REVIEW-ADR-MO-004 K1). No crash, no empty Home that looks like data loss without explanation.

| Open result | Screen | Actions | Can lose data? |
|---|---|---|---|
| ok | Home | | |
| `DB_OPEN_FAILED` (incl. native `KEYSTORE_FAILED`) | DbOpenFailed (onboarding spec §5) | `common.retry` only | **Never** |
| `DB_KEY_MISSING`, `DB_KEY_INVALID` | DbKeyMissing (onboarding spec §4) | Stage 1: `common.retry` only. Stage 2 (after a failed retry): `common.retry`, then `state.dbKeyMissing.reset` | Only through Reset → DAT §3 step 1 (`dataDelete.step1.bodyNoExport`) → step 2 typed word → ONB §1 |

A retry that returns a different code moves to that code's screen. "Reset app data" is the same wipe as Delete all data (DB → files → wrapped key → Keystore alias) with the same two confirmations; there is no shortcut.
