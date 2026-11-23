import type { IntakeError, IntakeErrorCode } from '../../application/ports/receipt';
import type { MessageKey, Params } from '../i18n';

/** RCP §1.1: one code → one key. CANCELLED shows nothing; NO_CAMERA_APP is the sheet banner. */
const KEYS: Record<Exclude<IntakeErrorCode, 'CANCELLED' | 'NO_CAMERA_APP'>, MessageKey> = {
  UNSUPPORTED: 'receipt.error.unsupported',
  UNSUPPORTED_HEIC_OS: 'receipt.error.heicUnsupported',
  UNSUPPORTED_AVIF: 'receipt.error.avifUnsupported',
  CORRUPT: 'receipt.error.corrupt',
  ENCRYPTED: 'receipt.error.encrypted',
  TOO_LARGE: 'receipt.error.tooLarge',
  TOO_LARGE_SIDE: 'receipt.error.sideTooLong',
  TOO_MANY_PIXELS: 'receipt.error.tooManyPixels',
  TOO_MANY_PIXELS_PNG_WEBP: 'receipt.error.tooManyPixelsPngWebp',
  TOO_MANY_PAGES: 'receipt.error.tooManyPages',
  NO_SPACE: 'receipt.error.noSpace',
  TIMEOUT: 'receipt.error.timeout',
  BUSY: 'receipt.error.busy',
  FAILED: 'receipt.error.failed',
};

// Pre-I1–I11 defaults, used only if native ever omits `limit`.
const PARAM: Partial<Record<IntakeErrorCode, [name: string, fallback: number]>> = {
  TOO_LARGE: ['maxMb', 20],
  TOO_MANY_PIXELS: ['maxMp', 256],
  TOO_MANY_PIXELS_PNG_WEBP: ['maxMp', 50],
  TOO_MANY_PAGES: ['maxPages', 10],
};

export type IntakeMessage =
  | { kind: 'none' }
  | { kind: 'banner'; key: MessageKey }
  /** testID `dialog-receipt-error-<reason>`; body is `key` + receipt.error.nothingSaved. */
  | { kind: 'dialog'; key: MessageKey; params?: Params; reason: string };

export function intakeMessage(e: IntakeError): IntakeMessage {
  if (e.code === 'CANCELLED') {
    return { kind: 'none' };
  }
  if (e.code === 'NO_CAMERA_APP') {
    return { kind: 'banner', key: 'receipt.camera.unavailable' };
  }
  const key = KEYS[e.code];
  const reason = key.slice('receipt.error.'.length).replace(/[A-Z]/g, c => `-${c.toLowerCase()}`);
  const p = PARAM[e.code];
  return p
    ? { kind: 'dialog', key, reason, params: { [p[0]]: e.limit ?? p[1] } }
    : { kind: 'dialog', key, reason };
}
