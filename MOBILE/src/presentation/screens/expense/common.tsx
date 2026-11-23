// Shared pieces of the EXP screens (home, transactions, transaction-form, period-overview).
import React, {useCallback} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import type {ActivityRow} from '../../../application/transactions';
import type {Category} from '../../../domain/transaction/category';
import {AppText, Chip, MoneyText} from '../../components';
import {digitsOf, useFormat} from '../../format/useFormat';
import {MessageKey, useI18n} from '../../i18n';
import {useSession} from '../../session';
import {layout, space} from '../../theme';

/** A default category shows its translated label until renamed (ST-EXP-02 AC1). */
export function useCategoryLabel() {
  const {t} = useI18n();
  // shortcut: MICROCOPY has no category.default.* keys yet (UX handoff); defaults are not seeded until then.
  return useCallback((c: Category) => c.name ?? t(`category.default.${c.defaultKey}` as MessageKey), [t]);
}

/** TransactionTile (#12): one focus stop with title, signed amount and direction, status, date. */
export function ActivityTile({row, testID, onPress}: {row: ActivityRow; testID: string; onPress: () => void}) {
  const {t} = useI18n();
  const f = useFormat();
  const {prefs} = useSession();
  const label = useCategoryLabel();
  const money = row.type === 'txn' ? row.txn.money : row.share.money;
  const minor = row.type === 'txn' ? row.txn.amountMinor : row.share.shareMinor;
  const income = row.type === 'txn' && row.txn.kind === 'income';
  const title =
    row.type === 'txn'
      ? row.category
        ? label(row.category)
        : t(income ? 'txn.type.income' : 'txn.type.expense')
      : row.share.merchant || t('txn.type.billShare');
  const sub = row.type === 'txn' ? row.txn.note : t('txn.type.billShare');
  const date = f.date(row.type === 'txn' ? row.txn.occurredOn : row.share.occurredOn);
  const pending = prefs.baseCurrency != null && money.currency !== prefs.baseCurrency;
  const unsigned = f.money(minor, money);
  return (
    <Pressable testID={testID} onPress={onPress} accessibilityRole="button" style={styles.tile}>
      <View style={styles.text}>
        <AppText variant="titleItem">{title}</AppText>
        {sub ? (
          <AppText variant="bodySm" color="onSurfaceVariant" numberOfLines={1}>
            {sub}
          </AppText>
        ) : null}
        <AppText variant="caption" color="onSurfaceVariant">
          {date}
        </AppText>
      </View>
      <View style={styles.end}>
        <MoneyText
          testID={`${testID}-amount`}
          minor={income ? minor : -minor}
          money={digitsOf(money)}
          symbols={f.symbols}
          signDisplay="exceptZero"
          tone={income ? 'positive' : 'neutral'}
          accessibilityLabel={t(income ? 'a11y.money.income' : 'a11y.money.expense', {amount: unsigned})}
        />
        {pending ? (
          <Chip
            testID={`${testID}-status`}
            tone="pending"
            icon="pending"
            label={t('status.conversionPending')}
            accessibilityLabel={t('a11y.txn.pendingConversion', {base: prefs.baseCurrency ?? ''})}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {flexDirection: 'row', gap: space.md, minHeight: layout.minTouchTarget, paddingVertical: space.sm},
  text: {flex: 1, gap: 2},
  end: {alignItems: 'flex-end', gap: space.xs, flexShrink: 1},
});
