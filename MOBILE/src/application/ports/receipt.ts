import type { Result } from '../../domain/shared/result';

/** Typed intake failures (ADR-MO-005). Presentation maps each to its `receipt.error.*` key (+ nothingSaved). */
export type IntakeErrorCode =
  | 'CANCELLED' // picker/camera dismissed: no message (receipt-source "Picker cancelled")
  | 'NO_CAMERA_APP' // receipt.camera.unavailable
  | 'UNSUPPORTED' // receipt.error.unsupported (magic bytes, AVIF, HEIC < API 28, MIME mismatch)
  | 'CORRUPT' // receipt.error.corrupt (truncated/malformed, decoder failure, out of memory)
  | 'ENCRYPTED' // receipt.error.encrypted
  | 'TOO_LARGE' // receipt.error.tooLarge (bytes, megapixels or side)
  | 'TOO_MANY_PAGES' // receipt.error.tooManyPages
  | 'NO_SPACE'
  | 'TIMEOUT' // I6: decode 15 s / OCR 30 s; shown as corrupt ("could not read")
  | 'BUSY'
  | 'FAILED'; // anything unexpected; never "nothing happened"

export type IntakeError = { code: IntakeErrorCode };

/** EXIF-free JPEG, longest side ≤ 4096 px, stored under app-private files/ (the receipt attachment). */
export interface WorkingCopy {
  id: string;
  width: number;
  height: number;
  bytes: number;
  /** Stage + decode + encode wall time (local diagnostics only). */
  decodeMs: number;
}

export interface PdfHandle {
  pdfId: string;
  pageCount: number;
}

export interface SharedFile {
  firstOnly: boolean;
  image?: WorkingCopy;
  pdf?: PdfHandle;
}

export interface MediaSource {
  pickImage(): Promise<Result<WorkingCopy, IntakeError>>;
  captureWithCamera(): Promise<Result<WorkingCopy, IntakeError>>;
  /** null value: nothing was shared. */
  takeSharedFile(): Promise<Result<SharedFile | null, IntakeError>>;
  deleteWorkingCopy(id: string): Promise<void>;
}

export interface PdfRasterizer {
  open(): Promise<Result<PdfHandle, IntakeError>>;
  renderPage(
    pdfId: string,
    index: number,
  ): Promise<Result<WorkingCopy, IntakeError>>;
  close(pdfId: string): Promise<void>;
}

export interface OcrLine {
  text: string;
  /** 0..1 from the recognizer; drives the `receipt.draft.check` marker (DEC-MER-02 threshold). */
  confidence: number;
  /** Bounding box in working-copy pixels; the draft parser pairs labels with amounts by row. */
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface OcrText {
  text: string;
  lines: OcrLine[];
  ms: number;
}

/** On-device OCR. Output is a suggestion only until the user confirms the draft (AGENTS.md). */
export interface OcrEngine {
  recognize(workingCopyId: string): Promise<Result<OcrText, IntakeError>>;
}
