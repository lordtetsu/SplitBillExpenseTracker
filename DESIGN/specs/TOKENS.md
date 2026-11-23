# Design Tokens: Ledger Flow for React Native

| | |
|---|---|
| Task | UX-001 |
| Owner | lt-ux-designer |
| Consumer | lt-mobile-engineer (implement 1:1 as `MOBILE/src/theme/`, or wherever Mobile decides) |
| Status | v1.2, 2026-11-23 (cycle 6, UX-005: `layout.largeTextScale` in §2.3, light shadow values in §4.1). v1.1 cycle 2: HO-0009 answers applied in §2.3, §2.4, §4.1, §6 |
| Sources | `DESIGN/ledger_flow/DESIGN.md`; the Tailwind config and classes in the 10 `DESIGN/*/code.html` files; the `screen.png` files |

This is the token set the app uses. Where the sources disagree, this file decides. Each conflict and how it was settled is listed in §0.

---

## 0. What the sources actually say (audit)

| Finding | Evidence | Resolution |
|---|---|---|
| **The "light mode" mockups are dark.** All 10 `code.html` files have `<html class="dark">`, the same Tailwind config (identical md5) and `body{background:#0b1326}`. Only `settlements_ledger_light_mode` paints a light main area, using raw Tailwind `bg-white`, `bg-slate-50`, `text-slate-900`, `emerald-*`, `rose-*` and `amber-*`. Its header and nav are still dark. | grep of `<html>` and the config in every file; screenshots | **Dark palette** = the Tailwind config, taken verbatim. **Light palette** = derived in §1.2 from the DESIGN.md prose light neutrals (`#F8FAFC` canvas, `#FFFFFF` card, `#E2E8F0` border), the settlements-light slate usage, and the light-scheme tones the source already contains (`inverse-primary #006a61`, `*-fixed`, `on-*-fixed`). |
| The DESIGN.md prose neutrals (slate `#020617`, `#0F172A` and so on) don't match what the mockups render (navy M3 `#0b1326`, `#171f33` and so on). | front matter vs prose | The **front matter / config** wins for dark. It is what was mocked and what the screenshots show. The prose slate values are used only for light. |
| Prose primary button "`#0D9488` bg + `#FFFFFF` text" = **3.74:1, fails AA** for 14px text. | §5 | Dark: `primary #6bd8cb` + `on-primary #003732` (7.73), as mocked. Light: `#006a61` + white (6.49). |
| Prose crimson `#EF4444` and emerald `#10B981` fail on white (3.76 and 2.54). | §5 | Light money colors are darker tones (§1.3). |
| **Radius names differ.** The front matter has `DEFAULT 4 / md 6 / lg 8 / xl 12 / full 9999`. The HTML config remaps them to `DEFAULT 2 / lg 4 / xl 8 / full 12`, and the mockups are drawn with the HTML values (cards `rounded-xl` = 8, badges `rounded-lg` = 4). | config | Role-named tokens (§3) that match the prose intent and the rendered mockups: badge 4, card/button 8, sheet 12. Avatars and dots render as circles. |
| The prose specifies 1px card borders, but the mockups use almost none (about 10 bare `border` uses across all files). Cards are separated by tonal layering plus `shadow-sm`. | grep `border` | Dark: tonal layering, no card border (as mocked). Light: white card on `#F8FAFC` **plus** a 1px `outlineVariant` hairline, because white on near-white has too little tonal separation. |
| Many icon buttons are 32–40px (`h-8`, `w-8`, `h-10`). | grep sizes | The visual size may stay. The **hit area must be ≥48dp** (§4). |
| There is no reduced-motion handling, and `animate-pulse` loops forever on the sync dot. | grep | Reduced-motion rule in §4.3. |
| Icons are Material Symbols Outlined. | `<link>` | Apache-2.0, free. See §2.4. |

---

## 1. Color

Role names follow the Material 3 names used in the mockups, so a mockup class such as `bg-surface-container-high` maps directly to `colors.surfaceContainerHigh`.

### 1.1 Core roles: dark (verbatim from the Tailwind config)

| Role | Dark | Light (§1.2) |
|---|---|---|
| `background` / `surface` / `surfaceDim` | `#0B1326` | `#F8FAFC` |
| `surfaceContainerLowest` | `#060E20` | `#FFFFFF` |
| `surfaceContainerLow` | `#131B2E` | `#FFFFFF` |
| `surfaceContainer` (default card) | `#171F33` | `#FFFFFF` |
| `surfaceContainerHigh` (inner well, chip) | `#222A3D` | `#F1F5F9` |
| `surfaceContainerHighest` / `surfaceVariant` | `#2D3449` | `#E2E8F0` |
| `surfaceBright` | `#31394D` | `#FFFFFF` |
| `onSurface` / `onBackground` | `#DAE2FD` | `#0F172A` |
| `onSurfaceVariant` | `#BCC9C6` | `#475569` |
| `outline` (input borders, captions) | `#879391` | `#5B6B7F` |
| `outlineVariant` (decorative hairline) | `#3D4947` | `#E2E8F0` |
| `primary` | `#6BD8CB` | `#006A61` |
| `onPrimary` | `#003732` | `#FFFFFF` |
| `primaryContainer` | `#29A195` | `#89F5E7` |
| `onPrimaryContainer` | `#00302B` | `#00201D` |
| `secondary` | `#4EDEA3` | `#006C49` |
| `onSecondary` | `#003824` | `#FFFFFF` |
| `secondaryContainer` | `#00A572` | `#6FFBBE` |
| `onSecondaryContainer` | `#00311F` | `#002113` |
| `tertiary` | `#FFB95F` | `#855300` |
| `onTertiary` | `#472A00` | `#FFFFFF` |
| `tertiaryContainer` | `#CA8100` | `#FFDDB8` |
| `onTertiaryContainer` | `#3E2400` | `#2A1700` |
| `error` | `#FFB4AB` | `#BA1A1A` |
| `onError` | `#690005` | `#FFFFFF` |
| `errorContainer` | `#93000A` | `#FFDAD6` |
| `onErrorContainer` | `#FFDAD6` | `#93000A` |
| `inverseSurface` | `#DAE2FD` | `#283044` |
| `inverseOnSurface` | `#283044` | `#DAE2FD` |
| `inversePrimary` | `#006A61` | `#6BD8CB` |
| `scrim` | `rgba(2,6,23,0.60)` | `rgba(2,6,23,0.40)` |

The source config also defines the `*Fixed` / `*FixedDim` / `onFixed*` roles. They are the same in both schemes and Mobile may include them, but no v1.0 component requires them.

### 1.2 How the light palette was derived

- **Neutrals** come from the DESIGN.md prose (canvas `#F8FAFC`, card `#FFFFFF`, border `#E2E8F0`) and from the slate values that settlements-light actually uses (`slate-900` text, `slate-600` secondary text, `slate-100` wells). `outline` is darkened from `slate-500` to `#5B6B7F` so that caption text passes 4.5:1 on `surfaceContainerHigh` as well.
- **Accents** are the light-scheme tones of the same hues. `primary` = the source's own `inverse-primary #006A61`. The containers and on-containers are the source's `*-fixed` and `on-*-fixed`. `secondary #006C49` and `tertiary #855300` are the tone-40 equivalents of the source hues. `error` / `errorContainer` are the source's dark-scheme pair swapped, with the M3 baseline `#BA1A1A`.

### 1.3 Semantic money and status colors (never color-only)

| Token | Meaning | Dark | Light | Required non-color cue |
|---|---|---|---|---|
| `money.positive` | owed to you, income, credit | `secondary #4EDEA3` | `#006C49` | Leading `+` sign **and** a label/icon (↓ "Piutang", arrow-down-left). |
| `money.negative` | you owe, expense, debt, overdue | `error #FFB4AB` | `#BA1A1A` | Leading minus sign as produced by the locale formatter (a11y label says "you owe", not just "minus") **and** a label/icon (↑ "Utang"). |
| `money.neutral` | plain amounts, totals | `onSurface` | `onSurface` | none |
| `money.pending` | pending FX, partial, discrepancy | `tertiary #FFB95F` | `#855300` | Badge text ("PENDING FX", "PARTIALLY PAID") plus an icon. |
| `money.settled` | paid, settled, confirmed | `primary #6BD8CB` | `#006A61` | Badge text "PAID" plus a check icon. |
| `status.synced` | synced | `secondary` | `secondary` | Text "SYNCED" plus a check or dot. |
| `status.localOnly` | local only | text `onSurfaceVariant` on `surfaceContainerHighest` | same roles | Text "LOCAL ONLY" plus an outline-disk icon. |

**Badge recipe** (used for every status chip): background = the semantic color at **15% alpha** over the parent container. Text and icon = the semantic color at 100%. Type `labelBadge` (uppercase), radius `xs` (4), padding 4 vertical / 8 horizontal. Precomputed contrast is in §5.

**Split / progress bars** (two-tone summary bar): settled = `primary`, pending = `tertiary`, outstanding = `error`. The track is `surfaceContainerHighest`. A bar is always accompanied by the numeric values or a % text (as in the mockups: "Progress: 41.6% terbayar").

**Money display rules**
- All amounts use the `numeral*` type tokens (JetBrains Mono). Also set `fontVariant: ['tabular-nums']` so that fallback fonts stay aligned.
- Show the currency code or symbol on every amount. Use the ISO code when more than one currency is on screen (e.g. `SGD 220.00` next to `Rp 2.596.000`), as in the mockups.
- The sign comes from the formatter (`Intl.NumberFormat(..., { signDisplay: 'exceptZero' })`), never from color.
- The a11y label states the direction in words, e.g. "Utang, 250.000 rupiah".

### 1.4 Avatar palette (participants)

Participant avatars cycle through the pairs `primary/onPrimary`, `secondary/onSecondary`, `tertiary/onTertiary` and `surfaceContainerHighest/onSurface`. Identity is carried by the **initial letter and the name**, never by color alone.

---

## 2. Typography

### 2.1 Families and licensing

| Role | Family | License | Weights to bundle |
|---|---|---|---|
| Display / headline | **Space Grotesk** | SIL OFL 1.1 (Google Fonts) | 600 SemiBold, 700 Bold |
| Body / UI | **Geist** | SIL OFL 1.1 (Vercel; on Google Fonts) | 400 Regular, 500 Medium, 600 SemiBold |
| Money / FX / timestamps / badges | **JetBrains Mono** | SIL OFL 1.1 (Google Fonts) | 500 Medium, 600 SemiBold, 700 Bold |
| Icons | Material Symbols Outlined | Apache 2.0 | n/a (see §2.4) |

All of them are free for commercial bundling. The OFL requires shipping the license text, so put the three OFL texts in the app's open-source notices screen or file. Do **not** load fonts from the network at runtime (offline-first app; privacy).

That is 8 static TTFs in total. The mockup also loads Geist 300/700, Space Grotesk 500 and JetBrains Mono 400. No token uses them, so don't bundle them.

### 2.2 Bundling in bare React Native (RN 0.88, no Expo)

1. Put the static TTFs in `MOBILE/src/assets/fonts/`, named after their PostScript names, e.g. `SpaceGrotesk-SemiBold.ttf`, `Geist-Medium.ttf`, `JetBrainsMono-Bold.ttf`.
2. In `react-native.config.js`, add `assets: ['./src/assets/fonts']`, then run `npx react-native-asset`. This copies the fonts to `android/app/src/main/assets/fonts` and adds them to iOS `Info.plist` / `UIAppFonts`.
3. **Reference each weight by its own family name**, e.g. `fontFamily: 'Geist-Medium'`, and do **not** also set `fontWeight`. On Android, setting `fontWeight` on a custom single-weight family produces faux bold or a fallback. The typography tokens below therefore carry `fontFamily` per weight.
4. Download the static TTFs from Google Fonts (not the variable font) for predictable results on Android.

### 2.3 Type scale

RN `letterSpacing` is in dp, not em, so the values are converted below as `fontSize × em`.

| Token | Family file | Size | Line height | Letter spacing | Use |
|---|---|---|---|---|---|
| `displayLg` | SpaceGrotesk-Bold | 36 | 44 | -1.08 | tablet hero only |
| `displayLgMobile` | SpaceGrotesk-Bold | 28 | 34 | -0.56 | screen hero title |
| `headlineMd` | SpaceGrotesk-SemiBold | 24 | 32 | -0.48 | screen title |
| `headlineSm` | SpaceGrotesk-SemiBold | 18 | 26 | -0.18 | section title, app bar title |
| `bodyLg` | Geist-Regular | 16 | 24 | 0 | primary body |
| `bodyMd` | Geist-Regular | 14 | 20 | 0 | default UI text |
| `bodyMdStrong` | Geist-SemiBold | 14 | 20 | 0 | button label (prose: "Geist 14 Semibold") |
| `titleItem` | Geist-Medium | 16 | 24 | 0 | list/card item title (prose: "title Geist Medium") |
| `bodySm` | Geist-Regular | 12 | 16 | 0 | metadata |
| `caption` | Geist-Medium | 11 | 14 | 0 | captions, tab labels |
| `numeralLg` | JetBrainsMono-Bold | 32 | 38 | -1.28 | balance hero |
| `numeralMd` | JetBrainsMono-SemiBold | 20 | 26 | -0.40 | card totals |
| `numeralSm` | JetBrainsMono-Medium | 14 | 18 | -0.14 | line items, FX rate, timestamps |
| `labelBadge` | JetBrainsMono-SemiBold | 11 | 14 | 0.66 | status badges, always `textTransform: 'uppercase'` |

`bodyMdStrong` and `titleItem` are not in the source front matter. They are named here so that the weights the prose requires get a token.

**Dynamic type (WCAG 1.4.4, up to 200%)**
- Leave `allowFontScaling` on everywhere. Do not set `maxFontSizeMultiplier` below 2.
- `lineHeight` already scales with the font scale in RN 0.88 (confirmed by Mobile, HO-0009). Use the token value as is. **Do not multiply it by `PixelRatio.getFontScale()`**: that would scale it twice and open large gaps at 200%.
- At large scale, layouts wrap (amount moves below the title) rather than truncate. Money is **never truncated or ellipsized**. If space runs out, the amount moves to its own line.
- **`layout.largeTextScale = 1.3`** (v1.2): the one font-scale threshold at which components switch layout (icon-only tabs, icon-only app-bar chip, stacked list-row values). The rules are in COMPONENTS "Large-text rules" L1–L4. It never caps scaling.
- `caption` and `labelBadge` (11px) are the minimum sizes. Don't go smaller. The mockups use `text-[9px]` and `text-[10px]` in places; implement those as `caption`.

**Non-Latin locales** (the app ships ar, hi, zh-Hans and zh-Hant per the Localization spec). The three brand fonts cover Latin only.
- **Arabic:** swap the Space Grotesk and Geist roles to **Noto Sans Arabic** (OFL; bundle 400/600/700). Mirror layouts with `I18nManager`. Amounts keep their internal LTR order (wrap them in a single `<Text>`, do not split sign, symbol and number across views).
- **Hindi:** **Noto Sans Devanagari** (OFL; 400/600).
- **Chinese:** use the system font (`fontFamily` omitted, which gives Noto Sans CJK on Android and PingFang on iOS). Don't bundle CJK, it is too large.
- **Numerals:** if the locale formatter outputs non-Latin digits (e.g. Arabic-Indic), JetBrains Mono has no glyphs for them. Render money with the locale's text family plus `fontVariant: ['tabular-nums']` instead. Mobile implements this as a `fontsFor(locale)` override of `fontFamily` only. Sizes stay the same.

### 2.4 Icons

The mockups use Material Symbols Outlined at 14–26px, with 18/20/22 most common. Token sizes are `icon.sm 16`, `icon.md 20`, `icon.lg 24`.

**Decided (HO-0009):** icons are a **subset of the Material Symbols Outlined font** (Apache 2.0) bundled like the other fonts (§2.2), rendered through one Text-based `<Icon name size color />` component. No SVG library.
- The subset contains only the glyphs the v1.0 specs name (screen specs and MICROCOPY §11). Map names to **codepoints**, so the subset does not depend on ligature tables. Adding an icon = regenerate the subset (Mobile owns the script).
- Weight 400, fill 0, grade 0, optical size 24 (the mockup settings). Selected tab icons may use fill 1 only if the subset includes the filled axis; otherwise keep outline + `primary` color + label.
- `<Icon>` is always hidden from TalkBack (`accessible={false}`, `importantForAccessibility="no"`), so the glyph or ligature name is never read. Meaning comes from the parent: icon-only buttons put `accessibilityLabel` on the Pressable.
- Font scaling: icons inside a text row scale with the text (default `allowFontScaling`), so they stay aligned at 200%. Icons that are the whole visual of a fixed 48dp IconButton set `allowFontScaling={false}`.
- RTL: directional glyphs (`arrow_back`, `arrow_forward`, `chevron_left/right`, `call_made`, `call_received`, `send`) are mirrored with `transform: [{ scaleX: -1 }]` when `I18nManager.isRTL`. Non-directional glyphs are never mirrored.
- `lineHeight` of the icon Text = icon size, `textAlign: 'center'`, `includeFontPadding: false` on Android so the glyph centers in its box.

---

## 3. Spacing, radius, layout

**Spacing**: 4dp baseline.

| Token | dp | Source name | Use |
|---|---|---|---|
| `space.xs` | 4 | space-xs | icon–text gap, badge vertical padding |
| `space.sm` | 8 | space-sm | tightly coupled items |
| `space.md` | 12 | space-md / gutter-sm | line items, card inner padding (compact) |
| `space.lg` | 16 | space-lg / gutter / margin | screen side margin, card padding |
| `space.xl` | 24 | space-xl / margin-tablet | between sections |
| `space.2xl` | 32 | space-2xl | end-of-screen padding |

Layout: screen margin 16, tablet (≥600dp wide) margin 24 with a two-pane split. App bar content height 64. Bottom tab bar height 64 plus the safe-area inset. Use `react-native-safe-area-context`, which is already installed, with insets + `space.sm`.

**Radius** (role-named; see §0)

| Token | dp | Use |
|---|---|---|
| `radius.xxs` | 2 | progress-bar ends, micro-dividers |
| `radius.xs` | 4 | badges, chips, micro-inputs, category glyph tile |
| `radius.md` | 8 | cards, buttons, inputs, segmented control |
| `radius.lg` | 12 | bottom sheets (top corners), modals, profile button |
| `radius.full` | 9999 | avatars, status dots, FAB |

---

## 4. Elevation, touch, motion

### 4.1 Elevation (tonal first, shadow second)

| Level | Dark | Light | `boxShadow` (API 28+) | `elevation` (API < 28) |
|---|---|---|---|---|
| 0 canvas | `surface` | `surface` | none | 0 |
| 1 card | `surfaceContainer` | `surfaceContainerLowest` + 1px `outlineVariant` border | `0 1px 2px rgba(0,0,0,0.05)` (Tailwind `shadow-sm`) | 1 |
| 2 app bar (sticky) | `surface` @ 85% + blur | same | `0 1px 8px rgba(0,0,0,0.25)` | 4 |
| 2 bottom nav | `surfaceContainerLowest` @ 90% + blur | same | `0 -1px 12px rgba(0,0,0,0.35)` | 8 |
| 3 sheet / modal | `surfaceContainerHigh` | `surfaceContainerLowest` | `0 -4px 16px rgba(2,6,23,0.40)` plus a 1px border `rgba(255,255,255,0.15)` (dark only) | 12 |
| FAB glow | `primary` | `primary` | `0 4px 16px rgba(107,216,203,0.35)` | 6 |

**Shadow rule (HO-0009):** on Android **API 28+ use `boxShadow`**; on **API < 28 use the `elevation` token**. **Never set both** on the same view (they stack and double the shadow). Outset `boxShadow` needs API 28, inset needs API 29; no token uses inset. Pick once, in the theme, e.g. `const shadow = (l) => Platform.OS === 'android' && Platform.Version < 28 ? { elevation: elevation[l].elevation } : { boxShadow: elevation[l].boxShadow };`. Components never read `elevation[...]` directly. On API < 28, `elevation` shadows are grey and ignore the color, so the FAB glow becomes a plain shadow; that is accepted. Tonal surfaces (§1) carry the hierarchy either way.

Light-mode shadows use 40–60% of the dark alpha. Exact light values (v1.2, UX-005 F12): card `0 1px 2px rgba(0,0,0,0.05)` (same), app bar `0 1px 8px rgba(15,23,42,0.08)`, bottom nav `0 -1px 12px rgba(15,23,42,0.10)`, sheet `0 -4px 16px rgba(2,6,23,0.16)`, FAB glow `0 4px 16px rgba(0,106,97,0.20)`. `shadow(level)` picks by scheme. The `elevation` fallback is the same in both schemes. Blur is optional. If `@react-native-community/blur` isn't adopted, use the solid color at 97% alpha. Never use blur for anything that carries meaning.

### 4.2 Touch targets

- **Minimum 48×48dp hit area** for every interactive element (DESIGN.md + WCAG 2.5.8; Android guidance is also 48dp).
- Visually smaller controls in the mockups (32px avatar button, 36–40px icon buttons, the 24px qty chip) keep their look but get `hitSlop` or a 48dp wrapper.
- Keep at least 8dp between adjacent targets.
- Primary/secondary buttons are 48dp tall.

### 4.3 Motion

| Token | Value | Mockup source | Use |
|---|---|---|---|
| `motion.duration.fast` | 150ms | Tailwind default `transition-colors` | color/opacity state changes |
| `motion.duration.base` | 200ms | `duration-200` | press feedback, toggles, segmented control |
| `motion.duration.slow` | 300ms | `duration-300` | sheet in/out, expand/collapse |
| `motion.easing.standard` | `Easing.bezier(0.4, 0, 0.2, 1)` | Tailwind default | all |
| `motion.press.scale` | 0.97 (buttons/tiles), 0.95 (icon buttons) | `active:scale-95/98` | pressed state |
| `motion.pulse.duration` | 2000ms loop | `animate-pulse` | sync dot only |

**Reduced motion (mandatory).** Read `AccessibilityInfo.isReduceMotionEnabled()` and subscribe to `reduceMotionChanged`. When it is on:
- All durations become 0, so state changes are instant.
- Press feedback switches from scale to opacity 0.7.
- The pulse loop and any decorative loops stop. The dot is static, and the status is conveyed by the text ("SYNCED" / "SYNCING").
- Sheets appear without a slide.
- No parallax and no animated number tickers. Amounts update in place.
- An indeterminate spinner may remain, because it conveys essential progress (WCAG 2.3.3), but it is always paired with text.

---

## 5. WCAG 2.2 AA contrast results (computed)

Computed with the WCAG 2.x relative-luminance formula. The script self-checks with black/white = 21 and `#777` on white = 4.48. Thresholds are 4.5 for normal text, 3.0 for large text (≥18.66px bold or ≥24px) and for UI components.

### Dark

| Foreground | Background | Ratio | AA text |
|---|---|---|---|
| onSurface `#DAE2FD` | surface `#0B1326` | 14.34 | pass |
| onSurface | surfaceContainer `#171F33` | 12.71 | pass |
| onSurface | surfaceContainerHighest `#2D3449` | 9.58 | pass |
| onSurfaceVariant `#BCC9C6` | surfaceContainer | 9.61 | pass |
| onSurfaceVariant | surfaceContainerHigh `#222A3D` | 8.39 | pass |
| outline `#879391` | surface | 5.82 | pass |
| outline | surfaceContainer | 5.17 | pass |
| outline | surfaceContainerHigh | 4.51 | pass (barely) |
| outline | surfaceContainerHighest | 3.89 | **fail**: don't use for text here |
| primary `#6BD8CB` | surfaceContainer | 9.62 | pass |
| money.positive `#4EDEA3` | surfaceContainer | 9.61 | pass |
| money.negative `#FFB4AB` | surfaceContainer | 9.66 | pass |
| money.pending `#FFB95F` | surfaceContainer | 9.65 | pass |
| onPrimary `#003732` | primary | 7.73 | pass (primary button) |
| onSecondary `#003824` | secondary | 7.73 | pass |
| onPrimaryContainer `#00302B` | primaryContainer `#29A195` | 4.55 | pass (barely) |
| onSecondaryContainer | secondaryContainer `#00A572` | 4.54 | pass (barely) |
| onTertiaryContainer | tertiaryContainer `#CA8100` | 4.56 | pass (barely) |
| badge secondary on 15% tint (`#1F3C44`) | n/a | 6.88 | pass |
| badge tertiary on 15% tint (`#3A363A`) | n/a | 6.99 | pass |
| badge error on 15% tint (`#3A3545`) | n/a | 6.97 | pass |
| badge primary on 15% tint (`#243B4A`) | n/a | 6.84 | pass |
| outline (input border, UI) | surface | 5.82 | pass ≥3 |

### Light

| Foreground | Background | Ratio | AA text |
|---|---|---|---|
| onSurface `#0F172A` | surface `#F8FAFC` | 17.06 | pass |
| onSurface | surfaceContainerHighest `#E2E8F0` | 14.48 | pass |
| onSurfaceVariant `#475569` | white | 7.58 | pass |
| onSurfaceVariant | surfaceContainerHighest | 6.15 | pass |
| outline `#5B6B7F` | surface / white / high | 5.21 / 5.45 / 4.97 | pass |
| outline | surfaceContainerHighest | 4.42 | **fail**: don't use for text here |
| primary `#006A61` | white | 6.49 | pass |
| money.positive `#006C49` | white | 6.48 | pass |
| money.negative `#BA1A1A` | white | 6.46 | pass |
| money.pending `#855300` | white | 6.49 | pass |
| (all four above) | surfaceContainerHigh `#F1F5F9` | 5.90–5.93 | pass |
| white | primary `#006A61` | 6.49 | pass (primary button) |
| white | secondary `#006C49` | 6.48 | pass |
| onPrimaryContainer | primaryContainer `#89F5E7` | 13.30 | pass |
| badge secondary / tertiary / error on 15% tint over white | n/a | 5.16 / 5.20 / 5.01 | pass |
| badge primary on 15% tint | n/a | 5.18 | pass |

### Rejected source values (why the tokens differ from the DESIGN.md prose)

| Pair | Ratio | Verdict |
|---|---|---|
| `#FFFFFF` on `#0D9488` (prose primary button) | 3.74 | fails AA text |
| `#FFFFFF` on `#29A195` (settlements-light buttons) | 3.17 | fails AA text |
| `#10B981` on white (prose emerald, light) | 2.54 | fails |
| `#EF4444` on white (prose crimson, light) | 3.76 | fails |
| `#D97706` on white (amber-600) | 3.19 | fails |
| `#E11D48` on `#FFF1F2` (rose-600 on rose-50, settlements-light) | 4.28 | fails |
| `#64748B` on `#0F172A` (prose muted caption, dark) | 3.75 | fails |
| `#94A3B8` on white | 2.56 | fails |

**Rules derived from the results**
1. `outline` is never a text color on `surfaceContainerHighest`. Use `onSurfaceVariant` there.
2. `outlineVariant` (1.23 light, 1.75 dark) is **decorative only**. Any boundary that matters (input fields, toggles off-state, checkboxes) uses `outline` (≥3:1).
3. Text on `*Container` fills in dark passes only by about 0.05. Don't lighten those containers, and don't put `bodySm`/`caption` text on them in a lighter weight than mocked.

---

## 6. Suggested TypeScript token shape

Suggestion only. Mobile owns the file location and the hook API.

```ts
// theme/tokens.ts
export type ColorScheme = 'light' | 'dark';

export interface ColorRoles {
  background: string; surface: string; surfaceDim: string; surfaceBright: string;
  surfaceContainerLowest: string; surfaceContainerLow: string; surfaceContainer: string;
  surfaceContainerHigh: string; surfaceContainerHighest: string; surfaceVariant: string;
  onSurface: string; onSurfaceVariant: string; outline: string; outlineVariant: string;
  primary: string; onPrimary: string; primaryContainer: string; onPrimaryContainer: string;
  secondary: string; onSecondary: string; secondaryContainer: string; onSecondaryContainer: string;
  tertiary: string; onTertiary: string; tertiaryContainer: string; onTertiaryContainer: string;
  error: string; onError: string; errorContainer: string; onErrorContainer: string;
  inverseSurface: string; inverseOnSurface: string; inversePrimary: string; scrim: string;
  money: { positive: string; negative: string; neutral: string; pending: string; settled: string };
}

export const colors: Record<ColorScheme, ColorRoles> = {
  dark: {
    background: '#0B1326', surface: '#0B1326', surfaceDim: '#0B1326', surfaceBright: '#31394D',
    surfaceContainerLowest: '#060E20', surfaceContainerLow: '#131B2E', surfaceContainer: '#171F33',
    surfaceContainerHigh: '#222A3D', surfaceContainerHighest: '#2D3449', surfaceVariant: '#2D3449',
    onSurface: '#DAE2FD', onSurfaceVariant: '#BCC9C6', outline: '#879391', outlineVariant: '#3D4947',
    primary: '#6BD8CB', onPrimary: '#003732', primaryContainer: '#29A195', onPrimaryContainer: '#00302B',
    secondary: '#4EDEA3', onSecondary: '#003824', secondaryContainer: '#00A572', onSecondaryContainer: '#00311F',
    tertiary: '#FFB95F', onTertiary: '#472A00', tertiaryContainer: '#CA8100', onTertiaryContainer: '#3E2400',
    error: '#FFB4AB', onError: '#690005', errorContainer: '#93000A', onErrorContainer: '#FFDAD6',
    inverseSurface: '#DAE2FD', inverseOnSurface: '#283044', inversePrimary: '#006A61', scrim: 'rgba(2,6,23,0.60)',
    money: { positive: '#4EDEA3', negative: '#FFB4AB', neutral: '#DAE2FD', pending: '#FFB95F', settled: '#6BD8CB' },
  },
  light: {
    background: '#F8FAFC', surface: '#F8FAFC', surfaceDim: '#F8FAFC', surfaceBright: '#FFFFFF',
    surfaceContainerLowest: '#FFFFFF', surfaceContainerLow: '#FFFFFF', surfaceContainer: '#FFFFFF',
    surfaceContainerHigh: '#F1F5F9', surfaceContainerHighest: '#E2E8F0', surfaceVariant: '#E2E8F0',
    onSurface: '#0F172A', onSurfaceVariant: '#475569', outline: '#5B6B7F', outlineVariant: '#E2E8F0',
    primary: '#006A61', onPrimary: '#FFFFFF', primaryContainer: '#89F5E7', onPrimaryContainer: '#00201D',
    secondary: '#006C49', onSecondary: '#FFFFFF', secondaryContainer: '#6FFBBE', onSecondaryContainer: '#002113',
    tertiary: '#855300', onTertiary: '#FFFFFF', tertiaryContainer: '#FFDDB8', onTertiaryContainer: '#2A1700',
    error: '#BA1A1A', onError: '#FFFFFF', errorContainer: '#FFDAD6', onErrorContainer: '#93000A',
    inverseSurface: '#283044', inverseOnSurface: '#DAE2FD', inversePrimary: '#6BD8CB', scrim: 'rgba(2,6,23,0.40)',
    money: { positive: '#006C49', negative: '#BA1A1A', neutral: '#0F172A', pending: '#855300', settled: '#006A61' },
  },
};

/** Badge background = semantic color at 15% alpha over the parent container. */
export const badgeTintAlpha = 0.15;

type TextToken = { fontFamily: string; fontSize: number; lineHeight: number; letterSpacing?: number;
  textTransform?: 'uppercase'; fontVariant?: ['tabular-nums'] };
const mono = { fontVariant: ['tabular-nums'] as ['tabular-nums'] };

export const typography = {
  displayLg:       { fontFamily: 'SpaceGrotesk-Bold',     fontSize: 36, lineHeight: 44, letterSpacing: -1.08 },
  displayLgMobile: { fontFamily: 'SpaceGrotesk-Bold',     fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  headlineMd:      { fontFamily: 'SpaceGrotesk-SemiBold', fontSize: 24, lineHeight: 32, letterSpacing: -0.48 },
  headlineSm:      { fontFamily: 'SpaceGrotesk-SemiBold', fontSize: 18, lineHeight: 26, letterSpacing: -0.18 },
  bodyLg:          { fontFamily: 'Geist-Regular',  fontSize: 16, lineHeight: 24 },
  titleItem:       { fontFamily: 'Geist-Medium',   fontSize: 16, lineHeight: 24 },
  bodyMd:          { fontFamily: 'Geist-Regular',  fontSize: 14, lineHeight: 20 },
  bodyMdStrong:    { fontFamily: 'Geist-SemiBold', fontSize: 14, lineHeight: 20 },
  bodySm:          { fontFamily: 'Geist-Regular',  fontSize: 12, lineHeight: 16 },
  caption:         { fontFamily: 'Geist-Medium',   fontSize: 11, lineHeight: 14 },
  numeralLg:  { fontFamily: 'JetBrainsMono-Bold',     fontSize: 32, lineHeight: 38, letterSpacing: -1.28, ...mono },
  numeralMd:  { fontFamily: 'JetBrainsMono-SemiBold', fontSize: 20, lineHeight: 26, letterSpacing: -0.40, ...mono },
  numeralSm:  { fontFamily: 'JetBrainsMono-Medium',   fontSize: 14, lineHeight: 18, letterSpacing: -0.14, ...mono },
  labelBadge: { fontFamily: 'JetBrainsMono-SemiBold', fontSize: 11, lineHeight: 14, letterSpacing: 0.66,
                textTransform: 'uppercase' as const },
} satisfies Record<string, TextToken>;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32 } as const;
export const layout = { screenMargin: 16, screenMarginTablet: 24, twoPaneMinWidth: 600,
  appBarHeight: 64, tabBarHeight: 64, minTouchTarget: 48, buttonHeight: 48 } as const;
export const radius = { xxs: 2, xs: 4, md: 8, lg: 12, full: 9999 } as const;
export const iconSize = { sm: 16, md: 20, lg: 24 } as const;

// Each level holds both values; apply ONE via shadow(level): boxShadow on API 28+, elevation below 28 (§4.1). Never both.
export const elevation = {
  card:    { boxShadow: '0 1px 2px rgba(0,0,0,0.05)',   elevation: 1 },
  appBar:  { boxShadow: '0 1px 8px rgba(0,0,0,0.25)',   elevation: 4 },
  tabBar:  { boxShadow: '0 -1px 12px rgba(0,0,0,0.35)', elevation: 8 },
  sheet:   { boxShadow: '0 -4px 16px rgba(2,6,23,0.40)', elevation: 12 },
  fabGlow: { boxShadow: '0 4px 16px rgba(107,216,203,0.35)', elevation: 6 },
} as const;

export const motion = {
  duration: { fast: 150, base: 200, slow: 300, pulse: 2000 },
  easing: [0.4, 0, 0.2, 1] as const, // feed to Easing.bezier(...)
  pressScale: { tile: 0.97, icon: 0.95 },
  reduced: { duration: 0, pressOpacity: 0.7, loops: false },
} as const;
```

**Theme selection:** follow `useColorScheme()` by default. The user override (System / Light / Dark) in Settings is **pending HO-0010** (PM decides v1.0 scope); until then build it behind the `prefs.theme` row, which hides cleanly. Never mix the two schemes on one screen. The settlements-light mockup's dark header and nav are an artefact of the export, not a design intent.

---

## 7. Acceptance for Mobile (UX will design-review against this)

- [ ] Every color in the UI comes from `colors[scheme]`. No raw hex in components.
- [ ] Both schemes render every v1.0 screen. Screenshot both for the review.
- [ ] Every money amount uses a `numeral*` token, carries its currency code or symbol, has a text sign, and has an a11y label in words.
- [ ] Status chips use text plus an icon, never color alone.
- [ ] All targets are ≥48dp (check with the Android Accessibility Scanner).
- [ ] Font scale at 200% has no clipped or ellipsized money.
- [ ] Reduced motion on: no scale or pulse, durations 0.
- [ ] OFL license texts are present in the OSS notices.
