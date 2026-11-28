# Screen: Settings (+ Categories, Delete all data)

Stories: ST-ONB-02 AC3–AC5, ST-EXP-02, ST-DAT-01 (entry), ST-DAT-03, R8 · Flows: [ONB](../flows/ONB.md) §2–3, [EXP](../flows/EXP.md) §2, [DAT](../flows/DAT.md) · Mockup: `settings_security_*` (mostly out of scope)

## Layout (reading order)
1. AppBar root: `settings.title`, `privacy.localOnly.chip`.
2. Section `settings.section.preferences` (SettingsRow #27, value variant): `prefs.baseCurrency`, `prefs.language`, `prefs.formatLocale` (with example), `prefs.timezone`, `prefs.weekStart`, `settings.categories`. Value rows open the shared pref picker ([onboarding](onboarding.md) §3; language includes `prefs.language.device`). No theme row in v1.0: the app follows the system theme (DEC-T-048; `prefs.theme*` keys are v1.1).
3. Section `settings.section.data`: `settings.storage` (opens R8 sheet), `settings.export` (→ [export](export.md)), DestructiveZoneButton (#30) `dataDelete.cta`.
4. Section `settings.section.about` (order fixed, HO-0075): `settings.version`, `settings.mlkit` (ML Kit sheet: `privacy.mlkit.note` + `privacy.policy.link`), **`privacy.policy.link`** (SettingsRow link variant, `open_in_new` icon at end, a11y label `a11y.opensInBrowser`; opens `https://lordtetsu.github.io/splitbill/privacy/` or `/privacy/id/` for Indonesian UI in the external browser; required by Play User Data policy), `privacy.licenses.link`, `settings.developer` (plain text), caption `state.offline.note`.

## Categories (pushed screen)
AppBar `category.title` + "+" (`category.add`). Two sections by type (Expense / Income), then collapsed `category.archived`. Row: glyph, name, overflow (`category.rename`, `category.archive` / `category.unarchive`). Archive shows a ConfirmDialog with `category.archive.body`. Add/rename sheet: name field, type (add only), errors `category.error.nameRequired` / `category.error.duplicate`.

## Delete all data
Step 1 ConfirmDialog `dataDelete.step1.title` / `body`, actions `dataDelete.step1.export`, `common.cancel`, `dataDelete.step1.next`. Step 2 full screen: `dataDelete.step2.title` (app bar), the same key as the visible label above the text field, text field, destructive Button `dataDelete.step2.confirm` (enabled when input equals `dataDelete.step2.word`, trimmed, case-insensitive); while disabled, a `caption` under it repeats `dataDelete.step2.title` as the reason (UX-005 F14; reuse accepted cycle 7, HO-0221: the instruction is the reason, so no new string). Then blocking progress `dataDelete.deleting` → onboarding. Failure `dataDelete.failed`.

## States
| State | Design |
|---|---|
| Loading | Values render from cached prefs; none. |
| Save failed | `state.saveFailed.*` dialog; previous value restored on screen. |
| Success | `prefs.saved` snackbar. |
| Categories empty | Not possible (defaults); archived section hidden when empty. |
| Offline | Nothing; policy link opens the browser, which handles its own offline page. |

## Mockup deltas (all removed for v1.0)
"E2EE ACTIVE", "Audit PD-06/08", "Multi-Currency FX Policy", "Database Lokal … SQLCipher AES-256 GCM" (claim not allowed until OPS-005; then `privacy.encrypted.records` only), "Biometric App Lock", recovery passphrase/seed, Cloud Sync & devices, "Arsitektur Zero-Knowledge", "Perubahan berhasil disimpan" banner (use snackbar).

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `settings-screen`, `settings-categories-screen`, `settings-delete-step2-screen`. **state** `settings-state-save-failed`, `settings-delete-step2-state-loading`, `settings-delete-step2-state-error`. **action** `settings-base-currency`, `settings-language`, `settings-format-locale`, `settings-timezone`, `settings-week-start`, `settings-categories`, `settings-storage`, `settings-export`, `settings-delete-all`, `settings-mlkit`, `settings-privacy-policy`, `settings-licenses`; dialogs `dialog-prefs-base-currency-change`, `dialog-data-delete-step1` (+ `-export`, `-cancel`, `-confirm`); `settings-delete-step2-confirm`; categories `settings-categories-add`, `settings-categories-expense-row-<i>`, `-income-row-<i>`, `-archived-row-<i>` (+ `-more`), `dialog-category-archive`; add/rename sheet `category-sheet`, `category-sheet-cancel`, `category-sheet-save`; pref picker `pref-picker-screen`, `pref-picker-close`, `pref-picker-row-<i>`. **field** `settings-delete-step2-field-word`; `pref-picker-field-search`; `category-sheet-field-name` (+ `-error`). **text** `settings-version`, `settings-developer`. **amount** none.
