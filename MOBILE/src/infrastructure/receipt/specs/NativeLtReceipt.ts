import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

// Codegen spec for receipt intake + OCR (ADR-MO-005). Rejection codes only, never paths/URIs/text:
// CANCELLED, BUSY, NO_ACTIVITY, NO_CAMERA_APP, UNSUPPORTED, CORRUPT, ENCRYPTED, TOO_LARGE,
// TOO_MANY_PAGES, NO_SPACE, TIMEOUT, NOT_FOUND, OCR_FAILED.
export type NativeWorkingCopy = {
  /** UUID of the EXIF-free JPEG working copy under files/receipts/. */
  id: string;
  width: number;
  height: number;
  bytes: number;
  decodeMs: number;
};

export type NativePdfHandle = { pdfId: string; pageCount: number };

export type NativeSharedFile = {
  /** True when several files were shared and only the first was used (ST-RCP-02 AC1). */
  firstOnly: boolean;
  image?: NativeWorkingCopy;
  pdf?: NativePdfHandle;
};

export type NativeOcrLine = {
  text: string;
  confidence: number;
  /** Bounding box in working-copy pixels. */
  left: number;
  top: number;
  right: number;
  bottom: number;
};
export type NativeOcrResult = {
  text: string;
  lines: NativeOcrLine[];
  ms: number;
};

export interface Spec extends TurboModule {
  /** System Photo Picker (backport on older APIs), single image, no permission. */
  pickImage(): Promise<NativeWorkingCopy>;
  /** System camera intent with EXTRA_OUTPUT in cacheDir; the app holds no CAMERA permission. */
  captureWithCamera(): Promise<NativeWorkingCopy>;
  /** SAF picker for application/pdf; validates ≤ 20 MiB, ≤ 10 pages, not encrypted. */
  openPdf(): Promise<NativePdfHandle>;
  renderPdfPage(pdfId: string, index: number): Promise<NativeWorkingCopy>;
  /** Closes the renderer and deletes the staged PDF. */
  closePdf(pdfId: string): Promise<void>;
  /** Consumes the pending share-in (content:// only, first file only); null when none. */
  takeSharedFile(): Promise<NativeSharedFile | null>;
  /** Bundled ML Kit Latin text recognition on a working copy (30 s limit). */
  recognizeText(workingCopyId: string): Promise<NativeOcrResult>;
  deleteWorkingCopy(workingCopyId: string): Promise<void>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('LtReceipt');
