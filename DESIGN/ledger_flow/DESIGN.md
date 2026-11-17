---
name: Ledger Flow
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#bcc9c6'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#879391'
  outline-variant: '#3d4947'
  surface-tint: '#6bd8cb'
  primary: '#6bd8cb'
  on-primary: '#003732'
  primary-container: '#29a195'
  on-primary-container: '#00302b'
  inverse-primary: '#006a61'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#ffb95f'
  on-tertiary: '#472a00'
  tertiary-container: '#ca8100'
  on-tertiary-container: '#3e2400'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  display-lg:
    fontFamily: Space Grotesk
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.03em
  display-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Space Grotesk
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  currency-numeral-lg:
    fontFamily: JetBrains Mono
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.04em
  currency-numeral-md:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.02em
  currency-numeral-sm:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: -0.01em
  label-badge:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.06em
  caption:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1rem
  margin-tablet: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
  space-2xl: 2rem
---

## Brand & Style

This design system delivers a high-precision, utilitarian FinTech experience tailored for mobile group expense splitting and personal asset tracking. Built on an offline-first architecture, the interface prioritizes immediate clarity, trust, and absolute mathematical legibility. 

The aesthetic is Modern Functionalist: clean planar surfaces, deliberate information density, crisp hairline data grids, and zero decorative fluff. It eliminates cognitive friction during shared group payments, currency conversions, and debt settlement. The visual tone feels like a contemporary mechanical watch or an ultra-refined ledger: dependable, instantaneous, balanced, and composed.

## Colors

The palette balances clinical precision with reassuring financial vibrancy:

- **Primary (`#0D9488` / Deep Teal):** Communicates institutional reliability, primary actions, and confirmed settlements.
- **Secondary (`#10B981` / Emerald):** Signals positive financial health, positive net balances ("you are owed"), and completed synchronizations.
- **Tertiary (`#F59E0B` / Amber):** Highlights pending FX recalculations, split discrepancies, and partial settlements.
- **Destructive / Debt (`#EF4444` / Crimson):** Reserved strictly for negative net balance ("you owe"), overdue payables, and conflict alerts.
- **Neutral Palette (`#0F172A` Slate Family):** 
  - Canvas Base: `#020617` (Dark), `#F8FAFC` (Light)
  - Surface Levels: `#0F172A` (Surface), `#1E293B` (Elevated Surface), `#334155` (Border/Subtle)
  - Text Hierarchy: `#F8FAFC` (High-contrast primary), `#94A3B8` (Secondary metadata), `#64748B` (Muted caption)

All status treatments (Offline/Local Only, Synced, Pending FX, Unpaid, Partially Paid, Paid) must pair semantic colors with a high-contrast container tint (12% opacity) and solid text to ensure accessibility standards (WCAG AAA for small figures) across both color schemes.

## Typography

Typography establishes an uncompromising hierarchy between mathematical data and relational context:

- **Space Grotesk** grounds titles, group totals, and major views with modern structural authority.
- **Geist** manages descriptions, user names, contextual split notes, and interactive labels with neutral clarity and compact horizontal tracking.
- **JetBrains Mono** is mandatory for all monetary figures, FX rates, timestamps, and system status tags. Monospaced tabular alignment guarantees numbers do not jitter during live splits, calculations, or ticker updates.

Uppercase transformations are strictly applied to `label-badge` tokens for maximum scan speed on mobile screens.

## Layout & Spacing

The layout runs on a compact 4px mathematical baseline system designed for high data density without crowding:

- **Mobile Viewport (Primary):** Employs a single-column fluid layout bounded by `margin` (16px) and `gutter` (16px). All touch targets adhere to a minimum 48px square area.
- **Large Mobile & Tablet Fold:** Adopts a two-pane split (e.g., Master Group Ledger on the left, Breakdown & Settlement panel on the right) when screen width exceeds 600px.
- **Vertical Rhythm:** Components stack using `space-sm` (8px) for tightly coupled items (such as payers within a single bill), `space-md` (12px) for itemized line items, and `space-xl` (24px) between structural sections.
- **Dynamic Insets:** Native system safe areas (iOS home indicator and Dynamic Island / Android navigation pill) use hardware-bound padding plus `space-sm`.

## Elevation & Depth

Visual hierarchy rejects exaggerated, fuzzy drop shadows in favor of **Tonal Layering** combined with **Low-Contrast Precision Hairlines**:

- **Layer 0 (Canvas Base):** Deepest background level (`#020617` Dark / `#F8FAFC` Light).
- **Layer 1 (Card & Section Containers):** Tinted slate surface (`#0F172A` Dark / `#FFFFFF` Light) framed by a 1px border (`#1E293B` Dark / `#E2E8F0` Light).
- **Layer 2 (Modals, Bottom Sheets & Popovers):** Elevated surface (`#1E293B` Dark / `#FFFFFF` Light) with an ambient 16px blur directional shadow tinted to Slate (`rgba(2, 6, 23, 0.4)`), bordered by a 1px solid stroke at 15% white opacity.
- **Offline / Sync Banners:** Positioned as sticky top-rail planar indicators using high-contrast solid backgrounds with zero elevation blur, anchoring users in real-time system state.

## Shapes

The design system employs **Soft** curvature (`roundedness: 1`), keeping corner radii concise and disciplined (4px for badges and micro-inputs, 8px for cards and primary buttons, 12px for modal bottom sheets). 

This restrained corner geometry mimics physical transaction slips, financial cards, and balance sheets, conveying utilitarian precision and avoiding playful or bubbly silhouettes.

## Components

### Buttons
- **Primary:** Background `#0D9488`, foreground `#FFFFFF`, height 48px, radius 8px, font Geist 14px Semibold. Active state drops brightness by 10%.
- **Secondary / Outline:** 1px hairline border (`#334155`), transparent fill, foreground `#F8FAFC`.
- **Destructive:** Background `rgba(239, 68, 68, 0.12)`, foreground `#EF4444`, 1px border `rgba(239, 68, 68, 0.3)`.

### Status Badges
Status indicators must always use `label-badge` (JetBrains Mono 11px uppercase), radius 4px, 4px vertical / 8px horizontal padding:
- **Local Only:** Background `#334155` (Slate), Text `#94A3B8`, Icon: subtle outline disk.
- **Synced:** Background `rgba(16, 185, 129, 0.15)`, Text `#10B981`, Icon: checkmark.
- **Pending FX:** Background `rgba(245, 158, 11, 0.15)`, Text `#F59E0B`, Icon: exchange glyph.
- **Unpaid:** Background `rgba(239, 68, 68, 0.15)`, Text `#EF4444`.
- **Partially Paid:** Background `rgba(245, 158, 11, 0.15)`, Text `#FBBF24`.
- **Paid:** Background `rgba(13, 148, 136, 0.15)`, Text `#2DD4BF`.

### Expense Cards & Transaction Tiles
- **Structure:** Flat cards with 1px border. Left side features categorical glyph or user avatar (28px square, 4px radius). Center contains title (Geist Medium) and metadata pill (Local/Synced). Right side displays mono numeral: Emerald for credit ("+ $42.50"), Crimson for debt ("- $18.20").
- **Swipe Actions:** Haptic swipe-to-settle revealing teal action zone, or swipe-to-split revealing slate tool drawer.

### Input Fields & Split Sliders
- **Monetary Inputs:** JetBrains Mono 32px display font, left-aligned currency prefix (`$`, `€`, `£`, `¥`). Transparent background with persistent bottom border (2px `#0D9488` when active, 1px `#334155` when dormant).
- **Proportional Split Sliders:** 4px tall tracks with sharp 16px square indicator handles showing exact real-time percentages.

### Split Summary Bar
- Bottom sticky bar pinned above the navigation bar displaying net group position with two-tone segmented bars (Teal = settled, Amber = pending, Red = outstanding balance).