import React from 'react';
import {Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useI18n} from '../i18n';
import {layout, shadow, space, useTheme} from '../theme';
import {AppText} from './AppText';
import {Chip} from './Chip';
import {Icon} from './Icon';

interface Props {
  /** Screen root testID, `<screen>-screen`. */
  testID: string;
  title: string;
  children: React.ReactNode;
  onBack?: () => void;
  /** Shows the `privacy.localOnly.chip` (opens the R8 sheet, MO-013). */
  onLocalOnlyPress?: () => void;
  /** StickyBottomActionBar content (COMPONENTS #26); sits last in focus order. */
  footer?: React.ReactNode;
}

/** AppBar (#1) + scroll content + optional sticky action bar. */
export function ScreenFrame({testID, title, children, onBack, onLocalOnlyPress, footer}: Props) {
  const {colors} = useTheme();
  const {t} = useI18n();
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
        <AppText variant="headlineSm" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        {onLocalOnlyPress ? (
          <Chip
            testID="appbar-local-only-chip"
            tone="localOnly"
            icon="smartphone"
            label={t('privacy.localOnly.chip')}
            accessibilityLabel={t('a11y.privacy.localOnly.chip')}
            onPress={onLocalOnlyPress}
          />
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
  },
  title: {flex: 1, paddingHorizontal: space.sm},
  content: {padding: layout.screenMargin, gap: space.lg, paddingBottom: space['2xl']},
  footer: {paddingHorizontal: layout.screenMargin, paddingTop: space.sm, gap: space.sm},
});
