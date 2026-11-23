import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {layout, space, useLargeText, useTheme} from '../theme';
import {AppText} from './AppText';
import {Icon, IconName} from './Icon';

interface Props {
  title: string;
  testID: string;
  subtitle?: string;
  /** Value shown at the end (text) or any node (badge, MoneyText). */
  trailing?: React.ReactNode;
  icon?: IconName;
  onPress?: () => void;
  chevron?: boolean;
  destructive?: boolean;
  accessibilityLabel?: string;
  /** Picker rows: exposes accessibilityState.selected and a check mark. */
  selected?: boolean;
  /** For moving accessibility focus to the row (e.g. after a validation error). */
  ref?: React.Ref<React.ComponentRef<typeof View>>;
}

/** SettingsRow / generic list row (COMPONENTS #27). One focus stop, ≥48dp. */
export function ListRow({title, testID, subtitle, trailing, icon, onPress, chevron, destructive, accessibilityLabel, selected, ref}: Props) {
  const {colors} = useTheme();
  // COMPONENTS L3: at large text the trailing value moves under the subtitle, start-aligned.
  const stacked = useLargeText();
  const end =
    typeof trailing === 'string' ? (
      <AppText variant="bodyMd" color="onSurfaceVariant">
        {trailing}
      </AppText>
    ) : (
      trailing
    );
  const body = (
    <>
      {icon ? <Icon name={icon} color={destructive ? colors.error : colors.onSurfaceVariant} /> : null}
      <View style={styles.text}>
        <AppText variant="bodyMd" color={destructive ? 'error' : 'onSurface'}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="onSurfaceVariant">
            {subtitle}
          </AppText>
        ) : null}
        {stacked ? end : null}
      </View>
      {stacked ? null : end}
      {selected ? <Icon name="check" color={colors.primary} /> : null}
      {chevron ? <Icon name="chevron_right" color={colors.onSurfaceVariant} /> : null}
    </>
  );
  if (!onPress) {
    return (
      <View ref={ref} testID={testID} accessible accessibilityLabel={accessibilityLabel} style={styles.row}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      ref={ref}
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : {selected}}
      style={({pressed}) => [styles.row, pressed ? {backgroundColor: colors.surfaceContainerHigh} : null]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.md,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  text: {flexGrow: 1, flexShrink: 1, gap: 2},
});
