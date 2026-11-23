// Pushed / modal shells for the remaining v1.0 screen specs (MO-004). Root testIDs and the
// navigation actions are final; content arrives with the owning task (MO-013..MO-037).
import React, {useEffect, useState} from 'react';
import {Pressable, StyleSheet, TextInput, View} from 'react-native';
import {loadDraft} from '../../../application/bills';
import type {BillEditorDraft} from '../../../domain/bill/editor';
import {listCurrencyCodes} from '../../../domain/money/currency';
import {useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {AppText, Button, EmptyState, Icon, ListRow, ScreenFrame} from '../../components';
import {Language, useI18n} from '../../i18n';
import currencyNames from '../../i18n/currencyNames.json';
import {useBillEditor} from '../bill/BillEditorContext';
import {STEP_ROUTES} from '../bill/common';
import {useSession} from '../../session';
import {layout, radius, space, typography, useTheme} from '../../theme';
import {DataDeleteStep2} from './DataDeleteStep2';

type NameTable = Record<string, string>;
const NAMES = currencyNames as {en: NameTable; id: NameTable; symbol: NameTable};
const nameOf = (code: string, lang: Language) => NAMES[lang][code] ?? NAMES.en[code] ?? code;
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Device-region currency. shortcut: ISO 4217 codes start with the region code, except the euro area; a CLDR region map would cover the rest (XOF etc.). */
const EURO = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ');
function deviceCurrency(): string | null {
  let region: string | undefined;
  try {
    region = /[-_]([A-Z]{2})\b/.exec(Intl.DateTimeFormat().resolvedOptions().locale)?.[1];
  } catch {
    return null;
  }
  if (!region) {
    return null;
  }
  return EURO.includes(region) ? 'EUR' : listCurrencyCodes().find(c => c.startsWith(region)) ?? null;
}

/** Row: code (fixed 48dp) · name in UI language · symbol; label a11y.currency.option; ≥56dp (F7). */
function CurrencyRow({code, testID, selected, onPress}: {code: string; testID: string; selected: boolean; onPress: () => void}) {
  const {t, language} = useI18n();
  const {colors} = useTheme();
  const name = nameOf(code, language);
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('a11y.currency.option', {name, code})}
      accessibilityState={{selected}}
      style={({pressed}) => [styles.currencyRow, pressed ? {backgroundColor: colors.surfaceContainerHigh} : null]}>
      <AppText variant="numeralSm" style={styles.code}>
        {code}
      </AppText>
      <AppText variant="bodyMd" style={styles.flex}>
        {name}
      </AppText>
      {NAMES.symbol[code] ? (
        <AppText variant="caption" color="onSurfaceVariant">
          {NAMES.symbol[code]}
        </AppText>
      ) : null}
      {selected ? <Icon name="check" color={colors.primary} /> : null}
    </Pressable>
  );
}
export function CurrencyPickerScreen() {
  const {t, language} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {currencyRequest} = useAppUi();
  const {prefs} = useSession();
  // The caller sets the request right before navigating (base currency, transaction form, filter).
  const [request] = useState(() => currencyRequest.current);
  const [query, setQuery] = useState('');
  const q = fold(query.trim());
  // Code prefix first, then name matches (UI language and English), accent-insensitive.
  const all = listCurrencyCodes();
  const codes = q
    ? [
        ...all.filter(c => fold(c).startsWith(q)),
        ...all.filter(c => !fold(c).startsWith(q) && [nameOf(c, language), NAMES.en[c] ?? ''].some(n => fold(n).includes(q))),
      ]
    : all;
  const [device] = useState(deviceCurrency);
  const suggested = q ? [] : [...new Set([device, prefs.baseCurrency, request?.selected].filter((c): c is string => !!c))];
  const pick = (code: string) => {
    currencyRequest.current = null;
    nav.goBack();
    request?.onPick(code);
  };
  return (
    <ScreenFrame
      testID="currency-picker-screen"
      title={t('currency.picker.title')}
      close={{testID: 'currency-picker-close', onPress: () => nav.goBack()}}>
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
        <>
          {suggested.length ? (
            <AppText variant="bodyMdStrong" accessibilityRole="header">
              {t('currency.picker.suggested')}
            </AppText>
          ) : null}
          {suggested.map((code, i) => (
            <CurrencyRow
              key={code}
              code={code}
              testID={`currency-picker-suggested-row-${i}`}
              selected={code === request?.selected}
              onPress={() => pick(code)}
            />
          ))}
          <AppText variant="bodyMdStrong" accessibilityRole="header">
            {t('currency.picker.all')}
          </AppText>
          {codes.map((code, i) => (
            <CurrencyRow
              key={code}
              code={code}
              testID={`currency-picker-all-row-${i}`}
              selected={code === request?.selected}
              onPress={() => pick(code)}
            />
          ))}
        </>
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
  currencyRow: {flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, paddingHorizontal: space.lg},
  code: {width: 48},
  flex: {flex: 1},
  search: {minHeight: layout.minTouchTarget, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md},
});
