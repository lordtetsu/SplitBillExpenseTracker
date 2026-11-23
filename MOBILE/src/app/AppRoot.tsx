import React, {useCallback, useEffect, useMemo, useState} from 'react';
import type {DbOpenResult} from '../application/ports/persistence';
import type {Preferences} from '../application/ports/repositories';
import {seedDefaultCategories} from '../application/transactions';
import RootNavigator from '../navigation/RootNavigator';
import {
  DbKeyMissingScreen,
  DbOpenFailedScreen,
  DbSchemaTooNewScreen,
} from '../presentation/screens/onboarding/LaunchScreens';
import {AppSession, SessionContext} from '../presentation/session';
import {appPackageName, openServices, Services, wipeAppData} from './container';
import {failureRoute, LaunchFailure, launchStage} from './launch';

type State =
  | {kind: 'opening'}
  | {kind: 'ready'; services: Services; prefs: Preferences}
  | {kind: 'failed'; failure: LaunchFailure; retrying: boolean};

interface Props {
  open?: () => Promise<DbOpenResult<Services>>;
  wipe?: (services: Services | null) => Promise<void>;
  packageName?: () => string;
}

/** Launch: open the ledger, then route by DbOpenResult (ONB §4). No data loss without Reset. */
export function AppRoot({open = openServices, wipe = wipeAppData, packageName = appPackageName}: Props) {
  const [state, setState] = useState<State>({kind: 'opening'});

  const launch = useCallback(async () => {
    let r: DbOpenResult<Services>;
    try {
      r = await open();
    } catch {
      r = {ok: false, error: {code: 'DB_OPEN_FAILED'}};
    }
    // Code only, never data: launch evidence for QA (PER-04) in debug and release.
    console.log('[launch] db', r.ok ? 'OK' : r.error.code);
    if (!r.ok) {
      setState({kind: 'failed', failure: failureRoute(r.error, launchStage.retried), retrying: false});
      return;
    }
    try {
      setState({kind: 'ready', services: r.value, prefs: await r.value.repos.preferences.get()});
    } catch {
      r.value.close();
      setState({kind: 'failed', failure: failureRoute({code: 'DB_OPEN_FAILED'}, launchStage.retried), retrying: false});
    }
  }, [open]);

  useEffect(() => {
    launch();
  }, [launch]);

  const retry = useCallback(() => {
    launchStage.retried = true;
    setState(s => (s.kind === 'failed' ? {...s, retrying: true} : s));
    launch();
  }, [launch]);

  const services = state.kind === 'ready' ? state.services : null;
  const resetAppData = useCallback(async () => {
    await wipe(services);
    launchStage.retried = false;
    setState({kind: 'opening'});
    await launch();
  }, [wipe, services, launch]);

  const session = useMemo<AppSession | null>(() => {
    if (state.kind !== 'ready') {
      return null;
    }
    const s = state.services;
    return {
      services: s,
      prefs: state.prefs,
      async savePrefs(patch) {
        const prefs = await s.uow.run(async tx => {
          // Onboarding Finish seeds the default categories in the same unit (HO-0204).
          if (patch.onboardedAt != null) {
            await seedDefaultCategories(tx, s.repos.categories, s.ids);
          }
          return s.repos.preferences.update(tx, patch);
        });
        setState(cur => (cur.kind === 'ready' && cur.services === s ? {...cur, prefs} : cur));
      },
      resetAppData,
    };
  }, [state, resetAppData]);

  if (state.kind === 'opening') {
    return null; // local open: no visible loading state (onboarding spec, States)
  }
  if (state.kind === 'failed') {
    const f = state.failure;
    if (f.screen === 'dbSchemaTooNew') {
      return <DbSchemaTooNewScreen found={f.found} supported={f.supported} packageName={packageName()} />;
    }
    return f.screen === 'dbOpenFailed' ? (
      <DbOpenFailedScreen retrying={state.retrying} onRetry={retry} />
    ) : (
      <DbKeyMissingScreen stage={f.stage} retrying={state.retrying} onRetry={retry} onReset={resetAppData} />
    );
  }
  return (
    <SessionContext.Provider value={session}>
      <RootNavigator />
    </SessionContext.Provider>
  );
}
