import type {SyncMeta, Tombstoned} from '../shared/sync';

/** K1: "Me" is an ordinary person with isSelf = true and a random UUID (never a constant ID). */
export interface Person extends SyncMeta, Tombstoned {
  readonly isSelf: boolean;
  /** K3: the only place a name is stored; "(2)" suffixes are display-only. */
  readonly displayName: string;
}
