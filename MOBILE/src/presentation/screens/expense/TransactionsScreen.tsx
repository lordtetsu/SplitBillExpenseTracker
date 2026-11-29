// screens/transactions.md (MO-014, ST-EXP-03): list grouped by stored local date, local search
// (300 ms debounce), filter panel (date, type, category, one-currency amount per B8). Live updates.
import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {ACTIVITY_TABLES, listActivity, type ActivityFilter, type ActivityRow} from '../../../application/transactions';
import {getCurrency} from '../../../domain/money/currency';
import {parseAmount, type ParseError} from '../../../domain/money/decimal';
import type {EntityId} from '../../../domain/shared/entityId';
import {isLocalDate} from '../../../domain/shared/sync';
import {addDays, rangeOf} from '../../../domain/shared/period';
import type {Category} from '../../../domain/transaction/category';
import {useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {AppText, Button, Chip, Choices, EmptyState, ErrorState, ScreenFrame, TextField} from '../../components';
import {useFormat} from '../../format/useFormat';
import {useDelayed, useLiveQuery} from '../../hooks';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {radius, space, useTheme} from '../../theme';
import {ActivityTile, useCategoryLabel} from './common';

interface FilterDraft {
  from: string;
  to: string;
  kind: 'all' | 'expense' | 'income';
  categoryIds: EntityId[];
  currency: string | null;
  min: string;
  max: string;
}
const NO_FILTER: FilterDraft = {from: '', to: '', kind: 'all', categoryIds: [], currency: null, min: '', max: ''};
type FilterErrors = Partial<Record<'from' | 'to' | 'currency' | 'min' | 'max', string>>;

const AMOUNT_KEY: Partial<Record<ParseError['code'], MessageKey>> = {
  PARSE_TOO_MANY_FRACTION_DIGITS: 'txn.error.tooManyDecimals',
  AMOUNT_TOO_LARGE: 'money.error.tooLarge',
};

export function TransactionsScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const ui = useAppUi();
  const {services} = useSession();
  const f = useFormat();
  const label = useCategoryLabel();

  const [search, setSearch] = useState('');
  const [text, setText] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setText(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const [applied, setApplied] = useState<FilterDraft>(NO_FILTER);
  const [draft, setDraft] = useState<FilterDraft | null>(null);
  const [errors, setErrors] = useState<FilterErrors>({});

  /** Validates the panel; returns the use-case filter or the field errors. */
  const toFilter = useCallback(
    (fd: FilterDraft): {filter: ActivityFilter; errors: FilterErrors} => {
      const e: FilterErrors = {};
      const filter: ActivityFilter = {};
      if (fd.from || fd.to) {
        const [from, to] = [fd.from.trim(), fd.to.trim()];
        const range = rangeOf(from || '0000-01-01', to || '9999-12-31');
        if (from && !isLocalDate(from)) {
          e.from = t('txn.error.dateRequired');
        } else if (to && !isLocalDate(to)) {
          e.to = t('txn.error.dateRequired');
        } else if (!range) {
          e.to = t('common.dateRange.order');
        } else {
          filter.range = range;
        }
      }
      if (fd.kind !== 'all') {
        filter.kind = fd.kind;
      }
      if (fd.categoryIds.length) {
        filter.categoryIds = fd.categoryIds;
      }
      const cur = fd.currency ? getCurrency(fd.currency) : undefined;
      if ((fd.min || fd.max) && !cur) {
        e.currency = t('filter.amount.currencyRequired');
      } else if (cur) {
        const bound = (s: string, k: 'min' | 'max') => {
          if (!s.trim()) {
            return undefined;
          }
          const r = parseAmount(s, f.symbols, cur, {allowZero: true});
          if (!r.ok) {
            e[k] = t(AMOUNT_KEY[r.error.code] ?? 'txn.error.amountFormat', {code: cur.code, digits: cur.appDigits, example: ''});
            return undefined;
          }
          return r.value;
        };
        const [minMinor, maxMinor] = [bound(fd.min, 'min'), bound(fd.max, 'max')];
        if (minMinor != null && maxMinor != null && minMinor > maxMinor) {
          e.max = t('filter.amount.minMax');
        }
        filter.amount = {currency: cur.code, minMinor, maxMinor};
      }
      return {filter, errors: e};
    },
    [t, f.symbols],
  );

  const activeFilter = useMemo(() => ({...toFilter(applied).filter, text}), [toFilter, applied, text]);
  const load = useCallback(() => listActivity(services, activeFilter, label), [services, activeFilter, label]);
  const q = useLiveQuery(load, ACTIVITY_TABLES);
  const slow = useDelayed(q.status === 'loading');
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    services.repos.categories.list().then(setCategories, () => setCategories([]));
  }, [services, draft]);

  const chips = useMemo(() => {
    const out: {label: string; clear: Partial<FilterDraft>}[] = [];
    if (applied.from || applied.to) {
      out.push({label: `${applied.from || '…'} – ${applied.to || '…'}`, clear: {from: '', to: ''}});
    }
    if (applied.kind !== 'all') {
      out.push({label: t(applied.kind === 'income' ? 'txn.type.income' : 'txn.type.expense'), clear: {kind: 'all'}});
    }
    applied.categoryIds.forEach(id => {
      const c = categories.find(x => x.id === id);
      out.push({label: c ? label(c) : t('filter.category'), clear: {categoryIds: applied.categoryIds.filter(x => x !== id)}});
    });
    if (applied.currency) {
      out.push({label: [applied.currency, applied.min, applied.max].filter(Boolean).join(' '), clear: {currency: null, min: '', max: ''}});
    }
    return out;
  }, [applied, categories, label, t]);

  const filtering = chips.length > 0 || text.trim() !== '';
  const clearAll = () => {
    setApplied(NO_FILTER);
    setSearch('');
    setText('');
  };
  const apply = () => {
    if (!draft) {
      return;
    }
    const r = toFilter(draft);
    setErrors(r.errors);
    if (Object.keys(r.errors).length === 0) {
      setApplied(draft);
      setDraft(null);
    }
  };

  const rows = q.data ?? [];
  const today = f.today();
  const header = (date: string) =>
    date === today ? t('common.today') : date === addDays(today, -1) ? t('common.yesterday') : f.date(date);
  const dateOf = (r: ActivityRow) => (r.type === 'txn' ? r.txn.occurredOn : r.share.occurredOn);
  let headerIndex = 0;

  return (
    <ScreenFrame
      testID="transactions-screen"
      title={t('nav.transactions')}
      footer={<Button testID="transactions-add" icon="add" label={t('home.quick.add')} onPress={() => nav.navigate('TransactionForm')} />}>
      <TextField
        testID="transactions-field-search"
        label={t('common.search')}
        placeholder={t('txn.search.placeholder')}
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.wrap}>
        <Button
          testID="transactions-filter-open"
          variant="outline"
          icon="filter_list"
          label={chips.length ? `${t('filter.title')} · ${t('filter.active', {count: chips.length})}` : t('filter.title')}
          onPress={() => {
            setErrors({});
            setDraft(draft ? null : applied);
          }}
        />
        {chips.map((c, i) => (
          <Chip
            key={`${c.label}-${i}`}
            testID={`transactions-filter-chip-row-${i}`}
            icon="close"
            label={c.label}
            accessibilityLabel={t('a11y.filter.remove', {filter: c.label})}
            onPress={() => setApplied(cur => ({...cur, ...c.clear}))}
          />
        ))}
      </View>
      {draft ? (
        <View testID="filter-sheet" style={[styles.sheet, {backgroundColor: colors.surfaceContainerHigh}]}>
          <AppText variant="headlineSm" accessibilityRole="header">
            {t('filter.title')}
          </AppText>
          <AppText variant="bodyMdStrong">{t('filter.dateRange')}</AppText>
          <TextField
            testID="filter-field-date-from"
            label={t('common.dateFrom')}
            value={draft.from}
            onChangeText={from => setDraft({...draft, from})}
            keyboardType="numbers-and-punctuation"
            hint={t('filter.dateRange.hint')}
            error={errors.from}
          />
          <TextField
            testID="filter-field-date-to"
            label={t('common.dateTo')}
            value={draft.to}
            onChangeText={to => setDraft({...draft, to})}
            keyboardType="numbers-and-punctuation"
            error={errors.to}
          />
          <AppText variant="bodyMdStrong">{t('filter.type')}</AppText>
          <Choices
            options={[
              {value: 'all' as const, label: t('filter.type.all'), testID: 'filter-type-all'},
              {value: 'expense' as const, label: t('txn.type.expense'), testID: 'filter-type-expense'},
              {value: 'income' as const, label: t('txn.type.income'), testID: 'filter-type-income'},
            ]}
            selected={draft.kind}
            onSelect={kind => setDraft({...draft, kind})}
          />
          {categories.length ? (
            <>
              <AppText variant="bodyMdStrong">{t('filter.category')}</AppText>
              <Choices
                wrap
                options={categories.map((c, i) => ({
                  value: c.id,
                  label: c.archivedAt ? `${label(c)} · ${t('category.archived')}` : label(c),
                  testID: `filter-category-row-${i}`,
                }))}
                selected={draft.categoryIds}
                onSelect={id =>
                  setDraft({
                    ...draft,
                    categoryIds: draft.categoryIds.includes(id)
                      ? draft.categoryIds.filter(x => x !== id)
                      : [...draft.categoryIds, id],
                  })
                }
              />
            </>
          ) : null}
          <AppText variant="bodyMdStrong">{t('filter.amount')}</AppText>
          <Button
            testID="filter-field-amount-currency"
            variant="outline"
            label={`${t('filter.amount.currency')}: ${draft.currency ?? '—'}`}
            onPress={() => {
              ui.currencyRequest.current = {selected: draft.currency, onPick: code => setDraft(cur => cur && {...cur, currency: code})};
              nav.navigate('CurrencyPicker');
            }}
          />
          {errors.currency ? (
            <AppText testID="filter-field-amount-currency-error" color="error" accessibilityLiveRegion="polite">
              {errors.currency}
            </AppText>
          ) : null}
          {draft.currency ? (
            <>
              <TextField
                testID="filter-field-amount-min"
                label={`${t('filter.amount.min')}, ${draft.currency}`}
                value={draft.min}
                onChangeText={min => setDraft({...draft, min})}
                error={errors.min}
              />
              <TextField
                testID="filter-field-amount-max"
                label={`${t('filter.amount.max')}, ${draft.currency}`}
                value={draft.max}
                onChangeText={max => setDraft({...draft, max})}
                error={errors.max}
              />
              <AppText variant="caption" color="onSurfaceVariant">
                {t('filter.amount.hint', {code: draft.currency})} {t('filter.amount.billShareHint')}
              </AppText>
            </>
          ) : null}
          <View style={styles.wrap}>
            <Button testID="filter-clear" variant="text" label={t('common.clear')} onPress={() => setDraft(NO_FILTER)} />
            <Button testID="filter-apply" label={t('common.apply')} onPress={apply} />
          </View>
        </View>
      ) : null}
      {q.status === 'loading' && slow ? <View testID="transactions-state-loading" accessibilityLabel={t('state.loading')} /> : null}
      {q.status === 'error' ? (
        <ErrorState testID="transactions-state-error" retryTestID="transactions-retry" onRetry={q.retry} />
      ) : null}
      {q.status === 'ready' && rows.length === 0 && !filtering ? (
        <EmptyState
          testID="transactions-state-empty"
          title={t('txn.list.empty.title')}
          body={t('txn.list.empty.body')}
          action={{testID: 'transactions-empty-add', label: t('home.quick.add'), onPress: () => nav.navigate('TransactionForm')}}
        />
      ) : null}
      {q.status === 'ready' && rows.length === 0 && filtering ? (
        <EmptyState
          testID="transactions-state-filtered-empty"
          title={t('txn.list.noResults.title')}
          body={t('txn.list.noResults.body')}
          action={{testID: 'transactions-clear', label: t('common.clear'), onPress: clearAll}}
        />
      ) : null}
      {rows.map((row, i) => {
        const first = i === 0 || dateOf(rows[i - 1]) !== dateOf(row);
        return (
          <React.Fragment key={row.type === 'txn' ? row.txn.id : row.share.billId}>
            {first ? (
              <AppText testID={`transactions-header-row-${headerIndex++}`} variant="bodyMdStrong" accessibilityRole="header">
                {header(dateOf(row))}
              </AppText>
            ) : null}
            <ActivityTile
              testID={`transactions-list-row-${i}`}
              row={row}
              onPress={() =>
                row.type === 'txn'
                  ? nav.navigate('TransactionForm', {transactionId: row.txn.id})
                  : nav.navigate('BillDetail', {billId: row.share.billId})
              }
            />
          </React.Fragment>
        );
      })}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  wrap: {flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, alignItems: 'center'},
  sheet: {gap: space.md, padding: space.lg, borderRadius: radius.lg},
});
