import type {
  IntakeError,
  IntakeErrorCode,
  MediaSource,
  OcrEngine,
  PdfRasterizer,
  WorkingCopy,
} from '../../application/ports/receipt';
import { err, ok, type Result } from '../../domain/shared/result';
import type { NativeWorkingCopy, Spec } from './specs/NativeLtReceipt';

const KNOWN: ReadonlySet<string> = new Set<IntakeErrorCode>([
  'CANCELLED',
  'NO_CAMERA_APP',
  'UNSUPPORTED',
  'CORRUPT',
  'ENCRYPTED',
  'TOO_LARGE',
  'TOO_MANY_PAGES',
  'NO_SPACE',
  'TIMEOUT',
  'BUSY',
]);

/** Native rejection code → typed error. Messages are never read or forwarded (I10). */
export function mapIntakeError(e: unknown): IntakeError {
  const code = (e as { code?: unknown })?.code;
  if (code === 'OCR_FAILED' || code === 'NOT_FOUND') {
    return { code: 'FAILED' };
  }
  return {
    code:
      typeof code === 'string' && KNOWN.has(code)
        ? (code as IntakeErrorCode)
        : 'FAILED',
  };
}

const copy = (c: NativeWorkingCopy): WorkingCopy => ({
  id: c.id,
  width: c.width,
  height: c.height,
  bytes: c.bytes,
  decodeMs: c.decodeMs,
});

async function attempt<T>(
  call: () => Promise<T>,
): Promise<Result<T, IntakeError>> {
  try {
    return ok(await call());
  } catch (e) {
    return err(mapIntakeError(e));
  }
}

/** One adapter over the LtReceipt TurboModule implements all three receipt ports. */
export function makeLtReceipt(
  native: Spec,
): MediaSource & PdfRasterizer & OcrEngine {
  return {
    pickImage: () => attempt(async () => copy(await native.pickImage())),
    captureWithCamera: () =>
      attempt(async () => copy(await native.captureWithCamera())),
    takeSharedFile: () =>
      attempt(async () => {
        const s = await native.takeSharedFile();
        if (!s) {
          return null;
        }
        return {
          firstOnly: s.firstOnly,
          image: s.image ? copy(s.image) : undefined,
          pdf: s.pdf
            ? { pdfId: s.pdf.pdfId, pageCount: s.pdf.pageCount }
            : undefined,
        };
      }),
    deleteWorkingCopy: id => native.deleteWorkingCopy(id),
    open: () => attempt(() => native.openPdf()),
    renderPage: (pdfId, index) =>
      attempt(async () => copy(await native.renderPdfPage(pdfId, index))),
    close: pdfId => native.closePdf(pdfId),
    recognize: id =>
      attempt(async () => {
        const r = await native.recognizeText(id);
        return { text: r.text, lines: r.lines.map(l => ({ ...l })), ms: r.ms };
      }),
  };
}
