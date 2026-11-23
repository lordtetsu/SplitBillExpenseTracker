// Pushed / modal shells for the remaining v1.0 screen specs (MO-004). Root testIDs and the
// navigation actions are final; content arrives with the owning task (MO-013..MO-037).
import React, {useState} from 'react';
import {StyleSheet, TextInput} from 'react-native';
import {listCurrencyCodes} from '../../../domain/money/currency';
import {useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {AppText, Button, EmptyState, ListRow, ScreenFrame, Stepper} from '../../components';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {layout, radius, space, typography, useTheme} from '../../theme';
import {DataDeleteStep2} from './DataDeleteStep2';

// shortcut: no "Suggested" section or currency names yet (currency-picker spec); codes + search only.
export function CurrencyPickerScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {currencyRequest} = useAppUi();
  // The caller sets the request right before navigating (base currency, transaction form, filter).
  const [request] = useState(() => currencyRequest.current);
  const [query, setQuery] = useState('');
  const codes = listCurrencyCodes().filter(c => c.includes(query.trim().toUpperCase()));
  const pick = (code: string) => {
    currencyRequest.current = null;
    nav.goBack();
    request?.onPick(code);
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
            selected={code === request?.selected}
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
