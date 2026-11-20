# Screen: Receipt source (sheet) + adjust photo + PDF pages

Stories: ST-RCP-01, ST-RCP-02 · Flow: [RCP](../flows/RCP.md) §1–2

## 1. Source sheet (bottom sheet from the Split bill FAB / Home quick actions)
Order: title `receipt.source.title` → options (QuickActionTile #10, list variant, ≥64dp):
1. `receipt.source.camera` + `receipt.source.camera.sub` (icon `photo_camera`)
2. `receipt.source.image` + `receipt.source.image.sub` (icon `image`)
3. `receipt.source.pdf` (icon `picture_as_pdf`; **hidden if cut-line 1**)
4. `receipt.source.manual` (icon `edit_note`)
→ footnote `receipt.source.footnote` (link opens a sheet with `privacy.mlkit.note`).
Permission banners render **inside this sheet above the options**: `permission.camera.denied`, or `permission.camera.blocked` + `common.openSettings`. Camera stays tappable (re-asks or explains).

## 2. Camera rationale (only for implementation (b), see RCP §1)
ConfirmDialog: `permission.camera.title`, `permission.camera.body`, actions `common.cancel` / `permission.camera.allow` → system prompt.

## 3. Adjust photo (full screen, dark scrim regardless of theme)
Image fit to screen; bottom bar: `receipt.retake`, `receipt.crop.rotate` (only if FR-011 kept), `receipt.usePhoto`. Crop handles only if FR-011 kept; handles have 48dp hit areas and a11y actions (no drag-only).

## 4. PDF pages (full screen)
`receipt.pdf.pagesTitle`; 2-column grid of page thumbnails, each a checkbox labelled `receipt.pdf.pageN`; counter `receipt.pdf.selected`; sticky `common.continue` disabled with `receipt.pdf.selectOne` when none.

## 5. Processing (inline in the Items step header, not a separate screen)
Thumbnail + progress row `receipt.ocr.reading` / `receipt.ocr.readingPage` + text button `receipt.ocr.cancel`.

## States
| State | Design |
|---|---|
| Permission denied | §1 banners; Image + Manual unaffected. |
| File rejected | ConfirmDialog (no destructive action): specific `receipt.error.*` + `receipt.error.nothingSaved`, single `common.close`. |
| Picker cancelled | Sheet stays; nothing changed, no message. |
| Loading | Processing row (§5); thumbnail rendering skeleton. |
| Error (OCR failed) | Handled in [bill-items](bill-items.md). |
| Offline | Nothing; OCR is on-device (bundled model). |
