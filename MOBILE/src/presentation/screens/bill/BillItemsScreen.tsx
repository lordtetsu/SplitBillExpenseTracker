// screens/bill-items.md, manual entry (ST-SPL-01 AC1, ST-SPL-03 entry of components, B4, B6).
// shortcut: no item discount, reorder or OCR draft fields yet; currency is fixed once amounts exist
// (no rescale dialog). Upgrade with MO-031 (receipt review).
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  checkItem,
  defaultBasis,
  draftTotals,
  initialSplit,
  itemGross,
  receiptDifference,
  type ComponentBasis,
  type ComponentType,
  type DraftComponent,
} from '../../../domain/bill/editor';
import { isLocalDate } from '../../../domain/shared/sync';
import { useRootNavigation } from '../../../navigation/types';
import { useAppUi } from '../../appUi';
import {
  AppText,
  Button,
  Choices,
  ConfirmDialog,
  EmptyState,
  FieldError,
  MoneyInput,
  MoneyText,
  TextField,
} from '../../components';
import { digitsOf, useFormat } from '../../format/useFormat';
import { useI18n } from '../../i18n';
import { layout, space, useTheme } from '../../theme';
import { useBillEditor } from './BillEditorContext';
import { COMPONENT_LABEL, StepFrame, useEditorDraft, useParse } from './common';

interface ItemSheet {
  index: number | null;
  name: string;
  qty: string;
  price: string;
  errors: { name?: string; qty?: string; price?: string };
}

interface CompSheet {
  index: number | null;
  type: ComponentType;
  percent: boolean;
  value: string;
  beforeDiscount: boolean;
  includeService: boolean;
  error?: string;
}

const TYPES: readonly ComponentType[] = [
  'discount',
  'tax',
  'service',
  'delivery',
  'otherFee',
];

export function BillItemsScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const nav = useRootNavigation();
  const ui = useAppUi();
  const { colors } = useTheme();
  const { update } = useBillEditor();
  const draft = useEditorDraft();
  const parse = useParse(draft?.currency ?? 'USD');
  const [item, setItem] = useState<ItemSheet | null>(null);
  const [comp, setComp] = useState<CompSheet | null>(null);
  const [receipt, setReceipt] = useState<{
    text: string;
    error?: string;
  } | null>(null);
  const [adjust, setAdjust] = useState<ComponentBasis | null>(null);

  if (!draft) {
    return null;
  }
  const money = (m: number, testID: string, label: string) => (
    <MoneyText
      testID={testID}
      minor={m}
      money={digitsOf(draft.currency)}
      symbols={f.symbols}
      accessibilityLabel={`${label}, ${f.money(m, draft.currency)}`}
    />
  );
  const totals = draftTotals(draft);
  const tooLarge = !totals.ok && totals.error.code === 'BILL_TOO_LARGE';
  const diff = receiptDifference(draft);
  const reconciled = diff === 0;
  const dateOk = isLocalDate(draft.occurredOn);
  const blocked =
    draft.items.length === 0 ||
    !totals.ok ||
    !dateOk ||
    (diff != null && diff !== 0);
  const receiptText =
    receipt?.text ??
    (draft.receiptTotalMinor != null
      ? parse.text(draft.receiptTotalMinor)
      : '');

  const saveItem = () => {
    if (!item) {
      return;
    }
    const errors: ItemSheet['errors'] = {};
    const name = item.name.trim();
    if (!name) {
      errors.name = t('bill.people.error.nameRequired');
    }
    const qty = /^\d{1,3}$/.test(item.qty.trim())
      ? Number(item.qty.trim())
      : NaN;
    const price = parse.amount(item.price); // A15: a zero price is allowed
    if (price.error) {
      errors.price = price.error;
    }
    const check = checkItem(
      { name, quantity: qty, unitPriceMinor: price.value ?? 0 },
      draft.currency,
    );
    if (check?.code === 'QTY') {
      errors.qty = t('bill.item.error.qty', { max: 999 });
    } else if (check && !errors.price) {
      errors.price = t('money.error.tooLarge');
    }
    if (Object.keys(errors).length > 0) {
      setItem({ ...item, errors });
      return;
    }
    update(d => {
      const next = {
        name,
        quantity: qty,
        unitPriceMinor: price.value as number,
      };
      const items =
        item.index == null
          ? [
              ...d.items,
              {
                key: `${Date.now()}-${d.items.length}`,
                ...next,
                split: initialSplit(d.defaultMethod, d.people),
              },
            ]
          : d.items.map((x, i) => (i === item.index ? { ...x, ...next } : x));
      return { ...d, items };
    });
    setItem(null);
  };

  const percentAllowed = (type: ComponentType) =>
    type === 'tax' || type === 'service';
  const saveComp = () => {
    if (!comp) {
      return;
    }
    const usePercent = comp.percent && percentAllowed(comp.type);
    const r = usePercent
      ? parse.percent(comp.value)
      : parse.amount(comp.value, false);
    if (r.error || r.value == null) {
      setComp({ ...comp, error: r.error });
      return;
    }
    const value = r.value;
    update(d => {
      const old = comp.index == null ? null : d.components[comp.index];
      const next: DraftComponent = {
        key: old?.key ?? `${Date.now()}-c${d.components.length}`,
        type: comp.type,
        percentBp: usePercent ? value : null,
        amountMinor: usePercent ? 0 : value,
        beforeDiscount: usePercent && comp.beforeDiscount,
        includeService:
          usePercent && comp.type === 'tax' && comp.includeService,
        basis:
          old && old.type === comp.type ? old.basis : defaultBasis(comp.type),
        personId: old && old.type === comp.type ? old.personId : null,
      };
      const components =
        comp.index == null
          ? [...d.components, next]
          : d.components.map((c, i) => (i === comp.index ? next : c));
      return { ...d, components };
    });
    setComp(null);
  };

  const onReceipt = (text: string) => {
    if (text.trim() === '') {
      setReceipt({ text });
      update(d => ({ ...d, receiptTotalMinor: null }));
      return;
    }
    const r = parse.amount(text);
    setReceipt({ text, error: r.error });
    if (r.value != null) {
      const value = r.value;
      update(d => ({ ...d, receiptTotalMinor: value }));
    }
  };

  const addAdjustment = () => {
    const basis = adjust;
    setAdjust(null);
    if (!basis || diff == null || diff === 0) {
      return;
    }
    update(d => {
      const existing = d.components.find(c => c.type === 'adjustment');
      const amount = diff + (existing ? existing.amountMinor : 0);
      const rest = d.components.filter(c => c.type !== 'adjustment');
      const adj: DraftComponent = {
        key: existing?.key ?? `${Date.now()}-adj`,
        type: 'adjustment',
        percentBp: null,
        amountMinor: amount,
        beforeDiscount: false,
        includeService: false,
        basis,
        personId: null,
      };
      return { ...d, components: amount === 0 ? rest : [...rest, adj] };
    });
  };

  const sheetComputed =
    comp && comp.percent && percentAllowed(comp.type)
      ? (() => {
          const r = parse.percent(comp.value);
          if (r.value == null) {
            return null;
          }
          const value = r.value;
          const probe = draftTotals({
            ...draft,
            components: [
              ...draft.components.filter((_, i) => i !== comp.index),
              {
                key: 'probe',
                type: comp.type,
                percentBp: value,
                amountMinor: 0,
                beforeDiscount: comp.beforeDiscount,
                includeService: comp.type === 'tax' && comp.includeService,
                basis: 'equal',
                personId: null,
              },
            ],
          });
          return probe.ok
            ? probe.value.components[probe.value.components.length - 1]
            : null;
        })()
      : null;

  return (
    <StepFrame
      step={0}
      blocked={blocked}
      onNext={() => {
        update(d => ({ ...d, step: 1 }));
        nav.navigate('BillPeople');
      }}
    >
      <TextField
        testID="bill-items-field-merchant"
        label={t('bill.field.merchant')}
        value={draft.merchant}
        onChangeText={merchant => update(d => ({ ...d, merchant }))}
      />
      <TextField
        testID="bill-items-field-date"
        label={t('bill.field.date')}
        value={draft.occurredOn}
        onChangeText={occurredOn =>
          update(d => ({ ...d, occurredOn: occurredOn.trim() }))
        }
        keyboardType="numbers-and-punctuation"
        hint={dateOk ? f.date(draft.occurredOn) : undefined}
        error={dateOk ? undefined : t('txn.error.dateRequired')}
      />
      <Button
        testID="bill-items-field-currency"
        variant="outline"
        label={`${t('bill.field.currency')}, ${draft.currency}`}
        disabled={
          draft.items.length > 0 ||
          draft.components.length > 0 ||
          draft.receiptTotalMinor != null
        }
        onPress={() => {
          ui.currencyRequest.current = {
            selected: draft.currency,
            onPick: code => update(d => ({ ...d, currency: code })),
          };
          nav.navigate('CurrencyPicker');
        }}
      />
      <TextField
        testID="bill-items-field-note"
        label={`${t('bill.field.note')} (${t('common.optional')})`}
        value={draft.note}
        onChangeText={note => update(d => ({ ...d, note }))}
        multiline
      />

      <AppText variant="headlineSm" accessibilityRole="header">
        {`${t('bill.items.title')} (${draft.items.length})`}
      </AppText>
      {draft.items.length === 0 ? (
        <EmptyState
          testID="bill-items-state-empty"
          title={t('bill.items.empty')}
          compact
        />
      ) : null}
      {draft.items.map((it, i) => {
        const total = f.money(itemGross(it), draft.currency);
        return (
          <View key={it.key} style={styles.row}>
            <Pressable
              testID={`bill-items-item-row-${i}`}
              accessibilityRole="button"
              accessibilityLabel={t('a11y.bill.itemRow', {
                name: it.name,
                qty: it.quantity,
                unitPrice: f.money(it.unitPriceMinor, draft.currency),
                total,
              })}
              onPress={() =>
                setItem({
                  index: i,
                  name: it.name,
                  qty: String(it.quantity),
                  price: parse.text(it.unitPriceMinor),
                  errors: {},
                })
              }
              style={styles.flex}
            >
              <AppText variant="titleItem">{it.name}</AppText>
              <AppText variant="bodySm" color="onSurfaceVariant">
                {`${it.quantity} × ${f.money(
                  it.unitPriceMinor,
                  draft.currency,
                )}`}
              </AppText>
            </Pressable>
            {money(itemGross(it), `bill-items-item-row-${i}-amount`, it.name)}
            <Button
              testID={`bill-items-item-row-${i}-delete`}
              variant="text"
              icon="delete"
              label={t('bill.item.delete')}
              onPress={() => {
                update(d => ({
                  ...d,
                  items: d.items.filter((_, k) => k !== i),
                }));
                ui.showSnackbar(t('bill.item.deleted'));
              }}
            />
          </View>
        );
      })}
      {item ? (
        <View
          testID="item-sheet"
          style={[styles.sheet, { borderColor: colors.outlineVariant }]}
        >
          <TextField
            testID="item-sheet-field-name"
            label={t('bill.item.name')}
            value={item.name}
            onChangeText={name => setItem({ ...item, name })}
            error={item.errors.name}
            autoFocus
          />
          <TextField
            testID="item-sheet-field-qty"
            label={t('bill.item.qty')}
            value={item.qty}
            onChangeText={qty => setItem({ ...item, qty })}
            keyboardType="numbers-and-punctuation"
            error={item.errors.qty}
          />
          <MoneyInput
            testID="item-sheet-field-unit-price"
            label={`${t('bill.item.unitPrice')}, ${draft.currency}`}
            currencyCode={draft.currency}
            value={item.price}
            onChangeText={price => setItem({ ...item, price })}
            error={item.errors.price}
          />
          {(() => {
            const p = parse.amount(item.price).value;
            const q = /^\d{1,3}$/.test(item.qty.trim())
              ? Number(item.qty)
              : null;
            return p != null && q != null ? (
              <AppText testID="item-sheet-amount-total" variant="numeralSm">
                {`${t('bill.item.total')}: ${f.money(p * q, draft.currency)}`}
              </AppText>
            ) : null;
          })()}
          <View style={styles.row}>
            <Button
              testID="item-sheet-cancel"
              variant="text"
              label={t('common.cancel')}
              onPress={() => setItem(null)}
            />
            <Button
              testID="item-sheet-save"
              label={t('common.save')}
              onPress={saveItem}
            />
          </View>
        </View>
      ) : (
        <Button
          testID="bill-items-add"
          variant="tonal"
          icon="add"
          label={t('bill.items.add')}
          onPress={() =>
            setItem({ index: null, name: '', qty: '1', price: '', errors: {} })
          }
        />
      )}

      <View style={styles.row}>
        <AppText style={styles.flex}>{t('bill.subtotal')}</AppText>
        {totals.ok
          ? money(
              totals.value.subtotal,
              'bill-items-amount-subtotal',
              t('bill.subtotal'),
            )
          : null}
      </View>
      {draft.components.map((c, i) => {
        const label = t(COMPONENT_LABEL[c.type]);
        const amount = totals.ok ? totals.value.components[i] : null;
        return (
          <View key={c.key} style={styles.row}>
            <Pressable
              testID={`bill-items-component-row-${i}`}
              accessibilityRole="button"
              disabled={c.type === 'adjustment'}
              onPress={() =>
                setComp({
                  index: i,
                  type: c.type,
                  percent: c.percentBp != null,
                  value:
                    c.percentBp != null
                      ? parse.bpText(c.percentBp)
                      : parse.text(c.amountMinor),
                  beforeDiscount: c.beforeDiscount,
                  includeService: c.includeService,
                })
              }
              style={styles.flex}
            >
              <AppText>
                {c.percentBp != null
                  ? `${label} ${parse.bpText(c.percentBp)} %`
                  : label}
              </AppText>
            </Pressable>
            {amount != null
              ? money(amount, `bill-items-component-row-${i}-amount`, label)
              : null}
            <Button
              testID={`bill-items-component-row-${i}-delete`}
              variant="text"
              icon="delete"
              label={t('common.delete')}
              onPress={() =>
                update(d => ({
                  ...d,
                  components: d.components.filter((_, k) => k !== i),
                }))
              }
            />
          </View>
        );
      })}
      {comp ? (
        <View
          testID="component-sheet"
          style={[styles.sheet, { borderColor: colors.outlineVariant }]}
        >
          <Choices
            wrap
            options={TYPES.map(type => ({
              value: type,
              label: t(COMPONENT_LABEL[type]),
              testID: `component-sheet-type-${type}`,
            }))}
            selected={comp.type}
            onSelect={type =>
              setComp({
                ...comp,
                type,
                percent: comp.percent && percentAllowed(type),
                error: undefined,
              })
            }
          />
          {percentAllowed(comp.type) ? (
            <Choices
              options={[
                {
                  value: false,
                  label: t('bill.component.inputAmount'),
                  testID: 'component-sheet-mode-amount',
                },
                {
                  value: true,
                  label: t('bill.component.inputPercent'),
                  testID: 'component-sheet-mode-percent',
                },
              ]}
              selected={comp.percent}
              onSelect={percent =>
                setComp({ ...comp, percent, error: undefined })
              }
            />
          ) : null}
          {comp.percent && percentAllowed(comp.type) ? (
            <>
              <TextField
                testID="component-sheet-field-value"
                label={t('bill.component.inputPercent')}
                value={comp.value}
                onChangeText={value =>
                  setComp({ ...comp, value, error: undefined })
                }
                keyboardType="numbers-and-punctuation"
                hint={t('bill.component.percentHint')}
                error={comp.error}
              />
              <AppText variant="bodySm" color="onSurfaceVariant">
                {t('bill.component.basis')}
              </AppText>
              <Choices
                wrap
                options={[
                  {
                    value: false,
                    label: t('bill.component.basis.afterDiscount'),
                    testID: 'component-sheet-basis-after-discount',
                  },
                  {
                    value: true,
                    label: t('bill.component.basis.beforeDiscount'),
                    testID: 'component-sheet-basis-before-discount',
                  },
                ]}
                selected={comp.beforeDiscount}
                onSelect={beforeDiscount =>
                  setComp({ ...comp, beforeDiscount })
                }
              />
              {comp.type === 'tax' ? (
                <Choices
                  options={[
                    {
                      value: true,
                      label: t('bill.component.includeService'),
                      testID: 'component-sheet-include-service',
                    },
                  ]}
                  selected={comp.includeService ? [true] : []}
                  onSelect={() =>
                    setComp({ ...comp, includeService: !comp.includeService })
                  }
                />
              ) : null}
              {sheetComputed != null ? (
                <AppText
                  testID="component-sheet-amount-computed"
                  variant="numeralSm"
                >
                  {t('bill.component.computed', {
                    amount: f.money(sheetComputed, draft.currency),
                  })}
                </AppText>
              ) : null}
            </>
          ) : (
            <MoneyInput
              testID="component-sheet-field-value"
              label={`${t(COMPONENT_LABEL[comp.type])}, ${draft.currency}`}
              currencyCode={draft.currency}
              value={comp.value}
              onChangeText={value =>
                setComp({ ...comp, value, error: undefined })
              }
              error={comp.error}
            />
          )}
          <View style={styles.row}>
            <Button
              testID="component-sheet-cancel"
              variant="text"
              label={t('common.cancel')}
              onPress={() => setComp(null)}
            />
            <Button
              testID="component-sheet-save"
              label={t('common.save')}
              onPress={saveComp}
            />
          </View>
        </View>
      ) : (
        <Button
          testID="bill-items-component-add"
          variant="text"
          icon="add"
          label={t('bill.component.add')}
          onPress={() =>
            setComp({
              index: null,
              type: 'tax',
              percent: false,
              value: '',
              beforeDiscount: false,
              includeService: false,
            })
          }
        />
      )}
      <View style={styles.row}>
        <AppText variant="titleItem" style={styles.flex}>
          {t('bill.grandTotal')}
        </AppText>
        {totals.ok ? (
          <MoneyText
            testID="bill-items-amount-grand-total"
            minor={totals.value.grandTotal}
            money={digitsOf(draft.currency)}
            symbols={f.symbols}
            variant="numeralMd"
            tone="neutral"
            accessibilityLabel={`${t('bill.grandTotal')}, ${f.money(
              totals.value.grandTotal,
              draft.currency,
            )}`}
          />
        ) : (
          <AppText testID="bill-items-amount-grand-total" variant="numeralMd">
            —
          </AppText>
        )}
      </View>
      {tooLarge ? (
        <FieldError
          testID="bill-items-total-too-large"
          message={t('bill.error.totalTooLarge')}
        />
      ) : null}

      <MoneyInput
        testID="bill-items-field-receipt-total"
        label={`${t('bill.receiptTotal')} (${t('common.optional')}), ${
          draft.currency
        }`}
        currencyCode={draft.currency}
        value={receiptText}
        onChangeText={onReceipt}
        error={receipt?.error}
      />
      {diff != null ? (
        <View
          testID="bill-items-footer"
          accessibilityLiveRegion="polite"
          style={[
            styles.sheet,
            { borderColor: reconciled ? colors.outlineVariant : colors.error },
          ]}
        >
          {reconciled ? (
            <View testID="bill-items-state-success" style={styles.row}>
              <AppText>{t('bill.reconcile.match')}</AppText>
            </View>
          ) : (
            <View testID="bill-items-state-validation" style={styles.gap}>
              <AppText testID="bill-items-amount-difference" color="error">
                {t('bill.reconcile.diff', {
                  amount: f.money(diff, draft.currency, 'exceptZero'),
                })}
              </AppText>
              {totals.ok && draft.receiptTotalMinor != null ? (
                <AppText variant="bodySm" color="onSurfaceVariant">
                  {t('bill.reconcile.diffBody', {
                    itemsTotal: f.money(
                      totals.value.grandTotal,
                      draft.currency,
                    ),
                    receiptTotal: f.money(
                      draft.receiptTotalMinor,
                      draft.currency,
                    ),
                  })}
                </AppText>
              ) : null}
              <Button
                testID="bill-items-adjust"
                variant="tonal"
                label={t('bill.adjust.cta')}
                onPress={() => setAdjust('proportional')}
              />
            </View>
          )}
        </View>
      ) : null}
      <ConfirmDialog
        name="bill-adjust"
        visible={adjust != null}
        title={t('bill.adjust.title', {
          amount:
            diff != null ? f.money(diff, draft.currency, 'exceptZero') : '',
        })}
        body={t('bill.adjust.body')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('bill.adjust.cta')}
        onCancel={() => setAdjust(null)}
        onConfirm={addAdjustment}
      >
        <AppText variant="bodySm" color="onSurfaceVariant">
          {t('bill.adjust.basis')}
        </AppText>
        <Choices
          wrap
          options={[
            {
              value: 'proportional' as const,
              label: t('bill.adjust.proportional'),
              testID: 'dialog-bill-adjust-basis-proportional',
            },
            {
              value: 'equal' as const,
              label: t('bill.adjust.equal'),
              testID: 'dialog-bill-adjust-basis-equal',
            },
            {
              value: 'onePerson' as const,
              label: t('bill.adjust.onePerson'),
              testID: 'dialog-bill-adjust-basis-one-person',
            },
          ]}
          selected={adjust ?? 'proportional'}
          onSelect={setAdjust}
        />
      </ConfirmDialog>
    </StepFrame>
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
  gap: { gap: space.sm },
  sheet: { gap: space.sm, borderWidth: 1, borderRadius: 12, padding: space.md },
});
