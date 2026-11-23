import {Platform, ViewStyle} from 'react-native';
import {ElevationLevel, elevation} from './tokens';

/** TOKENS §4.1: boxShadow on API 28+ (and iOS), elevation below 28. Never both on one view. */
export function shadow(
  level: ElevationLevel,
  os: string = Platform.OS,
  version: number | string = Platform.Version,
): ViewStyle {
  const token = elevation[level];
  return os === 'android' && Number(version) < 28
    ? {elevation: token.elevation}
    : {boxShadow: token.boxShadow};
}
