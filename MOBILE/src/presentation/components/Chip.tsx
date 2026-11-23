import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {badgeTintAlpha, layout, radius, space, typography, useTheme, withAlpha} from '../theme';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

export type ChipTone = 'positive' | 'negative' | 'pending' | 'settled' | 'neutral' | 'localOnly';

interface Props {
  label: string;
  /** Required: status is never color-only (TOKENS §1.3). */
  icon: IconName;
  testID: string;
  tone?: ChipTone;
  onPress?: () => void;
  accessibilityLabel?: string;
}

/** StatusBadge / Chip (COMPONENTS #4): 15% tint, labelBadge, text + icon. Tappable chips get a 48dp hit area. */
export function Chip({label, icon, testID, tone = 'neutral', onPress, accessibilityLabel}: Props) {
  const {colors} = useTheme();
  const fg =
    tone === 'localOnly' ? colors.onSurfaceVariant : tone === 'neutral' ? colors.onSurface : colors.money[tone];
  const bg = tone === 'localOnly' ? colors.surfaceContainerHighest : withAlpha(fg, badgeTintAlpha);
  const badge = (
    <View style={[styles.badge, {backgroundColor: bg}]}>
      <Icon name={icon} size={typography.labelBadge.lineHeight} color={fg} />
      <AppText variant="labelBadge" style={{color: fg}}>
        {label}
      </AppText>
    </View>
  );
  if (!onPress) {
    return (
      <View testID={testID} accessible accessibilityLabel={accessibilityLabel ?? label}>
        {badge}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={styles.hit}>
      {badge}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.xs,
    borderRadius: radius.xs,
    paddingVertical: space.xs,
    paddingHorizontal: space.sm,
  },
  hit: {minHeight: layout.minTouchTarget, minWidth: layout.minTouchTarget, justifyContent: 'center'},
});
