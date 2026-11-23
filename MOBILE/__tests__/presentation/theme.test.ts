import {
  badgeTintAlpha,
  colors,
  elevation,
  iconSize,
  layout,
  motion,
  radius,
  shadow,
  space,
  typography,
  withAlpha,
} from '../../src/presentation/theme';

describe('theme tokens (TOKENS.md v1.1)', () => {
  test('token values snapshot', () => {
    // Values only; no UI tree, no user data.
    expect({colors, badgeTintAlpha, typography, space, layout, radius, iconSize, elevation, motion}).toMatchSnapshot();
  });

  test('spot checks against the spec tables', () => {
    expect(colors.dark.primary).toBe('#6BD8CB');
    expect(colors.light.primary).toBe('#006A61');
    expect(colors.light.money.negative).toBe('#BA1A1A');
    expect(colors.dark.money.pending).toBe('#FFB95F');
    expect(typography.numeralLg).toMatchObject({fontFamily: 'JetBrainsMono-Bold', fontSize: 32, lineHeight: 38});
  });

  test('light and dark define the same roles', () => {
    expect(Object.keys(colors.light).sort()).toEqual(Object.keys(colors.dark).sort());
    expect(Object.keys(colors.light.money).sort()).toEqual(Object.keys(colors.dark.money).sort());
  });

  test('no typography token sets fontWeight (one family per weight, §2.2)', () => {
    for (const token of Object.values(typography)) {
      expect(token).not.toHaveProperty('fontWeight');
    }
  });

  test('every numeral token uses tabular numerals', () => {
    for (const name of ['numeralLg', 'numeralMd', 'numeralSm'] as const) {
      expect(typography[name].fontVariant).toEqual(['tabular-nums']);
    }
  });

  test('withAlpha builds the 15% badge tint', () => {
    expect(withAlpha('#4EDEA3', badgeTintAlpha)).toBe('#4EDEA326');
  });
});

describe('shadow(level) (§4.1: never both)', () => {
  test('API < 28 uses elevation only', () => {
    expect(shadow('card', 'android', 27)).toEqual({elevation: 1});
    expect(shadow('sheet', 'android', 24)).toEqual({elevation: 12});
  });

  test('API >= 28 and iOS use boxShadow only', () => {
    expect(shadow('card', 'android', 28)).toEqual({boxShadow: '0 1px 2px rgba(0,0,0,0.05)'});
    expect(shadow('fabGlow', 'ios', '18.0', 'dark')).toEqual({boxShadow: '0 4px 16px rgba(107,216,203,0.35)'});
  });

  test('light scheme uses the lighter v1.2 values (UX-005 F12)', () => {
    expect(shadow('appBar', 'android', 36, 'light')).toEqual({boxShadow: '0 1px 8px rgba(15,23,42,0.08)'});
    expect(shadow('sheet', 'android', 36, 'light')).toEqual({boxShadow: '0 -4px 16px rgba(2,6,23,0.16)'});
    expect(shadow('sheet', 'android', 36, 'dark')).toEqual({boxShadow: '0 -4px 16px rgba(2,6,23,0.40)'});
  });
});
