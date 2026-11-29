import type {
  DbOpenError,
  VaultLifecycle,
} from '../../application/ports/persistence';
import type { Spec } from './specs/NativeLtVault';

export type VaultNative = Pick<
  Spec,
  'dbFileName' | 'loadDbKey' | 'wipeVault' | 'randomUuid'
>;

/** Maps native rejection codes to typed errors. Unknown failures never become "missing key". */
export function mapVaultError(e: unknown): DbOpenError {
  const code = (e as { code?: unknown })?.code;
  if (code === 'DB_KEY_MISSING') {
    return { code: 'DB_KEY_MISSING' };
  }
  if (code === 'DB_KEY_INVALID') {
    return { code: 'DB_KEY_INVALID' };
  }
  return { code: 'DB_OPEN_FAILED' };
}

/** Delete all data: close the DB first, then native wipes DB files → files/cache → blob → Keystore alias. */
export function makeVaultLifecycle(
  vault: VaultNative,
  closeDb: () => void,
): VaultLifecycle {
  return {
    async wipeAll() {
      closeDb();
      await vault.wipeVault();
    },
  };
}
