import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

// Codegen spec for the app-local vault TurboModule (ADR-MO-004 §Key management).
// Rejection codes: DB_KEY_MISSING, DB_KEY_INVALID, KEYSTORE_FAILED, WIPE_FAILED.
// Messages never contain key material.
export interface Spec extends TurboModule {
  /** Constant DB file name owned by native (not derived from the package name). */
  dbFileName(): string;
  /** Unwraps (or, on a fresh install, creates) the DB key. Resolves to a SQLCipher raw-key literal. */
  loadDbKey(): Promise<string>;
  /** Delete-all order: DB files → files/cache → wrapped key blob → Keystore alias (last). Close the DB first. */
  wipeVault(): Promise<void>;
  /** UUIDv4 from java.util.UUID (SecureRandom). */
  randomUuid(): string;
  /** The installed applicationId (Context.packageName), for the Play listing link (MO-057). */
  packageName(): string;
}

export default TurboModuleRegistry.getEnforcing<Spec>('LtVault');
