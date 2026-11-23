// screens/record-payment.md (MO-016, ST-SET-01/02, R4). Record a payment made outside the app, or
// correct one (reversal + new payment). Parsing is the domain parser; rules and the unit of work are
// the use cases. Form state stays in memory and is kept after a failed save.
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, StyleSheet, View} from 'react-native';
import {RouteProp, useRoute} from '@react-navigation/native';
import {loadBillDetail, type BillDetail} from '../../../application/bills';
import {correctPayment, recordPayment, type PaymentError} from '../../../application/payments';
import {billPositions} from '../../../domain/ledger/settlement';
import {getCurrency} from '../../../domain/money/currency';
import {formatMinor, parseAmount, type ParseError} from '../../../domain/money/decimal';
import type {EntityId} from '../../../domain/shared/entityId';
import {isLocalDate} from '../../../domain/shared/sync';
import {RootStackParamList, useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {
  AppText,
  Button,
  Chip,
  Choices,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FieldError,
  MoneyInput,
  MoneyText,
  ScreenFrame,
  TextField,
} from '../../components';
import {digitsOf, useFormat} from '../../format/useFormat';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {space} from '../../theme';
import {usePersonName} from './common';

type Field = 'from' | 'amount' | 'date';

const PARSE_KEY: Record<ParseError['code'], MessageKey> = {
  PARSE_EMPTY: 'payment.error.amountPositive',
  PARSE_SIGN_NOT_ALLOWED: 'txn.error.amountFormat',
  PARSE_INVALID: 'txn.error.amountFormat',
  PARSE_TOO_MANY_FRACTION_DIGITS: 'txn.error.tooManyDecimals',
  AMOUNT_ZERO: 'payment.error.amountPositive',
  AMOUNT_TOO_LARGE: 'money.error.tooLarge',
  PERCENT_OUT_OF_RANGE: 'txn.error.amountFormat',
};

export function RecordPaymentScreen() {
  const {t} = useI18n();
  const f = useFormat();
  const nav = useRootNavigation();
  const ui = useAppUi();
  const {services} = useSession();
  const params = useRoute<RouteProp<RootStackParamList, 'RecordPayment'>>().params;
  const billId = params.billId as EntityId;
  const paymentId = params.paymentId as EntityId | undefined;
  // Caller-held IDs: a retry after a failed or unknown save can never record twice.
  const newId = useRef(services.ids.newId()).current;
  const fixIds = useRef({reversalId: services.ids.newId(), correctionId: services.ids.newId()}).current;

  const [detail, setDetail] = useState<BillDetail | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'error' | 'ready'>('loading');
  const [from, setFrom] = useState<string | null>(params.personId ?? null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(f.today());
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [overpay, setOverpay] = useState<bigint | null>(null);

  const load = useCallback(async () => {
    setLoadState('loading');
    try {
      const d = await loadBillDetail(services, billId);
      setDetail(d);
      setLoadState(d ? 'ready' : 'error');
    } catch {
      setLoadState('error');
    }
  }, [services, billId]);
  useEffect(() => {
    load();
  }, [load]);

  const name = usePersonName(detail?.people);
  const rev = detail?.bill.current;
  const original = paymentId ? detail?.payments.find(e => e.id === paymentId) : undefined;
  const correcting = paymentId != null;
  const positions = rev && detail ? billPositions(rev, detail.payments) : [];
  const fromId = original?.payerPersonId ?? from;
  const position = positions.find(p => p.personId === fromId);
  // Outstanding before this entry; in correct mode the original is taken out first.
  const outstanding = (position?.outstanding ?? 0n) + BigInt(original?.amountMinor ?? 0);
  const debtors = positions.filter(
    p => rev?.participants.some(x => x.personId === p.personId) && (p.outstanding > 0n || p.personId === params.personId),
  );

  // Prefill once loaded: the original amount (correct) or the single debtor (record).
  useEffect(() => {
    if (!rev) {
      return;
    }
    if (original) {
      setAmount(formatMinor(original.amountMinor, original.money, f.symbols));
    } else if (from == null && debtors.length === 1) {
      setFrom(debtors[0].personId);
    }
    // Runs when the bill arrives; later edits are the user's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rev?.id, original?.id]);

  const currency = rev ? getCurrency(rev.money.currency) : undefined;
  const code = rev?.money.currency ?? '';
  const money = (minor: number | bigint) => (rev ? f.money(minor, rev.money) : '');

  const fail = (e: PaymentError) => {
    const next: Partial<Record<Field, string>> = {};
    if (e.code === 'SELF_PAYMENT' || e.code === 'NOT_DEBTOR') {
      next.from = t('payment.error.selfPayment');
    } else if (e.code === 'AMOUNT') {
      next.amount = t(e.reason === 'AMOUNT_TOO_LARGE' ? 'money.error.tooLarge' : 'payment.error.amountPositive');
    } else if (e.code === 'FUTURE_DATE') {
      next.date = t('payment.error.futureDate');
    } else if (e.code === 'DATE') {
      next.date = t('txn.error.dateRequired');
    } else if (e.code === 'OVERPAY') {
      setOverpay(e.outstanding);
      return;
    } else {
      setSaveFailed(true);
      return;
    }
    setErrors(next);
  };

  const save = async (overpayConfirmed = false) => {
    setOverpay(null);
    if (!rev || !currency) {
      return;
    }
    const next: Partial<Record<Field, string>> = {};
    const parsed = parseAmount(amount, f.symbols, currency, {allowZero: correcting});
    if (!parsed.ok) {
      next.amount = t(PARSE_KEY[parsed.error.code], {
        code,
        digits: currency.appDigits,
        example: formatMinor(12345 * 10 ** currency.isoExponent, currency, f.symbols),
      });
    }
    if (!fromId) {
      next.from = t('payment.error.selfPayment');
    }
    const today = f.today();
    if (!correcting && !isLocalDate(date.trim())) {
      next.date = t('txn.error.dateRequired');
    } else if (!correcting && date.trim() > today) {
      next.date = t('payment.error.futureDate');
    }
    setErrors(next);
    if (Object.keys(next).length > 0 || !parsed.ok || !fromId) {
      AccessibilityInfo.announceForAccessibility(t('txn.error.summary', {count: Object.keys(next).length}));
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      const r = paymentId
        ? await correctPayment(services, fixIds, {eventId: paymentId, amountMinor: parsed.value, overpayConfirmed})
        : await recordPayment(services, newId, {
            billId,
            fromPersonId: fromId as EntityId,
            amountMinor: parsed.value,
            occurredOn: date.trim(),
            occurredTz: f.timeZone,
            today,
            note: note.trim(),
            overpayConfirmed,
          });
      setSaving(false);
      if (!r.ok) {
        fail(r.error);
        return;
      }
    } catch {
      setSaving(false);
      setSaveFailed(true);
      return;
    }
    ui.showSnackbar(t(correcting ? 'payment.corrected' : 'payment.recorded'));
    nav.goBack();
  };

  const parsedNow = currency ? parseAmount(amount, f.symbols, currency, {allowZero: correcting}) : null;
  const entered = parsedNow?.ok ? parsedNow.value : 0;
  const errorCount = Object.keys(errors).length;
  // Already overpaid → owes 0; the dialog never shows a negative debt.
  const owes = overpay != null && overpay > 0n ? overpay : 0n;

  return (
    <ScreenFrame
      testID={correcting ? 'record-payment-correct-screen' : 'record-payment-screen'}
      title={t(correcting ? 'payment.correct.title' : 'payment.record.title')}
      footer={
        loadState === 'ready' ? (
          <Button
            testID="record-payment-save"
            label={t(correcting ? 'payment.correct.confirm' : 'payment.record.cta')}
            loading={saving}
            onPress={() => save()}
          />
        ) : null
      }>
      <Button testID="record-payment-close" variant="text" icon="close" label={t('common.close')} onPress={() => nav.goBack()} />
      <AppText testID="record-payment-disclaimer">{t('payment.disclaimer')}</AppText>
      {loadState === 'loading' ? <View testID="record-payment-state-loading-bill" accessibilityLabel={t('state.loading')} /> : null}
      {loadState === 'error' ? <ErrorState testID="record-payment-state-error" onRetry={load} retryTestID="record-payment-retry" /> : null}
      {saving ? <View testID="record-payment-state-loading" accessibilityLabel={t('common.saving')} /> : null}
      {saveFailed ? (
        <EmptyState
          testID="record-payment-state-save-failed"
          icon="error"
          title={t('state.saveFailed.title')}
          body={t('state.saveFailed.body')}
          action={{testID: 'record-payment-retry-save', label: t('common.retry'), onPress: () => save()}}
          compact
        />
      ) : null}
      {errorCount > 0 ? (
        <View testID="record-payment-state-validation" accessibilityLiveRegion="polite">
          <AppText color="error">{t('txn.error.summary', {count: errorCount})}</AppText>
        </View>
      ) : null}
      {rev ? (
        <>
          {original ? (
            <View style={styles.group}>
              <AppText>{t('payment.correct.body', {amount: money(original.amountMinor)})}</AppText>
              <MoneyText
                testID="record-payment-amount-original"
                minor={original.amountMinor}
                money={digitsOf(original.money)}
                symbols={f.symbols}
                accessibilityLabel={`${t('payment.event.payment')}, ${money(original.amountMinor)}`}
              />
            </View>
          ) : null}
          <View testID="record-payment-field-from" style={styles.group}>
            <AppText variant="bodySm" color="onSurfaceVariant">
              {t('payment.field.from')}
            </AppText>
            {correcting ? (
              <AppText variant="bodyMdStrong">{name(fromId ?? '')}</AppText>
            ) : (
              <Choices
                wrap
                options={debtors.map((p, i) => ({
                  value: p.personId as string,
                  label: name(p.personId),
                  testID: `record-payment-field-from-row-${i}`,
                }))}
                selected={from ?? ''}
                onSelect={v => setFrom(v)}
              />
            )}
            {errors.from ? <FieldError testID="record-payment-field-from-error" message={errors.from} /> : null}
          </View>
          <View style={styles.group}>
            <AppText variant="bodySm" color="onSurfaceVariant">
              {t('payment.field.to')}
            </AppText>
            <AppText testID="record-payment-to" variant="bodyMdStrong">
              {name(rev.payerPersonId)}
            </AppText>
          </View>
          <MoneyInput
            testID="record-payment-field-amount"
            currencyTestID="record-payment-field-currency"
            label={`${t('payment.field.amount')}, ${code}`}
            currencyCode={code}
            currencyAccessibilityLabel={t('payment.field.currency.fixed', {code})}
            value={amount}
            onChangeText={setAmount}
            preview={correcting ? t('payment.correct.toZero') : t('payment.field.currency.fixed', {code})}
            error={errors.amount}
          />
          {!correcting && fromId && outstanding > 0n ? (
            <Chip
              testID="record-payment-pay-full"
              tone="neutral"
              icon="check_circle"
              label={t('payment.payFull', {amount: money(outstanding)})}
              onPress={() => setAmount(formatMinor(outstanding, rev.money, f.symbols))}
            />
          ) : null}
          {fromId ? (
            <View style={styles.row}>
              <AppText variant="bodySm" color="onSurfaceVariant" style={styles.flex}>
                {t('settle.outstanding')}
              </AppText>
              <MoneyText
                testID="record-payment-amount-outstanding"
                minor={outstanding > 0n ? outstanding : 0n}
                money={digitsOf(rev.money)}
                symbols={f.symbols}
                accessibilityLabel={`${t('settle.outstanding')}, ${money(outstanding > 0n ? outstanding : 0n)}`}
              />
            </View>
          ) : null}
          {!correcting ? (
            <>
              <TextField
                testID="record-payment-field-date"
                label={t('payment.field.date')}
                value={date}
                onChangeText={setDate}
                keyboardType="numbers-and-punctuation"
                hint={isLocalDate(date.trim()) ? f.date(date.trim()) : undefined}
                error={errors.date}
              />
              <TextField
                testID="record-payment-field-note"
                label={`${t('payment.field.note')} (${t('common.optional')})`}
                value={note}
                onChangeText={setNote}
                multiline
              />
            </>
          ) : null}
        </>
      ) : null}
      <ConfirmDialog
        name="payment-overpay"
        visible={overpay != null}
        title={t('payment.overpay.title')}
        body={t('payment.overpay.body', {
          name: name(fromId ?? ''),
          outstanding: money(owes),
          amount: money(entered),
          excess: money(BigInt(entered) - owes),
        })}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('payment.overpay.confirm', {amount: money(entered)})}
        onCancel={() => setOverpay(null)}
        onConfirm={() => save(true)}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  group: {gap: space.xs},
  row: {flexDirection: 'row', alignItems: 'center', gap: space.sm},
  flex: {flex: 1},
});
