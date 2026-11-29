// App-wide UI services for screens: one snackbar host (a message can outlive the screen that saved,
// EXP §1) and the currency picker's result channel (params carry IDs only, never callbacks).
import React, {createContext, useCallback, useContext, useMemo, useRef, useState} from 'react';
import {Snackbar} from './components';

interface SnackbarAction {
  label: string;
  onPress: () => void;
}

export interface CurrencyRequest {
  selected: string | null;
  onPick: (code: string) => void;
}

interface AppUi {
  showSnackbar(message: string, action?: SnackbarAction): void;
  /** Set by the caller right before navigating to CurrencyPicker; read once by the picker. */
  currencyRequest: React.MutableRefObject<CurrencyRequest | null>;
}

const AppUiContext = createContext<AppUi | null>(null);

export function AppUiProvider({children}: {children: React.ReactNode}) {
  const [snack, setSnack] = useState<{message: string; action?: SnackbarAction} | null>(null);
  const currencyRequest = useRef<CurrencyRequest | null>(null);
  const dismiss = useCallback(() => setSnack(null), []);
  const value = useMemo<AppUi>(
    () => ({showSnackbar: (message, action) => setSnack({message, action}), currencyRequest}),
    [],
  );
  return (
    <AppUiContext.Provider value={value}>
      {children}
      <Snackbar message={snack?.message ?? null} onDismiss={dismiss} action={snack?.action} />
    </AppUiContext.Provider>
  );
}

export function useAppUi(): AppUi {
  const ui = useContext(AppUiContext);
  if (!ui) {
    throw new Error('NO_APP_UI');
  }
  return ui;
}
