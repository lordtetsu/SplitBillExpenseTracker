// Shared pieces of the SET screens (settlements, record-payment, bill-detail people rows).
import React, {useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import type {PaymentStatus} from '../../../domain/ledger/paymentStatus';
import type {Position} from '../../../domain/ledger/settlement';
import {nameIndexes} from '../../../domain/bill/editor';
import type {Person} from '../../../domain/people/person';
import {Chip, type ChipTone, type IconName} from '../../components';
import {useI18n} from '../../i18n';
import {radius, useTheme} from '../../theme';

const STATUS: Record<PaymentStatus, {key: 'unpaid' | 'partial' | 'paid' | 'overpaid'; tone: ChipTone; icon: IconName}> = {
  UNPAID: {key: 'unpaid', tone: 'negative', icon: 'pending'},
  PARTIAL: {key: 'partial', tone: 'pending', icon: 'pending'},
  PAID: {key: 'paid', tone: 'settled', icon: 'check_circle'},
  OVERPAID: {key: 'overpaid', tone: 'neutral', icon: 'warning'},
};

/** Status badge: text + icon, never color only. `overpaid` is the formatted excess. */
export function StatusChip({status, overpaid, testID}: {status: PaymentStatus; overpaid?: string; testID: string}) {
  const {t} = useI18n();
  const s = STATUS[status];
  return <Chip testID={testID} tone={s.tone} icon={s.icon} label={t(`settle.status.${s.key}`, {amount: overpaid ?? ''})} />;
}

/** Share of the obligations already covered, 0-100 (overpaid excess does not count). */
export function percentPaid(positions: readonly Position[]): number {
  let owed = 0n;
  let covered = 0n;
  for (const p of positions) {
    const o = BigInt(p.obligationMinor);
    owed += o;
    covered += p.paid < 0n ? 0n : p.paid > o ? o : p.paid;
  }
  return owed === 0n ? 100 : Number((covered * 100n) / owed);
}

/** SplitSummaryBar (#9) reduced to the paid fill; the percent is always written next to it. */
export function ProgressBar({percent}: {percent: number}) {
  const {colors} = useTheme();
  return (
    <View style={[styles.track, {backgroundColor: colors.surfaceContainerHigh}]}>
      <View style={[styles.fill, {width: `${percent}%`, backgroundColor: colors.primary}]} />
    </View>
  );
}

/** Me as "Me"; same names as "Budi (2)" (person.nameWithIndex, B7). */
export function usePersonName(people: ReadonlyMap<string, Person> | undefined) {
  const {t} = useI18n();
  return useMemo(() => {
    const list = [...(people?.values() ?? [])].filter(p => !p.isSelf);
    const index = nameIndexes(list.map(p => ({id: p.id, name: p.displayName})));
    return (id: string) => {
      const p = people?.get(id);
      if (!p) {
        return '';
      }
      if (p.isSelf) {
        return t('common.me');
      }
      const n = index.get(id) ?? 1;
      return n > 1 ? t('person.nameWithIndex', {name: p.displayName, n}) : p.displayName;
    };
  }, [people, t]);
}

const styles = StyleSheet.create({
  track: {height: 8, borderRadius: radius.full, overflow: 'hidden'},
  fill: {height: 8},
});
