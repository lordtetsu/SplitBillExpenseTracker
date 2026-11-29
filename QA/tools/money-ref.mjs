#!/usr/bin/env node
// QA independent BigInt reference for MONEY_RULES v1.0 (policy LR-POS-BAL-1, calculation_version 1).
// Review artifact only: NOT the product engine and never shipped. Run: node QA/tools/money-ref.mjs
// Exit code 0 = every vector matches PM/QA expected values and invariants; 1 = at least one mismatch.
import { createHash } from 'node:crypto';

export const CALCULATION_VERSION = 1;
export const POLICY_ID = 'LR-POS-BAL-1';
export const MAX_AMOUNT_MINOR = 999_999_999_999_999n; // GV-15 rule, ISO minor units
const B = (x) => BigInt(x);

// Largest remainder (PRD §6.4). weights: BigInt >= 0. tieKey(i) -> array compared lexicographically (lower wins).
// Default tie key = position (B2).
export function lr(total, weights, tieKey = (i) => [i]) {
  if (total < 0n) return lr(-total, weights, tieKey).map((v) => -v); // B6: allocate |x| then negate
  const W = weights.reduce((a, w) => a + w, 0n);
  if (W === 0n) throw new Error('basis sums to 0 (blocked per B4)');
  const out = weights.map((w) => (total * w) / W);
  const rem = weights.map((w) => (total * w) % W);
  let left = total - out.reduce((a, v) => a + v, 0n);
  const cmpKey = (a, b) => { for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1; return 0; };
  const order = weights.map((_, i) => i).filter((i) => weights[i] > 0n)
    .sort((a, b) => (rem[a] === rem[b] ? cmpKey(tieKey(a), tieKey(b)) : rem[a] > rem[b] ? -1 : 1));
  for (const i of order) { if (left === 0n) break; out[i] += 1n; left -= 1n; }
  return out;
}

// B3 step 1: items in item order, balanced tie-break = (remainder units received from earlier items, position).
// QA interpretation (Q-1): every remainder unit counts, whether won by largest fraction or by tie.
export function allocItems(items, n) {
  return allocPerItem(items, n).reduce((t, sh) => t.map((v, i) => v + sh[i]), Array(n).fill(0n));
}
// Same allocation, returning each item's share vector (needed by I8a: per-item floor/ceil check).
export function allocPerItem(items, n) {
  const got = Array(n).fill(0);
  return items.map((it) => {
    const w = it.weights.map(B);
    const W = w.reduce((a, x) => a + x, 0n);
    const base = W === 0n ? w.map(() => 0n) : w.map((x) => (B(it.net) * x) / W);
    const share = B(it.net) === 0n ? w.map(() => 0n) : lr(B(it.net), w, (i) => [got[i], i]);
    share.forEach((s, i) => { if (s > base[i]) got[i] += 1; });
    return share;
  });
}

// B4: half-up once, rate in basis points (0..10000).
export const pctHalfUp = (basis, bp) => (B(basis) * B(bp) + 5000n) / 10000n;

// B1 parse. locale id: group '.', decimal ','; en-US: group ',', decimal '.'.
const REG = { IDR: { iso: 2, app: 0 }, USD: { iso: 2, app: 2 }, KWD: { iso: 3, app: 3 } };
export function parse(locale, cur, input) {
  const { iso, app } = REG[cur];
  const s = (input ?? '').trim();
  const [g, d] = locale === 'id' ? ['.', ','] : [',', '.'];
  if (!s || /^[+-]/.test(s)) return null;
  const parts = s.split(d);
  if (parts.length > 2) return null;
  const [ip, fp = ''] = parts;
  if (parts.length === 2 && fp === '') return null;
  const groups = ip.split(g);
  if (groups.length > 1 && !(/^\d{1,3}$/.test(groups[0]) && groups.slice(1).every((x) => /^\d{3}$/.test(x)))) return null;
  const digits = groups.join('');
  if (!/^\d+$/.test(digits) || !/^\d*$/.test(fp) || fp.length > app) return null; // reject, never round
  const minor = B(digits) * 10n ** B(iso) + B(fp.padEnd(iso, '0') || '0');
  if (minor <= 0n || minor > MAX_AMOUNT_MINOR) return null;
  return minor;
}

// Ledger status (GV-06, 17-20)
export function status(obligation, payments) {
  const paid = payments.reduce((a, p) => a + B(p), 0n);
  const out = B(obligation) - paid;
  return { outstanding: out, status: out === 0n ? 'PAID' : out < 0n ? `OVERPAID ${-out}` : paid > 0n ? 'PARTIAL' : 'UNPAID' };
}

const eq = (n) => Array(n).fill(1n);
const sum = (a) => a.reduce((x, y) => x + y, 0n);
const fmt = (v) => (Array.isArray(v) ? `[${v.map(String).join(', ')}]` : typeof v === 'object' && v ? JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? String(x) : x)) : String(v));

function gv14() {
  const items = [100n, 300n];
  const disc = lr(40n, items);
  const net = items.map((v, i) => v - disc[i]);
  const tax = pctHalfUp(sum(net), 1000);
  const taxS = lr(tax, net);
  const fee = lr(15n, eq(2));
  const tot = net.map((v, i) => v + taxS[i] + fee[i]);
  return { disc, net, tax, taxS, fee, tot, grand: sum(tot) };
}
function hybrid() {
  const sub = allocItems([{ net: 120, weights: [0, 1, 0] }, { net: 100, weights: [1, 1, 1] }], 3);
  const tax = pctHalfUp(sum(sub), 1000);
  const taxS = lr(tax, sub);
  return { sub, tax, taxS, tot: sub.map((v, i) => v + taxS[i]) };
}
function pb1() { const svc = pctHalfUp(200000, 500); const tax = pctHalfUp(200000n + svc, 1000); return { svc, tax, grand: 200000n + svc + tax }; }

// [id, trace, computed, expected(string form), invariant check]
const V = [
  ['GV-01', 'B2 equal', lr(100n, eq(3)), '[34, 33, 33]'],
  ['GV-02', 'multi-share', lr(90n, [1n, 2n]), '[30, 60]'],
  ['GV-03', 'pct 50/50', lr(101n, [5000n, 5000n]), '[51, 50]'],
  ['GV-04', 'item disc', lr(100n - 10n, eq(3)), '[30, 30, 30]'],
  ['GV-05', 'txn disc', lr(40n, [100n, 300n]), '[10, 30]'],
  ['GV-07', 'zero price', allocItems([{ net: 0, weights: [1, 1, 1] }], 3), '[0, 0, 0]'],
  ['GV-08', 'edge', lr(1n, eq(3)), '[1, 0, 0]'],
  ['GV-09', 'edge', lr(2n, eq(3)), '[1, 1, 0]'],
  ['GV-10', 'LR fraction first', lr(7n, [3n, 3n, 4n]), '[2, 2, 3]'],
  ['GV-11', 'pct B5', lr(100n, [3333n, 3333n, 3334n]), '[33, 33, 34]'],
  ['GV-12', 'pct B5', lr(10000n, [3333n, 3333n, 3334n]), '[3333, 3333, 3334]'],
  ['GV-13', '5 among 7', lr(5n, eq(7)), '[1, 1, 1, 1, 1, 0, 0]'],
  ['GV-14', 'composite B3/B4', ((r) => `${fmt(r.disc)} ${fmt(r.net)} ${r.tax} ${fmt(r.taxS)} ${fmt(r.fee)} ${fmt(r.tot)} ${r.grand}`)(gv14()), '[10, 30] [90, 270] 36 [9, 27] [8, 7] [107, 304] 411'],
  ['GV-15', 'exact > 2^53', lr(10_000_000_000_000n, [1n, 999n]), '[10000000000, 9990000000000]'],
  ['GV-15 intermediate', 'amount x weight > 2^53', 10_000_000_000_000n * 999n > 2n ** 53n, 'true'],
  ['GV-15b', 'item above MAX rejected', 1_000_000_000_000_000n > MAX_AMOUNT_MINOR ? 'rejected' : 'accepted', 'rejected'],
  ['GV-15c', 'item at MAX accepted', 999_999_999_999_999n > MAX_AMOUNT_MINOR ? 'rejected' : 'accepted', 'accepted'],
  ['GV-15d', 'MAX at 20 people, weights 100..81, exact', ((w) => sum(lr(MAX_AMOUNT_MINOR, w)) === MAX_AMOUNT_MINOR)(Array.from({ length: 20 }, (_, i) => B(100 - i))), 'true'],
  ['GV-16', 'B3 balanced', allocItems([{ net: 1, weights: [1, 1] }, { net: 1, weights: [1, 1] }], 2), '[1, 1]'],
  ['GV-24', 'KWD 3dp', lr(1000n, eq(3)), '[334, 333, 333]'],
  ['BT-01', 'B3 3x10000 equal', allocItems([1, 2, 3].map(() => ({ net: 10000, weights: [1, 1, 1] })), 3), '[10000, 10000, 10000]'],
  ['BT-01 plain', 'B3 contrast: position-only', [1, 2, 3].map(() => lr(10000n, eq(3))).reduce((a, r) => a.map((v, i) => v + r[i])), '[10002, 9999, 9999]'],
  ['BT-02', 'Q-1 fraction-won unit counts', allocItems([{ net: 1, weights: [2, 1, 1] }, { net: 1, weights: [1, 1, 1] }], 3), '[1, 1, 0]'],
  ['BT-03', 'eligibility subset', allocItems([{ net: 1, weights: [1, 1, 0] }, { net: 1, weights: [0, 1, 1] }, { net: 1, weights: [1, 1, 1] }], 3), '[1, 1, 1]'],
  ['HY-01', 'M5 / ST-SPL-02 AC9', ((r) => `${fmt(r.sub)} ${r.tax} ${fmt(r.taxS)} ${fmt(r.tot)} ${sum(r.tot)}`)(hybrid()), '[34, 153, 33] 22 [4, 15, 3] [38, 168, 36] 242'],
  ['ADJ-01', 'B6 +11', lr(11n, [100n, 300n]), '[3, 8]'],
  ['ADJ-02', 'B6 -7', lr(-7n, [100n, 300n]), '[-2, -5]'],
  ['TX-01', 'B4 10% of 12345', pctHalfUp(12345, 1000), '1235'],
  ['TX-02', 'B4 11% of 50005', pctHalfUp(50005, 1100), '5501'],
  ['TX-03', 'B4 before discount', ((t) => `${t} ${fmt(lr(t, [100n, 300n]))}`)(pctHalfUp(400, 1000)), '40 [10, 30]'],
  ['TX-04', 'B4 after discount (GV-14)', ((t) => `${t} ${fmt(lr(t, [90n, 270n]))}`)(pctHalfUp(360, 1000)), '36 [9, 27]'],
  ['TX-05', 'B4 PB1 IDR (Rp units)', ((r) => `${r.svc} ${r.tax} ${r.grand}`)(pb1()), '10000 21000 231000'],
  ['TX-06', 'B4 half-up exact .5 boundary', pctHalfUp(5, 1000), '1'],
  ['TX-07', 'B4 just below .5', pctHalfUp(4999, 1), '0'],
  ['TX-08', 'B4 basis 0 blocked', (() => { try { lr(10n, [0n, 0n]); return 'allowed'; } catch { return 'blocked'; } })(), 'blocked'],
  ['B1-EX', 'IDR Rp100.000 equal 3 -> stored', lr(100000n, eq(3)).map((v) => v * 100n), '[3333400, 3333300, 3333300]'],
  ['B5-EX', 'Rp100.000 33.33/33.33/33.34', lr(100000n, [3333n, 3333n, 3334n]), '[33330, 33330, 33340]'],
  ['GV-06', 'partial', status(150, [50]), '{"outstanding":"100","status":"PARTIAL"}'],
  ['GV-17', 'paid', status(100, [100]), '{"outstanding":"0","status":"PAID"}'],
  ['GV-18', 'overpaid', status(100, [120]), '{"outstanding":"-20","status":"OVERPAID 20"}'],
  ['GV-19', 'correction', status(150, [50, -50, 40]), '{"outstanding":"110","status":"PARTIAL"}'],
  ['GV-20', 'revision lowers', status(100, [150]), '{"outstanding":"-50","status":"OVERPAID 50"}'],
  ['GV-21', 'Me paid 300k IDR (Rp units)', lr(300000n, eq(3)), '[100000, 100000, 100000]'],
  ['PF-01', 'id IDR 12.500', parse('id', 'IDR', '12.500'), '1250000'],
  ['PF-02', 'en-US USD 12.50', parse('en-US', 'USD', '12.50'), '1250'],
  ['PF-03', 'id USD 12,50', parse('id', 'USD', '12,50'), '1250'],
  ['PF-04', 'id USD 1.234.567,89', parse('id', 'USD', '1.234.567,89'), '123456789'],
  ['PF-05', 'en-US USD 12.505', parse('en-US', 'USD', '12.505'), 'null'],
  ['PF-06', 'id IDR 12,5', parse('id', 'IDR', '12,5'), 'null'],
  ['PF-07a', '0', parse('en-US', 'USD', '0'), 'null'],
  ['PF-07b', '-5', parse('en-US', 'USD', '-5'), 'null'],
  ['PF-07c', 'empty', parse('en-US', 'USD', ''), 'null'],
  ['PF-08', 'en-US KWD 1.234', parse('en-US', 'KWD', '1.234'), '1234'],
  ['PF-09', 'USD above MAX', parse('en-US', 'USD', '10,000,000,000,000.00'), 'null'],
  ['PF-10', 'en-US IDR 12,500', parse('en-US', 'IDR', '12,500'), '1250000'],
  ['PF-11', 'spaces trimmed', parse('en-US', 'USD', '  12  '), '1200'],
  ['PF-12', '+12 rejected', parse('en-US', 'USD', '+12'), 'null'],
  ['PF-13', 'USD at MAX', parse('en-US', 'USD', '9,999,999,999,999.99'), '999999999999999'],
  ['PF-14', 'IDR max Rp9.999.999.999.999', parse('id', 'IDR', '9.999.999.999.999'), '999999999999900'],
  ['PF-15', 'IDR Rp10.000.000.000.000 above MAX', parse('id', 'IDR', '10.000.000.000.000'), 'null'],
  ['PF-16', 'id bad grouping 12.50 IDR', parse('id', 'IDR', '12.50'), 'null'],
];

// QA-010 (cycle 4, HO-0078 / HO-0095): MONEY_RULES rev 2 clarifications. Appended after the frozen rows so the
// rev-2 fingerprint over V (61 rows) stays reproducible; the suite fingerprint covers V + V2.
// C-4 (B7): locale-independent case-fold, exactly as MONEY_RULES rev 2 defines it.
export const fold = (name) => name.trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase();
const esc = (s) => [...s].map((c) => (c.codePointAt(0) > 0x7e ? `\\u${c.codePointAt(0).toString(16).padStart(4, '0')}` : c)).join('');
// G-3 / NEG-01: confirm is blocked if any participant's bill total is < 0; exactly 0 is allowed.
const confirmVerdict = (totals) => (totals.some((t) => t < 0n) ? 'blocked' : 'allowed');
// One-person assignment = weight 1 for that participant, 0 for the rest (B6 "one person").
const onePerson = (n, i) => Array.from({ length: n }, (_, k) => (k === i ? 1n : 0n));
function tx09() {
  const items = [100n, 300n];
  const svc = lr(40n, eq(2)); // service 40 split equal
  const tax = pctHalfUp(sum(items) + 40n, 1000); // tax 10 % with "include service" on
  const basis = items.map((v, i) => v + svc[i]); // Q-2: item share + service share
  return `${fmt(svc)} ${tax} ${fmt(basis)} ${fmt(lr(tax, basis))}`;
}
function neg(items, adj, who) {
  const totals = items.map((v, i) => v + lr(adj, onePerson(items.length, who))[i]);
  return `${fmt(totals)} ${confirmVerdict(totals)}`;
}
const MAXx1000 = Array.from({ length: 1000 }, () => MAX_AMOUNT_MINOR).reduce((a, v) => a + v, 0n);
const V2 = [
  ['C-2a', 'txn discount 1 on [50,50]: +LR, subtract', ((d) => `${fmt(d)} ${fmt([50n - d[0], 50n - d[1]])}`)(lr(1n, [50n, 50n])), '[1, 0] [49, 50]'],
  ['C-2b', 'adjustment -1 on [50,50]: tie on |x|', lr(-1n, [50n, 50n]), '[-1, 0]'],
  ['C-2c', 'sign symmetry: LR(-x) = -LR(x), x=7..9', [7n, 8n, 9n].every((x) => fmt(lr(-x, eq(3))) === fmt(lr(x, eq(3)).map((v) => -v))), 'true'],
  ['C-3', 'total of 1000 x MAX, exact (bigint)', MAXx1000, '999999999999999000'],
  ['C-3b', 'C-3 through JS number is lossy', BigInt(Number(MAXx1000)) === MAXx1000, 'false'],
  ['C-4a', 'fold(İstanbul) = fold(istanbul)', fold('İstanbul') === fold('istanbul'), 'false'],
  ['C-4b', 'fold(ISTANBUL) = fold(istanbul)', fold('ISTANBUL') === fold('istanbul'), 'true'],
  ['C-4c', 'fold(İstanbul) code points', esc(fold('İstanbul')), 'i\\u0307stanbul'],
  ['C-4d', 'trim, inner spaces, NFC', fold('  José   Rizal ') === fold('josé rizal'), 'true'],
  ['TX-09', 'Q-2 tax base incl. service: svc, tax, basis, shares', tx09(), '[20, 20] 44 [120, 320] [12, 32]'],
  ['TX-09 contrast', 'net-only basis (wrong rule)', lr(44n, [100n, 300n]), '[11, 33]'],
  ['NEG-01', 'Me 0, A 100, adjustment -10 to Me', neg([0n, 100n], -10n, 0), '[-10, 100] blocked'],
  ['NEG-01b', 'Me 10, A 100, adjustment -10 to Me (total 0)', neg([10n, 100n], -10n, 0), '[0, 100] allowed'],
];
// QA-012 (cycle 5, HO-0115 / HO-0129): MONEY_RULES rev 3 R3-1, R3-2, R3-8. Appended after V2 so rev 2 and rev 3
// fingerprints stay reproducible; the rev 4 suite fingerprint covers V + V2 + V3.
const CX = [{ net: 1, weights: [1, 0, 1, 0] }, { net: 2, weights: [1, 0, 0, 0] }, { net: 5, weights: [1, 1, 1, 1] }];
function adj03() {
  const net = [100n, 300n - 40n]; // txn discount 40 assigned to A
  const adj = lr(36n, net); // R3-1: basis after the transaction discount
  const tot = net.map((v, i) => v + adj[i]);
  return `${fmt(net)} ${fmt(adj)} ${fmt(tot)} ${sum(tot)}`;
}
// R3-2: BILL_TOO_LARGE when sum of item nets > MAX, even if the grand total after discount is <= MAX.
function billCheck(itemNets, txnDiscount) {
  const subtotal = sum(itemNets);
  const grand = subtotal - txnDiscount;
  return `${grand} ${subtotal > MAX_AMOUNT_MINOR || grand > MAX_AMOUNT_MINOR ? 'BILL_TOO_LARGE' : 'ok'}`;
}
// Seeded PRNG (mulberry32) so the property rows are deterministic and fingerprintable.
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const shuffle = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(r, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function randBill(r, equalSameSet) {
  const n = ri(r, 1, 6); const k = ri(r, 1, 8);
  const set = Array.from({ length: n }, () => (r() < 0.6 ? 1 : 0)); if (!set.includes(1)) set[ri(r, 0, n - 1)] = 1;
  const items = Array.from({ length: k }, () => {
    let w;
    if (equalSameSet) w = set.slice();
    else { w = Array.from({ length: n }, () => (r() < 0.5 ? 0 : r() < 0.5 ? 1 : ri(r, 1, 5))); if (!w.some((x) => x > 0)) w[ri(r, 0, n - 1)] = 1; }
    return { net: ri(r, 0, 1000), weights: w };
  });
  return { n, items };
}
// I8a: under any permutation, totals are unchanged; each per-item share is floor or ceil of exact;
// each participant's subtotal moves by at most #items where their exact share is fractional; sum = total.
function i8a(cases, seed) {
  const r = rng(seed); let bad = 0;
  for (let c = 0; c < cases; c++) {
    const { n, items } = randBill(r, false);
    const perm = shuffle(r, items.map((_, i) => i));
    const a = allocPerItem(items, n); const b = allocPerItem(perm.map((i) => items[i]), n);
    const total = sum(items.map((it) => B(it.net)));
    const ta = a.reduce((t, sh) => t.map((v, i) => v + sh[i]), Array(n).fill(0n));
    const tb = b.reduce((t, sh) => t.map((v, i) => v + sh[i]), Array(n).fill(0n));
    let ok = sum(ta) === total && sum(tb) === total;
    const frac = Array(n).fill(0);
    items.forEach((it, j) => {
      const w = it.weights.map(B); const W = sum(w); const net = B(it.net);
      const sb = b[perm.indexOf(j)];
      w.forEach((x, i) => {
        const fl = (net * x) / W; const exact = (net * x) % W === 0n;
        if (!exact) frac[i]++;
        for (const s of [a[j][i], sb[i]]) if (s !== fl && !(s === fl + 1n && !exact)) ok = false;
      });
    });
    ta.forEach((v, i) => { const d = v > tb[i] ? v - tb[i] : tb[i] - v; if (d > B(frac[i])) ok = false; });
    if (!ok) bad++;
  }
  return bad;
}
// I8b: every item split equally among the same participant set -> identical totals for every order.
function i8b(cases, seed) {
  const r = rng(seed); let bad = 0;
  for (let c = 0; c < cases; c++) {
    const { n, items } = randBill(r, true);
    const perm = shuffle(r, items);
    if (fmt(allocItems(items, n)) !== fmt(allocItems(perm, n))) bad++;
  }
  return bad;
}
const V3 = [
  ['I8-CX', 'R3-8 MO counter-example, list order', allocItems(CX, 4), '[4, 2, 1, 1]'],
  ['I8-CX rev', 'R3-8 same items, reversed order', allocItems(CX.slice().reverse(), 4), '[4, 1, 2, 1]'],
  ['I8-CX I8a', 'R3-8 orders differ by <= 1 per item', ((a, b) => a.every((v, i) => (v > b[i] ? v - b[i] : b[i] - v) <= 1n))(allocItems(CX, 4), allocItems(CX.slice().reverse(), 4)), 'true'],
  ['ADJ-03', 'R3-1 adj +36 after txn disc 40 to A', adj03(), '[100, 260] [10, 26] [110, 286] 396'],
  ['ADJ-03 contrast', 'before-discount basis (rejected rule)', lr(36n, [100n, 300n]), '[9, 27]'],
  ['GV-15e', 'R3-2 subtotal 1.2e15 > MAX, grand 9e14', billCheck([600_000_000_000_000n, 600_000_000_000_000n], 300_000_000_000_000n), '900000000000000 BILL_TOO_LARGE'],
  ['GV-15e control', 'subtotal = MAX, discount 1', billCheck([MAX_AMOUNT_MINOR], 1n), '999999999999998 ok'],
  ['I8a', '2000 seeded random bills, violations', i8a(2000, 8), '0'],
  ['I8b', '2000 seeded equal-same-set bills, violations', i8b(2000, 9), '0'],
];
const FROZEN_FINGERPRINT_REV2 = '03366f5cdd61cfda';
const SUITE_FINGERPRINT_REV3 = 'd2afb79b70ae43b7'; // 74 rows, MONEY_RULES rev 3 R3-3 // 61 rows of V, QA-007 rev 2; must never change under calc v1

// Invariant I1 on every plain allocation vector: sum of shares == amount allocated.
const I1 = [[lr(100n, eq(3)), 100n], [lr(101n, [5000n, 5000n]), 101n], [lr(7n, [3n, 3n, 4n]), 7n], [lr(5n, eq(7)), 5n],
  [lr(10_000_000_000_000n, [1n, 999n]), 10_000_000_000_000n], [lr(-7n, [100n, 300n]), -7n], [lr(11n, [100n, 300n]), 11n]];

let fail = 0;
const lines = [];
console.log(`money-ref · policy ${POLICY_ID} · calculation_version ${CALCULATION_VERSION} · node ${process.version}`);
let frozenLines = null;
let rev3Lines = null;
for (const [id, trace, got, exp] of [...V, ...V2, ...V3]) {
  if (lines.length === V.length) frozenLines = lines.slice();
  if (lines.length === V.length + V2.length) rev3Lines = lines.slice();
  const g = fmt(got);
  const ok = g === exp;
  if (!ok) fail++;
  lines.push(`${id}|${g}`);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(18)} ${trace.padEnd(40)} got ${g}${ok ? '' : `  expected ${exp}`}`);
}
I1.forEach(([s, t], k) => { const ok = sum(s) === t; if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} I1#${k + 1} sum ${fmt(s)} = ${t}`); });
const fp = (l) => createHash('sha256').update(l.join('\n')).digest('hex').slice(0, 16);
const frozen = fp(frozenLines ?? lines);
if (frozen !== FROZEN_FINGERPRINT_REV2) fail++;
console.log(`${frozen === FROZEN_FINGERPRINT_REV2 ? 'ok  ' : 'FAIL'} frozen rev-2 fingerprint (first ${V.length} rows): ${frozen}`);
const rev3 = fp(rev3Lines);
if (rev3 !== SUITE_FINGERPRINT_REV3) fail++;
console.log(`${rev3 === SUITE_FINGERPRINT_REV3 ? 'ok  ' : 'FAIL'} suite rev-3 fingerprint (first ${V.length + V2.length} rows): ${rev3}`);
console.log(`suite fingerprint rev 4 (sha256 of id|result lines, ${lines.length} rows, calc v${CALCULATION_VERSION}): ${fp(lines)}`);
const total = V.length + V2.length + V3.length + I1.length + 2;
console.log(`${total - fail} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
