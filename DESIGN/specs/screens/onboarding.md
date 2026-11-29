# Screen: Onboarding (Welcome, Data notice, Preferences) + DbKeyMissing + DbOpenFailed + DbSchemaTooNew

Stories: ST-ONB-01, ST-ONB-02, ST-DAT-03 (return target) · Flow: [ONB](../flows/ONB.md) · No mockup exists; built from tokens and components.

Rev 2026-11-23 (cycle 6): UX-005/HO-0184 deviations accepted in §4–5; §6 DbSchemaTooNew added (UX-011).

Common frame: no tab bar, no app bar actions. App bar title `app.shortName` (COMPONENTS §L1) on every screen here; Preferences uses `onboarding.prefs.title`. Step indicator `onboarding.step` (3 steps) top-start, `caption`. Content in a scroll view; primary CTA in StickyBottomActionBar (#26). Screen margin 16.

## 1. Welcome
Order: app mark (decorative) → `onboarding.welcome.title` (`displayLgMobile`, role header) → `onboarding.welcome.body` (`bodyLg`) → CTA `onboarding.welcome.start`.

## 2. Data notice (R8)
Order: icon `smartphone` (decorative) → `onboarding.localOnly.title` (header) → `onboarding.localOnly.body` → `onboarding.localOnly.loss` → `onboarding.localOnly.screenLock` → `onboarding.localOnly.export` → CTA `onboarding.localOnly.ack`.
- Each line is its own paragraph with a leading decorative icon (`smartphone`, `delete_forever`, `lock`, `download`), `bodyMd`, `space.md` apart. Loss line uses `onSurface` (not error red: informative, not alarming), icon `tertiary`.
- No checkbox; the ack button is the consent. No skip, no back-swipe dismiss beyond step 1.
- QA hook: `testID="onboarding-local-only-body"` on the body text (renamed from `onboarding-localOnly-body`, README §2.1 A3).

## 3. Preferences
Order: `onboarding.prefs.title` → `onboarding.prefs.body` → rows (SettingsRow #27, value variant):
1. `prefs.baseCurrency` (required, shows `common.required` until set) → [currency-picker](currency-picker.md). Hint `prefs.baseCurrency.hint`.
2. `prefs.language` → picker: `prefs.language.device` (default, first), then English / Bahasa Indonesia (each in its own language).
3. `prefs.formatLocale` → sheet; each option shows `prefs.formatLocale.example`.
4. `prefs.timezone` → default `prefs.timezone.device`; searchable list.
5. `prefs.weekStart` → sheet (locale default).
Rows 2–5 open the shared **pref picker** (also used from [settings](settings.md)): a pushed full-screen list (a sheet is also fine) titled with the row label, `common.close` at the top, a search field `common.search` (time zone list; may be shown on every list), one radio row per option with the current value checked. testIDs: `pref-picker-screen`, `pref-picker-close`, `pref-picker-field-search`, `pref-picker-row-<i>` (option order as shown, 0-based; index never the value).
CTA `onboarding.finish`; tapping it with no base currency shows `onboarding.prefs.baseCurrencyMissing` under row 1, moves focus there and announces it.

Base currency is **not** preselected (story: "cannot continue without choosing"), but the picker's `currency.picker.suggested` puts the device-region currency first.

## 4. DbKeyMissing (blocking) — `DB_KEY_MISSING` and `DB_KEY_INVALID`
Both codes show this one screen (rev 4, HO-0134 / REVIEW-ADR-MO-004 K1). No back (system back does nothing), no tabs, no app bar actions. Content in a scroll view; buttons stacked full width at the bottom (StickyBottomActionBar #26), safe action first.

**Stage 1 (on launch): retry only.**
Order: icon `lock_reset` (48, `onSurfaceVariant`, decorative) → `state.dbKeyMissing.title` (`headlineMd`, role header) → `state.dbKeyMissing.retryBody` → primary Button `common.retry`. **No reset action is rendered in stage 1**, so a transient fault cannot lead straight to data loss.

**Retrying.** Tap `common.retry` → button shows `state.dbKey.retrying` with progress (allowed under reduced motion), both buttons disabled, `accessibilityState.busy`. Mobile re-runs the DB open with the same key; it never wipes or regenerates the key here. Result:
- opens → Home (no message);
- `DB_OPEN_FAILED` (native `KEYSTORE_FAILED`, transient) → §5 DbOpenFailed;
- `DB_KEY_MISSING` / `DB_KEY_INVALID` again → stage 2.

**Stage 2 (after at least one failed retry in this launch): retry, then reset.**
Order: InfoBanner (#6 warning: `tertiary` 15% tint, `onSurface` text, icon `warning` in `tertiary`; inline at the top of the content) `state.dbKeyMissing.retryFailed` → icon → `state.dbKeyMissing.title` → `state.dbKeyMissing.body` (DevOps-Sec verbatim, HO-0082) → `state.dbKeyMissing.noExport` (`bodyMd`, icon `info`, decorative) → primary Button `common.retry` (still first) → Button `destructiveOutline` (#17) `state.dbKeyMissing.reset` ("Reset app data").
- On entering stage 2, the banner text is announced once (`announceForAccessibility`). TalkBack focus stays on `common.retry`, where the user just acted (accepted HO-0184).
- The stage is kept per **process** (module scope in the launch controller), so an Activity recreation (font scale or theme change) does not drop back to stage 1.
- `state.dbKeyMissing.reset` → Delete all flow (DAT §3) with **`dataDelete.step1.bodyNoExport`** as the step 1 body and **no** `dataDelete.step1.export` action → step 2 typed word (`dataDelete.step2.*`, same as Settings) → `dataDelete.deleting` → ONB §1. Cancel at step 1 or 2 returns to stage 2, not stage 1.
- Stage resets to 1 on the next launch (a relaunch is itself a retry).

## 5. DbOpenFailed (blocking) — `DB_OPEN_FAILED` (includes native `KEYSTORE_FAILED`)
Transient (K1). **Never offers reset, delete or export**, however many times it fails. Order: icon `timelapse` (48, `onSurfaceVariant`, decorative) → `state.dbOpenFailed.title` (header) → `state.dbOpenFailed.body` → primary Button `common.retry`. Retrying works as in §4 (`state.dbKey.retrying`); the result routes to Home, stays here (re-announce the title), or goes to §4 stage 2 if a key error now appears (a retry has already happened). No back, no tabs. `DB_SCHEMA_TOO_NEW` is **not** this screen; see §6.

## 6. DbSchemaTooNew (blocking) — `DB_SCHEMA_TOO_NEW` (UX-011)
The database `user_version` is newer than this build supports (`found > supported`), for example after installing an older APK or a test build over a newer one. The records are intact and only a newer app can open them. **Never offers retry, reset, delete or export, and never writes to the database** (no migration, no `user_version` change). No back (system back does nothing), no tabs, no app bar actions. Content in a scroll view, with the action in StickyBottomActionBar #26.

Order:
1. icon `download` (48, `onSurfaceVariant`, decorative);
2. `state.dbTooNew.title` (`headlineMd`, role header);
3. `state.dbTooNew.body` (`bodyLg`);
4. `state.dbTooNew.keep` (`bodyMd`, leading icon `warning` in `tertiary`, decorative; `onSurface` text, not red);
5. `state.dbTooNew.ref` (`caption`, `onSurfaceVariant`; `{found}` / `{supported}` are integers, never user data; for support);
6. sticky primary Button `state.dbTooNew.update`, icon `open_in_new` (it leaves the app), `accessibilityLabel` = `a11y.state.dbTooNew.update`.

**Update action.** Try `Linking.openURL('market://details?id=' + packageName)`. If that rejects, try `Linking.openURL('https://play.google.com/store/apps/details?id=' + packageName)`. If both reject, show InfoBanner #6 (warning recipe) `state.dbTooNew.noStore` **inside the sticky bar, directly above the Update button** (accepted cycle 7, HO-0221: it stays next to the action that failed and never scrolls away; at 200% the bar grows and the content above still scrolls), announced once. The button stays enabled, so the user can try again.
- `packageName` comes from the runtime (`DeviceInfo`/`BuildConfig.APPLICATION_ID` via the native module), **never a hard-coded string** (RELEASE/IDENTITY R3/R6; the id is case-sensitive: `com.lord.expenseTracker`).
- Opening Play is not a network call by this app. No offline state: if the phone is offline, Play says so.
- When the user comes back (`AppState` → active) without updating, the screen stays as it is. After a real update the process restarts and the launch opens the DB normally. There is no in-app retry, because a retry without a new build cannot succeed.

Launch routing: `DB_SCHEMA_TOO_NEW` → this screen, replacing the temporary DbOpenFailed route (DEC-T-135 shortcut, MO-057). Checked **before** any key-error routing. If the key is also missing, the key error wins: the app can't show the version mismatch until it can read the header, and a newer app would hit the same key error.

## States
| State | Design |
|---|---|
| Loading | None visible (local). |
| Empty | n/a |
| Validation | Base currency missing (§3). |
| Error / save failed | `state.saveFailed.*` dialog on Finish; values kept. |
| DB key error | §4: stage 1 retry only → stage 2 retry + reset (`DB_KEY_MISSING`, `DB_KEY_INVALID`). |
| DB open failed (transient) | §5: retry only, never reset (`DB_OPEN_FAILED` / `KEYSTORE_FAILED`). |
| DB newer than app | §6: update via Play only; no retry, reset, delete or export (`DB_SCHEMA_TOO_NEW`). |
| Offline | Not shown; onboarding never touches the network. |
| Permission | None requested during onboarding. |
| Success | Navigates to Home empty state ([home](home.md)). |

## A11y, RTL, type
- Step indicator is announced on screen focus ("Step 2 of 3").
- 200%: all text wraps; CTA bar grows in height, never overlaps text (content has bottom padding = bar height). App bar title per COMPONENTS §L1; Preferences rows per §L3.
- RTL: icons lead at start; nothing directional.
- Language switch re-renders immediately and keeps focus on the language row.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `onboarding-welcome-screen`, `onboarding-notice-screen`, `onboarding-prefs-screen`, `db-key-missing-screen`, `db-open-failed-screen`; step `onboarding-step`. **state** `onboarding-state-validation`, `onboarding-state-save-failed`; `db-key-missing-state-loading` (retrying; may sit on the action container, accepted HO-0184), `db-key-missing-state-error` (stage 2 container, holds the `retryFailed` banner; absent in stage 1), `db-open-failed-state-loading`, `db-schema-too-new-state-error` (the `noStore` banner; absent until both store intents fail). **action** `onboarding-start`, `onboarding-local-only-ack`, `onboarding-finish`, `db-key-missing-retry`, `db-key-missing-reset` (present only in stage 2), `db-open-failed-retry`, `db-schema-too-new-update`; from DbKeyMissing the delete dialogs keep their shared IDs (`dialog-data-delete-step1`, step 2 per [settings](settings.md)). **text** `db-key-missing-no-export`, `db-schema-too-new-keep`, `db-schema-too-new-ref`. **root** `db-schema-too-new-screen`; it has **no** `-retry`, `-reset` or `dialog-data-delete-*` hook (QA asserts their absence). **text** `onboarding-local-only-body`, `onboarding-local-only-loss`. **field** `onboarding-field-base-currency` (+ `-error`), `onboarding-field-language`, `onboarding-field-format-locale`, `onboarding-field-timezone`, `onboarding-field-week-start`; shared picker `pref-picker-screen`, `pref-picker-close`, `pref-picker-field-search`, `pref-picker-row-<i>`. **amount** none.
