// screens/bill-people.md (ST-SPL-01 AC1-AC3, R1, R2, A12, A13, MONEY_RULES B7).
// shortcut: no rename and no overflow menu yet (remove is a direct action); add with MO-016 edit flow.
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { removePerson, type DraftPerson } from '../../../domain/bill/editor';
import {
  personNameKey,
  validatePersonName,
  MAX_PERSON_NAME_LENGTH,
} from '../../../domain/people/personName';
import {
  MAX_PARTICIPANTS,
  MIN_PARTICIPANTS,
} from '../../../domain/split/engine';
import { useRootNavigation } from '../../../navigation/types';
import { useAppUi } from '../../appUi';
import { AppText, Button, FieldError, Icon, TextField } from '../../components';
import { useI18n } from '../../i18n';
import { useSession } from '../../session';
import { layout, space, useTheme } from '../../theme';
import { useBillEditor } from './BillEditorContext';
import { StepFrame, useEditorDraft, useNames } from './common';

export function BillPeopleScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const nav = useRootNavigation();
  const ui = useAppUi();
  const { services } = useSession();
  const { update, saved } = useBillEditor();
  const draft = useEditorDraft();
  const name = useNames(draft);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [rowError, setRowError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  if (!draft) {
    return null;
  }
  const inBill = new Set(draft.people.map(p => p.id));
  const typed = personNameKey(text);
  const suggestions = typed
    ? saved
        .filter(
          p =>
            !p.isSelf &&
            !inBill.has(p.id) &&
            personNameKey(p.displayName).startsWith(typed),
        )
        .slice(0, 5)
    : [];
  const count = draft.people.length;
  const countError =
    count < MIN_PARTICIPANTS
      ? t('bill.people.error.min')
      : count > MAX_PARTICIPANTS
      ? t('bill.people.error.max', { max: MAX_PARTICIPANTS })
      : null;
  const blocked =
    countError != null || !draft.payerId || !inBill.has(draft.payerId);

  const addPerson = (p: DraftPerson) => {
    if (inBill.has(p.id)) {
      setError(
        t('bill.people.error.duplicate', { name: name(p.id) || p.name }),
      );
      return;
    }
    if (count >= MAX_PARTICIPANTS) {
      setError(t('bill.people.error.max', { max: MAX_PARTICIPANTS }));
      return;
    }
    update(d => ({ ...d, people: [...d.people, p] }));
    setText('');
    setError(undefined);
  };

  const add = () => {
    const v = validatePersonName(text);
    if (!v.ok) {
      setError(
        t(
          v.error.code === 'NAME_EMPTY'
            ? 'bill.people.error.nameRequired'
            : 'bill.people.error.nameTooLong',
          {
            max: MAX_PERSON_NAME_LENGTH,
          },
        ),
      );
      return;
    }
    const matches = saved.filter(
      p => !p.isSelf && personNameKey(p.displayName) === personNameKey(v.value),
    );
    // B7: exactly one saved match links; none (or several) creates a new person.
    if (matches.length === 1) {
      addPerson({
        id: matches[0].id,
        name: matches[0].displayName,
        isSelf: false,
        isNew: false,
        linked: true,
      });
    } else {
      addPerson({
        id: services.ids.newId(),
        name: v.value,
        isSelf: false,
        isNew: true,
        linked: false,
      });
    }
  };

  const notSame = (index: number) =>
    update(d => {
      const p = d.people[index];
      const fresh: DraftPerson = {
        id: services.ids.newId(),
        name: p.name,
        isSelf: false,
        isNew: true,
        linked: false,
      };
      const without = removePerson(d, p.id);
      const people = [...without.people];
      people.splice(index, 0, fresh);
      return {
        ...without,
        people,
        payerId: d.payerId === p.id ? fresh.id : d.payerId,
      };
    });

  const remove = (p: DraftPerson) => {
    if (draft.payerId === p.id) {
      setRowError({
        id: p.id,
        message: t('bill.people.removePayerBlocked', { name: name(p.id) }),
      });
      return;
    }
    const label = name(p.id);
    setRowError(null);
    update(d => removePerson(d, p.id));
    if (draft.items.length > 0) {
      ui.showSnackbar(t('bill.people.removed', { name: label }));
    }
  };

  return (
    <StepFrame
      step={1}
      blocked={blocked}
      onNext={() => {
        update(d => ({ ...d, step: 2 }));
        nav.navigate('BillSplit');
      }}
    >
      <AppText variant="headlineSm" accessibilityRole="header">
        {t('bill.people.title')}
      </AppText>
      <TextField
        testID="bill-people-field-name"
        label={t('bill.people.namePlaceholder')}
        value={text}
        onChangeText={v => {
          setText(v);
          setError(undefined);
        }}
        error={error}
      />
      <Button
        testID="bill-people-add"
        variant="tonal"
        icon="add"
        label={t('bill.people.add')}
        onPress={add}
      />
      {suggestions.length > 0 ? (
        <View style={styles.gap}>
          <AppText variant="bodySm" color="onSurfaceVariant">
            {t('bill.people.suggestions')}
          </AppText>
          {suggestions.map((p, i) => (
            <Pressable
              key={p.id}
              testID={`bill-people-suggestion-row-${i}`}
              accessibilityRole="button"
              onPress={() =>
                addPerson({
                  id: p.id,
                  name: p.displayName,
                  isSelf: false,
                  isNew: false,
                  linked: true,
                })
              }
              style={styles.row}
            >
              <Icon name="person" color={colors.onSurfaceVariant} />
              <AppText>{name(p.id)}</AppText>
            </Pressable>
          ))}
        </View>
      ) : null}
      {countError ? (
        <View testID="bill-people-state-validation">
          <FieldError
            testID="bill-people-state-validation-message"
            message={countError}
          />
        </View>
      ) : null}
      <AppText variant="bodyMdStrong">{t('bill.payer.title')}</AppText>
      <AppText variant="bodySm" color="onSurfaceVariant">
        {t('bill.payer.hint')}
      </AppText>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('bill.payer.title')}
        style={styles.gap}
      >
        {draft.people.map((p, i) => {
          const payer = draft.payerId === p.id;
          const label = name(p.id);
          return (
            <View
              key={p.id}
              testID={`bill-people-person-row-${i}`}
              style={styles.gap}
            >
              <View style={styles.row}>
                <Pressable
                  testID={`bill-people-person-row-${i}-payer`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: payer }}
                  accessibilityLabel={
                    payer ? `${label}, ${t('bill.payer.badge')}` : label
                  }
                  onPress={() => update(d => ({ ...d, payerId: p.id }))}
                  style={[styles.row, styles.flex]}
                >
                  <Icon
                    name={payer ? 'check_circle' : 'person'}
                    color={payer ? colors.primary : colors.onSurfaceVariant}
                  />
                  <AppText variant="titleItem">{label}</AppText>
                  {payer ? (
                    <AppText variant="labelBadge" color="primary">
                      {t('bill.payer.badge')}
                    </AppText>
                  ) : null}
                </Pressable>
                <Button
                  testID={`bill-people-person-row-${i}-remove`}
                  variant="text"
                  icon="close"
                  label={t('bill.people.remove')}
                  accessibilityLabel={`${t('bill.people.remove')}, ${label}`}
                  onPress={() => remove(p)}
                />
              </View>
              {p.linked ? (
                <View style={styles.row}>
                  <AppText
                    testID={`bill-people-person-row-${i}-linked`}
                    variant="caption"
                    color="onSurfaceVariant"
                  >
                    {t('bill.people.linked')}
                  </AppText>
                  <Button
                    testID={`bill-people-person-row-${i}-not-same`}
                    variant="text"
                    label={t('bill.people.notSame')}
                    accessibilityLabel={t('a11y.bill.people.notSame', {
                      name: label,
                    })}
                    onPress={() => notSame(i)}
                  />
                </View>
              ) : null}
              {rowError?.id === p.id ? (
                <FieldError
                  testID={`bill-people-person-row-${i}-error`}
                  message={rowError.message}
                />
              ) : null}
            </View>
          );
        })}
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
  gap: { gap: space.xs },
});
