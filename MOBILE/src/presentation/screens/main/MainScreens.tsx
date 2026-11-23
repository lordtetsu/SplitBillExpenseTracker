// Tab-root shells: screens/home.md, transactions.md, settlements.md, settings.md (MO-004).
// Each shows its first-use empty state; data comes with MO-014/MO-016/MO-037 view-models.
import React, {useState} from 'react';
import {Linking} from 'react-native';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, ConfirmDialog, EmptyState, ListRow, ScreenFrame} from '../../components';
import {useI18n} from '../../i18n';

// shortcut: the R8 sheet (privacy-sheet) arrives with MO-013; the chip is present so the hook is stable.
const openPrivacySheet = () => {};

export function HomeScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame testID="home-screen" title={t('app.name')} onLocalOnlyPress={openPrivacySheet}>
      <ListRow
        testID="home-quick-scan"
        icon="document_scanner"
        title={t('home.quick.scan')}
        subtitle={t('home.quick.scan.sub')}
        onPress={() => nav.navigate('ReceiptSource')}
      />
      <ListRow
        testID="home-quick-split-manual"
        icon="call_split"
        title={t('home.quick.splitManual')}
        subtitle={t('home.quick.splitManual.sub')}
        onPress={() => nav.navigate('BillItems')}
      />
      <ListRow
        testID="home-quick-add"
        icon="add"
        title={t('home.quick.add')}
        subtitle={t('home.quick.add.sub')}
        onPress={() => nav.navigate('TransactionForm')}
      />
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('home.recent')}
      </AppText>
      <EmptyState testID="home-state-empty" title={t('home.empty.title')} body={t('home.empty.body')} />
      <Button
        testID="home-reports"
        variant="text"
        label={t('home.reports')}
        onPress={() => nav.navigate('PeriodOverview')}
      />
    </ScreenFrame>
  );
}

export function TransactionsScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame
      testID="transactions-screen"
      title={t('nav.transactions')}
      footer={
        <Button
          testID="transactions-add"
          icon="add"
          label={t('home.quick.add')}
          onPress={() => nav.navigate('TransactionForm')}
        />
      }>
      <EmptyState
        testID="transactions-state-empty"
        title={t('txn.list.empty.title')}
        body={t('txn.list.empty.body')}
      />
    </ScreenFrame>
  );
}

export function SettlementsScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame testID="settlements-screen" title={t('settle.title')} onLocalOnlyPress={openPrivacySheet}>
      <EmptyState
        testID="settlements-state-empty"
        icon="group"
        title={t('settle.empty.title')}
        body={t('settle.empty.body')}
        action={{
          testID: 'settlements-split-bill',
          label: t('nav.splitBill'),
          onPress: () => nav.navigate('ReceiptSource'),
        }}
      />
    </ScreenFrame>
  );
}

const PRIVACY_URL = 'https://lordtetsu.github.io/splitbill/privacy/';

export function SettingsScreen() {
  const {t, language} = useI18n();
  const nav = useRootNavigation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <ScreenFrame testID="settings-screen" title={t('settings.title')}>
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('settings.section.preferences')}
      </AppText>
      <ListRow testID="settings-base-currency" title={t('prefs.baseCurrency')} chevron onPress={() => nav.navigate('CurrencyPicker')} />
      <ListRow testID="settings-language" title={t('prefs.language')} chevron />
      <ListRow testID="settings-format-locale" title={t('prefs.formatLocale')} chevron />
      <ListRow testID="settings-timezone" title={t('prefs.timezone')} chevron />
      <ListRow testID="settings-week-start" title={t('prefs.weekStart')} chevron />
      <ListRow testID="settings-categories" title={t('settings.categories')} chevron onPress={() => nav.navigate('SettingsCategories')} />
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('settings.section.data')}
      </AppText>
      <ListRow testID="settings-storage" icon="smartphone" title={t('settings.storage')} chevron onPress={openPrivacySheet} />
      <ListRow testID="settings-export" icon="download" title={t('settings.export')} chevron onPress={() => nav.navigate('Export')} />
      <ListRow
        testID="settings-delete-all"
        icon="delete_forever"
        title={t('dataDelete.cta')}
        destructive
        onPress={() => setConfirmDelete(true)}
      />
      <ConfirmDialog
        name="data-delete-step1"
        visible={confirmDelete}
        destructive
        title={t('dataDelete.step1.title')}
        body={t('dataDelete.step1.body')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('dataDelete.step1.next')}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          nav.navigate('SettingsDeleteStep2');
        }}
      />
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('settings.section.about')}
      </AppText>
      {/* shortcut: version is read from the native build config in MO-037. */}
      <ListRow testID="settings-version" title={t('settings.version', {version: '0.0.1'})} />
      <ListRow testID="settings-mlkit" title={t('settings.mlkit')} chevron />
      <ListRow
        testID="settings-privacy-policy"
        icon="open_in_new"
        title={t('privacy.policy.link')}
        accessibilityLabel={t('a11y.opensInBrowser', {label: t('privacy.policy.link')})}
        onPress={() => Linking.openURL(language === 'id' ? `${PRIVACY_URL}id/` : PRIVACY_URL)}
      />
      <ListRow testID="settings-licenses" title={t('privacy.licenses.link')} chevron />
      <ListRow testID="settings-developer" title={t('settings.developer')} />
      <AppText variant="caption" color="onSurfaceVariant">
        {t('state.offline.note')}
      </AppText>
    </ScreenFrame>
  );
}
