import {Appearance, Platform, ViewStyle} from 'react-native';
import {ColorScheme, ElevationLevel, elevation} from './tokens';

/**
 * TOKENS §4.1: boxShadow on API 28+ (and iOS), elevation below 28. Never both on one view.
 * Light scheme uses the v1.2 light values; the scheme is read at render, like useTheme.
 */
export function shadow(
  level: ElevationLevel,
  os: string = Platform.OS,
  version: number | string = Platform.Version,
  scheme: ColorScheme = Appearance.getColorScheme() === 'dark' ? 'dark' : 'light',
): ViewStyle {
  const token = elevation[level];
  return os === 'android' && Number(version) < 28
    ? {elevation: token.elevation}
    : {boxShadow: scheme === 'dark' ? token.boxShadow : token.boxShadowLight};
}
