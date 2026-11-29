import React from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import {layout, radius, space, typography, useTheme} from '../theme';
import {AppText} from './AppText';
import {Icon} from './Icon';

interface Props {
  /** Visible label; must include the currency code (COMPONENTS #38). */
  label: string;
  currencyCode: string;
  value: string;
  onChangeText: (text: string) => void;
  /** Field testID, `<screen>-field-<name>`; the error gets `-error`. */
  testID: string;
  onCurrencyPress?: () => void;
  currencyAccessibilityLabel?: string;
  /** Defaults to `<testID>-currency`. */
  currencyTestID?: string;
  /** Parse preview from the domain parser, announced politely. */
  preview?: string;
  previewTestID?: string;
  error?: string;
  disabled?: boolean;
  /** Lets a form move focus here when this is the first invalid field. */
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
}

/** Shell only: parsing and validation belong to domain parseAmount via the view-model (MO-014). */
export function MoneyInput({
  label,
  currencyCode,
  value,
  onChangeText,
  testID,
  onCurrencyPress,
  currencyAccessibilityLabel,
  currencyTestID,
  preview,
  previewTestID,
  error,
  disabled = false,
  ref,
}: Props) {
  const {colors} = useTheme();
  return (
    <View style={styles.wrap}>
      <AppText variant="bodySm" color="onSurfaceVariant">
        {label}
      </AppText>
      <View
        style={[
          styles.row,
          {borderColor: error ? colors.error : colors.outline, backgroundColor: colors.surfaceContainerHigh},
        ]}>
        <Pressable
          testID={currencyTestID ?? `${testID}-currency`}
          onPress={onCurrencyPress}
          disabled={disabled || !onCurrencyPress}
          accessibilityRole="button"
          accessibilityLabel={currencyAccessibilityLabel ?? currencyCode}
          accessibilityState={{disabled: disabled || !onCurrencyPress}}
          style={styles.currency}>
          <AppText variant="numeralSm">{currencyCode}</AppText>
          {onCurrencyPress ? <Icon name="arrow_drop_down" color={colors.onSurfaceVariant} /> : null}
        </Pressable>
        <TextInput
          ref={ref}
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          editable={!disabled}
          keyboardType="decimal-pad"
          accessibilityLabel={label}
          style={[styles.input, typography.numeralMd, {color: colors.onSurface}]}
        />
      </View>
      {preview ? (
        <AppText testID={previewTestID} variant="caption" color="onSurfaceVariant" accessibilityLiveRegion="polite">
          {preview}
        </AppText>
      ) : null}
      {error ? (
        <View style={styles.error} testID={`${testID}-error`} accessibilityLiveRegion="polite">
          <Icon name="error" size={16} color={colors.error} />
          <AppText variant="bodySm" color="error">
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {gap: space.xs},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: layout.minTouchTarget,
  },
  currency: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: space.md,
  },
  input: {flex: 1, paddingHorizontal: space.md},
  error: {flexDirection: 'row', alignItems: 'center', gap: space.xs},
});
