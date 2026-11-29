import type { DbOpenError } from '../application/ports/persistence';

/** Blocking launch screens (onboarding spec §4–6, ONB §4). */
export type LaunchFailure =
  | { screen: 'dbOpenFailed' }
  | { screen: 'dbKeyMissing'; stage: 1 | 2 }
  | { screen: 'dbSchemaTooNew'; found: number; supported: number };

/**
 * "This launch" is the process (UX-005 F11): a font-scale change recreates the Activity and remounts
 * AppRoot, which must not drop stage 2 back to stage 1. Cleared only at process start and by Reset.
 */
export const launchStage = { retried: false };

/**
 * Key errors offer Reset only after a retry in this launch failed (stage 2), so a transient fault
 * can never lead straight to data loss. A DB newer than the app goes to the update screen (no retry,
 * no reset). Everything else is retry-only and never offers reset.
 */
export function failureRoute(
  error: DbOpenError,
  retried: boolean,
): LaunchFailure {
  if (error.code === 'DB_KEY_MISSING' || error.code === 'DB_KEY_INVALID') {
    return { screen: 'dbKeyMissing', stage: retried ? 2 : 1 };
  }
  if (error.code === 'DB_SCHEMA_TOO_NEW') {
    return { screen: 'dbSchemaTooNew', found: error.found, supported: error.supported };
  }
  return { screen: 'dbOpenFailed' };
}
