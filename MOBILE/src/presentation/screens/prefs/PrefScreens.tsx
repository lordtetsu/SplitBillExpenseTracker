// MO-013 (ST-ONB-02, ONB §1 step 3 and §2): language, format locale, time zone and week start, kept
// separate. During onboarding choices stay in memory until Finish writes all five at once; in
// Settings each choice is saved immediately (snackbar prefs.saved).
import React, {createContext, useContext, useState} from 'react';
import {RouteProp, useRoute} from '@react-navigation/native';
import type {Preferences} from '../../../application/ports/repositories';
import {formatMinor} from '../../../domain/money/decimal';
import {isTimeZoneName} from '../../../domain/shared/sync';
import {RootStackParamList, useRootNavigation} from '../../../navigation/types';
import {useAppUi} from '../../appUi';
import {EmptyState, ListRow, ScreenFrame, TextField} from '../../components';
import {
  defaultWeekStart,
  deviceTimeZone,
  formatLocalDate,
  isSupportedTimeZone,
  todayIn,
  weekdayName,
} from '../../format/dates';
import {FORMAT_LOCALES, formatLocaleFor, symbolsFor} from '../../format/useFormat';
import {Language, resolveLanguage, useI18n} from '../../i18n';
import {useSession} from '../../session';

export type PrefsDraft = Pick<Preferences, 'baseCurrency' | 'language' | 'formatLocale' | 'timeZone' | 'weekStart'>;
export type PrefKey = RootStackParamList['PrefPicker']['pref'];

export const EMPTY_PREFS_DRAFT: PrefsDraft = {
  baseCurrency: null,
  language: null,
  formatLocale: null,
  timeZone: null,
  weekStart: null,
};

/** In-memory onboarding choices until Finish writes them (ONB §1: killing the app restarts at step 1). */
export const OnboardingDraft = createContext<{values: PrefsDraft; set: (patch: Partial<PrefsDraft>) => void}>({
  values: EMPTY_PREFS_DRAFT,
  set: () => {},
});

// Endonyms: each language is named in itself (onboarding spec §3), so they are not translated.
const LANGUAGE_NAMES: Record<Language, string> = {en: 'English', id: 'Bahasa Indonesia'};

/** The values the pref rows and picker edit: the draft while onboarding, else the saved row. */
export function usePrefValues(): {values: PrefsDraft; save: (patch: Partial<PrefsDraft>) => Promise<void>} {
  const {prefs, savePrefs} = useSession();
  const draft = useContext(OnboardingDraft);
  const ui = useAppUi();
  const {t} = useI18n();
  if (prefs.onboardedAt == null) {
    return {values: draft.values, save: async patch => draft.set(patch)};
  }
  return {
    values: prefs,
    save: async patch => {
      await savePrefs(patch);
      ui.showSnackbar(t('prefs.saved'));
    },
  };
}

function useLabels(values: PrefsDraft) {
  const {t, language} = useI18n();
  const {services} = useSession();
  const locale = formatLocaleFor(values.formatLocale, language);
  const example = (loc: string) =>
    t('prefs.formatLocale.example', {
      number: formatMinor(123456789, {isoExponent: 2, appDigits: 2}, symbolsFor(loc)),
      date: formatLocalDate(todayIn(values.timeZone ?? deviceTimeZone(), services.clock.nowMs()), loc),
    });
  return {
    language,
    locale,
    example,
    // NULL = follow the phone (prefs.language.device, MICROCOPY rev 7).
    languageName: values.language ? LANGUAGE_NAMES[resolveLanguage(values.language)] : t('prefs.language.device'),
    timeZone: values.timeZone ?? t('prefs.timezone.device', {zone: deviceTimeZone()}),
    // Day names are labels: UI language. The default first day comes from the format locale.
    weekStart: weekdayName(values.weekStart ?? defaultWeekStart(locale), language),
  };
}

/** The four rows shared by onboarding step 3 and Settings (testIDs `<prefix>-language` etc.). */
export function PrefRows({prefix}: {prefix: 'onboarding-field' | 'settings'}) {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const {values} = usePrefValues();
  const l = useLabels(values);
  const open = (pref: PrefKey) => nav.navigate('PrefPicker', {pref});
  return (
    <>
      <ListRow
        testID={`${prefix}-language`}
        title={t('prefs.language')}
        subtitle={t('prefs.language.hint')}
        trailing={l.languageName}
        chevron
        onPress={() => open('language')}
      />
      <ListRow
        testID={`${prefix}-format-locale`}
        title={t('prefs.formatLocale')}
        subtitle={l.example(l.locale)}
        chevron
        onPress={() => open('formatLocale')}
      />
      <ListRow testID={`${prefix}-timezone`} title={t('prefs.timezone')} subtitle={l.timeZone} chevron onPress={() => open('timeZone')} />
      <ListRow testID={`${prefix}-week-start`} title={t('prefs.weekStart')} trailing={l.weekStart} chevron onPress={() => open('weekStart')} />
    </>
  );
}

interface Option {
  value: string | number | null;
  label: string;
  subtitle?: string;
}

/** Zones for a search: the engine's list when it has one, plus an exact typed IANA name it accepts. */
function zonesFor(query: string): string[] {
  const typed = query.trim();
  const q = typed.toLowerCase();
  if (!q) {
    return [];
  }
  const all = (Intl as {supportedValuesOf?: (k: string) => string[]}).supportedValuesOf?.('timeZone') ?? [];
  const zones = all.filter(z => z.toLowerCase().includes(q)).slice(0, 50);
  if (!zones.includes(typed) && isTimeZoneName(typed) && isSupportedTimeZone(typed)) {
    zones.unshift(typed);
  }
  return zones;
}

/** Picker for one preference. testIDs: pref-picker-screen, pref-picker-row-<i>, -close, -field-search. */
export function PrefPickerScreen() {
  const {t} = useI18n();
  const nav = useRootNavigation();
  const {pref} = useRoute<RouteProp<RootStackParamList, 'PrefPicker'>>().params;
  const {values, save} = usePrefValues();
  const l = useLabels(values);
  const [query, setQuery] = useState('');
  const [failed, setFailed] = useState(false);

  const pickers: Record<PrefKey, {title: string; selected: Option['value']; options: Option[]}> = {
    language: {
      title: t('prefs.language'),
      selected: values.language,
      options: [
        {value: null, label: t('prefs.language.device')},
        ...(Object.keys(LANGUAGE_NAMES) as Language[]).map(v => ({value: v, label: LANGUAGE_NAMES[v]})),
      ],
    },
    formatLocale: {
      title: t('prefs.formatLocale'),
      selected: l.locale,
      options: FORMAT_LOCALES.map(v => ({value: v, label: l.example(v), subtitle: v})),
    },
    weekStart: {
      title: t('prefs.weekStart'),
      selected: values.weekStart ?? defaultWeekStart(l.locale),
      options: [1, 2, 3, 4, 5, 6, 7].map(v => ({value: v, label: weekdayName(v, l.language)})),
    },
    timeZone: {
      title: t('prefs.timezone'),
      selected: values.timeZone,
      options: [
        {value: null, label: t('prefs.timezone.device', {zone: deviceTimeZone()})},
        ...zonesFor(query).map(z => ({value: z, label: z})),
      ],
    },
  };
  const p = pickers[pref];

  const pick = async (value: Option['value']) => {
    try {
      await save({[pref]: value});
      nav.goBack();
    } catch {
      setFailed(true); // the previous value stays (settings spec: save failed)
    }
  };

  return (
    <ScreenFrame testID="pref-picker-screen" title={p.title} close={{testID: 'pref-picker-close', onPress: () => nav.goBack()}}>
      {failed ? (
        <EmptyState
          testID="settings-state-save-failed"
          icon="error"
          title={t('state.saveFailed.title')}
          body={t('state.saveFailed.body')}
          compact
        />
      ) : null}
      {pref === 'timeZone' ? (
        <TextField testID="pref-picker-field-search" label={t('common.search')} value={query} onChangeText={setQuery} />
      ) : null}
      {p.options.map((o, i) => (
        <ListRow
          key={String(o.value)}
          testID={`pref-picker-row-${i}`}
          title={o.label}
          subtitle={o.subtitle}
          selected={o.value === p.selected}
          onPress={() => pick(o.value)}
        />
      ))}
    </ScreenFrame>
  );
}
