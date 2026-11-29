# Screen: Receipt source (sheet) + adjust photo + PDF pages

Stories: ST-RCP-01, ST-RCP-02 · Flow: [RCP](../flows/RCP.md) §1–2

## 1. Source sheet (bottom sheet from the Split bill FAB / Home quick actions)
Order: title `receipt.source.title` → options (QuickActionTile #10, list variant, ≥64dp):
1. `receipt.source.camera` + `receipt.source.camera.sub` + second caption line `receipt.camera.galleryNote` (icon `photo_camera`). v1.0 = system camera intent, no permission prompt (DEC-T-049). The gallery note is shown only on that path (HO-0082).
2. `receipt.source.image` + `receipt.source.image.sub` (icon `image`)
3. `receipt.source.pdf` (icon `picture_as_pdf`; **hidden if cut-line 1**)
4. `receipt.source.manual` (icon `edit_note`)
→ footnote `receipt.source.footnote` (link opens the ML Kit sheet: `privacy.mlkit.note` + `privacy.policy.link`).
Banners render **inside this sheet above the options**: `receipt.camera.unavailable` when no camera app resolves the intent (v1.0). Fallback path only: `permission.camera.denied`, or `permission.camera.blocked` + `common.openSettings`; Camera stays tappable (re-asks or explains).

## 2. Camera rationale (fallback only, if MO-030 disproves DEC-T-049; see RCP §1)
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
| Permission denied | Fallback path only: §1 banners; Image + Manual unaffected. |
| No camera app | `receipt.camera.unavailable` banner; Image + Manual unaffected. |
| File rejected | ConfirmDialog (no destructive action): the one key that [RCP §1.1](../flows/RCP.md#11-intake-error-code--key-ho-0132-st-rcp-01-ac5) maps from the error code + `receipt.error.nothingSaved`, single `common.close`. Message and nothingSaved are one announcement (dialog `accessibilityLiveRegion` off; TalkBack reads the dialog on open). Focus returns to the option the user tapped. |
| Processing a file | All four options disabled (`accessibilityState.disabled`) until the result or error arrives. |
| Picker cancelled | Sheet stays; nothing changed, no message. |
| Loading | Processing row (§5); thumbnail rendering skeleton. |
| Error (OCR failed) | Handled in [bill-items](bill-items.md). |
| Offline | Nothing; OCR is on-device (bundled model). |

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `receipt-source-screen` (sheet), `receipt-source-adjust-screen`, `receipt-source-pdf-screen`. **state** `receipt-source-state-permission-denied` (fallback; + `receipt-source-open-settings`), `receipt-source-state-camera-unavailable` (renamed from `receipt-source-camera-unavailable`, HO-0106 G-2). **state** `receipt-source-state-draft` (unsaved bill banner, `state.draft.restored`; replaces the source rows while shown). **action** `receipt-source-draft-continue`, `receipt-source-draft-discard` (opens `dialog-discard-draft`: `dialog.discardDraft.*`, destructive confirm `state.draft.discard`, cancel `common.cancel`; rev 8, HO-0209), `receipt-source-camera`, `receipt-source-image`, `receipt-source-pdf`, `receipt-source-manual`, `receipt-source-footnote`; dialogs `dialog-receipt-error` (+ `-close`; message text `dialog-receipt-error-<reason>` per RCP §1.1, e.g. `-heic-unsupported`, `-too-many-pixels-png-webp`), `dialog-permission-camera` (fallback); adjust `receipt-source-adjust-retake`, `-adjust-rotate`, `-adjust-use`; PDF `receipt-source-pdf-continue`. **list** `receipt-source-pdf-page-row-<i>`. **text** `receipt-source-gallery-note`, `receipt-source-pdf-selected-count`; ML Kit sheet `mlkit-sheet`, `privacy-policy-link`. **amount**, **field** none. OCR progress lives in [bill-items](bill-items.md) (`bill-items-state-loading`).
