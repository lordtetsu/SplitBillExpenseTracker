# Flow RCP: Receipt intake and OCR review

Stories: ST-RCP-01…04 · Rules: R7 · Screens: [receipt-source](../screens/receipt-source.md), [bill-items](../screens/bill-items.md), [bill-detail](../screens/bill-detail.md)

## 1. Capture or pick (ST-RCP-01)

Entry: Split bill FAB or Home `home.quick.scan` → receipt-source sheet (Camera, Image, PDF, Manual).

**Camera.** v1.0 path is (a) (DEC-T-049; MO-030 confirms). (b) is kept only as the fallback if MO-030 disproves it:
- (a) **System camera intent, no CAMERA permission** (v1.0): tap → system camera → returns the photo. **No permission prompt, no rationale dialog.** The purpose text is the option subtitle `receipt.source.camera.sub`, followed by `receipt.camera.galleryNote` (some camera apps also keep a gallery copy, HO-0082). No camera app → InfoBanner `receipt.camera.unavailable` in the sheet; Image and Manual stay enabled.
- (b) **Runtime permission (fallback only)**: first tap → in-app rationale `permission.camera.title/body` → system prompt. Denied → back on the sheet with InfoBanner `permission.camera.denied`; Image and Manual stay enabled. Permanently denied → `permission.camera.blocked` + `common.openSettings` (A21).
Photo returned → optional adjust screen (crop/rotate if FR-011 survives cut-line 2; `receipt.retake` always) → `receipt.usePhoto` → OCR.

**Image.** System Photo Picker, single image, no permission (`receipt.source.image.sub`). Cancel returns to the sheet with nothing changed.

**File checks** (before OCR): unsupported / corrupt / encrypted / too large / too many pages → error dialog with the specific key + `receipt.error.nothingSaved`, back to the sheet. Limits come from MO-030 (A23).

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
