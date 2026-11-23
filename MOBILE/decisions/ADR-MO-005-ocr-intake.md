# ADR-MO-005 · Receipt intake and on-device OCR

- **Status:** Proposed (one-way door: OCR library + intake surface). Review: lt-devops-security (security, C2, I1–I11). Accept after that review.
- **Task:** MO-030 spike (F1/F3) · **Stories:** ST-RCP-01, ST-RCP-02, ST-RCP-03 AC1/AC5 · **Date:** 2026-11-21
- **Inputs:** ADR-MO-002 §OCR and intake, `INFRA/security/REVIEW-image-caps.md` (I1–I11), HO-0074, HO-0104, HO-0110, DEC-T-049, DEC-T-103, DEC-T-107 (emulator only).

## 1. Context

v1.0 needs: a receipt from the system camera, the Photo Picker, a PDF (cut-line 1) or share-in. Each becomes one EXIF-free working copy, and OCR runs on the device with no network. DevOps condition C2 requires the **bundled** ML Kit model. The Play-services (unbundled) variant downloads its model and changes the Data safety and privacy-policy statements. REVIEW-image-caps raises the caps to 64 MiB / 256 MP only in a build that meets I1–I11.

## 2. Options

| Option | Verdict |
|---|---|
| A. **One custom TurboModule `LtReceipt`** (Kotlin, codegen) over the platform Photo Picker contract, the `ACTION_IMAGE_CAPTURE` intent, SAF `OpenDocument`, `PdfRenderer`, `ImageDecoder`/`BitmapFactory`, and bundled ML Kit `com.google.mlkit:text-recognition:16.0.1` | **Chosen** |
| B. ADR-MO-002 shortlist: `react-native-image-picker` + `@react-native-documents/picker` + `react-native-pdf-thumbnail` + an OCR wrapper | Rejected. That is 3–4 dependencies, and none of them implements I1–I7. Each would still need our own bounded read, magic-byte sniffing, budgeted decode and EXIF strip, so we would maintain the same code plus their native surface. |
| C. Play-services ML Kit (`play-services-mlkit-text-recognition`) | Rejected: it breaks C2 (the model is downloaded on demand and adds a Play-services dependency). |
| D. Tesseract / other OCR | Rejected: larger APK, slower, and needs a trained-data download or bundling (see REVIEW-PM-001 §3.2). |

## 3. Decision

1. **OCR:** `com.google.mlkit:text-recognition:16.0.1`, pinned exactly (released 2024-08-07, the latest on Google Maven). Latin script only. Runs on the serial executor with a 30 s limit (I6). It returns `text` and per-line `{text, confidence, left, top, right, bottom}`. The confidence drives `receipt.draft.check`. The geometry is needed because ML Kit emits the label column and the amount column as separate blocks (see §5.1): the MO-031 parser pairs them by row.
2. **Intake (`ReceiptIntake.kt`)** implements I1–I9:
   - **I1:** a `content://` stream copied through a counter that reads at most cap + 1 bytes (64 MiB for images, 20 MiB for PDFs). It ignores `SIZE` and the declared MIME type, checks free space ≥ cap + 16 MiB, and stages into `cacheDir/lt-staging/<uuid>`. The staged file is deleted in `finally`.
   - **I2:** magic bytes allow JPEG, PNG, WebP, HEIC (API ≥ 28) and PDF. The ISOBMFF brand list is scanned, and `avif`/`avis` are rejected even when `mif1` is present. The decoder MIME must equal the sniffed type.
   - **I3:** each side 1–32,768 px; area ≤ 256 MP for JPEG/HEIC and ≤ 50 MP for PNG/WebP. Budget = `min(64 MiB, maxMemory/4)`.
   - **I4/I5:** API ≥ 28 uses `ImageDecoder` with a software allocator, the first frame only, and `setOnPartialImageListener { false }`. API 24–27 uses `BitmapFactory` (bounds, then power-of-two `inSampleSize` by budget, then `createScaledBitmap` to ≤ 4096, then EXIF rotation, recycling the source each step).
   - **Deviation from I4, from evidence:** on API ≥ 28 the module uses `setTargetSampleSize(n)` instead of `setTargetSize(w, h)`. `n` is the smallest integer that gives a longest side ≤ 4096 and fits the budget. On a 200 MP JPEG, `setTargetSize(4096, 3072)` peaked at **+136.6 MiB** native, above the I3 peak of 2 × 48 MiB = 96 MiB on this AVD. `setTargetSampleSize(4)` peaked at **+83.7 MiB** (§5.3). The trade-off: an image just over 4096 px comes out at about half size (4097 px becomes 2049). That is still well above what OCR needs.
   - **I6:** one serial executor and a scheduled wall-clock limit (decode 15 s, OCR 30 s). A late result is discarded and its files deleted.
   - **I7:** `Bitmap.compress(JPEG, 88)` writes `files/receipts/<uuid>.jpg.tmp`, then `fsync`, then rename. No EXIF is copied. An ICC profile may remain.
   - **I8:** no `takePersistableUriPermission`. The camera's `EXTRA_OUTPUT` file is deleted after the copy is made. On every launch, `MainApplication.onCreate` sweeps `lt-staging/` and `*.tmp`.
   - **I9:** `PdfRenderer` only, ≤ 10 pages, one page open at a time, rendered at min(200 dpi, longest side ≤ 4096, budget). `SecurityException` maps to `ENCRYPTED`. A PDF stays staged between `openPdf` and `closePdf`, because the page-selection grid needs it.
   - **I10:** rejections carry a code only. Native logs the code plus the exception class name, never a message, path or URI.
3. **Sources:**
   - **Photo Picker:** `ActivityResultContracts.PickVisualMedia` (ImageOnly), launched through `startActivityForResult` from the module. On API < 30 it falls back to the Play-services backport through the `ModuleDependencies` manifest entry. This adds a manifest entry, not a dependency.
   - **Camera:** `ACTION_IMAGE_CAPTURE` with a FileProvider URI (`${applicationId}.fileprovider`, `cache-path lt-staging/` only). The app holds **no CAMERA permission**, and a `<queries>` entry lets `resolveActivity` find a camera app (otherwise `NO_CAMERA_APP`). DEC-T-049 path (a) is **confirmed**.
   - **PDF:** SAF `OpenDocument("application/pdf")`.
   - **Share-in:** `SEND`/`SEND_MULTIPLE` for `image/*` and `application/pdf`. Only `content://` URIs are accepted, only the first file is used (`firstOnly`), and the extra is consumed once.
4. **Ports:** `application/ports/receipt.ts` defines `MediaSource`, `PdfRasterizer` and `OcrEngine`, plus `IntakeErrorCode`, which maps 1:1 to the `receipt.error.*` keys. The single adapter is `infrastructure/receipt/ltReceipt.ts`. Unknown codes become `FAILED`. Native messages are never forwarded.
5. **Manifest:** `CAMERA` and `com.google.android.gms.permission.AD_ID` are marked `tools:node="remove"` (HO-0074). ML Kit merges `ACCESS_NETWORK_STATE` (from its datatransport telemetry).

## 4. Security and privacy

- **Network egress:** none for images or text. The only egress is ML Kit's usage diagnostics (datatransport), which the policy already declares. OPS-005 confirms the host list (HO-0108). OCR succeeded in airplane mode (§5.1).
- **What stays on the device:** only the working copy in `files/receipts/`. Auto Backup and device transfer are already off (ADR-MO-004, MO-037 C3). No original file and no URI grant are kept.
- **Path traversal:** working-copy ids must match a lowercase UUID regex before any file is touched.
- **Parser surface:** unchanged from REVIEW-image-caps §2.3 (platform codecs in-process; no AVIF; no `isolatedProcess`).
- **Debug harness** (`src/app/debug/receiptSpike.ts` and the `ltdebug://receipt/*` intent filter in the debug manifest only): logs ids, sizes and timings. It prints OCR lines only with `dump=1`, which is for the synthetic fixtures. `index.js` loads it under `__DEV__`, so release builds contain none of it.

## 5. Evidence (emulator-5554, `lt-api37`, API 37 arm64, google_apis, DEC-T-107)

The fixtures were made with Pillow and contain no real data: the shop "TOKO CONTOH", fake EXIF Make/Model, a fake DateTimeOriginal and fake GPS (S 6°10′, E 106°49′). Generators: `genfx.py`, `gennoisy.py` and `genpdf.py` (see the cycle report). The dumped `heapgrowthlimit` is 192m, so the I3 budget is 48 MiB and the allowed peak is 96 MiB.

### 5.1 OCR (Photo Picker, bundled model)

| Fixture | Working copy | Stage+decode+encode | OCR | Fixture tokens |
|---|---|---|---|---|
| receipt-small.jpg 1200×1500 (first OCR after launch) | 1200×1500, 98,597 B | 137 ms | 350 ms | 6/6 |
| receipt-rot6.jpg (stored 1500×1200, EXIF Orientation 6) | **1200×1500** (rotation applied) | 60 ms | 326 ms | 6/6 |
| receipt-200mp.jpg 16320×12240 (3.9 MB) | 4096×3072 (before the sampling fix) | 351 ms | 169 ms | 6/6 |
| receipt-200mp-noisy.jpg 16320×12240, **37.7 MB** | **4080×3060**, 768,307 B | 470–626 ms | 437 ms | 6/6 |
| Same small receipt, **airplane mode on** | 1200×1500 | 52 ms | 210 ms | 6/6 |
| Share-in from the Files app (`share-receipt.jpg`) | 1200×1500 | 70 ms | 292 ms | 6/6 |
| two-pages.pdf (SAF), page 0 / page 1 | 1652×2336 each | 62 / 50 ms | 150 / 55 ms | 6/6 each |
| huge-page-14400pt.pdf (one page, 14,400 × 3,600 pt) | **4096×1024** (bounded) | 93 ms | 280 ms | 3/3 present |

Recognized text for receipt-rot6 (`dump=1`; confidence, text): 0.79 TOKO CONTOH · 0.83 JI. Contoh No. 1 · 0.79 NASI GORENG · 0.79 ES TEH · 0.84 KERUPUK · 0.80 SUBTOTAL · 0.88 PAJAK 10% · 0.86 SERVIS 5% · 0.85 DISKON · 0.74 TOTAL · 0.88 2x 25.000 50.000 · 0.87 3 x 5.000 15.000 · 0.83 TERIMA KASIH · 0.84 1x 7.000 7.000 · 0.91 72.000 · 0.88 7.200 · 0.91 3.600 · 0.79 -1.350 · 0.89 87.450.

Observations:
- "Jl." was read as "JI.", so the MO-031 parser needs a correction path.
- The label column and the amount column come back as separate blocks, so the parser pairs lines by row geometry.
- NFR-001 (≤ 1.5 s per page) holds on this AVD. A mid-range real device is a residual for PM before G5 (HO-0123).

### 5.2 Camera intent (virtual scene)

`ltdebug://receipt/camera` opened `com.android.camera2/CaptureActivity` with **no permission prompt**. Shutter, then Done, returned `camera OK`. The working copy is 960×1280, 120,568 B, made in 33 ms. OCR returned 0 lines, which is correct: the virtual room has no text, and this is the AC-003 manual path. Afterwards `cache/lt-staging/` was empty, so the `EXTRA_OUTPUT` file was deleted.

### 5.3 Peak memory, 200 MP JPEG (`dumpsys meminfo`, Native Heap Alloc, sampled every ~100 ms)

| Decoder call | Before | Peak | Delta | I3 limit (2 × 48 MiB) |
|---|---|---|---|---|
| `setTargetSize(4096, 3072)`, decode only (2 runs) | 93,536 KB | 230,183 KB | **+136.6 MiB** | FAIL |
| `setTargetSampleSize(4)`, decode only (2 runs) | 93,506 / 93,609 KB | 179,238 / 179,277 KB | **+83.7 MiB** | PASS |
| `setTargetSampleSize(4)` + OCR | 93,617 KB | 216,212 KB | +119.7 MiB | n/a (the OCR phase is outside I3; check on D4) |

Dalvik heap stayed at about 5.5 MB throughout, because bitmaps are native on API ≥ 26.

### 5.4 Rejections and cleanup (I11 subset, Photo Picker or SAF)

| Fixture | Result | Native log | `cache/lt-staging` after |
|---|---|---|---|
| over-cap-132mb.jpg (132.5 MB, 200 MP noisy) | `TOO_LARGE` | IntakeException | empty |
| truncated50.jpg | `CORRUPT` | DecodeException | empty |
| png-bomb.png (20,000 × 20,000, 76 KB) | `TOO_LARGE` (bounds) | IntakeException | empty |
| tall-32769.png (1 × 32,769) | `TOO_LARGE` | IntakeException | empty |
| html-as.jpg (HTML renamed) | `UNSUPPORTED` | IntakeException | empty |
| eleven-pages.pdf | `TOO_MANY_PAGES` | IntakeException | empty |
| encrypted.pdf (user password) | `ENCRYPTED` | IntakeException | empty |

The only other files in `cache/` were `http-cache/journal` and a 187 B Fresco `image_cache` entry. Both come from the RN debug runtime (Metro), not from intake.

Still to run, in the QA-004 corpus and instrumented tests: 256 MP accept, 256,000,001 px reject, 50 MP+1 PNG, HEIC on API ≥ 28 and on API 24 (D5), AVIF renamed `.heic`, a 64 MiB + 1 stream that reports SIZE = 1 KB, the D4 low-RAM run, and the D5 API 24 `BitmapFactory` path.

### 5.5 EXIF on the working copy (Pillow marker and EXIF dump, standing in for exiftool)

```
receipt-200mp-noisy.jpg 16320x12240 segments= ['APP0:JFIF', 'APP1:Exif', ...] exif_tags= ['GPSInfo', 'ExifIFD', 'Make', 'Model', 'Orientation'] GPS= {1: 'S', 2: (6.0, 10.0, 0.0), 3: 'E', 4: (106.0, 49.0, 0.0)} DateTimeOriginal= 2026:11:20 10:00:00
200mp-copy.jpg          4080x3060   segments= ['APP0:JFIF', 'APP2:ICC_PROFILE', ...] exif_tags= NONE GPS= NONE DateTimeOriginal= NONE
receipt-small.jpg → small-copy.jpg: same result (APP1:Exif gone, exif_tags NONE).
```

## 6. Bundle, permissions, dependency tree, 16 KB

All values come from `./gradlew assembleRelease bundleRelease` (R8 on, ABIs armeabi-v7a, arm64-v8a, x86, x86_64, throwaway signing key), compared with the same commit built before this change.

| Artifact | Before | After | Delta |
|---|---|---|---|
| `app-release.aab` | 68,146,176 B | 87,147,812 B | **+19.0 MB** (+27.9 %) |
| `app-release.apk` (universal, 4 ABIs) | 88,840,241 B | 131,712,479 B | +42.9 MB |
| `lib/arm64-v8a/libmlkit_google_ocr_pipeline.so` | — | 11,064,544 B | ≈ +11 MB per arm64 device (estimate) |
| `assets/mlkit-google-ocr-models/**` | — | ≈ 1.5 MB | in every split |

The per-device download from Play will be roughly +12–13 MB on arm64. That is an estimate: bundletool `get-size` was not run.

**Merged-manifest permissions** (`aapt2 dump permissions`):
- **Release:** `INTERNET`, `ACCESS_NETWORK_STATE` (**new**, merged by ML Kit datatransport; a normal permission), `com.lord.expenseTracker.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. There is **no `CAMERA` and no `AD_ID`**.
- **Debug:** the same, plus `SYSTEM_ALERT_WINDOW` and `ACCESS_LOCAL_NETWORK` (RN dev tooling, debug only).
- **Components merged by ML Kit:** `MlKitComponentDiscoveryService`, `MlKitInitProvider` (authority `com.lord.expenseTracker.mlkitinitprovider`), `GoogleApiActivity` and the `com.google.android.gms.version` meta-data. **There is no `com.google.mlkit.vision.DEPENDENCIES` meta-data**, which is the entry that asks Play services to download a model.

**Dependency tree** (`./gradlew :app:dependencies --configuration releaseRuntimeClasspath | grep -i mlkit`):
```
com.google.mlkit:text-recognition:16.0.1
com.google.mlkit:text-recognition-bundled-common:17.0.0
com.google.mlkit:common:18.11.0
com.google.mlkit:vision-common:17.3.0
com.google.mlkit:vision-interfaces:16.3.0
com.google.android.gms:play-services-mlkit-text-recognition:19.0.1        <- transitive child of text-recognition:16.0.1
com.google.android.gms:play-services-mlkit-text-recognition-common:19.1.0
```
**Finding for C2 (needs a DevOps-Sec ruling).** Google's own POM for the bundled artifact `text-recognition:16.0.1` depends on `com.google.android.gms:play-services-mlkit-text-recognition:19.0.1`. That artifact has the same name as the unbundled variant that C2 excludes. We did not add it, and it cannot be removed without breaking the bundled artifact. Evidence that the model is still **bundled**:
- the native engine and the Latin models are inside the APK (`lib/*/libmlkit_google_ocr_pipeline.so`, `assets/mlkit-google-ocr-models/`);
- the merged manifest has no `com.google.mlkit.vision.DEPENDENCIES` download request;
- OCR succeeded in airplane mode (§5.1).

The Play-services runtime classes (`play-services-base`, `basement`, `tasks`) and the datatransport/firebase-encoders telemetry come with every ML Kit artifact. They match what the privacy policy already declares as "ML Kit usage diagnostics". C2 should be read as "no `play-services-mlkit-text-recognition` declared directly and no `DEPENDENCIES` model download". DevOps-Sec decides that in the HO.

**16 KB page size:**
- `zipalign -c -P 16 -v 4 app-release.apk` gives `Verification successful`, including `lib/arm64-v8a/libmlkit_google_ocr_pipeline.so (OK)`.
- `llvm-objdump -p` (NDK 27.1) reports LOAD alignment `2**14` for both `arm64-v8a` and `x86_64` `libmlkit_google_ocr_pipeline.so`.

**Licence:** ML Kit is free to use under the Google APIs Terms of Service and the ML Kit terms, but it is not open source. The ML Kit terms already appear in the privacy policy and in `privacy.mlkit.note`. **Maintenance:** 16.0.1 is the latest release on Google Maven (2024-08-07, more than 2 weeks old); bundled Text Recognition v2 is still a supported product. **New Architecture:** our own codegen TurboModule (`LtReceipt`), with no third-party RN wrapper.

## 7. Migration path

- **Different OCR engine:** replace the ML Kit calls inside `LtReceipt.recognizeText`. The `OcrEngine` port and its result shape stay the same.
- **iOS (v1.2):** a Swift module behind the same three ports (Vision for OCR, PHPicker, UIImagePickerController, PDFKit).
- **Play-services ML Kit:** only with a new DevOps + Release review (C2), because it changes Data safety and the privacy policy.
- **Isolated decoder process:** if a codec CVE affects devices we support, move `ReceiptIntake` into an `isolatedProcess` service behind the same module API.

## 8. Consequences and residuals

- Kotlin intake logic has no JVM unit tests yet (the project has no JUnit setup, and adding one needs a test dependency). It is covered by the on-device runs above and should get the QA-004 instrumented corpus.
- If Android kills the process while the camera or picker is open, the pending promise is lost. The UI (MO-031) must treat a missing result as cancelled. The launch sweep removes the orphaned capture file.
- OCR peak memory (+120 MiB with a 4080 px bitmap) is not bounded by I3. If D4 (2 GB) shows pressure, downscale the bitmap given to ML Kit to about 2048–3000 px, after checking recognition on the QA-004 set.
- PDF pages are not yet rendered as thumbnails for the selection grid. MO-031 calls `renderPdfPage` at a smaller size, or we add a thumbnail method.

## 9. Addendum (MO-068, F-R8-1, 2026-11-23): R8 keep rule and release OCR check

- **Cause.** `firebase-components` ships `-keep class * implements ComponentRegistrar` without members. Under R8 full mode (AGP default) that no longer keeps the no-arg constructor, so `ComponentDiscovery` (run by `MlKitInitProvider` at every launch) failed with `NoSuchMethodException: <init> []` for the three ML Kit registrars.
- **Fix.** `proguard-rules.pro`: `-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }`. No other rule was needed (ML Kit's own consumer rules cover `@UsedBy*`, JNI and the bundled model fields).
- **Release OCR check: a `releaseVerify` build type.** It is `initWith release` (same R8, rules and signing env) plus `src/releaseVerify/` with one DUMP-guarded receiver `OcrVerifyReceiver` that runs the bundled recognizer exactly as `recognizeText` does, on a synthetic bitmap, and logs only PASS/FAIL, line count and ms (tag `LtVerify`). It is never uploaded; `release` contains none of it. Chosen over an androidTest (would need a test-runner dependency and a minified test APK setup) and over a hook in `release` (ships code).
  `adb shell am broadcast -n com.lord.expenseTracker/.verify.OcrVerifyReceiver`
- **Evidence (emulator lt-api24):** with the rule, `release` launch logs 0 `ComponentDiscovery` lines and `releaseVerify` logs `LtVerify: ocr PASS lines=2 ms=76`. Control build without the rule: the three `Could not instantiate …Registrar` warnings return and `TextRecognition.getClient` throws `NullPointerException` (the receiver crashes). In `LtReceipt` that would have surfaced as a `CORRUPT` rejection on every OCR attempt.
