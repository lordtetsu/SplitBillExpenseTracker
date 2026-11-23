// screens/period-overview.md (MO-014, ST-EXP-04): one section per currency, base first, never
// combined (GV-23); bills count only Me's share and payments count as nothing (R3).
import React, {useCallback, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {loadReport, type CategoryLine, type CurrencySection} from '../../../application/report';
import {ACTIVITY_TABLES} from '../../../application/transactions';
import {periodOf, rangeOf, shiftPeriod, type DateRange, type PeriodKind} from '../../../domain/shared/period';
import {isLocalDate} from '../../../domain/shared/sync';
import type {Category} from '../../../domain/transaction/category';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, Chip, Choices, EmptyState, ErrorState, MoneyText, ScreenFrame, TextField} from '../../components';
import {digitsOf, useFormat} from '../../format/useFormat';
import {useDelayed, useLiveQuery} from '../../hooks';
import {useI18n} from '../../i18n';
import {useSession} from '../../session';
import {radius, space, useTheme} from '../../theme';
import {useCategoryLabel} from './common';

type Mode = PeriodKind | 'custom';

export function PeriodOverviewScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const {services, prefs} = useSession();
  const f = useFormat();
  const [mode, setMode] = useState<Mode>('month');
  const [range, setRange] = useState<DateRange>(() => periodOf('month', f.today(), f.weekStart));
  const [custom, setCustom] = useState({from: range.from, to: range.to});
  const customRange = rangeOf(custom.from.trim(), custom.to.trim());
  const active = mode === 'custom' ? customRange : range;

  const load = useCallback(async () => {
    if (!active) {
      return {sections: [] as CurrencySection[], categories: [] as Category[]};
    }
    const [sections, categories] = await Promise.all([
      loadReport(services, active, prefs.baseCurrency),
      services.repos.categories.list(),
    ]);
    return {sections, categories};
    // active is rebuilt each render; its two dates are the real inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [services, prefs.baseCurrency, active?.from, active?.to]);
  const q = useLiveQuery(load, ACTIVITY_TABLES);
  const slow = useDelayed(q.status === 'loading');
  const sections = q.data?.sections ?? [];
  const empty = sections.every(s => s.lines.length === 0);

  // Switching week/month keeps today when it is inside the shown period, else the period's start.
  const today = f.today();
  const anchor = range.from <= today && today <= range.to ? today : range.from;
  const pick = (m: Mode) => {
    setMode(m);
    if (m !== 'custom') {
      setRange(periodOf(m, anchor, f.weekStart));
    }
  };

  return (
    <ScreenFrame testID="period-overview-screen" title={t('report.title')} onBack={() => nav.goBack()}>
      <AppText variant="bodyMdStrong">{t('report.period')}</AppText>
      <Choices
        options={[
          {value: 'week' as const, label: t('report.period.week'), testID: 'period-overview-period-week'},
          {value: 'month' as const, label: t('report.period.month'), testID: 'period-overview-period-month'},
          {value: 'custom' as const, label: t('report.period.custom'), testID: 'period-overview-period-custom'},
        ]}
        selected={mode}
        onSelect={pick}
        wrap
      />
      {active ? (
        <AppText testID="period-overview-range" variant="caption" color="onSurfaceVariant">
          {f.date(active.from)} – {f.date(active.to)}
        </AppText>
      ) : null}
      {mode === 'custom' ? (
        <>
          <TextField
            testID="period-overview-field-date-from"
            label={t('common.dateFrom')}
            value={custom.from}
            onChangeText={from => setCustom(c => ({...c, from}))}
            keyboardType="numbers-and-punctuation"
            error={isLocalDate(custom.from.trim()) ? undefined : t('txn.error.dateRequired')}
          />
          <TextField
            testID="period-overview-field-date-to"
            label={t('common.dateTo')}
            value={custom.to}
            onChangeText={to => setCustom(c => ({...c, to}))}
            keyboardType="numbers-and-punctuation"
            error={
              !isLocalDate(custom.to.trim())
                ? t('txn.error.dateRequired')
                : isLocalDate(custom.from.trim()) && !customRange
                  ? t('common.dateRange.order')
                  : undefined
            }
          />
        </>
      ) : (
        <View style={styles.row}>
          <Button
            testID="period-overview-prev"
            variant="text"
            icon="chevron_left"
            label={t('report.period.prev')}
            onPress={() => setRange(r => shiftPeriod(mode, r, -1, f.weekStart))}
          />
          <View style={styles.flex} />
          <Button
            testID="period-overview-next"
            variant="text"
            icon="chevron_right"
            label={t('report.period.next')}
            onPress={() => setRange(r => shiftPeriod(mode, r, 1, f.weekStart))}
          />
        </View>
      )}
      <AppText variant="caption" color="onSurfaceVariant">
        {t('report.shareNote')}
      </AppText>
      {sections.length > 1 ? (
        <AppText variant="caption" color="onSurfaceVariant">
          {t('report.notCombined')}
        </AppText>
      ) : null}
      {q.status === 'loading' && slow ? (
        <View testID="period-overview-state-loading" accessibilityLabel={t('state.loading')} />
      ) : null}
      {q.status === 'error' ? (
        <ErrorState testID="period-overview-state-error" retryTestID="period-overview-retry" onRetry={q.retry} />
      ) : null}
      {q.status === 'ready' && empty ? (
        <EmptyState testID="period-overview-state-empty" title={t('report.empty')} compact />
      ) : null}
      {q.status === 'ready' && !empty
        ? sections.map((s, i) => <Section key={s.currency} index={i} section={s} categories={q.data.categories} />)
        : null}
    </ScreenFrame>
  );
}

function Section({index, section: s, categories}: {index: number; section: CurrencySection; categories: Category[]}) {
  const {t} = useI18n();
  const {colors} = useTheme();
  const f = useFormat();
  const label = useCategoryLabel();
  const id = `period-overview-currency-row-${index}`;
  const lineLabel = (l: CategoryLine) => {
    if (l.categoryId === 'billShares') {
      return t('txn.type.billShare');
    }
    const c = categories.find(x => x.id === l.categoryId);
    return c ? label(c) : t(l.kind === 'income' ? 'txn.type.income' : 'txn.type.expense');
  };
  const tile = (key: 'income' | 'expense' | 'net', minor: bigint) => (
    <View style={styles.tile}>
      <AppText variant="bodySm" color="onSurfaceVariant">
        {t(`report.${key}`)}
      </AppText>
      <MoneyText
        testID={`${id}-amount-${key}`}
        minor={minor}
        money={digitsOf(s.currency)}
        symbols={f.symbols}
        signDisplay={key === 'net' ? 'exceptZero' : 'auto'}
        accessibilityLabel={`${t(`report.${key}`)}, ${f.money(minor, s.currency, key === 'net' ? 'exceptZero' : 'auto')}`}
      />
    </View>
  );
  return (
    <View testID={id} style={[styles.section, {backgroundColor: colors.surfaceContainerHigh}]}>
      <View style={styles.row}>
        <AppText variant="headlineSm" accessibilityRole="header" style={styles.flex}>
          {t('report.perCurrency', {code: s.currency})}
        </AppText>
        {s.pending ? <Chip testID={`${id}-status`} tone="pending" icon="pending" label={t('status.conversionPending')} /> : null}
      </View>
      <View style={styles.tiles}>
        {tile('income', s.incomeMinor)}
        {tile('expense', s.expenseMinor)}
        {tile('net', s.netMinor)}
      </View>
      {s.lines.length ? <AppText variant="bodyMdStrong">{t('report.byCategory')}</AppText> : null}
      {s.lines.map((l, j) => {
        const name = lineLabel(l);
        const amount = f.money(l.totalMinor, s.currency);
        const percent = percentText(t, l);
        return (
          <View
            key={`${l.kind}-${String(l.categoryId)}`}
            testID={`${id}-category-row-${j}`}
            accessible
            accessibilityLabel={t('a11y.report.categoryRow', {category: name, amount, percent})}
            style={styles.row}>
            <AppText style={styles.flex}>{name}</AppText>
            <AppText variant="caption" color="onSurfaceVariant">
              {percent}
            </AppText>
            <MoneyText
              testID={`${id}-category-row-${j}-amount`}
              minor={l.totalMinor}
              money={digitsOf(s.currency)}
              symbols={f.symbols}
              accessibilityLabel={amount}
            />
          </View>
        );
      })}
    </View>
  );
}

/** Never "0%" for a category that has spending (report.byCategory.percentLessThanOne). */
export const percentText = (t: ReturnType<typeof useI18n>['t'], l: Pick<CategoryLine, 'percent' | 'totalMinor'>) =>
  l.percent === 0 && l.totalMinor > 0n
    ? t('report.byCategory.percentLessThanOne')
    : t('report.byCategory.percent', {pct: l.percent});

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: space.sm},
  flex: {flex: 1},
  section: {gap: space.md, padding: space.lg, borderRadius: radius.lg},
  tiles: {flexDirection: 'row', flexWrap: 'wrap', gap: space.lg},
  tile: {gap: 2, flexGrow: 1},
});
