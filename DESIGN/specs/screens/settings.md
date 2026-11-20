# Screen: Settings (+ Categories, Delete all data)

Stories: ST-ONB-02 AC3–AC5, ST-EXP-02, ST-DAT-01 (entry), ST-DAT-03, R8 · Flows: [ONB](../flows/ONB.md) §2–3, [EXP](../flows/EXP.md) §2, [DAT](../flows/DAT.md) · Mockup: `settings_security_*` (mostly out of scope)

## Layout (reading order)
1. AppBar root: `settings.title`, `privacy.localOnly.chip`.
2. Section `settings.section.preferences` (SettingsRow #27, value variant): `prefs.baseCurrency`, `prefs.language`, `prefs.formatLocale` (with example), `prefs.timezone`, `prefs.weekStart`, `prefs.theme` (**PENDING HO-0010**, hide if system-only), `settings.categories`.
3. Section `settings.section.data`: `settings.storage` (opens R8 sheet), `settings.export` (→ [export](export.md)), DestructiveZoneButton (#30) `dataDelete.cta`.
4. Section `settings.section.about`: `settings.version`, `settings.mlkit` (sheet with `privacy.mlkit.note`), `privacy.policy.link` (external browser, `open_in_new` icon + "opens in browser" in the a11y label), `privacy.licenses.link`, caption `state.offline.note`.

## Categories (pushed screen)
AppBar `category.title` + "+" (`category.add`). Two sections by type (Expense / Income), then collapsed `category.archived`. Row: glyph, name, overflow (`category.rename`, `category.archive` / `category.unarchive`). Archive shows a ConfirmDialog with `category.archive.body`. Add/rename sheet: name field, type (add only), errors `category.error.nameRequired` / `category.error.duplicate`.

## Delete all data
Step 1 ConfirmDialog `dataDelete.step1.title` / `body`, actions `dataDelete.step1.export`, `common.cancel`, `dataDelete.step1.next`. Step 2 full screen: `dataDelete.step2.title`, text field, destructive Button `dataDelete.step2.confirm` (enabled when input equals `dataDelete.step2.word`, trimmed, case-insensitive). Then blocking progress `dataDelete.deleting` → onboarding. Failure `dataDelete.failed`.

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
