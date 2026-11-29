# Security review: raising the receipt image caps (T4)

- **Handoff:** HO-0093 (lt-product-manager → lt-devops-security) · re: MO-030, DEC-T-085, ST-RCP-01 AC5/AC6
- **Reviewer:** lt-devops-security · **Date:** 2026-11-20 · **Type:** one-way door (input-validation limits on an untrusted-file parser)
- **Proposal:** image caps go from 20 MB / 50 MP to **64 MB / 256 MP**. Decoding is bounds-only first, then sampled. The app stores one working copy (longest side ≤ 4096 px, EXIF removed) and keeps no original. PDF stays at 20 MB / 10 pages.
- **Reviewed:** THREAT_MODEL T4/T5, ST-RCP-01 AC5/AC6 (`DOCS/TEAM/product/stories/v1.0_stories.md`), `MOBILE/decisions/REVIEW-MONEY_RULES.md` §3, `MOBILE/android/build.gradle` (minSdk 24, targetSdk 36), QA device matrix D3/D4/D5 (`QA/TEST_STRATEGY.md` §6).

## Verdict: ACCEPT with conditions I1–I11 (no veto)

The raise is safe **because memory no longer depends on input size**. With a bounds-only decode and a decoder that scales while it decodes, peak memory depends on the output size (≤ 4096 px), not on the 256 MP input. The 20 MB / 50 MP caps protected memory. Under this design memory is protected by I3, so the input caps only bound **CPU time and disk**, and 64 MB / 256 MP is acceptable for those.

Dropping the original is a privacy gain: the stored copy has no EXIF or GPS, and there is no 30–60 MB copy in app storage.

The new caps take effect only in a build that meets I1–I11. MO-030 shows this with the evidence listed in §3. Until then the old caps stay in force (HO-0093).

## 1. Conditions

| # | Area | Condition (must hold in the MO-030/MO-031 code) |
|---|---|---|
| **I1** | Bounded read | Do not trust `OpenableColumns.SIZE` or the declared MIME type. Read the `content://` stream through a counter that **aborts at 64 MiB + 1 byte**, for images and for PDFs (PDFs abort at 20 MiB + 1 byte). Before staging a file in `cacheDir`, check free space ≥ cap + 16 MiB. Delete the staged copy in `finally` on every path: success, reject, error and timeout. |
| **I2** | Type allowlist and sniffing | Sniff magic bytes (T4) and allow only JPEG, PNG, WebP and HEIC/HEIF. After the bounds-only pass, the decoder-reported MIME (`ImageDecoder` `ImageInfo.getMimeType()`, or `BitmapFactory.Options.outMimeType`) must **equal** the sniffed type. If they differ, reject. **HEIC:** accept only on API ≥ 28. On API 24–27, reject it with the unsupported-type message. **AVIF: reject in v1.0** (see §2.4). Treat an ISOBMFF file whose major or compatible brands include `avif` or `avis` as AVIF even when it also lists `mif1`. |
| **I3** | Decompression-bomb and memory budget | From the bounds: each side must be 1–32,768 px, and width × height must be ≤ **256,000,000 for JPEG and HEIC** (camera formats). **PNG and WebP stay at ≤ 50,000,000.** They are screenshots and exports, not 200 MP camera output, and a lossless format cannot skip work while it decodes, so a small file can still force a full inflate. **Decoded-bitmap budget:** a single bitmap may use at most `min(64 MiB, Runtime.getRuntime().maxMemory() / 4)` bytes at 4 bytes per pixel. Before API 26 bitmaps live on the Java heap, so this rule also covers the D4/D5 low-RAM devices. Choose the decode size so that the longest side is ≤ 4096 **and** the bitmap fits that budget. **Peak** memory, including the orientation copy, must be ≤ 2 × budget, so recycle the source bitmap as soon as the rotated copy exists. Never decode the full-resolution bitmap. |
| **I4** | Decoder choice | **API ≥ 28: use `ImageDecoder`** with `setTargetSize(w, h)` or `setTargetSampleSize(n)`, whichever measures within I3 (MO-030 measured `setTargetSampleSize`; see REVIEW-ADR-MO-005.md §2) (it scales during decode and applies EXIF orientation itself), `setAllocator(ALLOCATOR_SOFTWARE)`, and the first frame only (never `AnimatedImageDrawable`). **API 24–27: use `BitmapFactory`** with `inJustDecodeBounds`, then the smallest power-of-two `inSampleSize` that meets I3, then a `Bitmap.createScaledBitmap` down to ≤ 4096 px, with the source recycled. |
| **I5** | Truncated or malformed files | On API ≥ 28, `setOnPartialImageListener { false }`, so a truncated or corrupt image **throws** instead of returning a gray-filled bitmap. Catch everything (`IOException`, `DecodeException`, `OutOfMemoryError`, `IllegalArgumentException`, `SecurityException`): reject with the AC5 string key, save nothing, and do not crash. On API 24–27, `BitmapFactory` can silently return a partial JPEG. Do **not** add an end-of-image-marker check: Samsung JPEGs carry trailer data after `FFD9`, so that check would reject valid photos. Accept the residual risk (§2.3). |
| **I6** | Timeouts and concurrency | Run decoding on one **serial** background executor, so only one decode is in flight. Give decode + scale + encode a **15 s** wall-clock limit per image, and OCR a separate **30 s** limit. The platform decoders cannot be interrupted, so a timeout means: show the AC5 "could not read" message, discard the result when it arrives and recycle its bitmap, and delete the staging file. Because the executor is serial, a stuck decode cannot start a pile-up of threads. |
| **I7** | Working copy | Re-encode with `Bitmap.compress(JPEG, 85–90)` into a **new** file named with a UUID under `files/` (T5). Copy **no** EXIF, XMP or maker-note fields. An ICC color profile may remain, since it identifies nobody. Never upscale. Write to a `.tmp` name and rename it only after a successful write, so a crash never leaves a half-written attachment. |
| **I8** | No original kept | Keep no full-resolution copy anywhere in app storage. For a Photo Picker or share-in source, drop the URI after the copy and never call `takePersistableUriPermission`. For a camera-intent capture, delete the app-owned `EXTRA_OUTPUT` temp file once the working copy is saved, and also on the next launch (sweep `cacheDir`). |
| **I9** | PDF pages (unchanged caps, same memory rule) | 20 MiB (via I1) and ≤ 10 pages, using `PdfRenderer` only. Render each page so that its longest side is ≤ 4096 px and it fits the I3 budget, whatever the page's point size (PDF pages can be up to 14,400 pt). Open and close one page at a time. A password-protected PDF throws `SecurityException`; map it to the AC5 key. Apply the I6 limits per page. |
| **I10** | Logging | Log no file names, URIs, paths, dimensions tied to a user action, or OCR text (T7). Error codes only. |
| **I11** | Tests (QA-004 corpus, MO-030 spike) | The corpus must hold: a real 200 MP JPEG from D3; a 256 MP JPEG (accept); a JPEG declaring 256,000,001 px (reject); a 1 × 32,769 image (reject); a 50 MP+1 PNG (reject); a small PNG bomb (for example 20,000 × 20,000 of one color, a few hundred KB) rejected by bounds; a file truncated at 50% for each format (API ≥ 28: reject); an HTML file renamed `.jpg` (reject); a HEIC on API ≥ 28 (accept) and on API 24–27 (reject); an AVIF renamed `.heic` (reject); a 64 MiB + 1 byte stream with SIZE reported as 1 KB (abort at the cap); a 10-page PDF with a 14,400 pt page (accept, bounded); and a password-protected PDF (reject). Every case must finish with no crash and no leftover file in `cacheDir`. |

## 2. Analysis

### 2.1 Why the higher caps are safe

- **Memory.** The 200 MP mode of the D3 phone (Galaxy S24 Ultra, 16,320 × 12,240 ≈ 199.8 MP) would need ~800 MB as ARGB_8888 if decoded in full. With `ImageDecoder.setTargetSize(4096, 3072)` the decoder allocates only the 48 MiB target. JPEG uses DCT scaling, so it never builds the full image. On the `BitmapFactory` path, `inSampleSize = 4` gives 4,080 × 3,060 ≈ 47.6 MiB. Both fit the 64 MiB budget. A square 4096 × 4096 image is exactly 64 MiB, which is the budget ceiling.
- **CPU.** A sampled JPEG decode of 200 MP takes on the order of a second on a flagship. On D4 (low RAM, emulator) it can take several seconds. I6 bounds this. The 256 MP cap gives ~28% headroom over the largest phone camera we know of and still bounds worst-case work.
- **Disk.** Staging uses at most 64 MiB, briefly (I1). The stored copy is a ~2–6 MB JPEG.

### 2.2 Decompression bombs

A bomb is a small file that declares huge dimensions. Three limits stop it before any pixel is decoded: the dimension cap (each side ≤ 32,768), the area cap (256 MP for JPEG/HEIC, 50 MP for PNG/WebP), and the output-sized allocation (I3/I4). The cap stays lower for PNG and WebP because lossless decoders must inflate every row even when sampling. A 256 MP PNG compresses to almost nothing and would cost seconds of CPU for no product benefit.

### 2.3 Truncated and malformed files

- **API ≥ 28:** the partial-image listener turns truncation into an error (I5).
- **API 24–27 (residual, Low; widened cycle 5, D-2):** `BitmapFactory` may return a partially decoded **JPEG, PNG or WebP** whose lower part is gray. QA saw all three on D5 (API 24), `QA/reports/2026-11-23-intake-corpus.md` D-2. The user sees the working copy on the review screen before saving, OCR simply finds less text, and the user's picked original is still in the gallery. This is a correctness annoyance, not a security issue. QA records it on the D5 smoke run and does not block on it.
- **Parser exploits (residual, Low–Medium):** the platform's Skia, libjpeg-turbo, libpng, libwebp and HEIF decoders run inside our process. A memory-corruption bug in a codec would run with our app's permissions, which means access to the user's own ledger. Mitigations: the allowlist (I2), the caps (I3), no AVIF (§2.4), and OS security patches. An `isolatedProcess` decoder service would contain such a bug, but it adds IPC and complexity. It is **not required for v1.0**; reconsider it if a codec CVE affects minSdk-era devices we support. The caps change does not alter this risk: the same decoders already run under the 20 MB / 50 MP caps.
- **PDF on API 24–25 (cycle 5, D-1):** after a rejected PDF, the system `libpdfium` on Android 7.0 crashes on the next render. This is a near-null read of torn-down global state, so it is an availability bug, not an exploit finding. API 24–25 no longer get platform security patches. Security prefers disabling PDF intake on API 24–25, or a separate `:pdf` process. See `REVIEW-cycle5.md` §2.5.

### 2.4 HEIC and AVIF

- **HEIC/HEIF:** Samsung saves HEIF when the user enables "High efficiency pictures". The platform decodes it from API 28. Samsung's 200 MP HEIC files are tiled grids, and the bounds report the full size, so I3 applies unchanged. On API 24–27 there is no platform decoder, so the file is rejected (I2) and we bundle no HEIF library.
- **AVIF:** this is a new parser surface (dav1d/libgav1, API 31+) that no v1.0 story needs, and none of the D-matrix cameras produce AVIF by default. Reject it in v1.0. Adding it later is a two-way door: PM asks, MO adds it to I2, and DevOps-Sec re-reviews T4. Because AVIF and HEIC share the ISOBMFF `mif1` brand, the sniffer must check brands (I2), or AVIF would be accepted as HEIC.

### 2.5 What does not change

PDF caps; `PdfRenderer` only (no WebView, no JS); share-in `content://` only and UUID filenames (T5); keeping the source when OCR finds nothing. With no original kept, "source" now means the working copy (AC6).

## 3. Evidence that switches the new caps on (MO-030, then QA-004)

1. The I11 corpus results table (pass/fail per file and per API level: D3 API 37, D4 low-RAM, D5 API 24).
2. Peak native and Java heap during the 200 MP decode on D4 (`adb shell dumpsys meminfo com.lord.expenseTracker` sampled during the decode, or Android Studio Profiler on a debug build). Peak must be ≤ 2 × budget (I3).
3. Decode time for the D3 200 MP fixture on D3 and on D4, which must be under the I6 limit.
4. `exiftool` (or `adb shell` plus an EXIF dump) on the stored working copy shows **no** GPS, Make/Model, DateTimeOriginal or MakerNote tags.
5. A `run-as` listing of `cacheDir` on the debug build, after each I11 case, shows no leftover staging files.

THREAT_MODEL T4 is updated to reference this review.
