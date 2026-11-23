/**
 * MO-030 on-device evidence harness. DEBUG ONLY (required from index.js under __DEV__; the
 * ltdebug:// intent filter exists only in the debug manifest). Trigger:
 *   adb shell am start -d 'ltdebug://receipt/<pick|camera|pdf|shared>[?keep=1][&dump=1]'
 * Share-in runs on app start and on every return to foreground.
 * Logs codes, timings and sizes (tag [MO-030]). OCR text is printed only with dump=1, which is for the
 * synthetic fixtures in the ADR (no real receipts); release builds contain none of this.
 */
import { AppState, Linking } from 'react-native';
import type { WorkingCopy } from '../../application/ports/receipt';
import { makeLtReceipt } from '../../infrastructure/receipt/ltReceipt';
import NativeLtReceipt from '../../infrastructure/receipt/specs/NativeLtReceipt';
import { withDeleteFault } from './dbFaults';

const TAG = '[MO-030]';
const log = (...a: unknown[]) => console.log(TAG, ...a);
const receipt = makeLtReceipt(NativeLtReceipt);
// HO-0107(b): ltdebug://db/fault?attach=1 makes this delete fail, so the working copy stays on disk.
const deleteWorkingCopy = withDeleteFault((id: string) =>
  receipt.deleteWorkingCopy(id),
);
// Lines printed on the synthetic fixture (MOBILE/decisions/ADR-MO-005 §Evidence).
const FIXTURE_TOKENS = [
  'TOKO CONTOH',
  'NASI GORENG',
  'ES TEH',
  'SUBTOTAL',
  'TOTAL',
  '87.450',
];

async function ocr(
  c: WorkingCopy,
  opts: { keep: boolean; dump: boolean; ocr?: boolean },
) {
  log(
    'copy',
    'id',
    c.id,
    `${c.width}x${c.height}`,
    'bytes',
    c.bytes,
    'decodeMs',
    c.decodeMs,
  );
  // ocr=0 isolates decode memory from OCR memory in the meminfo samples.
  const r = opts.ocr === false ? null : await receipt.recognize(c.id);
  if (!r) {
    log('ocr', 'SKIPPED');
  } else if (!r.ok) {
    log('ocr', 'FAILED', r.error.code);
  } else {
    const upper = r.value.text.toUpperCase();
    const hits = FIXTURE_TOKENS.filter(t => upper.includes(t));
    log(
      'ocr',
      'OK',
      `${r.value.ms}ms`,
      'lines',
      r.value.lines.length,
      'chars',
      r.value.text.length,
      'fixtureTokens',
      `${hits.length}/${FIXTURE_TOKENS.length}`,
    );
    if (opts.dump) {
      r.value.lines.forEach((l, i) =>
        log('ocr-line', i, l.confidence.toFixed(2), l.text),
      );
    }
  }
  if (!opts.keep) {
    await deleteWorkingCopy(c.id).then(
      () => log('delete', 'OK'),
      e => log('delete', 'FAILED', (e as { code?: string }).code),
    );
  }
}

async function run(url?: string | null) {
  const m = url?.match(/^ltdebug:\/\/receipt\/(\w+)(\?.*)?$/);
  if (!m) {
    return;
  }
  const opts = {
    keep: /[?&]keep=1/.test(m[2] ?? ''),
    dump: /[?&]dump=1/.test(m[2] ?? ''),
    ocr: !/[?&]ocr=0/.test(m[2] ?? ''),
  };
  const t0 = Date.now();
  if (m[1] === 'pick' || m[1] === 'camera') {
    const r =
      m[1] === 'pick'
        ? await receipt.pickImage()
        : await receipt.captureWithCamera();
    log(m[1], r.ok ? 'OK' : r.error.code, `${Date.now() - t0}ms`);
    if (r.ok) {
      await ocr(r.value, opts);
    }
  } else if (m[1] === 'pdf') {
    const r = await receipt.open();
    log(
      'pdf',
      r.ok ? 'OK' : r.error.code,
      r.ok ? `pages ${r.value.pageCount}` : '',
    );
    if (r.ok) {
      for (let i = 0; i < r.value.pageCount; i++) {
        const p = await receipt.renderPage(r.value.pdfId, i);
        log('pdf-page', i, p.ok ? 'OK' : p.error.code);
        if (p.ok) {
          await ocr(p.value, opts);
        }
      }
      await receipt.close(r.value.pdfId);
    }
  } else if (m[1] === 'shared') {
    await shared(opts);
  }
}

async function shared(opts = { keep: false, dump: false }) {
  const r = await receipt.takeSharedFile();
  if (r.ok && r.value === null) {
    return;
  }
  log(
    'shared',
    r.ok ? 'OK' : r.error.code,
    r.ok && r.value?.firstOnly ? 'firstOnly' : '',
  );
  if (r.ok && r.value?.image) {
    await ocr(r.value.image, opts);
  }
  if (r.ok && r.value?.pdf) {
    log('shared-pdf', 'pages', r.value.pdf.pageCount);
    await receipt.close(r.value.pdf.pdfId);
  }
}

export function startReceiptSpike(): void {
  const fail = (e: unknown) =>
    log('harness error', String((e as Error)?.message).slice(0, 80));
  Linking.getInitialURL().then(run).catch(fail);
  Linking.addEventListener('url', ({ url }) => {
    run(url).catch(fail);
  });
  shared().catch(fail);
  AppState.addEventListener('change', s => {
    if (s === 'active') {
      shared().catch(fail);
    }
  });
}
