// screens/settlements.md (MO-016, ST-SET-03): Me's position per currency (never combined), then balances
// by person (person ID, per currency, B7) or by bill. Read-only; recording goes to RecordPayment.
import React, {useCallback, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {loadSettlements, SETTLEMENT_TABLES} from '../../../application/payments';
import {combinedStatus, type BillBalance, type PersonBalance} from '../../../domain/ledger/settlement';
import {useRootNavigation} from '../../../navigation/types';
import {AppText, Button, Choices, EmptyState, ErrorState, Icon, MoneyText, ScreenFrame} from '../../components';
import {digitsOf, useFormat} from '../../format/useFormat';
import {useDelayed, useLiveQuery} from '../../hooks';
import {useI18n} from '../../i18n';
import {useSession} from '../../session';
import {layout, radius, space, useTheme} from '../../theme';
import {percentPaid, ProgressBar, StatusChip, usePersonName} from './common';

// shortcut: the R8 sheet (privacy-sheet) arrives with MO-013; the chip is present so the hook is stable.
const openPrivacySheet = () => {};

const personSettled = (p: PersonBalance) => p.status === 'PAID';
const billSettled = (b: BillBalance) => b.positions.every(p => p.status === 'PAID');

export function SettlementsScreen() {
  const {t} = useI18n();
  const f = useFormat();
  const {colors} = useTheme();
  const nav = useRootNavigation();
  const {services, prefs} = useSession();
  const load = useCallback(() => loadSettlements(services), [services]);
  const q = useLiveQuery(load, SETTLEMENT_TABLES);
  const slow = useDelayed(q.status === 'loading');
  const [view, setView] = useState<'person' | 'bill'>('person');
  const [open, setOpen] = useState<string | null>(null);
  const [paidOpen, setPaidOpen] = useState(false);
  const v = q.status === 'ready' ? q.data : null;
  const name = usePersonName(v?.people);

  const record = (billId: string, personId: string) => nav.navigate('RecordPayment', {billId, personId});
  const isEmpty = v != null && v.bills.length === 0;
  const people = v?.summary.people ?? [];
  const allSettled = v != null && !isEmpty && v.bills.every(billSettled);
  const showPaid = paidOpen || allSettled;
  // Base currency first, then by code.
  const totals = [...(v?.summary.totals ?? [])].sort((a, b) =>
    a.currency === prefs.baseCurrency ? -1 : b.currency === prefs.baseCurrency ? 1 : a.currency.localeCompare(b.currency),
  );

  const personCard = (p: PersonBalance, i: number) => {
    const id = `settlements-person-row-${i}`;
    const expanded = open === p.personId;
    const who = name(p.personId);
    const over = p.overpaid[0];
    return (
      <View key={p.personId} testID={id} style={[styles.card, {backgroundColor: colors.surfaceContainerLowest}]}>
        <Pressable
          testID={`${id}-expand`}
          accessibilityRole="button"
          accessibilityState={{expanded}}
          onPress={() => setOpen(expanded ? null : p.personId)}
          style={styles.row}>
          <AppText variant="titleItem" style={styles.flex}>
            {who}
          </AppText>
          <StatusChip
            testID={`${id}-status`}
            status={p.status}
            overpaid={over ? f.money(over.amount, over.currency) : undefined}
          />
          <Icon name={expanded ? 'expand_less' : 'expand_more'} color={colors.onSurfaceVariant} />
        </Pressable>
        {p.lines.map((l, j) => {
          const amount = f.money(l.amount, l.currency);
          const text =
            l.direction === 'owesYou' ? `${who} ${t('settle.owesYou', {amount})}` : t('settle.youOweTo', {name: who, amount});
          return (
            <View key={`${l.currency}-${l.direction}`} style={styles.row}>
              <AppText style={styles.flex}>{text}</AppText>
              <MoneyText
                testID={`${id}-amount-${j}`}
                minor={l.amount}
                money={digitsOf(l.currency)}
                symbols={f.symbols}
                tone={l.direction === 'owesYou' ? 'positive' : 'negative'}
                accessibilityLabel={t(l.direction === 'owesYou' ? 'a11y.money.owedToYou' : 'a11y.money.youOwe', {
                  name: who,
                  amount,
                })}
              />
            </View>
          );
        })}
        <ProgressBar percent={percentPaid(p.bills.map(b => b.position))} />
        <AppText variant="caption" color="onSurfaceVariant">
          {t('settle.progress', {percent: `${percentPaid(p.bills.map(b => b.position))}%`})}
        </AppText>
        {expanded
          ? p.bills.map(({bill, position}, j) => {
              const bid = `${id}-bill-row-${j}`;
              const out = position.outstanding > 0n ? position.outstanding : 0n;
              return (
                <View key={bill.billId} testID={bid} style={[styles.sub, {borderColor: colors.outlineVariant}]}>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <AppText variant="bodyMdStrong">{bill.merchant || t('nav.splitBill')}</AppText>
                      <AppText variant="caption" color="onSurfaceVariant">
                        {f.date(bill.occurredOn)}
                      </AppText>
                    </View>
                    <MoneyText
                      testID={`${bid}-amount`}
                      minor={out}
                      money={digitsOf(bill.money)}
                      symbols={f.symbols}
                      accessibilityLabel={`${t('settle.outstanding')}, ${f.money(out, bill.money)}`}
                    />
                  </View>
                  {out > 0n ? (
                    <Button
                      testID={`${bid}-record`}
                      variant="tonal"
                      label={t('payment.record.cta')}
                      onPress={() => record(bill.billId, position.personId)}
                    />
                  ) : null}
                </View>
              );
            })
          : null}
      </View>
    );
  };

  const billCard = (b: BillBalance, i: number) => {
    const id = `settlements-bill-row-${i}`;
    return (
      <Pressable
        key={b.billId}
        testID={id}
        accessibilityRole="button"
        onPress={() => nav.navigate('BillDetail', {billId: b.billId})}
        style={[styles.card, {backgroundColor: colors.surfaceContainerLowest}]}>
        <View style={styles.row}>
          <AppText variant="titleItem" style={styles.flex}>
            {b.merchant || t('nav.splitBill')}
          </AppText>
          <StatusChip testID={`${id}-status`} status={combinedStatus(b.positions.map(p => p.status))} />
        </View>
        <AppText variant="caption" color="onSurfaceVariant">
          {`${f.date(b.occurredOn)} · ${t('bill.payer.title')} ${name(b.payerPersonId)}`}
        </AppText>
        {b.positions.map((p, j) => {
          const out = p.outstanding > 0n ? p.outstanding : 0n;
          return (
            <View key={p.personId} testID={`${id}-person-row-${j}`} style={styles.row}>
              <AppText style={styles.flex}>{name(p.personId)}</AppText>
              <StatusChip
                testID={`${id}-person-row-${j}-status`}
                status={p.status}
                overpaid={p.outstanding < 0n ? f.money(-p.outstanding, b.money) : undefined}
              />
              <MoneyText
                testID={`${id}-person-row-${j}-amount`}
                minor={out}
                money={digitsOf(b.money)}
                symbols={f.symbols}
                accessibilityLabel={`${name(p.personId)}, ${t('settle.outstanding')} ${f.money(out, b.money)}`}
              />
            </View>
          );
        })}
      </Pressable>
    );
  };

  const items =
    view === 'person'
      ? people.map((p, i) => ({key: p.personId, settled: personSettled(p), node: personCard(p, i)}))
      : (v?.bills ?? []).map((b, i) => ({key: b.billId, settled: billSettled(b), node: billCard(b, i)}));
  const openItems = items.filter(x => !x.settled);
  const paidItems = items.filter(x => x.settled);

  return (
    <ScreenFrame testID="settlements-screen" title={t('settle.title')} onLocalOnlyPress={openPrivacySheet}>
      {q.status === 'loading' && slow ? (
        <View testID="settlements-state-loading" accessibilityLabel={t('state.loading')} />
      ) : null}
      {q.status === 'error' ? (
        <ErrorState testID="settlements-state-error" onRetry={q.retry} retryTestID="settlements-retry" />
      ) : null}
      {isEmpty ? (
        <EmptyState
          testID="settlements-state-empty"
          icon="group"
          title={t('settle.empty.title')}
          body={t('settle.empty.body')}
          action={{
            testID: 'settlements-split-bill',
            label: t('home.quick.splitManual'),
            onPress: () => nav.navigate('ReceiptSource'),
          }}
        />
      ) : null}
      {v && !isEmpty ? (
        <>
          {totals.map((c, i) => (
            <View
              key={c.currency}
              testID={`settlements-currency-row-${i}`}
              style={[styles.card, styles.tiles, {backgroundColor: colors.surfaceContainerLowest}]}>
              <AppText variant="labelBadge" style={styles.code}>
                {c.currency}
              </AppText>
              <View style={styles.tile}>
                <View style={styles.row}>
                  <Icon name="call_received" color={colors.money.positive} />
                  <AppText variant="bodySm" color="onSurfaceVariant">
                    {t('settle.owedToYou')}
                  </AppText>
                </View>
                <MoneyText
                  testID={`settlements-currency-row-${i}-amount-owed-to-you`}
                  minor={c.owedToYou}
                  money={digitsOf(c.currency)}
                  symbols={f.symbols}
                  tone="positive"
                  variant="numeralMd"
                  accessibilityLabel={`${t('settle.owedToYou')}, ${f.money(c.owedToYou, c.currency)}`}
                />
              </View>
              <View style={styles.tile}>
                <View style={styles.row}>
                  <Icon name="call_made" color={colors.money.negative} />
                  <AppText variant="bodySm" color="onSurfaceVariant">
                    {t('settle.youOwe')}
                  </AppText>
                </View>
                <MoneyText
                  testID={`settlements-currency-row-${i}-amount-you-owe`}
                  minor={c.youOwe}
                  money={digitsOf(c.currency)}
                  symbols={f.symbols}
                  tone="negative"
                  variant="numeralMd"
                  accessibilityLabel={`${t('settle.youOwe')}, ${f.money(c.youOwe, c.currency)}`}
                />
              </View>
            </View>
          ))}
          <Choices
            options={[
              {value: 'person' as const, label: t('settle.view.perPerson'), testID: 'settlements-view-person'},
              {value: 'bill' as const, label: t('settle.view.perBill'), testID: 'settlements-view-bill'},
            ]}
            selected={view}
            onSelect={setView}
          />
          {allSettled ? (
            <View testID="settlements-state-success" style={styles.row}>
              <Icon name="check_circle" color={colors.primary} />
              <AppText variant="bodyMdStrong">{t('settle.allSettled')}</AppText>
            </View>
          ) : null}
          {openItems.map(x => x.node)}
          {paidItems.length > 0 ? (
            <Pressable
              testID="settlements-paid-toggle"
              accessibilityRole="button"
              accessibilityState={{expanded: showPaid}}
              onPress={() => setPaidOpen(o => !o)}
              style={styles.row}>
              <AppText variant="bodyMdStrong" style={styles.flex}>
                {`${t('settle.status.paid')} (${paidItems.length})`}
              </AppText>
              <Icon name={showPaid ? 'expand_less' : 'expand_more'} color={colors.onSurfaceVariant} />
            </Pressable>
          ) : null}
          {showPaid ? paidItems.map(x => x.node) : null}
          <AppText variant="caption" color="onSurfaceVariant">
            {t('settle.noSuggestions')}
          </AppText>
        </>
      ) : null}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  card: {gap: space.sm, padding: space.md, borderRadius: radius.lg},
  tiles: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start'},
  tile: {flexGrow: 1, flexBasis: 140, gap: space.xs},
  code: {width: '100%'},
  row: {flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: layout.minTouchTarget},
  sub: {gap: space.xs, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth},
  flex: {flex: 1},
});
