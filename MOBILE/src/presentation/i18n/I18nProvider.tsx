import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {AppState, DevSettings, I18nManager} from 'react-native';
import {Language, MessageKey, Params, formatList, pseudoLiteral, resolveLanguage, translate} from './translate';

export interface I18n {
  language: Language;
  t: (key: MessageKey, params?: Params) => string;
  list: (names: readonly string[]) => string;
}

function deviceLocale(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return undefined;
  }
}

function make(language: Language, pseudo: boolean): I18n {
  const literal = pseudo ? pseudoLiteral : undefined;
  const t = (key: MessageKey, params?: Params) => translate(language, key, params, literal);
  return {language, t, list: names => formatList(names, t)};
}

const I18nContext = createContext<I18n>(make('en', false));

/** UI language follows the device locale, English fallback (v1.0 has no in-app override yet; MO-013). */
export function I18nProvider({children, language}: {children: React.ReactNode; language?: Language}) {
  const [device, setDevice] = useState<Language>(() => resolveLanguage(deviceLocale()));
  const [pseudo, setPseudo] = useState(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') {
        setDevice(resolveLanguage(deviceLocale()));
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    // Debug-only toggles (MO-005): never registered in release builds.
    if (__DEV__) {
      DevSettings.addMenuItem('Toggle pseudo-locale', () => setPseudo(p => !p));
      DevSettings.addMenuItem('Toggle forced RTL (reloads)', () => {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(!I18nManager.isRTL);
        DevSettings.reload();
      });
    }
  }, []);

  const value = useMemo(() => make(language ?? device, pseudo), [language, device, pseudo]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
