// screens/onboarding.md §1–3. MO-054 persists the R8 ack; Finish writes base currency, language,
// format locale, time zone and week start with completion in one unit (MO-013).
import React, {useContext, useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, findNodeHandle, StyleSheet, View} from 'react-native';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, EmptyState, Icon, IconName, ListRow, ScreenFrame} from '../../components';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {space, useTheme} from '../../theme';
import {useAppUi} from '../../appUi';
import {OnboardingDraft, PrefRows} from '../prefs/PrefScreens';

function Step({n}: {n: number}) {
  const {t} = useI18n();
  return (
    <AppText testID="onboarding-step" variant="caption" color="onSurfaceVariant">
      {t('onboarding.step', {current: n, total: 3})}
    </AppText>
  );
}

export function WelcomeScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const {prefs} = useSession();
  return (
    <ScreenFrame
      testID="onboarding-welcome-screen"
      title={t('app.shortName')}
      footer={
        <Button
          testID="onboarding-start"
          label={t('onboarding.welcome.start')}
          onPress={() => nav.navigate(prefs.r8AcknowledgedAt ? 'OnboardingPrefs' : 'OnboardingNotice')}
        />
      }>
      <Step n={1} />
      <AppText variant="displayLgMobile" accessibilityRole="header">
        {t('onboarding.welcome.title')}
      </AppText>
      <AppText variant="bodyLg">{t('onboarding.welcome.body')}</AppText>
    </ScreenFrame>
  );
}

const NOTICE: ReadonlyArray<{icon: IconName; key: MessageKey; testID?: string}> = [
  {icon: 'smartphone', key: 'onboarding.localOnly.body', testID: 'onboarding-local-only-body'},
  {icon: 'delete_forever', key: 'onboarding.localOnly.loss', testID: 'onboarding-local-only-loss'},
  {icon: 'lock', key: 'onboarding.localOnly.screenLock'},
  {icon: 'download', key: 'onboarding.localOnly.export'},
];

export function NoticeScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {savePrefs, services} = useSession();
  const [failed, setFailed] = useState(false);
  const ack = async () => {
    try {
      await savePrefs({r8AcknowledgedAt: services.clock.nowMs()});
      nav.navigate('OnboardingPrefs');
    } catch {
      setFailed(true);
    }
  };
  return (
    <ScreenFrame
      testID="onboarding-notice-screen"
      title={t('app.shortName')}
      onBack={() => nav.goBack()}
      footer={
        <Button
          testID="onboarding-local-only-ack"
          label={t('onboarding.localOnly.ack')}
          onPress={ack}
        />
      }>
      <Step n={2} />
      {failed ? (
        <EmptyState
          testID="onboarding-state-save-failed"
          icon="error"
          title={t('state.saveFailed.title')}
          body={t('state.saveFailed.body')}
          action={{testID: 'onboarding-save-retry', label: t('common.retry'), onPress: ack}}
        />
      ) : null}
      <AppText variant="headlineMd" accessibilityRole="header">
        {t('onboarding.localOnly.title')}
      </AppText>
      {NOTICE.map(line => (
        <View key={line.key} style={styles.line}>
          <Icon
            name={line.icon}
            color={line.key === 'onboarding.localOnly.loss' ? colors.tertiary : colors.onSurfaceVariant}
          />
          <AppText testID={line.testID} style={styles.lineText}>
            {t(line.key)}
          </AppText>
        </View>
      ))}
    </ScreenFrame>
  );
}

export function PrefsScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {savePrefs, services} = useSession();
  const draft = useContext(OnboardingDraft);
  const ui = useAppUi();
  const {baseCurrency} = draft.values;
  const [missing, setMissing] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const currencyRow = useRef<React.ComponentRef<typeof View>>(null);
  const focusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(focusTimer.current), []);
  const finish = async () => {
    if (!baseCurrency) {
      setMissing(true);
      AccessibilityInfo.announceForAccessibility(t('onboarding.prefs.baseCurrencyMissing'));
      // F13: then focus the row to fix. The delay lets TalkBack finish the announcement first.
      clearTimeout(focusTimer.current);
      focusTimer.current = setTimeout(() => {
        const node = findNodeHandle(currencyRow.current);
        if (node) {
          AccessibilityInfo.setAccessibilityFocus(node);
        }
      }, 1000);
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      // One unit: currency + completion (ONB §1 step 4); the stack swaps to MainTabs on success.
      await savePrefs({...draft.values, baseCurrency, onboardedAt: services.clock.nowMs()});
    } catch {
      setSaveFailed(true);
      setSaving(false);
    }
  };
  return (
    <ScreenFrame
      testID="onboarding-prefs-screen"
      title={t('onboarding.prefs.title')}
      onBack={() => nav.goBack()}
      footer={<Button testID="onboarding-finish" label={t('onboarding.finish')} loading={saving} onPress={finish} />}>
      <Step n={3} />
      <AppText>{t('onboarding.prefs.body')}</AppText>
      {saveFailed ? (
        <EmptyState
          testID="onboarding-state-save-failed"
          icon="error"
          title={t('state.saveFailed.title')}
          body={t('state.saveFailed.body')}
          action={{testID: 'onboarding-save-retry', label: t('common.retry'), onPress: finish}}
        />
      ) : null}
      <ListRow
        ref={currencyRow}
        testID="onboarding-field-base-currency"
        title={t('prefs.baseCurrency')}
        subtitle={t('prefs.baseCurrency.hint')}
        trailing={baseCurrency ?? t('common.required')}
        chevron
        onPress={() => {
          ui.currencyRequest.current = {selected: baseCurrency, onPick: code => draft.set({baseCurrency: code})};
          nav.navigate('CurrencyPicker');
        }}
      />
      {missing && !baseCurrency ? (
        <View testID="onboarding-state-validation" style={styles.line}>
          <Icon name="error" size={16} color={colors.error} />
          <AppText testID="onboarding-field-base-currency-error" color="error" style={styles.lineText}>
            {t('onboarding.prefs.baseCurrencyMissing')}
          </AppText>
        </View>
      ) : null}
      <PrefRows prefix="onboarding-field" />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  line: {flexDirection: 'row', gap: space.md, alignItems: 'flex-start'},
  lineText: {flex: 1},
});
