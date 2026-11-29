// screens/transaction-form.md (MO-014, ST-EXP-01): add/edit expense or income. Parsing is the domain
// parser (rejects, never rounds, B1); saving is the use case (one unit of work with its outbox op).
// The form state lives in memory: kept while backgrounded and after a failed save, never persisted.
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, BackHandler, StyleSheet, Text, TextInput, View} from 'react-native';
import {useRoute, RouteProp} from '@react-navigation/native';
import {
  addCategory,
  createTransaction,
  deleteTransaction,
  editTransaction,
  restoreTransaction,
  type SaveTransactionError,
  type TransactionInput,
} from '../../../application/transactions';
import {getCurrency} from '../../../domain/money/currency';
import {formatMinor, parseAmount, type ParseError} from '../../../domain/money/decimal';
import type {EntityId} from '../../../domain/shared/entityId';
import {isLocalDate} from '../../../domain/shared/sync';
import type {Category} from '../../../domain/transaction/category';
import type {Transaction, TransactionKind} from '../../../domain/transaction/transaction';
import {RootStackParamList, useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {
  AppText,
  Button,
  Choices,
  ConfirmDialog,
  EmptyState,
  FieldError,
  MoneyInput,
  ScreenFrame,
  TextField,
} from '../../components';
import {useFormat} from '../../format/useFormat';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {space} from '../../theme';
import {useCategoryLabel} from './common';

type Field = 'amount' | 'date' | 'category';
type Errors = Partial<Record<Field, string>>;

interface Draft {
  kind: TransactionKind;
  amount: string;
  currency: string;
  date: string;
  categoryId: EntityId | null;
  note: string;
}

const PARSE_KEY: Record<ParseError['code'], MessageKey> = {
  PARSE_EMPTY: 'txn.error.amountRequired',
  PARSE_SIGN_NOT_ALLOWED: 'txn.error.amountFormat',
  PARSE_INVALID: 'txn.error.amountFormat',
  PARSE_TOO_MANY_FRACTION_DIGITS: 'txn.error.tooManyDecimals',
  AMOUNT_ZERO: 'txn.error.amountPositive',
  AMOUNT_TOO_LARGE: 'money.error.tooLarge',
  PERCENT_OUT_OF_RANGE: 'txn.error.amountFormat',
};

export function TransactionFormScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const editId = useRoute<RouteProp<RootStackParamList, 'TransactionForm'>>().params?.transactionId as
    | EntityId
    | undefined;
  const {services, prefs} = useSession();
  const ui = useAppUi();
  const f = useFormat();
  const label = useCategoryLabel();
  // One ID per add form: a retry after a failed save reuses it, so it can never save twice.
  const newId = useRef(services.ids.newId()).current;

  const [loaded, setLoaded] = useState<Transaction | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'error' | 'ready'>(editId ? 'loading' : 'ready');
  const [categories, setCategories] = useState<Category[]>([]);
  const initial = useRef<Draft | null>(null);
  const [d, setD] = useState<Draft>({
    kind: 'expense',
    amount: '',
    currency: prefs.baseCurrency ?? 'USD',
    date: f.today(),
    categoryId: null,
    note: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [more, setMore] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const amountRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const dateRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const categoryRef = useRef<React.ComponentRef<typeof Text>>(null);
  const focusTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(focusTimer.current), []);
  const [catSheet, setCatSheet] = useState<{name: string; error?: string} | null>(null);

  const loadAll = useCallback(async () => {
    setLoadState(editId ? 'loading' : 'ready');
    try {
      setCategories(await services.repos.categories.list());
      if (editId) {
        const txn = await services.repos.transactions.get(editId);
        if (!txn) {
          setLoadState('error');
          return;
        }
        const digits = {isoExponent: txn.money.isoExponent, appDigits: txn.money.appDigits};
        const draft: Draft = {
          kind: txn.kind,
          amount: formatMinor(txn.amountMinor, digits, f.symbols),
          currency: txn.money.currency,
          date: txn.occurredOn,
          categoryId: txn.categoryId,
          note: txn.note,
        };
        initial.current = draft;
        setLoaded(txn);
        setD(draft);
        setLoadState('ready');
      }
    } catch {
      setLoadState('error');
    }
    // f.symbols only formats the loaded amount once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, services]);
  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const set = (patch: Partial<Draft>) => setD(cur => ({...cur, ...patch}));
  const dirty = initial.current
    ? JSON.stringify(initial.current) !== JSON.stringify(d)
    : d.amount !== '' || d.note !== '' || d.categoryId != null;

  const leave = useCallback(() => (dirty ? setConfirmDiscard(true) : nav.goBack()), [dirty, nav]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      leave();
      return true;
    });
    return () => sub.remove();
  }, [leave]);

  const currency = getCurrency(d.currency);
  const parsed = currency ? parseAmount(d.amount, f.symbols, currency) : null;
  const preview =
    parsed?.ok && currency ? t('txn.amount.preview', {amount: f.money(parsed.value, d.currency)}) : undefined;
  const amountError = (e: ParseError) =>
    t(PARSE_KEY[e.code], {
      code: d.currency,
      digits: currency?.appDigits ?? 0,
      example: currency ? formatMinor(12345 * 10 ** currency.isoExponent, currency, f.symbols) : '',
    });

  const visible = categories.filter(
    c => c.kind === d.kind && (c.archivedAt == null || c.id === loaded?.categoryId),
  );

  const save = async () => {
    const next: Errors = {};
    if (!parsed || !parsed.ok) {
      next.amount = parsed ? amountError(parsed.error) : t('txn.error.amountRequired');
    }
    if (!isLocalDate(d.date.trim())) {
      next.date = t('txn.error.dateRequired');
    }
    if (!visible.some(c => c.id === d.categoryId)) {
      next.category = t('txn.error.categoryRequired');
    }
    setErrors(next);
    const count = Object.keys(next).length;
    if (count > 0 || !parsed?.ok) {
      AccessibilityInfo.announceForAccessibility(t('txn.error.summary', {count}));
      // D-QA-C7-01: move input + screen-reader focus to the first invalid field, in form order.
      const input = next.amount ? amountRef.current : next.date ? dateRef.current : null;
      input?.focus();
      clearTimeout(focusTimer.current);
      // The delay lets TalkBack finish the summary first (same as onboarding F13).
      focusTimer.current = setTimeout(() => {
        const target = input ?? categoryRef.current;
        if (target) {
          AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
        }
      }, 1000);
      return;
    }
    const input: TransactionInput = {
      kind: d.kind,
      amountMinor: parsed.value,
      currency: d.currency,
      occurredOn: d.date.trim(),
      occurredTz: loaded?.occurredTz ?? f.timeZone,
      categoryId: d.categoryId,
      note: d.note,
    };
    setSaving(true);
    setSaveFailed(false);
    let r: {ok: true} | {ok: false; error: SaveTransactionError};
    try {
      r = loaded
        ? await editTransaction(services, loaded.id, loaded.rev, input)
        : await createTransaction(services, newId, input);
    } catch {
      r = {ok: false, error: {code: 'NOT_FOUND'}};
    }
    setSaving(false);
    if (!r.ok) {
      // Form kept as typed (README §2 save-failed); field-level problems were caught above.
      setSaveFailed(true);
      return;
    }
    ui.showSnackbar(t('txn.saved'));
    nav.goBack();
  };

  const remove = async () => {
    setConfirmDelete(false);
    if (!loaded) {
      return;
    }
    const r = await deleteTransaction(services, loaded.id, loaded.rev).catch(() => null);
    if (!r?.ok) {
      setSaveFailed(true);
      return;
    }
    ui.showSnackbar(t('txn.deleted'), {
      label: t('common.undo'),
      onPress: () => {
        restoreTransaction(services, loaded.id, r.value).catch(() => undefined);
      },
    });
    nav.goBack();
  };

  const saveCategory = async () => {
    if (!catSheet) {
      return;
    }
    const r = await addCategory(services, d.kind, catSheet.name, label).catch(() => null);
    if (!r) {
      setCatSheet({...catSheet, error: t('state.saveFailed.body')});
      return;
    }
    if (!r.ok) {
      setCatSheet({
        ...catSheet,
        error: t(r.error.code === 'DUPLICATE' ? 'category.error.duplicate' : 'category.error.nameRequired'),
      });
      return;
    }
    setCategories(cs => [...cs, r.value]);
    set({categoryId: r.value.id});
    setCatSheet(null);
  };

  const title = loaded ? t('txn.edit.title') : t(d.kind === 'income' ? 'txn.add.title.income' : 'txn.add.title.expense');
  const amountLabel = `${t('txn.field.amount')}, ${d.currency}`;

  return (
    <ScreenFrame
      testID="transaction-form-screen"
      title={title}
      onBack={leave}
      footer={
        loadState === 'ready' ? (
          <Button testID="transaction-form-save" label={t('common.save')} loading={saving} onPress={save} />
        ) : null
      }>
      {loadState === 'loading' ? (
        <View testID="transaction-form-state-loading" accessibilityLabel={t('state.loading')} />
      ) : null}
      {loadState === 'error' ? (
        <EmptyState
          testID="transaction-form-state-error"
          icon="error"
          title={t('state.error.title')}
          body={t('state.error.body')}
          action={{testID: 'transaction-form-retry', label: t('common.retry'), onPress: loadAll}}
        />
      ) : null}
      {loadState === 'ready' ? (
        <>
          {loaded ? (
            <View style={styles.row}>
              <AppText variant="bodyMdStrong" style={styles.flex}>
                {t(loaded.kind === 'income' ? 'txn.type.income' : 'txn.type.expense')}
              </AppText>
              <Button
                testID="transaction-form-more"
                variant="text"
                icon="more_vert"
                label={t('a11y.common.moreFor', {name: title})}
                onPress={() => setMore(m => !m)}
              />
            </View>
          ) : (
            <Choices
              options={[
                {value: 'expense' as const, label: t('txn.type.expense'), testID: 'transaction-form-type-expense'},
                {value: 'income' as const, label: t('txn.type.income'), testID: 'transaction-form-type-income'},
              ]}
              selected={d.kind}
              onSelect={kind => set({kind, categoryId: null})}
            />
          )}
          {more ? (
            <Button
              testID="transaction-form-delete"
              variant="destructive"
              icon="delete"
              label={t('common.delete')}
              onPress={() => setConfirmDelete(true)}
            />
          ) : null}
          {saveFailed ? (
            <EmptyState
              testID="transaction-form-state-save-failed"
              icon="error"
              title={t('state.saveFailed.title')}
              body={t('state.saveFailed.body')}
              compact
            />
          ) : null}
          {Object.keys(errors).length > 0 ? (
            <View testID="transaction-form-state-validation" accessibilityLiveRegion="polite">
              <AppText color="error">{t('txn.error.summary', {count: Object.keys(errors).length})}</AppText>
            </View>
          ) : null}
          <MoneyInput
            ref={amountRef}
            testID="transaction-form-field-amount"
            currencyTestID="transaction-form-field-currency"
            label={amountLabel}
            currencyCode={d.currency}
            currencyAccessibilityLabel={`${t('txn.field.currency')}, ${d.currency}`}
            value={d.amount}
            onChangeText={amount => set({amount})}
            onCurrencyPress={() => {
              ui.currencyRequest.current = {selected: d.currency, onPick: code => set({currency: code})};
              nav.navigate('CurrencyPicker');
            }}
            preview={preview}
            previewTestID="transaction-form-amount-preview"
            error={errors.amount}
          />
          <TextField
            ref={dateRef}
            testID="transaction-form-field-date"
            label={t('txn.field.date')}
            value={d.date}
            onChangeText={date => set({date})}
            keyboardType="numbers-and-punctuation"
            hint={isLocalDate(d.date.trim()) ? f.date(d.date.trim()) : undefined}
            error={errors.date}
          />
          <View testID="transaction-form-field-category" style={styles.group}>
            <AppText ref={categoryRef} variant="bodySm" color="onSurfaceVariant">
              {t('txn.field.category')}
            </AppText>
            <Choices
              wrap
              options={[
                ...visible.map((c, i) => ({value: c.id as string, label: label(c), testID: `transaction-form-category-row-${i}`})),
                {value: '+', label: `+ ${t('category.add')}`, testID: 'transaction-form-category-add'},
              ]}
              selected={d.categoryId ?? ''}
              onSelect={v => (v === '+' ? setCatSheet({name: ''}) : set({categoryId: v as EntityId}))}
            />
            {errors.category ? (
              <FieldError testID="transaction-form-field-category-error" message={errors.category} />
            ) : null}
          </View>
          {catSheet ? (
            <View testID="category-sheet" style={styles.group}>
              <TextField
                testID="category-sheet-field-name"
                label={t('category.add')}
                value={catSheet.name}
                onChangeText={name => setCatSheet({name})}
                autoFocus
                error={catSheet.error}
              />
              <View style={styles.row}>
                <Button testID="category-sheet-cancel" variant="text" label={t('common.cancel')} onPress={() => setCatSheet(null)} />
                <Button testID="category-sheet-save" label={t('common.save')} onPress={saveCategory} />
              </View>
            </View>
          ) : null}
          <TextField
            testID="transaction-form-field-note"
            label={`${t('txn.field.note')} (${t('common.optional')})`}
            value={d.note}
            onChangeText={note => set({note})}
            multiline
          />
        </>
      ) : null}
      <ConfirmDialog
        name="txn-delete"
        visible={confirmDelete}
        destructive
        title={t('txn.delete.title')}
        body={t('txn.delete.body')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('common.delete')}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
      <ConfirmDialog
        name="discard"
        visible={confirmDiscard}
        destructive
        title={t('dialog.discard.title')}
        body={t('dialog.discard.body')}
        cancelLabel={t('common.keepEditing')}
        confirmLabel={t('common.discard')}
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          nav.goBack();
        }}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: space.sm},
  flex: {flex: 1},
  group: {gap: space.sm},
});

