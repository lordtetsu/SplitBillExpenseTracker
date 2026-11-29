import React from 'react';
import {ActivityIndicator, Pressable, StyleSheet, View} from 'react-native';
import {useI18n} from '../i18n';
import {layout, motion, radius, space, useReducedMotion, useTheme} from '../theme';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

export type ButtonVariant = 'primary' | 'tonal' | 'outline' | 'destructive' | 'destructiveOutline' | 'text';

interface Props {
  label: string;
  onPress: () => void;
  testID: string;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  /** Shown while loading instead of common.saving (e.g. state.dbKey.retrying). */
  loadingLabel?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

/** COMPONENTS #17. 48dp tall, loading announces common.saving. */
export function Button({
  label,
  onPress,
  testID,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  loadingLabel,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const {colors} = useTheme();
  const {t} = useI18n();
  const reduced = useReducedMotion();
  const palette = {
    primary: {bg: colors.primary, fg: colors.onPrimary, border: undefined},
    tonal: {bg: colors.surfaceContainerHigh, fg: colors.primary, border: undefined},
    outline: {bg: 'transparent', fg: colors.primary, border: colors.outline},
    destructive: {bg: colors.errorContainer, fg: colors.onErrorContainer, border: undefined},
    // UX-005 F10: a destructive action that must not compete with the primary one.
    destructiveOutline: {bg: 'transparent', fg: colors.error, border: colors.error},
    text: {bg: 'transparent', fg: colors.primary, border: undefined},
  }[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={loading ? loadingLabel ?? t('common.saving') : accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{disabled: inactive, busy: loading}}
      style={({pressed}) => [
        styles.base,
        {backgroundColor: palette.bg},
        palette.border ? {borderColor: palette.border, borderWidth: 1} : null,
        inactive ? styles.disabled : null,
        pressed && !reduced ? {transform: [{scale: motion.pressScale.tile}]} : null,
        pressed && reduced ? {opacity: motion.reduced.pressOpacity} : null,
      ]}>
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={palette.fg} />
        ) : icon ? (
          <Icon name={icon} color={palette.fg} />
        ) : null}
        <AppText variant="bodyMdStrong" style={{color: palette.fg}}>
          {loading ? loadingLabel ?? t('common.saving') : label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.buttonHeight,
    minWidth: layout.minTouchTarget,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    justifyContent: 'center',
  },
  row: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm},
  disabled: {opacity: 0.38},
});
