# Screen: Onboarding (Welcome, Data notice, Preferences) + DbKeyMissing

Stories: ST-ONB-01, ST-ONB-02, ST-DAT-03 (return target) · Flow: [ONB](../flows/ONB.md) · No mockup exists; built from tokens and components.

Common frame: no tab bar, no app bar actions. Step indicator `onboarding.step` (3 steps) top-start, `caption`. Content in a scroll view; primary CTA in StickyBottomActionBar (#26). Screen margin 16.

## 1. Welcome
Order: app mark (decorative) → `onboarding.welcome.title` (`headlineLg`, role header) → `onboarding.welcome.body` (`bodyLg`) → CTA `onboarding.welcome.start`.

## 2. Data notice (R8)
Order: icon `smartphone` (decorative) → `onboarding.localOnly.title` (header) → `onboarding.localOnly.body` → `onboarding.localOnly.loss` → `onboarding.localOnly.screenLock` → `onboarding.localOnly.export` → CTA `onboarding.localOnly.ack`.
- Each line is its own paragraph with a leading decorative icon (`smartphone`, `delete_forever`, `lock`, `download`), `bodyMd`, `space.md` apart. Loss line uses `onSurface` (not error red: informative, not alarming), icon `tertiary`.
- No checkbox; the ack button is the consent. No skip, no back-swipe dismiss beyond step 1.
- QA hook: `testID="onboarding-local-only-body"` on the body text (renamed from `onboarding-localOnly-body`, README §2.1 A3).

## 3. Preferences
Order: `onboarding.prefs.title` → `onboarding.prefs.body` → rows (SettingsRow #27, value variant):
1. `prefs.baseCurrency` (required, shows `common.required` until set) → [currency-picker](currency-picker.md). Hint `prefs.baseCurrency.hint`.
2. `prefs.language` → sheet with English / Bahasa Indonesia (each in its own language).
3. `prefs.formatLocale` → sheet; each option shows `prefs.formatLocale.example`.
4. `prefs.timezone` → default `prefs.timezone.device`; searchable list.
5. `prefs.weekStart` → sheet (locale default).
CTA `onboarding.finish`; tapping it with no base currency shows `onboarding.prefs.baseCurrencyMissing` under row 1, moves focus there and announces it.

Base currency is **not** preselected (story: "cannot continue without choosing"), but the picker's `currency.picker.suggested` puts the device-region currency first.

## 4. DbKeyMissing (blocking)
Order: icon `lock_reset` (decorative) → `state.dbKeyMissing.title` → `state.dbKeyMissing.body` → destructive Button `state.dbKeyMissing.reset` (→ `dataDelete.step1.*`, without the Export action since data cannot be read; the body's "Files you've already exported aren't affected" stays). Body text is the DevOps-Sec rewrite (HO-0082). No back, no tabs.

## States
| State | Design |
|---|---|
| Loading | None visible (local). |
| Empty | n/a |
| Validation | Base currency missing (§3). |
| Error / save failed | `state.saveFailed.*` dialog on Finish; values kept. |
| Offline | Not shown; onboarding never touches the network. |
| Permission | None requested during onboarding. |
| Success | Navigates to Home empty state ([home](home.md)). |

## A11y, RTL, type
- Step indicator is announced on screen focus ("Step 2 of 3").
- 200%: all text wraps; CTA bar grows in height, never overlaps text (content has bottom padding = bar height).
- RTL: icons lead at start; nothing directional.
- Language switch re-renders immediately and keeps focus on the language row.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `onboarding-welcome-screen`, `onboarding-notice-screen`, `onboarding-prefs-screen`, `db-key-missing-screen`; step `onboarding-step`. **state** `onboarding-state-validation`, `onboarding-state-save-failed`. **action** `onboarding-start`, `onboarding-local-only-ack`, `onboarding-finish`, `db-key-missing-reset`. **text** `onboarding-local-only-body`, `onboarding-local-only-loss`. **field** `onboarding-field-base-currency` (+ `-error`), `onboarding-field-language`, `onboarding-field-format-locale`, `onboarding-field-timezone`, `onboarding-field-week-start`. **amount** none.
