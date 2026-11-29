import React from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import {layout, radius, space, typography, useTheme} from '../theme';
import {AppText} from './AppText';
import {Icon} from './Icon';

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  /** `<screen>-field-<name>`; the error gets `-error`. */
  testID: string;
  error?: string;
  hint?: string;
  multiline?: boolean;
  placeholder?: string;
  keyboardType?: 'default' | 'numbers-and-punctuation';
  autoFocus?: boolean;
  /** Lets a form move focus here when this is the first invalid field. */
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
}

/** Labelled text field (COMPONENTS #37) with an announced error line under it. */
export function TextField({label, value, onChangeText, testID, error, hint, multiline, placeholder, keyboardType, autoFocus, ref}: FieldProps) {
  const {colors} = useTheme();
  return (
    <View style={styles.wrap}>
      <AppText variant="bodySm" color="onSurfaceVariant">
        {label}
      </AppText>
      <TextInput
        ref={ref}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={colors.onSurfaceVariant}
        keyboardType={keyboardType}
        autoFocus={autoFocus}
        autoCorrect={false}
        accessibilityLabel={label}
        accessibilityHint={hint}
        style={[
          styles.input,
          typography.bodyLg,
          {color: colors.onSurface, borderColor: error ? colors.error : colors.outline},
        ]}
      />
      {hint ? (
        <AppText variant="caption" color="onSurfaceVariant">
          {hint}
        </AppText>
      ) : null}
      {error ? <FieldError testID={`${testID}-error`} message={error} /> : null}
    </View>
  );
}

export function FieldError({testID, message}: {testID: string; message: string}) {
  const {colors} = useTheme();
  return (
    <View style={styles.error} testID={testID} accessibilityLiveRegion="polite">
      <Icon name="error" size={16} color={colors.error} />
      <AppText variant="bodySm" color="error" style={styles.flex}>
        {message}
      </AppText>
    </View>
  );
}

export interface Choice<T> {
  value: T;
  label: string;
  testID: string;
}

/** SegmentedControl (#15) / choice chips: radio semantics, selection is shown by text weight + fill. */
export function Choices<T>({options, selected, onSelect, wrap}: {options: readonly Choice<T>[]; selected: T | readonly T[]; onSelect: (v: T) => void; wrap?: boolean}) {
  const {colors} = useTheme();
  const isOn = (v: T) => (Array.isArray(selected) ? selected.includes(v) : selected === v);
  return (
    <View style={[styles.choices, wrap && styles.wrapRow]} accessibilityRole="radiogroup">
      {options.map(o => {
        const on = isOn(o.value);
        return (
          <Pressable
            key={o.testID}
            testID={o.testID}
            onPress={() => onSelect(o.value)}
            accessibilityRole={Array.isArray(selected) ? 'checkbox' : 'radio'}
            accessibilityState={Array.isArray(selected) ? {checked: on} : {selected: on}}
            style={[
              styles.choice,
              {borderColor: on ? colors.primary : colors.outline, backgroundColor: on ? colors.primaryContainer : colors.surface},
            ]}>
            {on ? <Icon name="check" size={16} color={colors.onPrimaryContainer} /> : null}
            <AppText variant={on ? 'bodyMdStrong' : 'bodyMd'} color={on ? 'onPrimaryContainer' : 'onSurface'}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {gap: space.xs},
  input: {minHeight: layout.minTouchTarget, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md},
  error: {flexDirection: 'row', alignItems: 'center', gap: space.xs},
  flex: {flex: 1},
  choices: {flexDirection: 'row', gap: space.sm},
  wrapRow: {flexWrap: 'wrap'},
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: space.md,
    borderWidth: 1,
    borderRadius: radius.full,
  },
});
