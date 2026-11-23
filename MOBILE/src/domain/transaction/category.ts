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

/**
 * Default categories (transaction-form.md §Default categories, HO-0204), in picker order with
 * `other` last per kind. A key is permanent once shipped: never renamed, reused or removed; a new
 * default gets a new key and is seeded only where missing. Label: `category.default.<key>`.
 */
export const DEFAULT_CATEGORIES: ReadonlyArray<{readonly kind: TransactionKind; readonly key: string}> = [
  ...['food', 'groceries', 'transport', 'utilities', 'shopping', 'entertainment', 'health', 'education', 'other'].map(
    key => ({kind: 'expense' as const, key}),
  ),
  ...['salary', 'gift', 'refund', 'other'].map(key => ({kind: 'income' as const, key})),
];
