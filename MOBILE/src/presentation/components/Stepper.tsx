import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {useI18n} from '../i18n';
import {layout, radius, space, useTheme} from '../theme';
import {AppText} from './AppText';

interface Props {
  labels: readonly string[];
  current: number;
  onStepPress?: (index: number) => void;
}

/** COMPONENTS #37: done = tappable, current, upcoming = disabled. testIDs `stepper-step-<i>`. */
export function Stepper({labels, current, onStepPress}: Props) {
  const {colors} = useTheme();
  const {t} = useI18n();
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {labels.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const fg = active || done ? colors.primary : colors.onSurfaceVariant;
        return (
          <Pressable
            key={label}
            testID={`stepper-step-${i}`}
            accessibilityRole="tab"
            accessibilityLabel={`${t('onboarding.step', {current: i + 1, total: labels.length})}, ${label}`}
            accessibilityState={{selected: active, disabled: !done}}
            disabled={!done || !onStepPress}
            onPress={() => onStepPress?.(i)}
            style={styles.step}>
            <View style={[styles.dot, {borderColor: fg}, active ? {backgroundColor: colors.primary} : null]}>
              <AppText variant="labelBadge" style={{color: active ? colors.onPrimary : fg}}>
                {String(i + 1)}
              </AppText>
            </View>
            <AppText variant="bodySm" style={{color: fg}}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingHorizontal: space.lg},
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
