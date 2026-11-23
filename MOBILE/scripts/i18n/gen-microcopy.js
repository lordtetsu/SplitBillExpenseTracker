#!/usr/bin/env node
// Generates src/presentation/i18n/{en,id}.json from DESIGN/specs/MICROCOPY.md (MO-005).
// Usage: node scripts/i18n/gen-microcopy.js [--check]
// --check exits 1 when the committed JSON differs from the spec (no write).
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SPEC = path.resolve(ROOT, '..', 'DESIGN', 'specs', 'MICROCOPY.md');
const OUT = path.join(ROOT, 'src', 'presentation', 'i18n');

/** Parses every `| \`key\` | en | id | context |` table row. */
function parseMicrocopy(markdown) {
  const en = {};
  const id = {};
  for (const line of markdown.split('\n')) {
    const m = /^\|\s*`([A-Za-z0-9_.]+)`\s*\|(.*)\|\s*$/.exec(line);
    if (!m) {
      continue;
    }
    const cells = m[2].split('|').map(c => c.trim());
    if (cells.length !== 3) {
      throw new Error(`MICROCOPY row has ${cells.length + 1} cells: ${m[1]}`);
    }
    if (m[1] in en) {
      throw new Error(`Duplicate MICROCOPY key: ${m[1]}`);
    }
    en[m[1]] = cells[0];
    id[m[1]] = cells[1];
  }
  return {en, id};
}

function main() {
  const res = parseMicrocopy(fs.readFileSync(SPEC, 'utf8'));
  let stale = false;
  for (const lang of ['en', 'id']) {
    const file = path.join(OUT, `${lang}.json`);
    const text = JSON.stringify(res[lang], null, 2) + '\n';
    if (process.argv.includes('--check')) {
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      stale = stale || current !== text;
    } else {
      fs.writeFileSync(file, text);
    }
  }
  console.log(`${Object.keys(res.en).length} keys${stale ? ' (STALE)' : ''}`);
  process.exitCode = stale ? 1 : 0;
}

if (require.main === module) {
  main();
}
module.exports = {parseMicrocopy, SPEC};
