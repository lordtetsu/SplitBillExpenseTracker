import {Result, err, ok} from '../shared/result';

export const MAX_PERSON_NAME_LENGTH = 40;

/**
 * B7 / C-4 matching key: trim, collapse spaces, NFC, Unicode default lowercase. Never
 * toLocaleLowerCase, so every device folds the same ("ISTANBUL" = "istanbul", "İstanbul" ≠ "istanbul").
 * No accent folding ("Budí" ≠ "Budi").
 */
export function personNameKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase();
}

/** A12: 1–40 characters after trim (counted in code points). */
export function validatePersonName(name: string): Result<string, {code: 'NAME_EMPTY' | 'NAME_TOO_LONG'}> {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  const length = [...trimmed.normalize('NFC')].length;
  if (length === 0) {
    return err({code: 'NAME_EMPTY'});
  }
  return length > MAX_PERSON_NAME_LENGTH ? err({code: 'NAME_TOO_LONG'}) : ok(trimmed);
}
