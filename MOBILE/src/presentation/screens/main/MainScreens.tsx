// Tab roots: settlements.md (shell until MO-016) and settings.md (MO-013 preferences, MO-037 data).
// Home and Transactions live in ../expense (MO-014).
import React, {useState} from 'react';
import {Linking} from 'react-native';
import {hasRecords} from '../../../application/transactions';
import {useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {AppText, ConfirmDialog, EmptyState, ListRow, ScreenFrame} from '../../components';
import {useI18n} from '../../i18n';
import {useSession} from '../../session';
import {PrefRows} from '../prefs/PrefScreens';

// shortcut: the R8 sheet (privacy-sheet) arrives with MO-013; the chip is present so the hook is stable.
const openPrivacySheet = () => {};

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
  const ui = useAppUi();
  const {prefs, savePrefs, services} = useSession();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pendingBase, setPendingBase] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const saveBase = async (code: string) => {
    setPendingBase(null);
    try {
      await savePrefs({baseCurrency: code});
      setSaveFailed(false);
      ui.showSnackbar(t('prefs.saved'));
    } catch {
      setSaveFailed(true);
    }
  };
  // ONB §3: with existing data, show the impact and ask first; nothing stored is converted.
  const pickBase = () => {
    ui.currencyRequest.current = {
      selected: prefs.baseCurrency,
      onPick: async code => {
        if (code === prefs.baseCurrency) {
          return;
        }
        const any = await hasRecords(services).catch(() => true);
        if (any) {
          setPendingBase(code);
        } else {
          await saveBase(code);
        }
      },
    };
    nav.navigate('CurrencyPicker');
  };
  return (
    <ScreenFrame testID="settings-screen" title={t('settings.title')}>
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('settings.section.preferences')}
      </AppText>
      {saveFailed ? (
        <EmptyState
          testID="settings-state-save-failed"
          icon="error"
          title={t('state.saveFailed.title')}
          body={t('state.saveFailed.body')}
          compact
        />
      ) : null}
      <ListRow
        testID="settings-base-currency"
        title={t('prefs.baseCurrency')}
        subtitle={t('prefs.baseCurrency.hint')}
        trailing={prefs.baseCurrency ?? undefined}
        chevron
        onPress={pickBase}
      />
      <PrefRows prefix="settings" />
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
        name="prefs-base-currency-change"
        visible={pendingBase != null}
        title={t('prefs.baseCurrency.changeTitle', {code: pendingBase ?? ''})}
        body={t('prefs.baseCurrency.changeBody', {code: pendingBase ?? ''})}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('prefs.baseCurrency.changeConfirm', {code: pendingBase ?? ''})}
        onCancel={() => setPendingBase(null)}
        onConfirm={() => pendingBase && saveBase(pendingBase)}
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
