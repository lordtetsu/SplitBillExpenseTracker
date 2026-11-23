# Component Inventory: Ledger Flow mockups

| | |
|---|---|
| Owner | lt-ux-designer |
| Status | v0.3 (2026-11-23, cycle 6, UX-005/HO-0184): large-text rules §L1–L4; #1, #6, #14, #17, #27, #35 amended. v0.2 (cycle 2): #32–#38 added for UX-002 states; v1.0 notes on #2, #3, #29 |
| Tokens | [`TOKENS.md`](TOKENS.md) |

This inventory comes from the 5 mockup screens: dashboard, OCR review, item allocation, settlements and settings/security. Per-screen behavior (loading, empty, offline and error states, microcopy keys) belongs in the `screens/*.md` specs under UX-002. This file only lists the reusable pieces and the states they must support.

The **States** column defines what every implementation must handle. "a11y" lists the role and label requirements.

| # | Component | Seen in | Variants | States | Tokens / notes | a11y |
|---|---|---|---|---|---|---|
| 1 | **AppBar** | all | root (logo, title, subtitle) · nested (back arrow, title, subtitle) | default · scrolled (shadow) · large text (§L1) | `surface`@85%, min height 64 (grows with 2 title lines), `headlineSm` + `caption`, elevation.appBar. Root title = `app.shortName`. Title max 2 lines (§L1) | `header` role; `accessibilityLabel` = full title. The back button is labelled "Back" (key). |
| 2 | **SyncStatusBadge** | all app bars | synced · syncing · local-only · offline · error | static, or pulsing dot (off under reduced motion) | badge recipe, `labelBadge` | Text is always shown. Announce changes politely (`accessibilityLiveRegion="polite"`). |
| 3 | **ProfileButton** | all app bars | initial/icon | default · pressed | 32 visual / 48 hit, `radius.lg`, `primary`/`onPrimary` | `button`, "Profile" |
| 4 | **StatusBadge / Chip** | everywhere | synced · local-only · pending-FX · unpaid · partially-paid · paid · auto · validated · count ("4 ITEM") · immutable | static | badge recipe (15% tint), `radius.xs`, text + icon | Read as text. Never color-only. |
| 5 | **CurrencySelector** | dashboard, settings | compact pill · full-width dropdown row | default · open · disabled | `surfaceContainerHigh`, `numeralSm` for code | `button` + "Base currency, IDR, change" |
| 6 | **InfoBanner** | dashboard (guest mode), allocation (rounding note), settings | info (primary) · success (secondary, "0 selisih") · warning (tertiary) · destructive note | static · dismissible (optional) | `surfaceContainerLow` + icon, or a semantic **15% tint** over the parent (badge recipe): background = semantic color @15%, text `onSurface`, icon = semantic color. Never a solid `*Container` fill (UX-005 F9) | Icon is decorative. The text carries the meaning. |
| 7 | **BalanceHeroCard** | dashboard, settlements | net balance · net settlement (surplus/deficit badge) | loading (skeleton) · value · hidden (privacy toggle, future) | `numeralLg`, label `labelBadge` | Label and value are read together: "Net balance, 14,850,000 rupiah" |
| 8 | **StatTile** | dashboard (income/expense), settlements (owed to you / you owe) | positive · negative | static | `surfaceContainerHigh`, `numeralSm`/`numeralMd`, arrow icon + sign | Direction is in the label text |
| 9 | **SplitSummaryBar** | dashboard, settlements, participant card | 2-segment · 3-segment | static | `radius.xxs`, settled `primary` / pending `tertiary` / outstanding `error`, track `surfaceContainerHighest` | `progressbar` with a value text such as "41.6% paid". Always shown next to the numbers. |
| 10 | **QuickActionTile** | dashboard (Scan / Split manual / Record expense) | highlighted (primary fill) · default | default · pressed (scale) · disabled | `radius.md`, icon 24 in a glyph box, `bodyMdStrong` + `caption` | `button`, label = title + subtitle |
| 11 | **SectionHeader** | all | with link ("Lihat Semua") · with badge/count · with action icon | n/a | `headlineSm`, link `primary` `bodySm` | `header` role. The link is a separate 48dp target. |
| 12 | **TransactionTile** | dashboard | expense · split bill (avatars, settle chip) · foreign currency (FX snapshot row) · with receipt indicator | default · pressed · local-only · synced · pending | card radius.md, glyph 28–40 `radius.xs`, `titleItem`, `numeralSm` amount with sign + `money.*` | One focusable element. Label order: title, amount with direction, status, date. |
| 13 | **AvatarStack / Avatar** | dashboard, OCR, allocation | sizes 24 / 32 / 40 · overflow "+N" | default · selected (allocation chips) | `radius.full`, avatar palette §1.4, initial letter | Avatars in a stack are hidden from a11y; the parent announces "4 participants". |
| 14 | **BottomTabBar + center FAB** | all root screens | 5 tabs, with the center "Split Bill" FAB | active (`primary` icon + label **+ indicator pill** 56×32 `radius.full`, `primary`@15%) · inactive (`onSurfaceVariant`) · icon-only (§L2) | height 64 + safe area, FAB `radius.full`/glow. Labels from `nav.tab.*` (≤10 chars), 1 line, never ellipsized | `tablist`/`tab` with selected state. Labels visible below `fontScale` 1.3; icon-only at or above it (§L2), `accessibilityLabel` = the `nav.tab.*` text in both modes. |
| 15 | **SegmentedControl** | settlements (Per Orang / Per Tagihan), OCR (OCR / Manual), allocation (Bagi Rata / Per Item / Proporsi / Custom) | 2–4 segments · with count badge | selected · unselected · pressed · disabled | `surfaceContainerHigh` track, selected `surfaceBright` (dark) / white (light), `radius.md` | `tablist` or radio group, each option ≥48dp |
| 16 | **ParticipantSettlementCard** | settlements | unpaid · partially-paid · paid | with progress · overdue · reconciled (proof link) | StatusBadge, SplitSummaryBar, 3-column numeral row, action buttons | Status text first in the reading order |
| 17 | **Button** | all | primary (filled) · secondary-tonal (`surfaceContainerHigh`) · outline · destructive (`errorContainer` fill, dialog confirms) · destructiveOutline (transparent, 1dp `error` border, `error` label; a destructive action that sits next to a safe primary, e.g. `db-key-missing-reset`) · text/link · full-width CTA | default · pressed · disabled · loading | height 48, `radius.md`, `bodyMdStrong`. Primary = `primary`/`onPrimary` (TOKENS §0: no white-on-#0D9488) | `button`. Loading state announces "Saving…" |
| 18 | **IconButton** | OCR line items (edit/delete), settings, app bar | standard · destructive | default · pressed · disabled | 20–24 icon, **48 hit** | Required label, e.g. "Edit Ayam Pop Special" |
| 19 | **ReceiptPreview** | OCR review | with detection overlays · without | loading · processed · low-confidence | image + `labelBadge` overlay chips, "Lihat Foto" action | Image `accessibilityLabel` = "Receipt photo". The overlays are decorative; the line items below are the accessible source. |
| 20 | **LineItemRow** | OCR review, allocation | editable (OCR) · allocation (consumer chips + per-person amount) · shared-by-all · per-unit | default · edited · low-confidence (tertiary) · error | `titleItem`, qty chip `numeralSm` on `surfaceContainerHighest`, unit price, total `numeralSm` | The row reads "2 times at 48,000, total 96,000" |
| 21 | **AddRowButton** | OCR review ("Tambah Item Baru") | n/a | default · pressed | outline-variant dashed or tonal, `primary` text + icon | `button` |
| 22 | **BreakdownRow / TotalRow** | OCR review (tax, service, discount, grand total), allocation | normal · auto-calculated (AUTO chip) · discount (negative) · grand total (`numeralMd`/`Lg`, `primary`) | static · editable | label `bodyLg`, value `numeralSm`, signs explicit | The discount is read as "minus 20,000" |
| 23 | **ParticipantChip / Filter** | allocation | host · member · selected · add ("+ Tambah") | selected · unselected | pill `radius.full`, avatar + name, check icon when selected | `checkbox` or toggle with selected state |
| 24 | **ExpandablePersonTotal** | allocation (split engine result) | collapsed · expanded (breakdown) · with rounding marker (`bill.split.roundingExtra`, icon `info` + text; only when engine `remainderMinor[i]` > 0, a credit < 0 shows nothing, HO-0118) · error (`bill.split.negativeTotal`, icon + text under the total) | n/a | `numeralMd` total, chevron | `button` with expanded state |
| 25 | **ReconciliationFooter** | allocation, OCR | match (difference 0) · mismatch | n/a | `secondary` when matched, `error` when there is a difference, plus text "SELISIH Rp 0 (100% Pas)" | Text carries the state |
| 26 | **StickyBottomActionBar** | OCR, allocation | single CTA · CTA + secondary icon · two stacked CTAs | default · disabled (invalid split) | `surface`@90–95%, elevation.sheet shadow, safe-area padding | Sits after the content in the focus order |
| 27 | **SettingsRow** | settings | navigation (chevron) · value (right text/badge) · toggle · status dot · destructive | default · pressed · disabled · stacked (§L3) | `bodyMd` title + `caption` subtitle, ≥48dp. A chevron only on rows that open something | Toggle = `switch` with checked state. A status dot needs text. |
| 28 | **Toggle (Switch)** | settings | n/a | on · off · disabled | on = `primary` track, off = `outline` border (≥3:1) | `switch` |
| 29 | **DeviceRow** | settings (sync devices) | this device · other device + "Cabut Akses" (destructive) | active · stale | `numeralSm` for device_id and timestamp | The revoke button names the device |
| 30 | **DestructiveZoneButton** | settings (factory reset) | n/a | default · confirm (requires a dialog) | `errorContainer` tint, `onErrorContainer` text | It must open a confirmation that explains what is deleted (privacy UX) |
| 31 | **FooterStatusPill** | dashboard, settings | info | static | `surfaceContainerHigh`, `caption` | Decorative icon |
| 32 | **SkeletonBlock** | all lists/cards (UX-002) | line · tile · card · avatar | static (no shimmer under reduced motion; otherwise a 1.5 s opacity pulse) | `surfaceContainerHigh`, radius of the shape it stands for | Hidden from a11y; the container announces `state.loading` once |
| 33 | **EmptyState / ErrorState** | lists, Items step, Settlements | empty (first use) · filtered-empty · error (+ retry) · compact (no icon) | n/a | icon 48 `onSurfaceVariant`, `headlineSm` title, `bodyMd` body, one Button | Title is a header; icon decorative |
| 34 | **DraftBanner** | Home, Split bill entry | n/a | visible · hidden | InfoBanner #6 info variant + two text buttons | Announced politely once when shown |
| 35 | **ConfirmDialog** | delete, adjust, overpay, revision, permission rationale | neutral · destructive (destructive action in `error`, never the default focus) | n/a | `surfaceContainerHigh`, `radius.lg`, elevation.sheet, buttons stacked at ≥150% font; title + body scroll, buttons always visible (§L4) | `alert` role; focus starts on the title; Cancel is first in order |
| 36 | **Snackbar** | after saves/deletes | plain · with action (Undo) | shown 4 s (10 s when it has an action and TalkBack is on) | `inverseSurface` / `inverseOnSurface`, action `inversePrimary` | Polite live region; never the only place an error is shown |
| 37 | **Stepper** | Bill editor, onboarding | 3–4 steps, labels always visible | done (tappable) · current · upcoming (disabled) | `labelBadge` numbers, `bodySm` labels, connector `outlineVariant` | Each step is a button/`tab` with state; "Step 2 of 4, People" |
| 38 | **MoneyInput** | transaction form, items, payment, filter | editable currency · locked currency · per-person compact | default · focused · error · disabled | currency button `numeralSm` + amount `numeralLg`/`numeralMd`, parse preview `caption` | Label includes the currency code; preview is a polite live region; numeric keyboard with locale separator |

Notes for Mobile:
- Items 2, 4, 17 and 18 are prerequisites for every screen. Build them first.
- Skeleton loaders, empty/error states, dialogs, snackbars, the stepper and the money input are #32–#38, with recipes in [flows/README.md §2](flows/README.md#2-shared-state-patterns-apply-to-every-screen). There is **no offline banner** in v1.0 (nothing needs the network).
- **v1.0 scope:** #2 SyncStatusBadge is replaced by #4 StatusBadge local-only (`privacy.localOnly.chip`, tappable). #3 ProfileButton and #29 DeviceRow are not used (no account). #30 is used only for Delete all data.

## Large-text rules (font scale)

Added in cycle 6 (UX-005 F1–F5, HO-0184). Read the scale with `useWindowDimensions().fontScale`, which updates live. One constant: `layout.largeTextScale = 1.3` (TOKENS §2.3). These rules do **not** cap font scaling: `allowFontScaling` stays on and `maxFontSizeMultiplier` is never set below 2. Money is never truncated (TOKENS §2.3). Text may be ellipsized **only** in the two places named here, and in both the full text stays in `accessibilityLabel`.

**L1 · AppBar title (#1).**
- Root screens use the title key `app.shortName`: Home, the onboarding steps, DbKeyMissing, DbOpenFailed and DbSchemaTooNew. `app.name` stays as the launcher and store name only.
- Title `<Text>`: `numberOfLines={2}`, `ellipsizeMode="tail"`, `textBreakStrategy="simple"`, `android_hyphenationFrequency="none"`, `accessibilityLabel={title}`, style `{flex: 1, flexShrink: 1, minWidth: 0}`. The app bar `minHeight` stays 64, and the bar grows for a second line.
- End slot (local-only chip, actions): `flexShrink: 0`. At `fontScale >= 1.3` the local-only chip renders **icon-only**: a `smartphone` icon (`icon.md`, `allowFontScaling={false}`) on a 32×32 `surfaceContainerHighest` tile, `radius.xs`, in a 48×48 Pressable. Its `accessibilityLabel` (`a11y.privacy.localOnly.chip`) and testID `appbar-local-only-chip` do not change.
- Result at 200% / 360 dp: the title gets ~270 dp, and "Split Bill" fits on one line. A longer nested title ("Set up your preferences") wraps at a word boundary and never mid-word.

**L2 · BottomTabBar (#14).**
- Visible labels use `nav.tab.home|transactions|splitBill|settlements|settings`, each ≤10 characters in every shipped locale (QA string-length check). Label `numberOfLines={1}`. If a label would ellipsize at scale < 1.3, the key is too long: fix the copy, never the font.
- `fontScale < 1.3`: icon + label. `fontScale >= 1.3`: `tabBarShowLabel: false`, with the icon kept at 24 dp (`allowFontScaling={false}`) and the tab height kept at 64 + safe area.
- In both modes: `tabBarAccessibilityLabel` = the same `nav.tab.*` text (label in name, WCAG 2.5.3), `accessibilityState.selected`, and an active indicator pill behind the active icon (56×32, `radius.full`, `primary` at 15%), so the selection is never shown by color alone.
- The current screen's app bar title still names the place, so hiding the labels loses no wayfinding.

**L3 · SettingsRow / ListRow (#27).** At `fontScale >= 1.3` the trailing value (text, badge or MoneyText) moves **inside the text column**, under the subtitle, start-aligned. The icon and chevron stay in the row, vertically centered. Below 1.3 the layout is unchanged. Money in the trailing slot keeps its full width (no `numberOfLines`).

**L4 · ConfirmDialog (#35).** Card `maxHeight: '90%'` of the window. The title and body sit in a `ScrollView` (`flexShrink: 1`, `persistentScrollbar`). The buttons are outside the scroll view and always visible, stacked at ≥150%, with Cancel first. The modal and focus rules are unchanged (focus starts on the title).
