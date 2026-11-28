#!/usr/bin/env node
// HO-0194 / COMPONENTS §L2: every nav.tab.* label is <= 10 characters (code points) in every shipped locale,
// and every locale has the same five keys. Usage: node QA/tools/i18n/nav-tab-length.mjs [i18nDir]
// Exit 0 = pass, 1 = fail. Default dir: MOBILE/src/presentation/i18n
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'MOBILE/src/presentation/i18n';
const KEYS = ['home', 'transactions', 'splitBill', 'settlements', 'settings'].map(k => `nav.tab.${k}`);
let bad = 0;
for (const f of readdirSync(dir).filter(f => /^[a-z]{2,3}(-[A-Za-z0-9]+)?\.json$/.test(f)).sort()) { // locale files only, not currencyNames.json
  const j = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  for (const k of KEYS) {
    const v = j[k];
    const n = typeof v === 'string' ? [...v].length : -1;
    const ok = n > 0 && n <= 10;
    if (!ok) bad++;
    console.log(`${f} ${k} ${JSON.stringify(v)} ${n} ${ok ? 'OK' : 'FAIL'}`);
  }
}
console.log(bad ? `nav.tab FAIL ${bad}` : 'nav.tab PASS');
process.exit(bad ? 1 : 0);
