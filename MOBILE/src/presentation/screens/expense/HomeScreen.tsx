// screens/home.md (MO-014): base-currency hero for this month, quick actions, last 5 rows. Live: a
// save anywhere re-reads through UnitOfWork.subscribe (QA A6).
import React, {useCallback} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {loadReport} from '../../../application/report';
import {ACTIVITY_TABLES, listActivity} from '../../../application/transactions';
import {monthOf} from '../../../domain/shared/period';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, EmptyState, ErrorState, ListRow, MoneyText, ScreenFrame} from '../../components';
import {digitsOf, useFormat} from '../../format/useFormat';
import {useDelayed, useLiveQuery} from '../../hooks';
import {useI18n} from '../../i18n';
import {useSession} from '../../session';
import {radius, space, useTheme} from '../../theme';
import {ActivityTile, useCategoryLabel} from './common';

// shortcut: the R8 sheet (privacy-sheet) is not built yet; the chip is present so the hook is stable.
const openPrivacySheet = () => {};

export function HomeScreen() {
  const {t} = useI18n();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {services, prefs} = useSession();
  const f = useFormat();
  const label = useCategoryLabel();
  const base = prefs.baseCurrency;
  const today = f.today();
  const load = useCallback(async () => {
    const [sections, rows] = await Promise.all([
      loadReport(services, monthOf(today), base),
      listActivity(services, {}, label),
    ]);
    // shortcut: reads the whole list for the last 5; add a LIMIT query if lists get large.
    return {sections, recent: rows.slice(0, 5)};
  }, [services, base, label, today]);
  const q = useLiveQuery(load, ACTIVITY_TABLES);
  const slow = useDelayed(q.status === 'loading');
  const baseSection = q.data?.sections.find(s => s.currency === base);
  const others = (q.data?.sections.length ?? 0) - (baseSection ? 1 : 0);
  const zero = 0n;

  return (
    <ScreenFrame testID="home-screen" title={t('app.shortName')} onLocalOnlyPress={openPrivacySheet}>
      {q.status === 'loading' && slow ? <View testID="home-state-loading" accessibilityLabel={t('state.loading')} /> : null}
      {q.status === 'error' ? (
        <ErrorState testID="home-state-error" retryTestID="home-retry" onRetry={q.retry} />
      ) : null}
      {q.status === 'ready' && base ? (
        <Pressable
          testID="home-hero"
          onPress={() => nav.navigate('PeriodOverview')}
          accessibilityRole="button"
          accessibilityLabel={`${t('home.net')}, ${f.money(baseSection?.netMinor ?? zero, base, 'exceptZero')}`}
          style={[styles.hero, {backgroundColor: colors.surfaceContainerHigh}]}>
          <AppText variant="bodyMd" color="onSurfaceVariant">
            {t('home.net')} · {t('home.period.thisMonth')}
          </AppText>
          <MoneyText
            testID="home-amount-net"
            minor={baseSection?.netMinor ?? zero}
            money={digitsOf(base)}
            symbols={f.symbols}
            signDisplay="exceptZero"
            variant="numeralLg"
            accessibilityLabel={`${t('home.net')}, ${f.money(baseSection?.netMinor ?? zero, base, 'exceptZero')}`}
          />
          <View style={styles.tiles}>
            <Stat
              label={t('home.income')}
              testID="home-amount-income"
              minor={baseSection?.incomeMinor ?? zero}
              code={base}
              a11y={t('a11y.money.income', {amount: f.money(baseSection?.incomeMinor ?? zero, base)})}
            />
            <Stat
              label={t('home.expense')}
              testID="home-amount-expense"
              minor={baseSection?.expenseMinor ?? zero}
              code={base}
              a11y={t('a11y.money.expense', {amount: f.money(baseSection?.expenseMinor ?? zero, base)})}
            />
          </View>
        </Pressable>
      ) : null}
      {others > 0 ? (
        <Button
          testID="home-other-currencies"
          variant="text"
          label={t('home.otherCurrencies', {count: others})}
          onPress={() => nav.navigate('PeriodOverview')}
        />
      ) : null}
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
      <View style={styles.header}>
        <AppText variant="headlineSm" accessibilityRole="header" style={styles.flex}>
          {t('home.recent')}
        </AppText>
        <Button
          testID="home-see-all"
          variant="text"
          label={t('home.seeAll')}
          onPress={() => nav.navigate('MainTabs', {screen: 'Transactions'})}
        />
      </View>
      {q.status === 'ready' && q.data.recent.length === 0 ? (
        <EmptyState testID="home-state-empty" title={t('home.empty.title')} body={t('home.empty.body')} />
      ) : null}
      {q.data?.recent.map((row, i) => (
        <ActivityTile
          key={row.type === 'txn' ? row.txn.id : row.share.billId}
          testID={`home-recent-row-${i}`}
          row={row}
          onPress={() =>
            row.type === 'txn'
              ? nav.navigate('TransactionForm', {transactionId: row.txn.id})
              : nav.navigate('BillDetail', {billId: row.share.billId})
          }
        />
      ))}
      <Button testID="home-reports" variant="text" label={t('home.reports')} onPress={() => nav.navigate('PeriodOverview')} />
    </ScreenFrame>
  );
}

function Stat({label, testID, minor, code, a11y}: {label: string; testID: string; minor: bigint; code: string; a11y: string}) {
  const f = useFormat();
  return (
    <View style={styles.stat}>
      <AppText variant="bodySm" color="onSurfaceVariant">
        {label}
      </AppText>
      <MoneyText testID={testID} minor={minor} money={digitsOf(code)} symbols={f.symbols} accessibilityLabel={a11y} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {borderRadius: radius.lg, padding: space.lg, gap: space.sm},
  tiles: {flexDirection: 'row', flexWrap: 'wrap', gap: space.lg},
  stat: {gap: 2, flexGrow: 1},
  header: {flexDirection: 'row', alignItems: 'center'},
  flex: {flex: 1},
});
