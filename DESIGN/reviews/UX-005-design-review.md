# UX-005 Design review: theme, component kit, onboarding and launch screens

| | |
|---|---|
| Task | UX-005 (HO-0156), HO-0184 |
| Reviewer | lt-ux-designer |
| Date | 2026-11-23, cycle 6 wave A |
| Build | HEAD `02b5d2e`, JS bundle built from HEAD and injected into the debug APK (no Metro) |
| Device | Emulator `lt-api36-lowram` (API 36), `wm density 480` → 360 × 780 dp |
| Matrix | light / dark × font scale 1.0 / 2.0 (plus 1.15 and 1.3 for the tab bar) |
| Against | [TOKENS §7](../specs/TOKENS.md#7-acceptance-for-mobile-ux-will-design-review-against-this), [COMPONENTS](../specs/COMPONENTS.md) #1, #4, #14, #17, #27, #33, #35–#38, [onboarding §1–5](../specs/screens/onboarding.md), [currency-picker](../specs/screens/currency-picker.md), [home](../specs/screens/home.md) §1 |
| Evidence | Screenshots and `uiautomator dump` files stay in the reviewer scratchpad, not in the repo. They are synthetic, but they are not needed to act on this review. Every finding below states what was observed, so it can be reproduced. |

**Verdict: pass with fixes.** The theme maps 1:1 to TOKENS. I found no raw hex in the components, both schemes render, and every computed contrast passes AA. Buttons, rows, tabs and the app-bar back button are all ≥48 dp. TalkBack names and roles are present on every control I checked. The blocking-screen logic matches K1: stage 1 is retry only, stage 2 adds reset, and DbOpenFailed never offers reset. What needs fixing is large-text layout (S2), three a11y gaps (S2), and some visual-hierarchy details (S3).

Severity: **S1** blocks release or risks data/privacy · **S2** must fix before G5 (fails WCAG or a story AC) · **S3** should fix (spec deviation, polish) · **S4** nit.

## 1. Findings

| # | Sev | Where | Observed | Fix (exact) |
|---|---|---|---|---|
| F1 | S2 | AppBar #1 (`ScreenFrame`), Home | At 200%, the title "Split Bill & Expense Tracker" gets 102 dp because the local-only chip will not shrink (234 dp). Android then breaks words in the middle: "Expe/nse Tr/acker" (HO-0184). At 1.0 the title already wraps to 2 lines. | Apply [COMPONENTS §L1](../specs/COMPONENTS.md#large-text-rules-font-scale): use the `app.shortName` title key (MICROCOPY rev 6), `numberOfLines={2}` + tail ellipsis + `textBreakStrategy="simple"` + full-title `accessibilityLabel`, a chip that never shrinks, and an icon-only chip at `fontScale ≥ 1.3`. |
| F2 | S2 | BottomTabBar #14 | Labels are ellipsized at **every** scale on 360 dp: "Transactio…" / "Settlemen…" at 1.0, "Tran…" / "Settl…" at 2.0. | [COMPONENTS §L2](../specs/COMPONENTS.md#large-text-rules-font-scale): use the short `nav.tab.*` keys (≤ 10 characters), show labels up to `fontScale < 1.3`, go icon-only at or above it, and keep the label as `tabBarAccessibilityLabel`. |
| F3 | S3 | BottomTabBar #14 | Only color marks the selected tab: icon and label are `primary`, the others `onSurfaceVariant`. This fails WCAG 1.4.1 once the labels are hidden (F2). | Add an active indicator behind the icon: a 56 × 32 pill, `radius.full`, filled with `primary` at 15% alpha (badge tint). Keep `accessibilityState.selected` (already present). See §L2. |
| F4 | S2 | SettingsRow #27 (`ListRow`), Preferences | At 200%, the trailing value "Required" (107 dp) squeezes the title column to 131 dp. "Base currency" wraps one word per line and the hint takes 7 lines. | [COMPONENTS §L3](../specs/COMPONENTS.md#large-text-rules-font-scale): at `fontScale ≥ 1.3`, render the trailing value inside the text column, under the subtitle, start-aligned. The chevron stays at the end. |
| F5 | S2 | ConfirmDialog #35 | The dialog has no ScrollView. `dialog-data-delete-step1` at 200% in **en** is already 699 of 780 dp tall, so the longer **id** body or a shorter phone pushes Cancel and Continue off screen. | Put the title and body in a `ScrollView` (`flexShrink: 1`). Keep the buttons outside it, always visible. Card `maxHeight: '90%'`. See §L4. |
| F6 | S2 | Preferences rows 2–5 | `onboarding-field-language`, `-format-locale`, `-timezone`, `-week-start` show a chevron but are not pressable (`clickable=false`) and show no current value. ST-ONB-02 needs them. | Wire them per onboarding §3, or, until wired, remove the chevron and show the current value as `trailing`. A chevron must always mean "opens something". |
| F7 | S2 | Currency picker | Rows show the code only, so TalkBack reads "A-E-D". The `suggested` section is missing. Rows are 50 dp (spec: ≥56). | Row = code (`numeralSm`, 48 dp wide) + name + symbol, label `a11y.currency.option` ("Indonesian rupiah, IDR"), minHeight 56. Add `currency-picker-suggested-row-<i>` (device region first). If Hermes has no `Intl.DisplayNames`, bundle the en/id names with the currency registry. |
| F8 | S3 | Currency picker | `common.close` is a full-width text button under the title. | Make it the app bar's start IconButton (`close`, 48 dp, label `common.close`, testID unchanged), with the title after it (spec Layout 1). |
| F9 | S3 | DbKeyMissing stage 2 | The warning banner is a solid `tertiaryContainer` (#CA8100 in dark). It is the loudest element on screen and pulls attention away from "Try again". It passes (4.56), but only just. | InfoBanner #6 warning recipe: background `tertiary` at 15% over `surface`, text `onSurface`, icon `tertiary`. Computed: dark 10.66 text / 8.09 icon; light 13.72 / 4.99. |
| F10 | S3 | DbKeyMissing stage 2 | "Reset app data" uses the filled `destructive` variant (`errorContainer`), so at 200% in dark it looks as heavy as the primary button. The spec says **outlined**. | New Button variant `destructiveOutline` (COMPONENTS #17): transparent, 1 dp `error` border, `error` label. Computed: dark 10.89, light 6.17. Use it for `db-key-missing-reset`. Dialog confirm buttons keep the filled destructive variant. |
| F11 | S3 | DbKeyMissing | A font-scale change recreates the Activity, because `fontScale` is not in `android:configChanges`. That remounts the root, and stage 2 falls back to stage 1. This fails safe but is confusing. | Keep `stage` per **process**, not per React mount: a module-level value in the launch controller, cleared only at process start. The spec defines "this launch" as the process. |
| F12 | S3 | Shadows, light scheme | The app bar and sticky-bar shadows use the dark alphas (`rgba(2,6,23,0.40)` for the sheet), which makes a heavy grey band above the CTA on light screens. | Use the TOKENS §4.1 light values (now listed there): app bar `0 1px 8px rgba(15,23,42,0.08)`, sheet `0 -4px 16px rgba(2,6,23,0.16)`. `shadow(level)` reads the scheme. |
| F13 | S3 | Preferences validation | `onboarding-field-base-currency-error` is text only (no icon). It is announced, but focus is not moved to the row. | Add the `error` icon (16, decorative) before the text (flows README §2 validation). After the announcement, `AccessibilityInfo.setAccessibilityFocus(findNodeHandle(rowRef))` on the base-currency row. |
| F14 | S3 | Delete step 2 (`settings-delete-step2-screen`) | The only visible instruction is the app bar title, and the field has no visible label. The confirm button is disabled with no reason shown. | Visible label above the field (`dataDelete.step2.*` prompt), and under the disabled button a `caption` with the same reason (flows README §2 "disabled with a reason"). |
| F15 | S3 | Home quick actions | Implemented as plain list rows. Spec home §5: QuickActionTile #10, 3 in a row (1 column at ≥150%), Scan highlighted. | Leave as-is for MO-014 if Home is still in progress. Otherwise implement #10. Not blocking UX-005. |
| F16 | S4 | Welcome title | The spec named `headlineLg`, which does not exist in TOKENS. The implementation is fine. | Spec fixed: `displayLgMobile` (onboarding §1). |

### Checked and passing

- **Contrast** (computed with the WCAG 2.x formula; the script self-checks black/white = 21.00 and #777/white = 4.48; colors sampled from the screenshots match the tokens):

| Pair | Scheme | Ratio |
|---|---|---|
| step caption `onSurfaceVariant` / `surface` | light / dark | 7.24 / 10.84 |
| local-only chip `onSurfaceVariant` / `surfaceContainerHighest` | light / dark | 6.15 / 7.24 |
| primary button `onPrimary` / `primary` | light / dark | 6.49 / 7.73 |
| reset `onErrorContainer` / `errorContainer` | light / dark | 7.24 / 7.24 |
| banner `onTertiaryContainer` / `tertiaryContainer` | light / dark | 13.34 / 4.56 |
| error text `error` / `surface` | light / dark | 6.17 / 10.89 |
| tab active `primary` / tab bar | light / dark | 6.49 / 11.28 |
| tab inactive `onSurfaceVariant` / tab bar | dark | 11.28 |
| input border `outline` / `surface` (UI, ≥3) | dark | 5.82 |

- **Touch targets:** all buttons 48 dp tall; `appbar-back` 48 × 48; local-only chip 48 high; rows ≥ 48 (picker rows 50, see F7); tabs 72 × 49; text field 60.
- **TalkBack:** every Pressable has role `button` and a label. Combined row labels read well, e.g. "Base currency, Used for your totals…, Required". Tabs carry `selected`. The dialog is `alert` + modal, with Cancel first. Icons are not focusable (they appear in the raw dump only because uiautomator lists non-important views). The loading label switches to `state.dbKey.retrying`.
- **200%:** body text reflows everywhere. The sticky bar grows and never covers content (the content scrolls under it). The stacked dialog buttons work.
- **Blocking screens:** stage 1 shows no `db-key-missing-reset`; stage 2 shows `db-key-missing-state-error` and the reset. Reset leads to step 1 (`bodyNoExport`, with no export action), then step 2, then Welcome. `db-open-failed-screen` has no reset hook. Back is swallowed.

Not checked in this pass: reduced motion, RTL pseudo-locale, the Accessibility Scanner app, and the API < 28 elevation path.

## 2. HO-0184 deviations: decisions

| Deviation | Decision |
|---|---|
| Icons `hourglass_empty` → `timelapse`, `file_download_off` → `info` | **Accepted.** Both are decorative and already in the subset. Spec updated (onboarding §4–5), so the `shortcut:` comments can go. |
| Stage-2 banner inline at the top of the content (not a separate component) | **Accepted**, with the F9 colors. The announcement replaces the focus move: TalkBack focus stays on "Try again", which is where the user just acted. Spec updated. |
| `-state-loading` testID on the footer wrapper | **Accepted.** Spec updated: the hook may sit on the action container. |
| Currency picker codes only | **Not accepted for release**, see F7 (S2). It does not block MO-054. |
| Save failed inline (EmptyState in the content) instead of a dialog | **Accepted.** flows README §2 allows either. It must sit above the rows and keep the values (it does). |
| 200% title and tab breakage | Fixed in spec, F1–F3 → COMPONENTS §L1–L2. |
