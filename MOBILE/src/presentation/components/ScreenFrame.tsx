import React from 'react';
import {Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useI18n} from '../i18n';
import {layout, radius, shadow, space, useLargeText, useTheme} from '../theme';
import {AppText} from './AppText';
import {Chip} from './Chip';
import {Icon} from './Icon';

interface Props {
  /** Screen root testID, `<screen>-screen`. */
  testID: string;
  title: string;
  children: React.ReactNode;
  onBack?: () => void;
  /** Modal pickers: a start `close` IconButton (label common.close) instead of back (UX-005 F8). */
  close?: {testID: string; onPress: () => void};
  /** Shows the `privacy.localOnly.chip` (opens the R8 sheet, MO-013). */
  onLocalOnlyPress?: () => void;
  /** StickyBottomActionBar content (COMPONENTS #26); sits last in focus order. */
  footer?: React.ReactNode;
}

/** AppBar (#1) + scroll content + optional sticky action bar. */
export function ScreenFrame({testID, title, children, onBack, close, onLocalOnlyPress, footer}: Props) {
  const {colors} = useTheme();
  const {t} = useI18n();
  const large = useLargeText();
  const insets = useSafeAreaInsets();
  return (
    <View testID={testID} style={[styles.screen, {backgroundColor: colors.surface, paddingTop: insets.top}]}>
      <View style={[styles.appBar, shadow('appBar'), {backgroundColor: colors.surface}]}>
        {onBack ? (
          <Pressable
            testID="appbar-back"
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            style={styles.iconButton}>
            <Icon name="arrow_back" size={24} color={colors.onSurface} allowFontScaling={false} />
          </Pressable>
        ) : null}
        {close ? (
          <Pressable
            testID={close.testID}
            onPress={close.onPress}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            style={styles.iconButton}>
            <Icon name="close" size={24} color={colors.onSurface} allowFontScaling={false} />
          </Pressable>
        ) : null}
        {/* COMPONENTS L1: 2 lines, word breaks only; the full title stays in the label. */}
        <AppText
          variant="headlineSm"
          accessibilityRole="header"
          accessibilityLabel={title}
          numberOfLines={2}
          ellipsizeMode="tail"
          textBreakStrategy="simple"
          android_hyphenationFrequency="none"
          style={styles.title}>
          {title}
        </AppText>
        {onLocalOnlyPress && large ? (
          <Pressable
            testID="appbar-local-only-chip"
            onPress={onLocalOnlyPress}
            accessibilityRole="button"
            accessibilityLabel={t('a11y.privacy.localOnly.chip')}
            style={styles.iconButton}>
            <View style={[styles.chipTile, {backgroundColor: colors.surfaceContainerHighest}]}>
              <Icon name="smartphone" size={20} color={colors.onSurfaceVariant} allowFontScaling={false} />
            </View>
          </Pressable>
        ) : onLocalOnlyPress ? (
          <View style={styles.noShrink}>
            <Chip
              testID="appbar-local-only-chip"
              tone="localOnly"
              icon="smartphone"
              label={t('privacy.localOnly.chip')}
              accessibilityLabel={t('a11y.privacy.localOnly.chip')}
              onPress={onLocalOnlyPress}
            />
          </View>
        ) : null}
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            shadow('sheet'),
            {backgroundColor: colors.surface, paddingBottom: insets.bottom + space.sm},
          ]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  appBar: {
    minHeight: layout.appBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.sm,
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  title: {flex: 1, flexShrink: 1, minWidth: 0, paddingHorizontal: space.sm},
  noShrink: {flexShrink: 0},
  chipTile: {width: 32, height: 32, borderRadius: radius.xs, alignItems: 'center', justifyContent: 'center'},
  content: {padding: layout.screenMargin, gap: space.lg, paddingBottom: space['2xl']},
  footer: {paddingHorizontal: layout.screenMargin, paddingTop: space.sm, gap: space.sm},
});
