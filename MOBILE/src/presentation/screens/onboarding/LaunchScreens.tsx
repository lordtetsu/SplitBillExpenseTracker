// Blocking launch screens: onboarding spec §4 DbKeyMissing, §5 DbOpenFailed, §6 DbSchemaTooNew (ONB §4).
// Rendered by the composition root outside the navigator, so system back is swallowed here.
import React, {useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, BackHandler, Linking, StyleSheet, View} from 'react-native';
import {AppText, Button, ConfirmDialog, Icon, InfoBanner, ScreenFrame} from '../../components';
import {useI18n} from '../../i18n';
import {space, useTheme} from '../../theme';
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
      title={t('app.shortName')}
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
      title={t('app.shortName')}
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
              variant="destructiveOutline"
              label={t('state.dbKeyMissing.reset')}
              disabled={retrying}
              onPress={() => setStep('step1')}
            />
          ) : null}
        </Busy>
      }>
      {stage === 2 ? (
        <InfoBanner testID="db-key-missing-state-error" text={t('state.dbKeyMissing.retryFailed')} />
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

/** Play listing first, then the web listing; false when neither intent opens (onboarding §6). */
export async function openStoreListing(
  packageName: string,
  openURL: (url: string) => Promise<unknown> = u => Linking.openURL(u),
): Promise<boolean> {
  for (const url of [
    `market://details?id=${packageName}`,
    `https://play.google.com/store/apps/details?id=${packageName}`,
  ]) {
    try {
      await openURL(url);
      return true;
    } catch {
      // try the next one
    }
  }
  return false;
}

interface TooNewProps {
  found: number;
  supported: number;
  /** Runtime applicationId (native), never a literal. */
  packageName: string;
  openURL?: (url: string) => Promise<unknown>;
}

/**
 * §6: the DB is newer than this build. Never retries, resets, deletes, exports or writes; the only
 * action is updating from Play. A real update restarts the process, so there is no in-app retry.
 */
export function DbSchemaTooNewScreen({found, supported, packageName, openURL}: TooNewProps) {
  const {t} = useI18n();
  const {colors} = useTheme();
  const [noStore, setNoStore] = useState(false);
  useBlockBack();
  const update = async () => {
    const opened = await openStoreListing(packageName, openURL);
    setNoStore(!opened);
  };
  return (
    <ScreenFrame
      testID="db-schema-too-new-screen"
      title={t('app.shortName')}
      footer={
        <>
          {noStore ? <InfoBanner testID="db-schema-too-new-state-error" text={t('state.dbTooNew.noStore')} /> : null}
          <Button
            testID="db-schema-too-new-update"
            icon="open_in_new"
            label={t('state.dbTooNew.update')}
            accessibilityLabel={t('a11y.state.dbTooNew.update')}
            onPress={update}
          />
        </>
      }>
      <Icon name="download" size={48} color={colors.onSurfaceVariant} />
      <AppText variant="headlineMd" accessibilityRole="header">
        {t('state.dbTooNew.title')}
      </AppText>
      <AppText variant="bodyLg">{t('state.dbTooNew.body')}</AppText>
      <View style={styles.line}>
        <Icon name="warning" color={colors.tertiary} />
        <AppText testID="db-schema-too-new-keep" style={styles.flex}>
          {t('state.dbTooNew.keep')}
        </AppText>
      </View>
      <AppText testID="db-schema-too-new-ref" variant="caption" color="onSurfaceVariant">
        {t('state.dbTooNew.ref', {found: String(found), supported: String(supported)})}
      </AppText>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  line: {flexDirection: 'row', gap: space.md, alignItems: 'flex-start'},
  flex: {flex: 1},
  footer: {gap: space.sm},
});
