// Builds dashboard/data.js from the team ledger markdown. Run: node DOCS/TEAM/dashboard/build.mjs
// data.js (not JSON) so index.html works when opened straight from disk (file:// blocks fetch).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const TEAM = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(TEAM, f), 'utf8');
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
const list = s => (s && s !== '—' ? s.split(',').map(x => x.trim()).filter(Boolean) : []);

// TASK_BOARD: "## <section>" headings, rows "| ID | Task | Owner | Depends | Status | Evidence |"
const board = read('TASK_BOARD.md');
const tasks = [];
let section = '';
for (const line of board.split('\n')) {
  if (line.startsWith('## ')) section = line.slice(3).trim();
  else if (/^\|\s*[A-Z]{2,4}-\d{3}[a-z]?\s*\|/.test(line)) {
    const [id, title, owner, depends, status, evidence = ''] = cells(line);
    tasks.push({ id, title, owner, depends: list(depends), status, evidence, section });
  }
}
const done = new Set(tasks.filter(t => t.status === 'Done').map(t => t.id));
const reviewed = new Set(tasks.filter(t => t.status === 'Review').map(t => t.id));
// owner gates exist to approve work in Review, so for them Review counts as satisfied
for (const t of tasks) t.ready = t.status === 'Todo' && t.depends.every(d => done.has(d) || (t.owner === 'owner' && reviewed.has(d)));
const meta = {
  phase: (board.match(/\*\*Fase aktif:\*\*\s*([^·\n]+)/) || [])[1]?.trim() ?? '',
  nextGate: (board.match(/\*\*Gate berikutnya:\*\*\s*([^\n]+)/) || [])[1]?.trim() ?? '',
  path: (board.match(/\*\*Jalur v1\.0[^:]*:\*\*\s*([^\n]+)/) || [])[1]?.trim() ?? '',
};

// HANDOFFS: "### HO-0001 · from → to · type · re: X · date · status"
const handoffs = [];
// entries start after the "---" rule; the format example above it is not a real handoff
for (const block of read('HANDOFFS.md').split('\n---\n').slice(1).join('\n').split('\n### ').slice(1)) {
  const [head, ...body] = block.split('\n');
  const p = head.split('·').map(s => s.trim());
  if (!/^HO-\d+/.test(p[0])) continue;
  const [from, to] = p[1].split('→').map(s => s.trim());
  const text = body.join('\n').trim();
  const [ask, response = ''] = text.split(/\*\*Response[^*]*\*\*/);
  handoffs.push({ id: p[0], from, to, type: p[2], re: p[3].replace(/^re:\s*/, ''), date: p[4], status: p[5], ask: ask.trim(), response: response.trim() });
}

// DECISION_LOG: rows "| DEC-T-nnn | date | agent | class | decision | rationale | status | doc |"
const decisions = read('DECISION_LOG.md').split('\n').filter(l => /^\|\s*DEC-T-\d+/.test(l)).map(l => {
  const [id, date, agent, klass, decision, rationale, status, doc] = cells(l);
  return { id, date, agent, klass, decision, rationale, status, doc };
});

// WORKLOG: "## <title>" entries with "- " bullet lines
const worklog = read('WORKLOG.md').split('\n## ').slice(1).map(b => {
  const [title, ...rest] = b.split('\n');
  return { title: title.trim(), items: rest.filter(l => l.startsWith('- ')).map(l => l.slice(2)) };
});

assert.ok(tasks.length > 0, 'no tasks parsed from TASK_BOARD.md');
assert.ok(tasks.every(t => t.owner && t.status), 'task row missing owner/status');
assert.equal(new Set(tasks.map(t => t.id)).size, tasks.length, 'duplicate task IDs on board');
assert.equal(new Set(handoffs.map(h => h.id)).size, handoffs.length, 'duplicate handoff IDs');
assert.equal(new Set(decisions.map(d => d.id)).size, decisions.length, 'duplicate decision IDs');

const data = { generatedAt: new Date().toISOString(), meta, tasks, handoffs, decisions, worklog };
writeFileSync(join(TEAM, 'dashboard', 'data.js'), `window.LT_DATA = ${JSON.stringify(data, null, 1)};\n`);
console.log(`data.js: ${tasks.length} tasks, ${handoffs.length} handoffs, ${decisions.length} decisions, ${worklog.length} worklog entries`);
