// screens/bill-detail.md (ST-SPL-04 AC5 delete, MO-038; ST-SET-01/02 progress, people, history, MO-016).
// shortcut: no edit/revision history, attachment or share yet (MO-031, MO-036).
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import {
  BILL_TABLES,
  deleteBill,
  loadBillDetail,
} from '../../../application/bills';
import { billPositions, reversedIds } from '../../../domain/ledger/settlement';
import type { EntityId } from '../../../domain/shared/entityId';
import {
  RootStackParamList,
  useRootNavigation,
} from '../../../navigation/types';
import { useAppUi } from '../../appUi';
import {
  AppText,
  Button,
  Chip,
  ConfirmDialog,
  ErrorState,
  Icon,
  MoneyText,
  ScreenFrame,
} from '../../components';
import { digitsOf, useFormat } from '../../format/useFormat';
import { useDelayed, useLiveQuery } from '../../hooks';
import { useI18n } from '../../i18n';
import { useSession } from '../../session';
import { layout, space, useTheme } from '../../theme';
import {
  percentPaid,
  ProgressBar,
  StatusChip,
  usePersonName,
} from '../settle/common';

export function BillDetailScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const { colors } = useTheme();
  const nav = useRootNavigation();
  const ui = useAppUi();
  const { services } = useSession();
  const billId = useRoute<RouteProp<RootStackParamList, 'BillDetail'>>().params
    .billId as EntityId;
  const load = useCallback(
    () => loadBillDetail(services, billId),
    [services, billId],
  );
  const q = useLiveQuery(load, BILL_TABLES);
  const slow = useDelayed(q.status === 'loading');
  const [more, setMore] = useState(false);
  const [itemsOpen, setItemsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [failed, setFailed] = useState(false);

  const detail = q.status === 'ready' ? q.data : null;
  const rev = detail?.bill.current;
  const name = usePersonName(detail?.people);
  const hasPayments = (detail?.payments.length ?? 0) > 0;
  const positions = rev && detail ? billPositions(rev, detail.payments) : [];
  const byPerson = new Map(positions.map(p => [p.personId as string, p]));
  const reversed = detail ? reversedIds(detail.payments) : new Set<string>();
  const history = [...(detail?.payments ?? [])].reverse();
  const percent = percentPaid(positions);
  const allPaid = positions.length > 0 && positions.every(p => p.status === 'PAID');

  const remove = async () => {
    setConfirmDelete(false);
    if (!detail) {
      return;
    }
    const r = await deleteBill(services, billId, detail.bill.rev).catch(
      () => null,
    );
    if (!r?.ok) {
      setFailed(true);
      return;
    }
    nav.goBack();
    ui.showSnackbar(t('bill.deleted'));
  };

  return (
    <ScreenFrame
      testID="bill-detail-screen"
      title={rev?.merchant || t('nav.splitBill')}
      onBack={() => nav.goBack()}
    >
      {q.status === 'loading' && slow ? (
        <View
          testID="bill-detail-state-loading"
          accessibilityLabel={t('state.loading')}
        />
      ) : null}
      {q.status === 'error' || (q.status === 'ready' && !detail) ? (
        <ErrorState
          testID="bill-detail-state-error"
          onRetry={q.retry}
          retryTestID="bill-detail-retry"
        />
      ) : null}
      {detail && rev ? (
        <>
          <AppText color="onSurfaceVariant">{f.date(rev.occurredOn)}</AppText>
          <AppText variant="bodySm" color="onSurfaceVariant">
            {`${t('bill.payer.title')} ${name(rev.payerPersonId)}`}
          </AppText>
          {/* Own row: the long "more" label would squeeze the date column to zero width. */}
          <View style={styles.wrapRow}>
            <Chip
              testID="bill-detail-status"
              tone="settled"
              icon="check_circle"
              label={
                rev.billRevision > 1
                  ? t('status.revised', { n: rev.billRevision })
                  : t('status.confirmed')
              }
            />
            <Button
              testID="bill-detail-more"
              variant="text"
              icon="more_vert"
              label={t('a11y.common.moreFor', {
                name: rev.merchant || t('nav.splitBill'),
              })}
              onPress={() => setMore(m => !m)}
            />
          </View>
          {more ? (
            <View style={styles.gap}>
              <Button
                testID="bill-detail-delete"
                variant="destructive"
                icon="delete"
                label={t('bill.delete.cta')}
                disabled={hasPayments}
                accessibilityHint={
                  hasPayments ? t('bill.delete.blockedPayments') : undefined
                }
                onPress={() => setConfirmDelete(true)}
              />
              {hasPayments ? (
                <AppText
                  testID="bill-detail-delete-reason"
                  variant="bodySm"
                  color="onSurfaceVariant"
                >
                  {t('bill.delete.blockedPayments')}
                </AppText>
              ) : null}
            </View>
          ) : null}
          {failed ? (
            <AppText testID="bill-detail-state-save-failed" color="error">
              {t('state.saveFailed.body')}
            </AppText>
          ) : null}
          <View style={styles.row}>
            <AppText variant="titleItem" style={styles.flex}>
              {t('bill.grandTotal')}
            </AppText>
            <MoneyText
              testID="bill-detail-amount-grand-total"
              minor={rev.totalMinor}
              money={digitsOf(rev.money)}
              symbols={f.symbols}
              variant="numeralLg"
              accessibilityLabel={`${t('bill.grandTotal')}, ${f.money(
                rev.totalMinor,
                rev.money,
              )}`}
            />
          </View>
          <ProgressBar percent={percent} />
          <AppText variant="caption" color="onSurfaceVariant">
            {t('settle.progress', { percent: `${percent}%` })}
          </AppText>
          {allPaid ? (
            <View testID="bill-detail-state-success" style={styles.row}>
              <Icon name="check_circle" color={colors.primary} />
              <AppText variant="bodyMdStrong">{t('settle.allSettled')}</AppText>
            </View>
          ) : null}
          {[
            ...rev.participants.map(p => ({
              personId: p.personId as string,
              shareMinor: p.shareMinor,
            })),
            // R5: removed in a later revision but has payments → share 0, overpaid.
            ...positions
              .filter(p => !rev.participants.some(x => x.personId === p.personId))
              .map(p => ({ personId: p.personId as string, shareMinor: 0 })),
          ].map((p, i) => {
            const id = `bill-detail-person-row-${i}`;
            const pos = byPerson.get(p.personId);
            const who = name(p.personId);
            const amount = (minor: number | bigint) => f.money(minor, rev.money);
            const line = (
              key: 'settle.share' | 'settle.paidSoFar' | 'settle.outstanding',
              suffix: string,
              minor: number | bigint,
            ) => (
              <View style={styles.row}>
                <AppText
                  variant="bodySm"
                  color="onSurfaceVariant"
                  style={styles.flex}
                >
                  {t(key)}
                </AppText>
                <MoneyText
                  testID={`${id}-amount-${suffix}`}
                  minor={minor}
                  money={digitsOf(rev.money)}
                  symbols={f.symbols}
                  accessibilityLabel={`${who}, ${t(key)} ${amount(minor)}`}
                />
              </View>
            );
            const out = pos && pos.outstanding > 0n ? pos.outstanding : 0n;
            return (
              <View key={p.personId} testID={id} style={styles.person}>
                <View style={styles.row}>
                  <AppText variant="titleItem" style={styles.flex}>
                    {who}
                  </AppText>
                  {pos ? (
                    <StatusChip
                      testID={`${id}-status`}
                      status={pos.status}
                      overpaid={
                        pos.outstanding < 0n
                          ? amount(-pos.outstanding)
                          : undefined
                      }
                    />
                  ) : null}
                </View>
                {line('settle.share', 'share', p.shareMinor)}
                {pos ? line('settle.paidSoFar', 'paid', pos.paid) : null}
                {pos ? line('settle.outstanding', 'outstanding', out) : null}
                {pos && pos.outstanding < 0n ? (
                  <AppText variant="bodySm" color="onSurfaceVariant">
                    {t('bill.overpaid.explain', {
                      name: who,
                      paid: amount(pos.paid),
                      excess: amount(-pos.outstanding),
                    })}
                  </AppText>
                ) : null}
                {pos && out > 0n ? (
                  <Button
                    testID={`${id}-record`}
                    variant="tonal"
                    label={t('payment.record.cta')}
                    onPress={() =>
                      nav.navigate('RecordPayment', {
                        billId,
                        personId: p.personId,
                      })
                    }
                  />
                ) : null}
              </View>
            );
          })}
          <Pressable
            testID="bill-detail-items-toggle"
            accessibilityRole="button"
            accessibilityState={{ expanded: itemsOpen }}
            onPress={() => setItemsOpen(o => !o)}
            style={styles.row}
          >
            <AppText variant="bodyMdStrong" style={styles.flex}>
              {`${t('bill.items.title')} (${rev.items.length})`}
            </AppText>
            <Icon
              name={itemsOpen ? 'expand_less' : 'expand_more'}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
          {itemsOpen
            ? rev.items.map(it => (
                <View key={it.id} style={styles.row}>
                  <AppText
                    style={styles.flex}
                  >{`${it.label} · ${it.quantity}×`}</AppText>
                  <AppText variant="numeralSm">
                    {f.money(it.grossMinor - it.discountMinor, rev.money)}
                  </AppText>
                </View>
              ))
            : null}
          {history.length > 0 ? (
            <AppText variant="headlineSm" accessibilityRole="header">
              {t('payment.history')}
            </AppText>
          ) : null}
          {history.map((e, i) => {
            const id = `bill-detail-event-row-${i}`;
            const amount = f.money(e.amountMinor, e.money);
            const type = e.reversesEventId
              ? t('payment.event.reversal', { amount })
              : t(
                  e.correctsEventId
                    ? 'payment.event.correction'
                    : 'payment.event.payment',
                );
            const isReversed = reversed.has(e.id);
            const fromTo = `${name(e.payerPersonId)} → ${name(
              e.payeePersonId,
            )}`;
            return (
              <View key={e.id} testID={id} style={styles.person}>
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <AppText variant="bodyMdStrong">{type}</AppText>
                    <AppText variant="bodySm" color="onSurfaceVariant">
                      {`${fromTo} · ${f.date(e.occurredOn)}`}
                    </AppText>
                  </View>
                  <MoneyText
                    testID={`${id}-amount`}
                    minor={e.reversesEventId ? -e.amountMinor : e.amountMinor}
                    money={digitsOf(e.money)}
                    symbols={f.symbols}
                    accessibilityLabel={[
                      type,
                      fromTo,
                      amount,
                      f.date(e.occurredOn),
                      ...(isReversed ? [t('payment.event.reversed')] : []),
                    ].join(', ')}
                  />
                </View>
                {isReversed ? (
                  <Chip
                    testID={`${id}-status`}
                    tone="neutral"
                    icon="history"
                    label={t('payment.event.reversed')}
                  />
                ) : null}
                {!e.reversesEventId && !isReversed ? (
                  <Button
                    testID={`${id}-correct`}
                    variant="text"
                    icon="edit"
                    label={t('payment.correct.cta')}
                    onPress={() =>
                      nav.navigate('RecordPayment', {
                        billId,
                        paymentId: e.id,
                      })
                    }
                  />
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}
      <ConfirmDialog
        name="bill-delete"
        visible={confirmDelete}
        destructive
        title={t('bill.delete.title')}
        body={t('bill.delete.body')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('bill.delete.confirm')}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: layout.minTouchTarget,
  },
  flex: { flex: 1 },
  gap: { gap: space.xs },
  person: { gap: space.xs, paddingVertical: space.xs },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
});
