import type {SyncMeta, Tombstoned} from '../shared/sync';
import type {TransactionKind} from './transaction';

/** ST-EXP-02. A default category has defaultKey and shows its translated label until renamed. */
export interface Category extends SyncMeta, Tombstoned {
  readonly kind: TransactionKind;
  readonly name: string | null;
  readonly defaultKey: string | null;
  readonly archivedAt: number | null;
}

export const MAX_CATEGORY_NAME = 40;

/** Trimmed name, 1..40 chars, or null when invalid (category.error.nameRequired). */
export function normalizeCategoryName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, ' ');
  return name.length >= 1 && name.length <= MAX_CATEGORY_NAME ? name : null;
}
