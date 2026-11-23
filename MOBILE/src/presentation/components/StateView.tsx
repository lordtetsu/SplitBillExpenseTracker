import React from 'react';
import {StyleSheet, View} from 'react-native';
import {useI18n} from '../i18n';
import {space, useTheme} from '../theme';
import {AppText} from './AppText';
import {Button} from './Button';
import {Icon, IconName} from './Icon';

interface Action {
  label: string;
  onPress: () => void;
  testID: string;
}

interface Props {
  /** `<screen>-state-<state>` (README §2.1). */
  testID: string;
  title: string;
  body?: string;
  icon?: IconName;
  action?: Action;
  /** compact = no icon (COMPONENTS #33). */
  compact?: boolean;
}

/** EmptyState (COMPONENTS #33): icon decorative, title is a header, one action. */
export function EmptyState({testID, title, body, icon = 'receipt_long', action, compact}: Props) {
  const {colors} = useTheme();
  return (
    <View testID={testID} style={styles.wrap}>
      {compact ? null : <Icon name={icon} size={48} color={colors.onSurfaceVariant} />}
      <AppText variant="headlineSm" accessibilityRole="header" style={styles.center}>
        {title}
      </AppText>
      {body ? (
        <AppText variant="bodyMd" color="onSurfaceVariant" style={styles.center}>
          {body}
        </AppText>
      ) : null}
      {action ? <Button {...action} /> : null}
    </View>
  );
}

/** ErrorState: generic local read failure with retry (README §2: never raw error text). */
export function ErrorState({testID, onRetry, retryTestID}: {testID: string; onRetry: () => void; retryTestID: string}) {
  const {t} = useI18n();
  return (
    <EmptyState
      testID={testID}
      icon="error"
      title={t('state.error.title')}
      body={t('state.error.body')}
      action={{label: t('common.retry'), onPress: onRetry, testID: retryTestID}}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', gap: space.md, padding: space.xl},
  center: {textAlign: 'center'},
});
