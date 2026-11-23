// Design tokens, 1:1 from DESIGN/specs/TOKENS.md v1.1 (§1, §2.3, §3, §4). Change the spec first.
export type ColorScheme = 'light' | 'dark';

export interface ColorRoles {
  background: string;
  surface: string;
  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceVariant: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
  scrim: string;
  money: {positive: string; negative: string; neutral: string; pending: string; settled: string};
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
    money: {positive: '#4EDEA3', negative: '#FFB4AB', neutral: '#DAE2FD', pending: '#FFB95F', settled: '#6BD8CB'},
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
    money: {positive: '#006C49', negative: '#BA1A1A', neutral: '#0F172A', pending: '#855300', settled: '#006A61'},
  },
};

/** Badge background = semantic color at 15% alpha over the parent container (§1.3). */
export const badgeTintAlpha = 0.15;

/** '#RRGGBB' + alpha -> '#RRGGBBAA'. */
export function withAlpha(hex: string, alpha: number): string {
  return hex + Math.round(alpha * 255).toString(16).padStart(2, '0').toUpperCase();
}

type TextToken = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
  textTransform?: 'uppercase';
  fontVariant?: ['tabular-nums'];
};
const mono = {fontVariant: ['tabular-nums'] as ['tabular-nums']};

// One family per weight; never set fontWeight with these (§2.2 step 3).
export const typography = {
  displayLg: {fontFamily: 'SpaceGrotesk-Bold', fontSize: 36, lineHeight: 44, letterSpacing: -1.08},
  displayLgMobile: {fontFamily: 'SpaceGrotesk-Bold', fontSize: 28, lineHeight: 34, letterSpacing: -0.56},
  headlineMd: {fontFamily: 'SpaceGrotesk-SemiBold', fontSize: 24, lineHeight: 32, letterSpacing: -0.48},
  headlineSm: {fontFamily: 'SpaceGrotesk-SemiBold', fontSize: 18, lineHeight: 26, letterSpacing: -0.18},
  bodyLg: {fontFamily: 'Geist-Regular', fontSize: 16, lineHeight: 24},
  titleItem: {fontFamily: 'Geist-Medium', fontSize: 16, lineHeight: 24},
  bodyMd: {fontFamily: 'Geist-Regular', fontSize: 14, lineHeight: 20},
  bodyMdStrong: {fontFamily: 'Geist-SemiBold', fontSize: 14, lineHeight: 20},
  bodySm: {fontFamily: 'Geist-Regular', fontSize: 12, lineHeight: 16},
  caption: {fontFamily: 'Geist-Medium', fontSize: 11, lineHeight: 14},
  numeralLg: {fontFamily: 'JetBrainsMono-Bold', fontSize: 32, lineHeight: 38, letterSpacing: -1.28, ...mono},
  numeralMd: {fontFamily: 'JetBrainsMono-SemiBold', fontSize: 20, lineHeight: 26, letterSpacing: -0.4, ...mono},
  numeralSm: {fontFamily: 'JetBrainsMono-Medium', fontSize: 14, lineHeight: 18, letterSpacing: -0.14, ...mono},
  labelBadge: {
    fontFamily: 'JetBrainsMono-SemiBold',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.66,
    textTransform: 'uppercase' as const,
  },
} satisfies Record<string, TextToken>;
export type TypographyToken = keyof typeof typography;

export const iconFontFamily = 'MaterialSymbolsOutlined';

export const space = {xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32} as const;
export const layout = {
  screenMargin: 16,
  screenMarginTablet: 24,
  twoPaneMinWidth: 600,
  appBarHeight: 64,
  tabBarHeight: 64,
  minTouchTarget: 48,
  buttonHeight: 48,
  /** COMPONENTS L1–L4: at or above this font scale, layouts switch (icon-only tabs, stacked rows). */
  largeTextScale: 1.3,
} as const;
export const radius = {xxs: 2, xs: 4, md: 8, lg: 12, full: 9999} as const;
export const iconSize = {sm: 16, md: 20, lg: 24} as const;

// Each level holds both values; apply ONE via shadow(level) (§4.1). Components never read this directly.
export const elevation = {
  card: {boxShadow: '0 1px 2px rgba(0,0,0,0.05)', boxShadowLight: '0 1px 2px rgba(0,0,0,0.05)', elevation: 1},
  appBar: {boxShadow: '0 1px 8px rgba(0,0,0,0.25)', boxShadowLight: '0 1px 8px rgba(15,23,42,0.08)', elevation: 4},
  tabBar: {boxShadow: '0 -1px 12px rgba(0,0,0,0.35)', boxShadowLight: '0 -1px 12px rgba(15,23,42,0.10)', elevation: 8},
  sheet: {boxShadow: '0 -4px 16px rgba(2,6,23,0.40)', boxShadowLight: '0 -4px 16px rgba(2,6,23,0.16)', elevation: 12},
  fabGlow: {boxShadow: '0 4px 16px rgba(107,216,203,0.35)', boxShadowLight: '0 4px 16px rgba(0,106,97,0.20)', elevation: 6},
} as const;
export type ElevationLevel = keyof typeof elevation;

export const motion = {
  duration: {fast: 150, base: 200, slow: 300, pulse: 2000},
  easing: [0.4, 0, 0.2, 1] as const, // feed to Easing.bezier(...)
  pressScale: {tile: 0.97, icon: 0.95},
  reduced: {duration: 0, pressOpacity: 0.7, loops: false},
} as const;
