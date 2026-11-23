// Resource-based i18n with English fallback (MO-005). No library: ICU-lite covers what
// MICROCOPY rev 3 uses: {name} arguments and {n, plural, =0 {...} one {...} other {...}} with #.
// shortcut: no select/selectordinal/nested-arg formats; add them (or adopt a library via ADR) when a key needs one.
import en from './en.json';
import id from './id.json';

export type MessageKey = keyof typeof en;
export type Language = 'en' | 'id';
export type Params = Readonly<Record<string, string | number>>;

export const resources: Readonly<Record<Language, Readonly<Record<string, string>>>> = {en, id};
export const fallbackLanguage: Language = 'en';

/** CLDR cardinal rules for the shipped languages. id has no plural forms. */
const pluralCategory: Record<Language, (n: number) => 'one' | 'other'> = {
  en: n => (n === 1 ? 'one' : 'other'),
  id: () => 'other',
};

/** Index of the brace that closes the one at `open`. */
function matching(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '{') {
      depth++;
    } else if (s[i] === '}' && --depth === 0) {
      return i;
    }
  }
  throw new Error('i18n: unbalanced braces');
}

/** Formats one ICU-lite message. `literal` transforms only the translator's text (pseudo-locale). */
export function formatMessage(
  message: string,
  params: Params,
  language: Language,
  literal: (s: string) => string = s => s,
  hash?: string,
): string {
  let out = '';
  let i = 0;
  while (i < message.length) {
    const open = message.indexOf('{', i);
    const textEnd = open === -1 ? message.length : open;
    let text = message.slice(i, textEnd);
    if (hash !== undefined) {
      text = text.split('#').map(literal).join(hash);
    } else {
      text = literal(text);
    }
    out += text;
    if (open === -1) {
      break;
    }
    const close = matching(message, open);
    const body = message.slice(open + 1, close);
    const comma = body.indexOf(',');
    const name = (comma === -1 ? body : body.slice(0, comma)).trim();
    const value = params[name];
    if (comma === -1) {
      out += value === undefined ? `{${name}}` : String(value);
    } else {
      out += plural(body.slice(comma + 1), Number(value), language, params, literal);
    }
    i = close + 1;
  }
  return out;
}

function plural(spec: string, n: number, language: Language, params: Params, literal: (s: string) => string) {
  const typeEnd = spec.indexOf(',');
  if (spec.slice(0, typeEnd).trim() !== 'plural') {
    throw new Error('i18n: only plural is supported');
  }
  const options: Record<string, string> = {};
  let i = typeEnd + 1;
  while (i < spec.length) {
    const open = spec.indexOf('{', i);
    if (open === -1) {
      break;
    }
    const close = matching(spec, open);
    options[spec.slice(i, open).trim()] = spec.slice(open + 1, close);
    i = close + 1;
  }
  const chosen = options[`=${n}`] ?? options[pluralCategory[language](n)] ?? options.other ?? '';
  return formatMessage(chosen, params, language, literal, String(n));
}

/** Looks up `key` in `language`, then English, then returns the key itself. */
export function translate(
  language: Language,
  key: MessageKey,
  params: Params = {},
  literal?: (s: string) => string,
): string {
  const message = resources[language]?.[key] ?? resources[fallbackLanguage][key] ?? key;
  return formatMessage(message, params, language, literal);
}

/** Device locale tag -> supported UI language, English fallback. */
export function resolveLanguage(localeTag: string | undefined): Language {
  const base = (localeTag ?? '').toLowerCase().split(/[-_]/)[0];
  // 'in' is the legacy Java code for Indonesian, still reported by some Android builds.
  if (base === 'id' || base === 'in') {
    return 'id';
  }
  return 'en';
}

/** Debug pseudo-locale: accents + ~30% expansion, placeholders untouched. */
const ACCENTS: Record<string, string> = {
  a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', c: 'ç', n: 'ñ',
};
export function pseudoLiteral(s: string): string {
  if (s.trim() === '') {
    return s;
  }
  const accented = s.replace(/[aeiouAEIOUcn]/g, ch => ACCENTS[ch]);
  return `⟦${accented}${'~'.repeat(Math.ceil(s.length * 0.3))}⟧`;
}

/**
 * List of names in bill position order (MICROCOPY §0, HO-0126). Hermes has no Intl.ListFormat.
 * 1 = the name; 2 = list.pair; 3+ = fold with list.middle, then list.end.
 */
export function formatList(names: readonly string[], t: (key: MessageKey, params?: Params) => string): string {
  if (names.length <= 1) {
    return names[0] ?? '';
  }
  if (names.length === 2) {
    return t('list.pair', {0: names[0], 1: names[1]});
  }
  let head = names[0];
  for (let i = 1; i < names.length - 1; i++) {
    head = t('list.middle', {0: head, 1: names[i]});
  }
  return t('list.end', {0: head, 1: names[names.length - 1]});
}
