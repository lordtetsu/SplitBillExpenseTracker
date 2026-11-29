# Flow RCP: Receipt intake and OCR review

Stories: ST-RCP-01…04 · Rules: R7 · Screens: [receipt-source](../screens/receipt-source.md), [bill-items](../screens/bill-items.md), [bill-detail](../screens/bill-detail.md)

## 1. Capture or pick (ST-RCP-01)

Entry: Split bill FAB or Home `home.quick.scan` → receipt-source sheet (Camera, Image, PDF, Manual).

**Camera.** v1.0 path is (a) (DEC-T-049; MO-030 confirms). (b) is kept only as the fallback if MO-030 disproves it:
- (a) **System camera intent, no CAMERA permission** (v1.0): tap → system camera → returns the photo. **No permission prompt, no rationale dialog.** The purpose text is the option subtitle `receipt.source.camera.sub`, followed by `receipt.camera.galleryNote` (some camera apps also keep a gallery copy, HO-0082). No camera app → InfoBanner `receipt.camera.unavailable` in the sheet; Image and Manual stay enabled.
- (b) **Runtime permission (fallback only)**: first tap → in-app rationale `permission.camera.title/body` → system prompt. Denied → back on the sheet with InfoBanner `permission.camera.denied`; Image and Manual stay enabled. Permanently denied → `permission.camera.blocked` + `common.openSettings` (A21).
Photo returned → optional adjust screen (crop/rotate if FR-011 survives cut-line 2; `receipt.retake` always) → `receipt.usePhoto` → OCR.

**Image.** System Photo Picker, single image, no permission (`receipt.source.image.sub`). Cancel returns to the sheet with nothing changed.

**File checks** (before OCR): every rejection → error dialog with exactly one key from §1.1 + `receipt.error.nothingSaved`, single `common.close`, back to the sheet. Nothing is saved (AC5). Limits come from the error, never from the string (A23). While a file is being opened, the source options are disabled (so `BUSY` is defensive only).

### 1.1 Intake error code → key (HO-0132, ST-RCP-01 AC5)

Applies to `pickImage`, `captureWithCamera`, `takeSharedFile`, `open` (PDF) and `renderPage`. Rules: **one code → one key**; raw native text, codes, file names, MIME types and API levels are **never** shown (I10); limits are shown in human units (MB, megapixels, pages) as whole numbers from the error's `limit` field, which native fills from the cap that actually rejected the file (so the pre-I1–I11 caps of 20 MB / 50 MP show correctly without a copy change). Message testID: `dialog-receipt-error-<reason>`, where `<reason>` is the key suffix in kebab case (e.g. `dialog-receipt-error-heic-unsupported`), so QA can assert "its own string key" without reading text.

| Code (`IntakeErrorCode`) | Raised when (native, REVIEW-image-caps) | UI | Key | Placeholder |
|---|---|---|---|---|
| `CANCELLED` | Picker/camera dismissed | Sheet stays, **no message** | none | |
| `NO_CAMERA_APP` | No app resolves the camera intent | InfoBanner in the sheet | `receipt.camera.unavailable` | |
| `UNSUPPORTED` | Magic bytes not JPEG/PNG/WebP/HEIC/PDF, decoder MIME ≠ sniffed type, non-`content://` URI, PDF from the image picker (I2) | Dialog | `receipt.error.unsupported` | |
| `UNSUPPORTED_HEIC_OS` *(new)* | HEIC/HEIF on API < 28 (I2) | Dialog | `receipt.error.heicUnsupported` | |
| `UNSUPPORTED_AVIF` *(new)* | ISOBMFF brand `avif`/`avis`, even with `mif1` (I2) | Dialog | `receipt.error.avifUnsupported` | |
| `CORRUPT` | Truncated or malformed file, decoder exception, `OutOfMemoryError` (I5) | Dialog | `receipt.error.corrupt` | |
| `ENCRYPTED` | Password-protected PDF (`SecurityException`, I9) | Dialog | `receipt.error.encrypted` | |
| `TOO_LARGE` | Bounded read passed the byte cap: image 64 MiB, PDF 20 MiB (I1) | Dialog | `receipt.error.tooLarge` | `{maxMb}` = `limit` (64 / 20) |
| `TOO_LARGE_SIDE` *(new)* | Width or height > 32,768 px (I3) | Dialog | `receipt.error.sideTooLong` | |
| `TOO_MANY_PIXELS` *(new)* | JPEG/HEIC width × height > 256,000,000 (I3) | Dialog | `receipt.error.tooManyPixels` | `{maxMp}` = `limit` (256) |
| `TOO_MANY_PIXELS_PNG_WEBP` *(new)* | PNG/WebP width × height > 50,000,000 (I3) | Dialog | `receipt.error.tooManyPixelsPngWebp` | `{maxMp}` = `limit` (50) |
| `TOO_MANY_PAGES` | PDF > 10 pages (I9) | Dialog | `receipt.error.tooManyPages` | `{maxPages}` = `limit` (10) |
| `NO_SPACE` | Free space < cap + 16 MiB before staging (I1) | Dialog | `receipt.error.noSpace` | |
| `TIMEOUT` | Decode + scale + encode > 15 s (I6) | Dialog | `receipt.error.timeout` | |
| `BUSY` | A decode is already in flight (serial executor, I6) | Dialog | `receipt.error.busy` | |
| `FAILED` | Anything else: native `NO_ACTIVITY`, `NOT_FOUND`, unknown codes (`mapIntakeError`) | Dialog | `receipt.error.failed` | |

`recognize` (OCR) is different: the working copy is already valid and kept (AGENTS.md: keep the source), so **any** error from it, including `TIMEOUT` (30 s) and `FAILED` (native `OCR_FAILED`), opens the `receipt.ocr.failed.*` state in Bill items, not this dialog.

**Mobile changes this table needs (HO to MO):** native emits the four *(new)* codes instead of the generic `UNSUPPORTED` / `TOO_LARGE` at `ReceiptIntake.kt` L111/L113 (AVIF, HEIC on old API), L135 (side) and L137 (area, split by format); `IntakeErrorCode` and `KNOWN` in `ltReceipt.ts` add them; `IntakeError` gets `limit?: number` (whole MB / MP / pages) from the native reject's `userInfo`. A missing Photo Picker activity should reject `NO_ACTIVITY` (→ `FAILED`), not `UNSUPPORTED` (`ReceiptModule.kt` L214), because "file type isn't supported" is wrong there. Until native ships the new codes, the old mapping still shows a correct, if less specific, message.

## 2. PDF and share-in (ST-RCP-02; PDF is cut-line 1)

- **PDF:** SAF picker → page selection grid (`receipt.pdf.pagesTitle`, all pages pre-selected for ≤3 pages, none for more) → OCR each selected page with `receipt.ocr.readingPage`.
- **Share-in:** Android share sheet → app opens the Bill editor Items step with header `receipt.shared.title` and only the shared file(s). Several files → only the first is used and InfoBanner `receipt.shared.firstOnly` says so (A24; multi-file is v1.1). If a bill draft already exists, ask first with `state.draft.restored` choices (continue old draft or discard and use the shared file). Requests no permission.

## 3. OCR and draft review (ST-RCP-03)

1. Processing: full-width progress row `receipt.ocr.reading` with the receipt thumbnail; `receipt.ocr.cancel` switches to manual with the photo kept. Target ≤1.5 s (NFR-001), so this is usually brief.
2. Result → Bill editor **Items** step in draft mode: `receipt.draft.banner` pinned at the top, `receipt.draft.badge`; merchant, address, phone prefilled with `receipt.draft.fromReceipt`; low-confidence fields marked `receipt.draft.check`; unreadable fields empty with `receipt.draft.unreadable`.
3. User edits, adds, deletes (Undo), reorders items (drag + a11y actions `bill.item.reorder`).
4. Reconciliation (#25) compares item-based total to `bill.receiptTotal`: match → success; difference → `bill.reconcile.diff` + `diffBody`, Continue disabled until fixed or `bill.adjust.cta` → `bill.adjust.*` dialog with basis `bill.adjust.proportional` preselected, or equal / one person (MONEY_RULES B6).
5. Continue → People step (SPL §1).

**OCR failed** (AC-003): `receipt.ocr.failed.*` state in the Items step with `receipt.ocr.failed.manual` (empty item list, photo kept as attachment) and `receipt.ocr.failed.retake`.

Nothing from this flow is uploaded (OPS-005 checks). The draft is local only.

## 4. Attachment (ST-RCP-04)

On confirm, the original file is stored with source type and page refs; Bill detail shows it (`bill.detail.attachment`, source caption, page chips). `attachment.delete.cta` → `attachment.delete.*` dialog → file removed, bill/obligations/payments unchanged → row shows `attachment.none`.
