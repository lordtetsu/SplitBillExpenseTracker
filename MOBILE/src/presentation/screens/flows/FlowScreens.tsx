// Pushed / modal shells for the remaining v1.0 screen specs (MO-004). Root testIDs and the
// navigation actions are final; content arrives with the owning task (MO-013..MO-037).
import React, {useEffect, useState} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import {loadDraft} from '../../../application/bills';
import type {BillEditorDraft} from '../../../domain/bill/editor';
import {listCurrencyCodes} from '../../../domain/money/currency';
import {useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {AppText, Button, EmptyState, ListRow, ScreenFrame} from '../../components';
import {useI18n} from '../../i18n';
import {useBillEditor} from '../bill/BillEditorContext';
import {STEP_ROUTES} from '../bill/common';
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
  const editor = useBillEditor();
  const {services} = useSession();
  // HO-0062: one open draft. When one is stored, offer Continue / Discard before anything else.
  const [stored, setStored] = useState<BillEditorDraft | null>(null);
  useEffect(() => {
    let live = true;
    loadDraft(services).then(
      d => live && setStored(d),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [services]);
  const toItems = async () => {
    await editor.startNew().catch(() => undefined);
    nav.replace('BillItems');
  };
  const resume = async () => {
    const d = await editor.ensure();
    nav.replace(STEP_ROUTES[d.step] ?? 'BillItems');
  };
  return (
    <ScreenFrame testID="receipt-source-screen" title={t('receipt.source.title')} onBack={() => nav.goBack()}>
      {stored ? (
        <View testID="receipt-source-state-draft" accessibilityLiveRegion="polite" style={styles.banner}>
          <AppText>{t('state.draft.restored')}</AppText>
          <Button testID="receipt-source-draft-continue" label={t('state.draft.continue')} onPress={resume} />
          <Button
            testID="receipt-source-draft-discard"
            variant="text"
            label={t('state.draft.discard')}
            onPress={async () => {
              await editor.discard().catch(() => undefined);
              setStored(null);
            }}
          />
        </View>
      ) : (
        <>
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
        </>
      )}
    </ScreenFrame>
  );
}

export {BillItemsScreen} from '../bill/BillItemsScreen';
export {BillPeopleScreen} from '../bill/BillPeopleScreen';
export {BillSplitScreen} from '../bill/BillSplitScreen';
export {BillReviewScreen} from '../bill/BillReviewScreen';
export {BillDetailScreen} from '../bill/BillDetailScreen';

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
  banner: {gap: space.sm},
  search: {minHeight: layout.minTouchTarget, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md},
});
