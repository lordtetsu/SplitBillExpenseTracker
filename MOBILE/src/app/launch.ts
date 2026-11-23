import type { DbOpenError } from '../application/ports/persistence';

/** Blocking launch screens (onboarding spec §4–5, ONB §4). */
export type LaunchFailure =
  | { screen: 'dbOpenFailed' }
  | { screen: 'dbKeyMissing'; stage: 1 | 2 };

/**
 * Key errors offer Reset only after a retry in this launch failed (stage 2), so a transient fault
 * can never lead straight to data loss. Everything else is retry-only and never offers reset.
 */
export function failureRoute(
  error: DbOpenError,
  retried: boolean,
): LaunchFailure {
  if (error.code === 'DB_KEY_MISSING' || error.code === 'DB_KEY_INVALID') {
    return { screen: 'dbKeyMissing', stage: retried ? 2 : 1 };
  }
  // shortcut: DB_SCHEMA_TOO_NEW has no designed screen yet; retry-only is the no-data-loss fallback.
  return { screen: 'dbOpenFailed' };
}
