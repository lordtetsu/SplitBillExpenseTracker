// Pushed / modal shells for the remaining v1.0 screen specs (MO-004). Root testIDs and the
// navigation actions are final; content arrives with the owning task (MO-013..MO-037).
import React, {useContext, useState} from 'react';
import {StyleSheet, TextInput} from 'react-native';
import {listCurrencyCodes} from '../../../domain/money/currency';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, EmptyState, ListRow, MoneyInput, ScreenFrame, Stepper} from '../../components';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {layout, radius, space, typography, useTheme} from '../../theme';
import {OnboardingDraft} from '../onboarding/OnboardingScreens';
import {DataDeleteStep2} from './DataDeleteStep2';

export function PeriodOverviewScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame testID="period-overview-screen" title={t('report.title')} onBack={() => nav.goBack()}>
      <EmptyState testID="period-overview-state-empty" title={t('report.empty')} compact />
    </ScreenFrame>
  );
}

export function TransactionFormScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const [amount, setAmount] = useState('');
  return (
    <ScreenFrame
      testID="transaction-form-screen"
      title={t('txn.add.title.expense')}
      onBack={() => nav.goBack()}
      footer={<Button testID="transaction-form-save" label={t('common.save')} onPress={() => nav.goBack()} />}>
      {/* shortcut: currency/parse/preview wiring is MO-014; IDR stands in until base currency exists. */}
      <MoneyInput
        testID="transaction-form-field-amount"
        label={`${t('txn.field.amount')} (IDR)`}
        currencyCode="IDR"
        value={amount}
        onChangeText={setAmount}
      />
    </ScreenFrame>
  );
}

// shortcut: no "Suggested" section or currency names yet (currency-picker spec); codes + search only.
export function CurrencyPickerScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {prefs, savePrefs} = useSession();
  const draft = useContext(OnboardingDraft);
  const onboarding = prefs.onboardedAt == null;
  const selected = onboarding ? draft.baseCurrency : prefs.baseCurrency;
  const [query, setQuery] = useState('');
  const codes = listCurrencyCodes().filter(c => c.includes(query.trim().toUpperCase()));
  const pick = async (code: string) => {
    if (onboarding) {
      draft.setBaseCurrency(code);
    } else {
      // shortcut: the ONB §3 change dialog (existing data) is MO-013; Settings saves directly for now.
      await savePrefs({baseCurrency: code}).catch(() => undefined);
    }
    nav.goBack();
  };
  return (
    <ScreenFrame testID="currency-picker-screen" title={t('currency.picker.title')}>
      <Button testID="currency-picker-close" variant="text" label={t('common.close')} onPress={() => nav.goBack()} />
      <TextInput
        testID="currency-picker-field-search"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder={t('currency.picker.search')}
        placeholderTextColor={colors.onSurfaceVariant}
        accessibilityLabel={t('currency.picker.search')}
        style={[styles.search, typography.bodyLg, {color: colors.onSurface, borderColor: colors.outline}]}
      />
      {codes.length === 0 ? (
        <EmptyState
          testID="currency-picker-state-empty"
          title={t('currency.picker.noResults', {query: query.trim()})}
          compact
        />
      ) : (
        codes.map((code, i) => (
          <ListRow
            key={code}
            testID={`currency-picker-all-row-${i}`}
            title={code}
            selected={code === selected}
            onPress={() => pick(code)}
          />
        ))
      )}
    </ScreenFrame>
  );
}

export function ReceiptSourceScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const toItems = () => nav.replace('BillItems');
  return (
    <ScreenFrame testID="receipt-source-screen" title={t('receipt.source.title')} onBack={() => nav.goBack()}>
      <ListRow
        testID="receipt-source-camera"
        icon="photo_camera"
        title={t('receipt.source.camera')}
        subtitle={t('receipt.source.camera.sub')}
        onPress={toItems}
      />
      <ListRow
        testID="receipt-source-image"
        icon="image"
        title={t('receipt.source.image')}
        subtitle={t('receipt.source.image.sub')}
        onPress={toItems}
      />
      <ListRow testID="receipt-source-pdf" icon="picture_as_pdf" title={t('receipt.source.pdf')} onPress={toItems} />
      <ListRow testID="receipt-source-manual" icon="edit_note" title={t('receipt.source.manual')} onPress={toItems} />
      <ListRow testID="receipt-source-footnote" icon="info" title={t('receipt.source.footnote')} />
    </ScreenFrame>
  );
}

const BILL_STEPS: readonly MessageKey[] = ['bill.step.items', 'bill.step.people', 'bill.step.split', 'bill.step.review'];
const BILL_ROUTES = ['BillItems', 'BillPeople', 'BillSplit', 'BillReview'] as const;
const BILL_SCREENS = ['bill-items', 'bill-people', 'bill-split', 'bill-review'] as const;
const BILL_TITLES: readonly MessageKey[] = ['bill.items.title', 'bill.people.title', 'bill.step.split', 'bill.review.title'];

function BillStep({step}: {step: 0 | 1 | 2 | 3}) {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const screen = BILL_SCREENS[step];
  const last = step === 3;
  return (
    <ScreenFrame
      testID={`${screen}-screen`}
      title={t(BILL_TITLES[step])}
      onBack={() => nav.goBack()}
      onLocalOnlyPress={step === 0 ? () => {} : undefined}
      footer={
        <Button
          testID={last ? 'bill-review-confirm' : `${screen}-continue`}
          label={last ? t('bill.confirm') : t('common.continue')}
          onPress={() => (last ? nav.navigate('MainTabs') : nav.navigate(BILL_ROUTES[step + 1]))}
        />
      }>
      <Stepper
        labels={BILL_STEPS.map(k => t(k))}
        current={step}
        onStepPress={i => nav.navigate(BILL_ROUTES[i])}
      />
      {step === 0 ? <EmptyState testID="bill-items-state-empty" title={t('bill.items.title')} compact /> : null}
    </ScreenFrame>
  );
}

export const BillItemsScreen = () => <BillStep step={0} />;
export const BillPeopleScreen = () => <BillStep step={1} />;
export const BillSplitScreen = () => <BillStep step={2} />;
export const BillReviewScreen = () => <BillStep step={3} />;

export function BillDetailScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame testID="bill-detail-screen" title={t('nav.splitBill')} onBack={() => nav.goBack()}>
      <AppText testID="bill-detail-status">{t('status.confirmed')}</AppText>
    </ScreenFrame>
  );
}

export function RecordPaymentScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame
      testID="record-payment-screen"
      title={t('payment.record.title')}
      footer={<Button testID="record-payment-save" label={t('payment.record.cta')} onPress={() => nav.goBack()} />}>
      <Button testID="record-payment-close" variant="text" label={t('common.close')} onPress={() => nav.goBack()} />
    </ScreenFrame>
  );
}

export function ExportScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame testID="export-screen" title={t('export.title')} onBack={() => nav.goBack()}>
      <EmptyState testID="export-state-empty" title={t('export.empty')} compact />
    </ScreenFrame>
  );
}

export function CategoriesScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  return (
    <ScreenFrame
      testID="settings-categories-screen"
      title={t('category.title')}
      onBack={() => nav.goBack()}
      footer={<Button testID="settings-categories-add" icon="add" label={t('category.add')} onPress={() => {}} />}>
      {null}
    </ScreenFrame>
  );
}

export function DeleteStep2Screen() {
  const nav = useRootNavigation();
  const {resetAppData} = useSession();
  return <DataDeleteStep2 onCancel={() => nav.goBack()} onConfirm={resetAppData} />;
}

const styles = StyleSheet.create({
  search: {minHeight: layout.minTouchTarget, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md},
});
