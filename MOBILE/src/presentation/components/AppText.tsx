import React from 'react';
import {Text, TextProps} from 'react-native';
import {ColorRoles, TypographyToken, typography, useTheme} from '../theme';

type ColorRole = Exclude<keyof ColorRoles, 'money'>;

interface Props extends TextProps {
  variant?: TypographyToken;
  color?: ColorRole;
  ref?: React.Ref<React.ComponentRef<typeof Text>>;
}

/** Text with a typography token and a color role. Font scaling stays on (TOKENS §2.3). */
export function AppText({variant = 'bodyMd', color = 'onSurface', style, ...rest}: Props) {
  const {colors} = useTheme();
  return <Text {...rest} style={[typography[variant], {color: colors[color]}, style]} />;
}
