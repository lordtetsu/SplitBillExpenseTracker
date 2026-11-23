// Blocking launch screens: onboarding spec §4 DbKeyMissing, §5 DbOpenFailed (ONB §4, HO-0159).
// Rendered by the composition root outside the navigator, so system back is swallowed here.
import React, {useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, BackHandler, StyleSheet, View} from 'react-native';
import {AppText, Button, ConfirmDialog, Icon, ScreenFrame} from '../../components';
import {useI18n} from '../../i18n';
import {radius, space, useTheme} from '../../theme';
import {DataDeleteStep2} from '../flows/DataDeleteStep2';

function useBlockBack(onBack?: () => void) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack?.();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);
}

/** Footer wrapper that carries the `-state-loading` hook while retrying; never flattened away. */
function Busy({testID, children}: {testID?: string; children: React.ReactNode}) {
  return (
    <View testID={testID} collapsable={false} style={styles.footer}>
      {children}
    </View>
  );
}

interface RetryProps {
  retrying: boolean;
  onRetry: () => void;
}

export function DbOpenFailedScreen({retrying, onRetry}: RetryProps) {
  const {t} = useI18n();
  const {colors} = useTheme();
  useBlockBack();
  // Re-announce the title when a retry lands back here.
  const wasRetrying = useRef(false);
  useEffect(() => {
    if (wasRetrying.current && !retrying) {
      AccessibilityInfo.announceForAccessibility(t('state.dbOpenFailed.title'));
    }
    wasRetrying.current = retrying;
  }, [retrying, t]);
  return (
    <ScreenFrame
      testID="db-open-failed-screen"
      title={t('app.name')}
      footer={
        <Busy testID={retrying ? 'db-open-failed-state-loading' : undefined}>
          <Button
            testID="db-open-failed-retry"
            label={t('common.retry')}
            loading={retrying}
            loadingLabel={t('state.dbKey.retrying')}
            onPress={onRetry}
          />
        </Busy>
      }>
      {/* shortcut: spec icon hourglass_empty is not in the font subset; timelapse until UX adds it. */}
      <Icon name="timelapse" size={48} color={colors.onSurfaceVariant} />
      <AppText variant="headlineMd" accessibilityRole="header">
        {t('state.dbOpenFailed.title')}
      </AppText>
      <AppText>{t('state.dbOpenFailed.body')}</AppText>
    </ScreenFrame>
  );
}

type ResetStep = 'none' | 'step1' | 'step2';

interface KeyProps extends RetryProps {
  stage: 1 | 2;
  /** Wipes everything, then relaunches into onboarding. Rejects on failure. */
  onReset: () => Promise<void>;
}

export function DbKeyMissingScreen({stage, retrying, onRetry, onReset}: KeyProps) {
  const {t} = useI18n();
  const {colors} = useTheme();
  const [step, setStep] = useState<ResetStep>('none');
  useBlockBack(step === 'step2' ? () => setStep('none') : undefined);
  useEffect(() => {
    if (stage === 2) {
      AccessibilityInfo.announceForAccessibility(t('state.dbKeyMissing.retryFailed'));
    }
  }, [stage, t]);

  if (step === 'step2') {
    // Cancel returns to stage 2, never stage 1 (onboarding spec §4).
    return <DataDeleteStep2 onCancel={() => setStep('none')} onConfirm={onReset} />;
  }
  return (
    <ScreenFrame
      testID="db-key-missing-screen"
      title={t('app.name')}
      footer={
        <Busy testID={retrying ? 'db-key-missing-state-loading' : undefined}>
          <Button
            testID="db-key-missing-retry"
            label={t('common.retry')}
            loading={retrying}
            loadingLabel={t('state.dbKey.retrying')}
            onPress={onRetry}
          />
          {/* No reset in stage 1: a transient fault must never lead straight to data loss. */}
          {stage === 2 ? (
            <Button
              testID="db-key-missing-reset"
              variant="destructive"
              label={t('state.dbKeyMissing.reset')}
              disabled={retrying}
              onPress={() => setStep('step1')}
            />
          ) : null}
        </Busy>
      }>
      {stage === 2 ? (
        <View
          testID="db-key-missing-state-error"
          accessible
          accessibilityLiveRegion="polite"
          style={[styles.banner, {backgroundColor: colors.tertiaryContainer}]}>
          <Icon name="warning" color={colors.onTertiaryContainer} />
          <AppText style={[styles.flex, {color: colors.onTertiaryContainer}]}>
            {t('state.dbKeyMissing.retryFailed')}
          </AppText>
        </View>
      ) : null}
      <Icon name="lock_reset" size={48} color={colors.onSurfaceVariant} />
      <AppText variant="headlineMd" accessibilityRole="header">
        {t('state.dbKeyMissing.title')}
      </AppText>
      {stage === 1 ? (
        <AppText>{t('state.dbKeyMissing.retryBody')}</AppText>
      ) : (
        <>
          <AppText>{t('state.dbKeyMissing.body')}</AppText>
          <View style={styles.line}>
            {/* shortcut: spec icon file_download_off is not in the font subset; info until UX adds it. */}
            <Icon name="info" color={colors.onSurfaceVariant} />
            <AppText testID="db-key-missing-no-export" style={styles.flex}>
              {t('state.dbKeyMissing.noExport')}
            </AppText>
          </View>
        </>
      )}
      <ConfirmDialog
        name="data-delete-step1"
        visible={step === 'step1'}
        destructive
        title={t('dataDelete.step1.title')}
        body={t('dataDelete.step1.bodyNoExport')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('dataDelete.step1.next')}
        onCancel={() => setStep('none')}
        onConfirm={() => setStep('step2')}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  banner: {flexDirection: 'row', gap: space.md, padding: space.md, borderRadius: radius.md, alignItems: 'flex-start'},
  line: {flexDirection: 'row', gap: space.md, alignItems: 'flex-start'},
  flex: {flex: 1},
  footer: {gap: space.sm},
});
