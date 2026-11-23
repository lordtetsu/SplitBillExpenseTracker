// screens/bill-detail.md (ST-SPL-04 AC5 delete, MO-038). Read-only summary of the current revision.
// shortcut: no edit/revision history, payment progress, attachment or share yet (MO-016, MO-031, MO-036).
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import {
  BILL_TABLES,
  deleteBill,
  loadBillDetail,
} from '../../../application/bills';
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
  const name = (id: string) => {
    const p = detail?.people.get(id);
    return p ? (p.isSelf ? t('common.me') : p.displayName) : '';
  };
  const hasPayments = (detail?.payments.length ?? 0) > 0;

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
          {rev.participants.map((p, i) => (
            <View
              key={p.id}
              testID={`bill-detail-person-row-${i}`}
              style={styles.row}
            >
              <AppText variant="titleItem" style={styles.flex}>
                {name(p.personId)}
              </AppText>
              <AppText variant="bodySm" color="onSurfaceVariant">
                {t('settle.share')}
              </AppText>
              <MoneyText
                testID={`bill-detail-person-row-${i}-amount-share`}
                minor={p.shareMinor}
                money={digitsOf(rev.money)}
                symbols={f.symbols}
                accessibilityLabel={`${name(p.personId)}, ${t(
                  'settle.share',
                )} ${f.money(p.shareMinor, rev.money)}`}
              />
            </View>
          ))}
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
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
});
