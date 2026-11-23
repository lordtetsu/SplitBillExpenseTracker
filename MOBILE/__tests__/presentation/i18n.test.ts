/// <reference types="node" />
import fs from 'fs';
import path from 'path';
import en from '../../src/presentation/i18n/en.json';
import id from '../../src/presentation/i18n/id.json';
import {
  Language,
  MessageKey,
  Params,
  formatList,
  formatMessage,
  pseudoLiteral,
  resolveLanguage,
  translate,
} from '../../src/presentation/i18n/translate';
import {iconCodepoints} from '../../src/presentation/components/Icon';
import {percentText} from '../../src/presentation/screens/expense/PeriodOverviewScreen';

const {parseMicrocopy, SPEC} = require('../../scripts/i18n/gen-microcopy');

const MOBILE = path.resolve(__dirname, '..', '..');
const tFor = (lang: Language) => (key: MessageKey, params?: Params) => translate(lang, key, params);

describe('list formatter (HO-0126, MO-005a)', () => {
  test.each<[Language, string[], string]>([
    ['en', [], ''],
    ['en', ['Me'], 'Me'],
    ['en', ['Me', 'Budi'], 'Me and Budi'],
    ['en', ['Me', 'Ana', 'Budi'], 'Me, Ana, and Budi'],
    ['en', ['Me', 'Ana', 'Budi', 'Citra'], 'Me, Ana, Budi, and Citra'],
    ['id', ['Saya'], 'Saya'],
    ['id', ['Saya', 'Budi'], 'Saya dan Budi'],
    ['id', ['Saya', 'Ana', 'Budi'], 'Saya, Ana, dan Budi'],
    ['id', ['Saya', 'Ana', 'Budi', 'Citra'], 'Saya, Ana, Budi, dan Citra'],
  ])('%s %j', (lang, names, expected) => {
    expect(formatList(names, tFor(lang))).toBe(expected);
  });

  test('keeps bill position order (never sorts)', () => {
    expect(formatList(['Zed', 'Ana'], tFor('en'))).toBe('Zed and Ana');
  });
});

describe('t()', () => {
  test('settings.developer (HUM-018)', () => {
    expect(translate('en', 'settings.developer')).toBe('Made by LordTetsu');
    expect(translate('id', 'settings.developer')).toBe('Dibuat oleh LordTetsu');
  });

  test('arguments', () => {
    expect(translate('id', 'onboarding.step', {current: 2, total: 3})).toBe('Langkah 2 dari 3');
  });

  test('plural: en one/other, id other only, =0 exact match', () => {
    expect(translate('en', 'filter.active', {count: 1})).toBe('1 filter on');
    expect(translate('en', 'filter.active', {count: 3})).toBe('3 filters on');
    expect(translate('id', 'filter.active', {count: 1})).toBe('1 filter aktif');
    expect(translate('en', 'txn.error.tooManyDecimals', {code: 'IDR', digits: 0})).toBe('IDR allows no decimals');
    expect(translate('en', 'txn.error.tooManyDecimals', {code: 'USD', digits: 2})).toBe('USD allows 2 decimals');
  });

  test('falls back to English, then to the key', () => {
    const res = {en: 'Hello {name}'};
    expect(formatMessage(res.en, {name: 'Ana'}, 'id')).toBe('Hello Ana');
    // A key missing in id resolves to en through translate(); simulate by an unknown language row.
    expect(translate('xx' as Language, 'common.save')).toBe('Save');
    expect(translate('en', 'no.such.key' as MessageKey)).toBe('no.such.key');
  });

  test('missing argument stays visible instead of crashing', () => {
    expect(translate('en', 'settings.version')).toBe('Version {version}');
  });

  test('pseudo-locale changes text but never placeholders or values', () => {
    const out = translate('en', 'onboarding.step', {current: 2, total: 3}, pseudoLiteral);
    expect(out).toContain('2');
    expect(out).toContain('3');
    expect(out).not.toBe('Step 2 of 3');
  });

  test.each([
    ['id-ID', 'id'],
    ['in_ID', 'id'],
    ['en-US', 'en'],
    ['ar-EG', 'en'],
    [undefined, 'en'],
  ])('device locale %s -> %s', (tag, lang) => {
    expect(resolveLanguage(tag)).toBe(lang);
  });
});

describe('resources', () => {
  test('en and id have the same keys', () => {
    expect(Object.keys(id).sort()).toEqual(Object.keys(en).sort());
  });

  test('generated JSON matches MICROCOPY.md (run scripts/i18n/gen-microcopy.js)', () => {
    const parsed = parseMicrocopy(fs.readFileSync(SPEC, 'utf8'));
    expect(parsed.en).toEqual(en);
    expect(parsed.id).toEqual(id);
  });

  test('every placeholder in id also exists in en', () => {
    const names = (s: string) => new Set([...s.matchAll(/\{(\w+)\s*[,}]/g)].map(m => m[1]));
    for (const key of Object.keys(en) as MessageKey[]) {
      for (const n of names(id[key])) {
        expect([key, names(en[key]).has(n)]).toEqual([key, true]);
      }
    }
  });

  test('missing-key detector: every key literal in app code exists in en and id', () => {
    const files: string[] = [path.join(MOBILE, 'App.tsx')];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) {
          walk(p);
        } else if (/\.tsx?$/.test(e.name)) {
          files.push(p);
        }
      }
    };
    walk(path.join(MOBILE, 'src', 'presentation'));
    walk(path.join(MOBILE, 'src', 'navigation'));
    const used = new Set<string>();
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/'([a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9]+)+)'/g)) {
        used.add(m[1]);
      }
    }
    expect(used.size).toBeGreaterThan(50);
    const missing = [...used].filter(k => !(k in en) || !(k in id));
    expect(missing).toEqual([]);
  });

  test('icon codepoints match the font subset list in build_fonts.py', () => {
    const py = fs.readFileSync(path.join(MOBILE, 'scripts', 'fonts', 'build_fonts.py'), 'utf8');
    const block = /ICONS = """([\s\S]*?)"""/.exec(py)![1];
    expect(Object.keys(iconCodepoints).sort()).toEqual(block.split(/\s+/).filter(Boolean).sort());
  });
});

describe('report category percent (MICROCOPY rev 7, HO-0204 d)', () => {
  test('never "0%" for a category with spending; a11y row reads the rendered percent', () => {
    const t = tFor('en');
    expect(percentText(t, {percent: 0, totalMinor: 5n})).toBe('<1%');
    expect(percentText(t, {percent: 0, totalMinor: 0n})).toBe('0%');
    expect(percentText(t, {percent: 42, totalMinor: 5n})).toBe('42%');
    expect(percentText(tFor('id'), {percent: 7, totalMinor: 5n})).toBe('7%');
    expect(t('a11y.report.categoryRow', {category: 'Food & drink', amount: 'IDR 1.000', percent: '<1%'})).toBe(
      'Food & drink, IDR 1.000, <1% of spending',
    );
  });
});
