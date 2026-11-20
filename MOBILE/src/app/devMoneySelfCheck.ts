// __DEV__-only Hermes check (REVIEW-MONEY_RULES "to verify in MO-012"): Jest runs on Node/V8, so
// this replays a few golden vectors inside the app's real JS engine (bigint, NFC, regex lookahead).
// Logs vector IDs and PASS/FAIL only, never amounts.
import {MAX_AMOUNT_MINOR, sumMinor} from '../domain/money/amount';
import {getCurrency} from '../domain/money/currency';
import {formatMinor, numberSymbolsFor, parseAmount} from '../domain/money/decimal';
import {largestRemainder} from '../domain/money/largestRemainder';
import {personNameKey} from '../domain/people/personName';
import {allocateBill, ComponentInput, ItemInput} from '../domain/split/engine';

const all = (n: number) => ({method: 'equal' as const, participants: Array.from({length: n}, (_, i) => i)});
const totals = (n: number, items: ItemInput[], components: ComponentInput[] = [], quantum = 1) => {
  const r = allocateBill({participantCount: n, quantum, items, components});
  return r.ok ? r.value.totals.join(',') : r.error.code;
};
const meAndA = (me: number, a: number): ItemInput[] => [
  {net: me, split: {method: 'assign', participant: 0}},
  {net: a, split: {method: 'assign', participant: 1}},
];

const CHECKS: ReadonlyArray<readonly [string, () => boolean]> = [
  ['GV-01', () => totals(3, [{net: 100, split: all(3)}]) === '34,33,33'],
  ['GV-14', () =>
    totals(2, meAndA(100, 300), [
      {kind: 'discount', amount: {fixed: 40}, split: {method: 'proportional'}},
      {kind: 'tax', amount: {percentBp: 1000}, split: {method: 'proportional'}},
      {kind: 'fee', amount: {fixed: 15}, split: all(2)},
    ]) === '107,304'],
  ['GV-15', () => largestRemainder(10_000_000_000_000n, [1n, 999n]).shares.join(',') === '10000000000,9990000000000'],
  ['GV-16', () => totals(2, [{net: 1, split: all(2)}, {net: 1, split: all(2)}]) === '1,1'],
  ['BT-02', () =>
    totals(3, [{net: 1, split: {method: 'shares', shares: [2, 1, 1]}}, {net: 1, split: all(3)}]) === '1,1,0'],
  ['B1-EX', () => totals(3, [{net: 10_000_000, split: all(3)}], [], 100) === '3333400,3333300,3333300'],
  ['TX-09', () =>
    totals(2, meAndA(100, 300), [
      {kind: 'service', amount: {fixed: 40}, split: all(2)},
      {kind: 'tax', amount: {percentBp: 1000}, includeService: true, split: {method: 'proportional'}},
    ]) === '132,352'],
  ['ADJ-02', () =>
    totals(2, meAndA(100, 300), [{kind: 'adjustment', amount: {fixed: -7}, split: {method: 'proportional'}}]) ===
    '98,295'],
  ['PF-04', () => {
    const r = parseAmount('1.234.567,89', numberSymbolsFor('id')!, getCurrency('USD')!);
    return r.ok && r.value === 123456789;
  }],
  ['PF-14', () => {
    const r = parseAmount('9.999.999.999.999', numberSymbolsFor('id')!, getCurrency('IDR')!);
    return r.ok && r.value === 999999999999900;
  }],
  ['C-3', () =>
    sumMinor(Array(1000).fill(MAX_AMOUNT_MINOR)) === 999_999_999_999_999_000n &&
    formatMinor(sumMinor(Array(1000).fill(MAX_AMOUNT_MINOR)), getCurrency('USD')!, numberSymbolsFor('en')!) ===
      '9,999,999,999,999,990.00'],
  // C-3b: the same total through a JS number must be lossy (proves the bigint path is required).
  ['C-3b', () => {
    const exact = sumMinor(Array(1000).fill(MAX_AMOUNT_MINOR));
    return BigInt(Number(exact)) !== exact;
  }],
  ['C-4a', () => personNameKey('İstanbul') !== personNameKey('istanbul')],
  ['C-4b', () => personNameKey('ISTANBUL') === personNameKey('istanbul')],
  ['C-4c', () => personNameKey('İstanbul') === 'i\u0307stanbul'],
];

export function runMoneySelfCheck(): {passed: number; total: number; failed: string[]} {
  const failed = CHECKS.filter(([, check]) => {
    try {
      return !check();
    } catch {
      return true; // a throw is a FAIL for this vector, reported by ID below
    }
  }).map(([id]) => id);
  return {passed: CHECKS.length - failed.length, total: CHECKS.length, failed};
}

export function logMoneySelfCheck(): void {
  const r = runMoneySelfCheck();
  const status = r.failed.length === 0 ? 'PASS' : `FAIL ${r.failed.join(' ')}`;
  const engine = (globalThis as {HermesInternal?: unknown}).HermesInternal ? 'hermes' : 'non-hermes';
  console.log(`[money-self-check] ${r.passed}/${r.total} ${status} engine=${engine}`);
}
