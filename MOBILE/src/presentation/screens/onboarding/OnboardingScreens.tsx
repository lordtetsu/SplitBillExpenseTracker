// Shells for screens/onboarding.md (MO-004). Behaviour (prefs persistence, base-currency validation) is MO-013.
import React, {createContext, useContext} from 'react';
import {StyleSheet, View} from 'react-native';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, Icon, IconName, ListRow, ScreenFrame} from '../../components';
import {MessageKey, useI18n} from '../../i18n';
import {space, useTheme} from '../../theme';

/** Set by the root navigator; finishing onboarding swaps the stack to MainTabs. */
export const OnboardingGate = createContext<{finish: () => void}>({finish: () => {}});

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
  return (
    <ScreenFrame
      testID="onboarding-welcome-screen"
      title={t('app.name')}
      footer={
        <Button
          testID="onboarding-start"
          label={t('onboarding.welcome.start')}
          onPress={() => nav.navigate('OnboardingNotice')}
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
  return (
    <ScreenFrame
      testID="onboarding-notice-screen"
      title={t('app.name')}
      onBack={() => nav.goBack()}
      footer={
        <Button
          testID="onboarding-local-only-ack"
          label={t('onboarding.localOnly.ack')}
          onPress={() => nav.navigate('OnboardingPrefs')}
        />
      }>
      <Step n={2} />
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
  const nav = useRootNavigation();
  const gate = useContext(OnboardingGate);
  return (
    <ScreenFrame
      testID="onboarding-prefs-screen"
      title={t('onboarding.prefs.title')}
      onBack={() => nav.goBack()}
      footer={<Button testID="onboarding-finish" label={t('onboarding.finish')} onPress={gate.finish} />}>
      <Step n={3} />
      <AppText>{t('onboarding.prefs.body')}</AppText>
      <ListRow
        testID="onboarding-field-base-currency"
        title={t('prefs.baseCurrency')}
        subtitle={t('prefs.baseCurrency.hint')}
        trailing={t('common.required')}
        chevron
        onPress={() => nav.navigate('CurrencyPicker')}
      />
      <ListRow testID="onboarding-field-language" title={t('prefs.language')} subtitle={t('prefs.language.hint')} chevron />
      <ListRow testID="onboarding-field-format-locale" title={t('prefs.formatLocale')} chevron />
      <ListRow testID="onboarding-field-timezone" title={t('prefs.timezone')} chevron />
      <ListRow testID="onboarding-field-week-start" title={t('prefs.weekStart')} chevron />
    </ScreenFrame>
  );
}

export function DbKeyMissingScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  return (
    <ScreenFrame testID="db-key-missing-screen" title={t('app.name')}>
      <Icon name="lock_reset" size={48} color={colors.onSurfaceVariant} />
      <AppText variant="headlineMd" accessibilityRole="header">
        {t('state.dbKeyMissing.title')}
      </AppText>
      <AppText>{t('state.dbKeyMissing.body')}</AppText>
      {/* shortcut: reset does nothing until the delete-all use case lands (MO-037); keep the hook stable. */}
      <Button testID="db-key-missing-reset" variant="destructive" label={t('state.dbKeyMissing.reset')} onPress={() => {}} />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  line: {flexDirection: 'row', gap: space.md, alignItems: 'flex-start'},
  lineText: {flex: 1},
});
