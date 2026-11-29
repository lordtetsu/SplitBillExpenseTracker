#!/usr/bin/env node
// Generates src/presentation/i18n/currencyNames.json: en/id display names and the narrow symbol for
// every registry code, from the CLDR data in Node's full ICU (Unicode License v3). Hermes has no
// Intl.DisplayNames, so the names ship as data (UX-005 F7). Run after a registry change.
// Usage: node scripts/i18n/gen-currency-names.js [--check]
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'src', 'presentation', 'i18n', 'currencyNames.json');
const REGISTRY = path.join(ROOT, 'src', 'domain', 'money', 'currency.ts');

function codes() {
  const src = fs.readFileSync(REGISTRY, 'utf8');
  const block = src.slice(src.indexOf('ISO_BY_EXPONENT'), src.indexOf('};', src.indexOf('ISO_BY_EXPONENT')));
  return [...new Set(block.match(/\b[A-Z]{3}\b/g))].sort();
}

function main() {
  const out = {en: {}, id: {}, symbol: {}};
  for (const lang of ['en', 'id']) {
    const names = new Intl.DisplayNames([lang], {type: 'currency', fallback: 'none'});
    for (const c of codes()) {
      out[lang][c] = names.of(c) ?? c;
    }
  }
  for (const c of codes()) {
    const sym = new Intl.NumberFormat('en', {style: 'currency', currency: c, currencyDisplay: 'narrowSymbol'})
      .formatToParts(0)
      .find(p => p.type === 'currency').value;
    if (sym !== c) {
      out.symbol[c] = sym;
    }
  }
  const text = JSON.stringify(out, null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text;
    console.log(same ? 'currencyNames.json up to date' : 'currencyNames.json is stale');
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(OUT, text);
  console.log(`${codes().length} codes`);
}

main();
