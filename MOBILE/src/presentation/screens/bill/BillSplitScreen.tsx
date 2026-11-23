// screens/bill-split.md (ST-SPL-02, ST-SPL-03, FR-023, B2-B6, A14, A15, G-3, HO-0118). Every amount shown
// is engine output (allocateBill); the screen only edits the split choices in the draft.
// shortcut: component bases are proportional / equal / one person; "specific items" and custom splits
// of a component are not offered yet (engine supports custom; add when UX specifies the sheet).
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  initialSplit,
  itemGross,
  splitRestEqually,
  type ComponentBasis,
  type ItemSplit,
  type SplitMethod,
} from '../../../domain/bill/editor';
import { MAX_SHARE_WEIGHT } from '../../../domain/split/engine';
import { useRootNavigation } from '../../../navigation/types';
import {
  AppText,
  Button,
  Choices,
  FieldError,
  Icon,
  MoneyInput,
  MoneyText,
  TextField,
} from '../../components';
import { digitsOf, useFormat } from '../../format/useFormat';
import { MessageKey, useI18n } from '../../i18n';
import { layout, space, useTheme } from '../../theme';
import { useBillEditor } from './BillEditorContext';
import {
  COMPONENT_LABEL,
  PersonTotalRow,
  RoundingNote,
  StepFrame,
  useBillView,
  useEditorDraft,
  useNames,
  useParse,
} from './common';

const METHODS: readonly { m: SplitMethod; key: MessageKey; id: string }[] = [
  { m: 'equal', key: 'bill.split.method.equal', id: 'equal' },
  { m: 'byItem', key: 'bill.split.method.byItem', id: 'by-item' },
  { m: 'shares', key: 'bill.split.method.shares', id: 'shares' },
  { m: 'percent', key: 'bill.split.method.percent', id: 'percent' },
  { m: 'fixed', key: 'bill.split.method.fixed', id: 'fixed' },
];
const METHOD_KEY = Object.fromEntries(METHODS.map(x => [x.m, x.key])) as Record<
  SplitMethod,
  MessageKey
>;

interface Sheet {
  index: number;
  method: SplitMethod;
  people: string[] | null;
  texts: Record<string, string>;
}

export function BillSplitScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const { colors } = useTheme();
  const nav = useRootNavigation();
  const { update } = useBillEditor();
  const draft = useEditorDraft();
  const view = useBillView(draft);
  const name = useNames(draft);
  const parse = useParse(draft?.currency ?? 'USD');
  const [sheet, setSheet] = useState<Sheet | null>(null);
  if (!draft) {
    return null;
  }
  const { allocation: a, error, message } = view;
  const at = (where: 'item' | 'component', i: number) =>
    error && 'where' in error && error.where === where && error.index === i;

  const textsFor = (s: ItemSplit) =>
    Object.fromEntries(
      draft.people.map(p => {
        const v = s.values[p.id] ?? 0;
        const text =
          s.method === 'percent'
            ? parse.bpText(v)
            : s.method === 'fixed'
            ? parse.text(v)
            : String(v);
        return [p.id, text];
      }),
    );
  const openSheet = (index: number) => {
    const s = draft.items[index].split;
    setSheet({
      index,
      method: s.method,
      people: s.people ? [...s.people] : null,
      texts: textsFor(s),
    });
  };

  // Sheet values parsed live: per-person errors and the split to save.
  const parsed = (() => {
    if (!sheet) {
      return null;
    }
    const errors: Record<string, string> = {};
    const values: Record<string, number> = {};
    if (
      sheet.method === 'shares' ||
      sheet.method === 'percent' ||
      sheet.method === 'fixed'
    ) {
      for (const p of draft.people) {
        const text = sheet.texts[p.id] ?? '';
        if (text.trim() === '') {
          values[p.id] = 0;
          continue;
        }
        if (sheet.method === 'shares') {
          const w = /^\d{1,3}$/.test(text.trim()) ? Number(text.trim()) : NaN;
          if (!(w >= 0 && w <= MAX_SHARE_WEIGHT)) {
            errors[p.id] = t('bill.item.error.qty', { max: MAX_SHARE_WEIGHT });
          } else {
            values[p.id] = w;
          }
          continue;
        }
        const r =
          sheet.method === 'percent' ? parse.percent(text) : parse.amount(text);
        if (r.error) {
          errors[p.id] = r.error;
        } else {
          values[p.id] = r.value as number;
        }
      }
    }
    const split: ItemSplit = {
      method: sheet.method,
      people: sheet.people,
      values,
    };
    const net = itemGross(draft.items[sheet.index]);
    const sum = Object.values(values).reduce((x, v) => x + v, 0);
    const remaining =
      sheet.method === 'percent'
        ? 10000 - sum
        : sheet.method === 'fixed'
        ? net - sum
        : null;
    return { errors, split, remaining };
  })();

  const saveSheet = () => {
    if (!sheet || !parsed || Object.keys(parsed.errors).length > 0) {
      return;
    }
    update(d => ({
      ...d,
      items: d.items.map((it, i) =>
        i === sheet.index ? { ...it, split: parsed.split } : it,
      ),
    }));
    setSheet(null);
  };

  const setBasis = (
    i: number,
    basis: ComponentBasis,
    personId: string | null = null,
  ) =>
    update(d => ({
      ...d,
      components: d.components.map((c, k) =>
        k === i ? { ...c, basis, personId } : c,
      ),
    }));

  const footerOk = !message;
  return (
    <StepFrame
      step={2}
      blocked={!a}
      onNext={() => {
        update(d => ({ ...d, step: 3 }));
        nav.navigate('BillReview');
      }}
    >
      <View style={styles.row}>
        <AppText variant="titleItem" style={styles.flex}>
          {draft.merchant || t('bill.grandTotal')}
        </AppText>
        {a ? (
          <MoneyText
            testID="bill-split-amount-grand-total"
            minor={a.grandTotal}
            money={digitsOf(draft.currency)}
            symbols={f.symbols}
            variant="numeralMd"
            accessibilityLabel={`${t('bill.grandTotal')}, ${f.money(
              a.grandTotal,
              draft.currency,
            )}`}
          />
        ) : null}
      </View>
      <Choices
        wrap
        options={METHODS.map(x => ({
          value: x.m,
          label: t(x.key),
          testID: `bill-split-method-${x.id}`,
        }))}
        selected={draft.defaultMethod}
        onSelect={m => update(d => ({ ...d, defaultMethod: m }))}
      />
      <Button
        testID="bill-split-apply-all"
        variant="text"
        label={t('bill.split.applyAll')}
        onPress={() =>
          update(d => ({
            ...d,
            items: d.items.map(it => ({
              ...it,
              split: initialSplit(d.defaultMethod, d.people),
            })),
          }))
        }
      />

      {draft.items.map((it, i) => {
        const s = it.split;
        const included =
          s.method === 'equal' || s.method === 'byItem'
            ? s.people == null
              ? t('bill.split.everyone', { count: draft.people.length })
              : s.people.map(name).join(', ')
            : t(METHOD_KEY[s.method]);
        return (
          <View key={it.key} style={styles.gapXs}>
            <Pressable
              testID={`bill-split-item-row-${i}`}
              accessibilityRole="button"
              onPress={() => openSheet(i)}
              style={styles.row}
            >
              <View style={styles.flex}>
                <AppText variant="titleItem">{it.name}</AppText>
                <AppText variant="bodySm" color="onSurfaceVariant">
                  {`${t(METHOD_KEY[s.method])} · ${t(
                    'bill.split.sharedBy',
                  )} ${included}`}
                </AppText>
              </View>
              <MoneyText
                testID={`bill-split-item-row-${i}-amount`}
                minor={itemGross(it)}
                money={digitsOf(draft.currency)}
                symbols={f.symbols}
                accessibilityLabel={`${it.name}, ${f.money(
                  itemGross(it),
                  draft.currency,
                )}`}
              />
            </Pressable>
            {at('item', i) && message ? (
              <FieldError
                testID={`bill-split-item-row-${i}-error`}
                message={message}
              />
            ) : null}
            {sheet?.index === i && parsed ? (
              <View
                testID="allocation-sheet"
                style={[styles.sheet, { borderColor: colors.outlineVariant }]}
              >
                <Choices
                  wrap
                  options={METHODS.map(x => ({
                    value: x.m,
                    label: t(x.key),
                    testID: `allocation-sheet-method-${x.id}`,
                  }))}
                  selected={sheet.method}
                  onSelect={m => {
                    const fresh = initialSplit(m, draft.people);
                    setSheet({
                      ...sheet,
                      method: m,
                      people: null,
                      texts: textsFor(fresh),
                    });
                  }}
                />
                {draft.people.map((p, j) => {
                  const row = `allocation-sheet-person-row-${j}`;
                  if (sheet.method === 'equal' || sheet.method === 'byItem') {
                    const on =
                      sheet.people == null || sheet.people.includes(p.id);
                    return (
                      <Pressable
                        key={p.id}
                        testID={row}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                        onPress={() => {
                          const cur =
                            sheet.people ?? draft.people.map(x => x.id);
                          const next = on
                            ? cur.filter(x => x !== p.id)
                            : [...cur, p.id];
                          setSheet({
                            ...sheet,
                            people: draft.people
                              .filter(x => next.includes(x.id))
                              .map(x => x.id),
                          });
                        }}
                        style={styles.row}
                      >
                        <Icon
                          name={on ? 'check_circle' : 'person'}
                          color={on ? colors.primary : colors.onSurfaceVariant}
                        />
                        <AppText>{name(p.id)}</AppText>
                      </Pressable>
                    );
                  }
                  const field =
                    sheet.method === 'shares'
                      ? 'shares'
                      : sheet.method === 'percent'
                      ? 'percent'
                      : 'amount';
                  const onChange = (v: string) =>
                    setSheet({
                      ...sheet,
                      texts: { ...sheet.texts, [p.id]: v },
                    });
                  return (
                    <View key={p.id} testID={row}>
                      {field === 'amount' ? (
                        <MoneyInput
                          testID={`${row}-field-amount`}
                          label={`${name(p.id)}, ${draft.currency}`}
                          currencyCode={draft.currency}
                          value={sheet.texts[p.id] ?? ''}
                          onChangeText={onChange}
                          error={parsed.errors[p.id]}
                        />
                      ) : (
                        <TextField
                          testID={`${row}-field-${field}`}
                          label={
                            field === 'percent'
                              ? `${name(p.id)}, %`
                              : `${name(p.id)}, ${t(
                                  'bill.split.method.shares',
                                )}`
                          }
                          value={sheet.texts[p.id] ?? ''}
                          onChangeText={onChange}
                          keyboardType="numbers-and-punctuation"
                          error={parsed.errors[p.id]}
                        />
                      )}
                    </View>
                  );
                })}
                {parsed.remaining != null && parsed.remaining !== 0 ? (
                  <AppText
                    testID="allocation-sheet-amount-remaining"
                    color="error"
                    accessibilityLiveRegion="polite"
                  >
                    {sheet.method === 'percent'
                      ? t(
                          parsed.remaining > 0
                            ? 'bill.split.percentRemaining'
                            : 'bill.split.percentOver',
                          {
                            value: parse.bpText(Math.abs(parsed.remaining)),
                          },
                        )
                      : t(
                          parsed.remaining > 0
                            ? 'bill.split.fixedRemaining'
                            : 'bill.split.fixedOver',
                          {
                            amount: f.money(
                              Math.abs(parsed.remaining),
                              draft.currency,
                            ),
                          },
                        )}
                  </AppText>
                ) : null}
                {sheet.method === 'fixed' &&
                parsed.remaining != null &&
                parsed.remaining > 0 ? (
                  <>
                    <Button
                      testID="allocation-sheet-split-rest"
                      variant="text"
                      label={t('bill.split.splitRestEqually')}
                      onPress={() => {
                        const rest = splitRestEqually(
                          {
                            ...draft,
                            items: draft.items.map((x, k) =>
                              k === i ? { ...x, split: parsed.split } : x,
                            ),
                          },
                          i,
                          parsed.remaining as number,
                        );
                        setSheet({ ...sheet, texts: textsFor(rest) });
                      }}
                    />
                    <AppText variant="bodySm" color="onSurfaceVariant">
                      {t('bill.split.assignRest')}
                    </AppText>
                    <Choices
                      wrap
                      options={draft.people.map((p, j) => ({
                        value: p.id,
                        label: name(p.id),
                        testID: `allocation-sheet-assign-rest-${j}`,
                      }))}
                      selected={[]}
                      onSelect={id => {
                        const values = {
                          ...parsed.split.values,
                          [id]:
                            (parsed.split.values[id] ?? 0) +
                            (parsed.remaining as number),
                        };
                        setSheet({
                          ...sheet,
                          texts: textsFor({ ...parsed.split, values }),
                        });
                      }}
                    />
                  </>
                ) : null}
                <View style={styles.row}>
                  <Button
                    testID="allocation-sheet-cancel"
                    variant="text"
                    label={t('common.cancel')}
                    onPress={() => setSheet(null)}
                  />
                  <Button
                    testID="allocation-sheet-save"
                    label={t('common.save')}
                    onPress={saveSheet}
                  />
                </View>
              </View>
            ) : null}
          </View>
        );
      })}

      {draft.components.map((c, i) => {
        const label = t(COMPONENT_LABEL[c.type]);
        const row = `bill-split-component-row-${i}`;
        const options: {
          value: ComponentBasis;
          label: string;
          testID: string;
        }[] =
          c.type === 'adjustment'
            ? [
                {
                  value: 'proportional',
                  label: t('bill.adjust.proportional'),
                  testID: `${row}-basis-proportional`,
                },
                {
                  value: 'equal',
                  label: t('bill.adjust.equal'),
                  testID: `${row}-basis-equal`,
                },
                {
                  value: 'onePerson',
                  label: t('bill.adjust.onePerson'),
                  testID: `${row}-basis-one-person`,
                },
              ]
            : [
                {
                  value: 'proportional',
                  label: t('bill.split.basis.proportional'),
                  testID: `${row}-basis-proportional`,
                },
                {
                  value: 'equal',
                  label: t('bill.split.basis.equal'),
                  testID: `${row}-basis-equal`,
                },
                {
                  value: 'onePerson',
                  label: t('bill.adjust.onePerson'),
                  testID: `${row}-basis-one-person`,
                },
              ];
        const amount = a?.components[i]?.amount;
        return (
          <View key={c.key} testID={row} style={styles.gapXs}>
            <View style={styles.row}>
              <AppText variant="titleItem" style={styles.flex}>
                {label}
              </AppText>
              {amount != null ? (
                <MoneyText
                  testID={`${row}-amount`}
                  minor={amount}
                  money={digitsOf(draft.currency)}
                  symbols={f.symbols}
                  accessibilityLabel={`${label}, ${f.money(
                    amount,
                    draft.currency,
                  )}`}
                />
              ) : null}
            </View>
            <View testID={`${row}-basis`}>
              <AppText variant="bodySm" color="onSurfaceVariant">
                {c.type === 'adjustment'
                  ? t('bill.adjust.basis')
                  : t('bill.split.componentBasis', { component: label })}
              </AppText>
              <Choices
                wrap
                options={options}
                selected={c.basis}
                onSelect={b =>
                  setBasis(i, b, b === 'onePerson' ? c.personId : null)
                }
              />
              {c.basis === 'onePerson' ? (
                <Choices
                  wrap
                  options={draft.people.map((p, j) => ({
                    value: p.id,
                    label: name(p.id),
                    testID: `${row}-person-${j}`,
                  }))}
                  selected={c.personId ?? ''}
                  onSelect={id => setBasis(i, 'onePerson', id)}
                />
              ) : null}
            </View>
            {at('component', i) && message ? (
              <FieldError testID={`${row}-error`} message={message} />
            ) : null}
          </View>
        );
      })}

      <AppText variant="headlineSm" accessibilityRole="header">
        {t('bill.review.perPerson')}
      </AppText>
      {draft.people.map((p, i) => (
        <PersonTotalRow
          key={p.id}
          testID={`bill-split-person-row-${i}`}
          amountTestID={`bill-split-amount-person-${i}`}
          draft={draft}
          index={i}
          a={a}
          error={error}
        />
      ))}
      {a ? (
        <RoundingNote testID="bill-split-rounding-note" draft={draft} a={a} />
      ) : null}
      <View
        testID="bill-split-footer"
        accessibilityLiveRegion="polite"
        style={[
          styles.sheet,
          { borderColor: footerOk ? colors.outlineVariant : colors.error },
        ]}
      >
        <View
          testID={
            footerOk
              ? 'bill-split-state-success'
              : 'bill-split-state-validation'
          }
          style={styles.row}
        >
          <Icon
            name={footerOk ? 'check_circle' : 'error'}
            color={footerOk ? colors.primary : colors.error}
          />
          <AppText
            testID="bill-split-footer-message"
            color={footerOk ? 'onSurface' : 'error'}
            style={styles.flex}
          >
            {message ?? t('bill.split.allAllocated')}
          </AppText>
        </View>
      </View>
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
  gapXs: { gap: space.xs },
  sheet: { gap: space.sm, borderWidth: 1, borderRadius: 12, padding: space.md },
});
