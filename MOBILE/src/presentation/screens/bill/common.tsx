// Shared pieces of the bill editor steps (bill-items/people/split/review specs): the step frame,
// display names (B7), engine error -> message, per-person breakdown and the person total rows (#24).
import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type {
  BillEditorDraft,
  ComponentType,
} from '../../../domain/bill/editor';
import { allocateDraft, nameIndexes } from '../../../domain/bill/editor';
import { getCurrency } from '../../../domain/money/currency';
import {
  formatMinor,
  parseAmount,
  parsePercentBp,
  type ParseError,
} from '../../../domain/money/decimal';
import type { Result } from '../../../domain/shared/result';
import type { BillAllocation, BillError } from '../../../domain/split/engine';
import { useRootNavigation } from '../../../navigation/types';
import {
  AppText,
  Button,
  FieldError,
  Icon,
  MoneyText,
  ScreenFrame,
  Stepper,
} from '../../components';
import { digitsOf, useFormat } from '../../format/useFormat';
import { MessageKey, useI18n } from '../../i18n';
import { layout, space, useTheme } from '../../theme';
import { useBillEditor } from './BillEditorContext';

export const STEP_ROUTES = [
  'BillItems',
  'BillPeople',
  'BillSplit',
  'BillReview',
] as const;
const STEP_LABELS: readonly MessageKey[] = [
  'bill.step.items',
  'bill.step.people',
  'bill.step.split',
  'bill.step.review',
];
const SCREENS = [
  'bill-items',
  'bill-people',
  'bill-split',
  'bill-review',
] as const;

export const COMPONENT_LABEL: Record<ComponentType, MessageKey> = {
  discount: 'bill.component.discount',
  tax: 'bill.component.tax',
  service: 'bill.component.service',
  delivery: 'bill.component.delivery',
  otherFee: 'bill.component.otherFee',
  adjustment: 'bill.adjust.line',
};

const PARSE_KEY: Record<ParseError['code'], MessageKey> = {
  PARSE_EMPTY: 'txn.error.amountRequired',
  PARSE_SIGN_NOT_ALLOWED: 'txn.error.amountFormat',
  PARSE_INVALID: 'txn.error.amountFormat',
  PARSE_TOO_MANY_FRACTION_DIGITS: 'txn.error.tooManyDecimals',
  AMOUNT_ZERO: 'txn.error.amountPositive',
  AMOUNT_TOO_LARGE: 'money.error.tooLarge',
  PERCENT_OUT_OF_RANGE: 'bill.component.percentHint',
};

/** Domain parsers (reject, never round, B1/B5) with their translated error text. */
export function useParse(currency: string) {
  const { t } = useI18n();
  const f = useFormat();
  return useMemo(() => {
    const c = getCurrency(currency);
    const message = (e: ParseError) =>
      t(PARSE_KEY[e.code], {
        code: currency,
        digits: c?.appDigits ?? 0,
        example: c
          ? formatMinor(12345 * 10 ** c.isoExponent, c, f.symbols)
          : '',
      });
    const wrap = (
      r: Result<number, ParseError>,
    ): { value?: number; error?: string } =>
      r.ok ? { value: r.value } : { error: message(r.error) };
    return {
      amount: (text: string, allowZero = true) =>
        c
          ? wrap(parseAmount(text, f.symbols, c, { allowZero }))
          : { error: t('txn.error.amountFormat', { example: '' }) },
      percent: (text: string) => wrap(parsePercentBp(text, f.symbols)),
      /** Minor units back to the text a user would type. */
      text: (minor: number) =>
        c ? formatMinor(minor, c, f.symbols) : String(minor),
      bpText: (bp: number) =>
        formatMinor(bp, { isoExponent: 2, appDigits: 2 }, f.symbols),
    };
  }, [currency, t, f.symbols]);
}

/** Loads the editor draft (continue or new) once for a step reached directly. */
export function useEditorDraft(): BillEditorDraft | null {
  const editor = useBillEditor();
  const { draft, ensure } = editor;
  useEffect(() => {
    if (!draft) {
      ensure().catch(() => undefined);
    }
  }, [draft, ensure]);
  return draft;
}

/** Stepper + savedHint + sticky CTA, disabled with the reason while the step is blocked. */
export function StepFrame({
  step,
  blocked,
  onNext,
  ctaLabel,
  loading,
  children,
}: {
  step: 0 | 1 | 2 | 3;
  blocked: boolean;
  onNext: () => void;
  ctaLabel?: string;
  loading?: boolean;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const nav = useRootNavigation();
  const { savedOnce, update } = useBillEditor();
  const screen = SCREENS[step];
  const go = (i: number) => {
    update(d => ({ ...d, step: i as 0 | 1 | 2 | 3 }));
    nav.navigate(STEP_ROUTES[i]);
  };
  return (
    <ScreenFrame
      testID={`${screen}-screen`}
      title={t('bill.new.title')}
      onBack={() => nav.goBack()}
      footer={
        <View style={styles.gap}>
          {blocked ? (
            <AppText
              testID={`${screen}-blocked-reason`}
              variant="bodySm"
              color="error"
            >
              {t('bill.confirm.blocked')}
            </AppText>
          ) : null}
          <Button
            testID={step === 3 ? 'bill-review-confirm' : `${screen}-continue`}
            label={ctaLabel ?? t('common.continue')}
            disabled={blocked}
            loading={loading}
            onPress={onNext}
          />
        </View>
      }
    >
      <Stepper
        labels={STEP_LABELS.map(k => t(k))}
        current={step}
        onStepPress={go}
      />
      {savedOnce ? (
        <AppText variant="caption" color="onSurfaceVariant">
          {t('state.draft.savedHint')}
        </AppText>
      ) : null}
      {children}
    </ScreenFrame>
  );
}

/** Display name per person ID: Me as common.me; same names "Budi", "Budi (2)" (saved first, B7). */
export function useNames(
  draft: BillEditorDraft | null,
): (id: string) => string {
  const { t } = useI18n();
  const { saved } = useBillEditor();
  return useMemo(() => {
    const people = draft?.people ?? [];
    const savedIds = new Set<string>(saved.map(p => p.id));
    const all = [
      ...[...saved]
        .sort((a, b) => a.createdAt - b.createdAt)
        .map(p => ({
          id: String(p.id),
          name: p.displayName,
          isSelf: p.isSelf,
        })),
      ...people.filter(p => !savedIds.has(p.id)),
    ];
    const index = nameIndexes(all.filter(p => !p.isSelf));
    const byId = new Map(all.map(p => [p.id, p]));
    return (id: string) => {
      const p = byId.get(id);
      if (!p) {
        return '';
      }
      if (p.isSelf) {
        return t('common.me');
      }
      const n = index.get(id) ?? 1;
      return n > 1 ? t('person.nameWithIndex', { name: p.name, n }) : p.name;
    };
  }, [draft?.people, saved, t]);
}

export interface BillView {
  allocation: BillAllocation | null;
  error: BillError | null;
  /** First blocking message (footer #25), or null when everything is assigned. */
  message: string | null;
}

/** Live engine result for the draft and the message for its first blocking issue. */
export function useBillView(draft: BillEditorDraft | null): BillView {
  const { t, list } = useI18n();
  const f = useFormat();
  const name = useNames(draft);
  return useMemo(() => {
    if (!draft) {
      return { allocation: null, error: null, message: null };
    }
    const r = allocateDraft(draft);
    if (r.ok) {
      return { allocation: r.value, error: null, message: null };
    }
    const e = r.error;
    const what = (where: 'item' | 'component', index: number) =>
      where === 'item'
        ? draft.items[index]?.name ?? ''
        : t(COMPONENT_LABEL[draft.components[index]?.type ?? 'otherFee']);
    const pct = (bp: number) =>
      formatMinor(Math.abs(bp), { isoExponent: 2, appDigits: 2 }, f.symbols);
    const money = (m: number) => f.money(Math.abs(m), draft.currency);
    let message: string;
    switch (e.code) {
      case 'PERCENT_SUM':
        message = t(
          e.gapBp > 0
            ? 'bill.split.percentRemaining'
            : 'bill.split.percentOver',
          { value: pct(e.gapBp) },
        );
        break;
      case 'FIXED_SUM':
        message = t(
          e.gapMinor > 0 ? 'bill.split.fixedRemaining' : 'bill.split.fixedOver',
          { amount: money(e.gapMinor) },
        );
        break;
      case 'UNASSIGNED':
        message = t('bill.split.unallocated', {
          component: what(e.where, e.index),
        });
        break;
      case 'PROPORTIONAL_BASIS_ZERO':
        message = t('bill.split.basisZero', {
          component: what(e.where, e.index),
        });
        break;
      case 'NEGATIVE_TOTAL':
        message = t('bill.split.negativeTotal', {
          name: list(e.participants.map(i => name(draft.people[i]?.id ?? ''))),
        });
        break;
      case 'BILL_TOO_LARGE':
        message = t('bill.error.totalTooLarge');
        break;
      case 'PARTICIPANT_COUNT':
        message = t('bill.people.error.min');
        break;
      default:
        message = t('bill.confirm.blocked');
    }
    return { allocation: null, error: e, message };
  }, [draft, t, list, f, name]);
}

export interface PersonBreakdown {
  subtotal: number;
  discount: number;
  tax: number;
  fees: number;
  adjustment: number;
  total: number;
}

/** Review breakdown per position (bill-review.md item 3); every column comes from the engine. */
export function breakdown(
  draft: BillEditorDraft,
  a: BillAllocation,
): PersonBreakdown[] {
  return draft.people.map((_, i) => {
    const sum = (types: ComponentType[]) =>
      a.components.reduce(
        (s, c, k) =>
          types.includes(draft.components[k].type) ? s + c.shares[i] : s,
        0,
      );
    return {
      subtotal: a.itemShares.reduce((s, row) => s + row[i], 0),
      discount: sum(['discount']),
      tax: sum(['tax']),
      fees: sum(['service', 'delivery', 'otherFee']),
      adjustment: sum(['adjustment']),
      total: a.totals[i],
    };
  });
}

/** Rounding caption for everyone with remainderMinor > 0 (HO-0118: credits show nothing). */
export function RoundingNote({
  testID,
  draft,
  a,
}: {
  testID: string;
  draft: BillEditorDraft;
  a: BillAllocation;
}) {
  const { t, list } = useI18n();
  const name = useNames(draft);
  const names = draft.people
    .filter((_, i) => a.remainderMinor[i] > 0)
    .map(p => name(p.id));
  if (names.length === 0) {
    return null;
  }
  return (
    <AppText testID={testID} variant="bodySm" color="onSurfaceVariant">
      {t('bill.split.roundingNote', {
        code: draft.currency,
        names: list(names),
      })}
    </AppText>
  );
}

/** ExpandablePersonTotal (#24): name, total, rounding marker (> 0 only), negative-total error. */
export function PersonTotalRow({
  testID,
  amountTestID,
  draft,
  index,
  a,
  error,
  subtitle,
  expanded,
  onToggle,
  children,
}: {
  testID: string;
  amountTestID: string;
  draft: BillEditorDraft;
  index: number;
  a: BillAllocation | null;
  error: BillError | null;
  subtitle?: string;
  expanded?: boolean;
  onToggle?: () => void;
  children?: React.ReactNode;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const { colors } = useTheme();
  const name = useNames(draft);
  const person = draft.people[index];
  const total = a?.totals[index];
  const extra = a ? a.remainderMinor[index] : 0;
  const negative =
    error?.code === 'NEGATIVE_TOTAL' && error.participants.includes(index);
  const label = name(person.id);
  return (
    <View style={styles.person}>
      <Pressable
        testID={testID}
        onPress={onToggle}
        disabled={!onToggle}
        accessibilityRole="button"
        accessibilityState={onToggle ? { expanded } : undefined}
        style={styles.row}
      >
        <View style={styles.flex}>
          <AppText variant="titleItem">{label}</AppText>
          {subtitle ? (
            <AppText variant="bodySm" color="onSurfaceVariant">
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {total != null ? (
          <MoneyText
            testID={amountTestID}
            minor={total}
            money={digitsOf(draft.currency)}
            symbols={f.symbols}
            variant="numeralMd"
            accessibilityLabel={`${label}, ${f.money(total, draft.currency)}`}
          />
        ) : (
          <AppText
            testID={amountTestID}
            variant="numeralMd"
            accessibilityLabel={t('bill.confirm.blocked')}
          >
            —
          </AppText>
        )}
        {onToggle ? (
          <Icon
            name={expanded ? 'expand_less' : 'expand_more'}
            color={colors.onSurfaceVariant}
          />
        ) : null}
      </Pressable>
      {extra > 0 ? (
        <View
          testID={`${testID}-rounding`}
          style={styles.marker}
          accessible
          accessibilityLabel={t('a11y.bill.split.roundingExtra', {
            amount: f.money(extra, draft.currency),
          })}
        >
          <Icon name="info" size={16} color={colors.onSurfaceVariant} />
          <AppText variant="bodySm" color="onSurfaceVariant">
            {t('bill.split.roundingExtra', {
              amount: f.money(extra, draft.currency),
            })}
          </AppText>
        </View>
      ) : null}
      {negative ? (
        <FieldError
          testID={`${testID}-error`}
          message={t('bill.split.negativeTotal', { name: label })}
        />
      ) : null}
      {expanded ? children : null}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.xs },
  flex: { flex: 1 },
  person: { gap: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: layout.minTouchTarget,
  },
  marker: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
