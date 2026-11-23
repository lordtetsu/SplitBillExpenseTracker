// screens/bill-review.md (ST-SPL-02 AC7, ST-SPL-03 AC3, ST-SPL-04 AC1, A17). Confirm writes everything in
// one unit of work through the confirmBill use case; on failure the screen and the draft stay as they are.
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { confirmBill } from '../../../application/bills';
import { useRootNavigation } from '../../../navigation/types';
import { useAppUi } from '../../appUi';
import { AppText, Button, EmptyState, MoneyText } from '../../components';
import { digitsOf, useFormat } from '../../format/useFormat';
import { MessageKey, useI18n } from '../../i18n';
import { useSession } from '../../session';
import { space } from '../../theme';
import { useBillEditor } from './BillEditorContext';
import {
  breakdown,
  PersonTotalRow,
  RoundingNote,
  StepFrame,
  useBillView,
  useEditorDraft,
  useNames,
} from './common';

const ROWS: readonly {
  key: keyof ReturnType<typeof breakdown>[number];
  label: MessageKey;
  id: string;
}[] = [
  { key: 'subtotal', label: 'bill.review.row.subtotal', id: 'subtotal' },
  { key: 'discount', label: 'bill.review.row.discount', id: 'discount' },
  { key: 'tax', label: 'bill.review.row.tax', id: 'tax' },
  { key: 'fees', label: 'bill.review.row.fees', id: 'fees' },
  { key: 'adjustment', label: 'bill.adjust.line', id: 'adjustment' },
  { key: 'total', label: 'bill.review.row.total', id: 'total' },
];

export function BillReviewScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const nav = useRootNavigation();
  const ui = useAppUi();
  const { services } = useSession();
  const editor = useBillEditor();
  const draft = useEditorDraft();
  const { allocation: a, error } = useBillView(draft);
  const name = useNames(draft);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  if (!draft) {
    return null;
  }
  const payer = draft.payerId ? name(draft.payerId) : '';
  const rows = a ? breakdown(draft, a) : [];
  const hasAdjustment = draft.components.some(c => c.type === 'adjustment');
  const sumOk =
    a != null && a.totals.reduce((s, v) => s + v, 0) === a.grandTotal;
  const defaultOpen = draft.people.length <= 3;

  const confirm = async () => {
    setSaving(true);
    setFailed(false);
    const r = await confirmBill(services, draft).catch(() => null);
    setSaving(false);
    if (!r?.ok) {
      setFailed(true);
      return;
    }
    editor.close();
    ui.showSnackbar(t('bill.confirmed'));
    nav.reset({
      index: 1,
      routes: [
        { name: 'MainTabs' },
        { name: 'BillDetail', params: { billId: r.value } },
      ],
    });
  };

  return (
    <StepFrame
      step={3}
      blocked={!a || !sumOk}
      onNext={confirm}
      ctaLabel={t('bill.confirm')}
      loading={saving}
    >
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('bill.review.title')}
      </AppText>
      <AppText color="onSurfaceVariant">
        {[draft.merchant, f.date(draft.occurredOn), draft.currency, payer]
          .filter(Boolean)
          .join(' · ')}
      </AppText>
      {saving ? (
        <View
          testID="bill-review-state-loading"
          accessibilityLabel={t('common.saving')}
        />
      ) : null}
      {failed ? (
        <EmptyState
          testID="bill-review-state-save-failed"
          icon="error"
          title={t('state.saveFailed.title')}
          body={t('state.saveFailed.body')}
          compact
        />
      ) : null}
      {!a ? (
        <View testID="bill-review-state-validation" style={styles.gap}>
          <AppText color="error">{t('bill.confirm.blocked')}</AppText>
          <Button
            testID="bill-review-fix-in"
            variant="tonal"
            label={t('bill.review.fixIn', { step: t('bill.step.split') })}
            onPress={() => nav.navigate('BillSplit')}
          />
          {error?.code === 'BILL_TOO_LARGE' ? (
            <AppText testID="bill-review-total-too-large" color="error">
              {t('bill.error.totalTooLarge')}
            </AppText>
          ) : null}
        </View>
      ) : null}
      <AppText variant="bodyMdStrong">{t('bill.review.perPerson')}</AppText>
      {draft.people.map((p, i) => {
        const expanded = open[i] ?? defaultOpen;
        const b = rows[i];
        return (
          <PersonTotalRow
            key={p.id}
            testID={`bill-review-person-row-${i}`}
            amountTestID={`bill-review-amount-person-${i}`}
            draft={draft}
            index={i}
            a={a}
            error={error}
            subtitle={
              p.id === draft.payerId
                ? t('bill.review.isPayer')
                : t('bill.review.owesPayer', { payer })
            }
            expanded={expanded && !!b}
            onToggle={() => setOpen(o => ({ ...o, [i]: !expanded }))}
          >
            {b ? (
              <View style={styles.breakdown}>
                {ROWS.filter(r => r.key !== 'adjustment' || hasAdjustment).map(
                  r => (
                    <View key={r.id} style={styles.line}>
                      <AppText
                        variant="bodySm"
                        color="onSurfaceVariant"
                        style={styles.flex}
                      >
                        {t(r.label)}
                      </AppText>
                      <MoneyText
                        testID={`bill-review-person-row-${i}-amount-${r.id}`}
                        minor={b[r.key]}
                        money={digitsOf(draft.currency)}
                        symbols={f.symbols}
                        accessibilityLabel={
                          r.key === 'discount'
                            ? t('a11y.money.discount', {
                                amount: f.money(
                                  Math.abs(b.discount),
                                  draft.currency,
                                ),
                              })
                            : `${t(r.label)}, ${f.money(
                                b[r.key],
                                draft.currency,
                              )}`
                        }
                      />
                    </View>
                  ),
                )}
              </View>
            ) : null}
          </PersonTotalRow>
        );
      })}
      {a ? (
        <RoundingNote testID="bill-review-rounding-note" draft={draft} a={a} />
      ) : null}
      {a ? (
        <View style={styles.line}>
          <AppText
            testID="bill-review-sum-check"
            color={sumOk ? 'onSurface' : 'error'}
            style={styles.flex}
          >
            {sumOk
              ? t('bill.review.sumCheck', {
                  amount: f.money(a.grandTotal, draft.currency),
                })
              : t('bill.review.sumMismatch')}
          </AppText>
          <MoneyText
            testID="bill-review-amount-grand-total"
            minor={a.grandTotal}
            money={digitsOf(draft.currency)}
            symbols={f.symbols}
            variant="numeralMd"
            accessibilityLabel={`${t('bill.grandTotal')}, ${f.money(
              a.grandTotal,
              draft.currency,
            )}`}
          />
        </View>
      ) : null}
    </StepFrame>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  flex: { flex: 1 },
  breakdown: { gap: space.xs, paddingStart: space.md },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
