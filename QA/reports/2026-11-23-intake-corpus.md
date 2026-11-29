# QA run report — 2026-11-23 · Hermes check, I11 intake corpus, O1, PRV-21, persistence

**Tasks:** QA-015, QA-013 (+ O1 and O3 from REVIEW-ADR-MO-005), PRV-21 (HO-0135/HO-0141), HO-0120. **Tester:** lt-qa-engineer. **Devices:** emulators only (DEC-T-107). Every adb call used `-s emulator-<port>`. A physical device (`RRCX106XHXE`) was attached to adb during the run and was **never** used.

## 1. Environment and build

| Item | Value |
|---|---|
| Source | branch `team/v1.0`, HEAD `de7fa63`; `git status --short MOBILE` empty when the JS bundle was built |
| Debug APK under test | `MOBILE/android/app/build/outputs/apk/debug/app-debug.apk` as present at start (2026-11-20 22:07, sha256 `07bac361d70f11e0…`). No JS bundle inside |
| QA bundled build | that APK + `assets/index.android.bundle` (dev bundle of HEAD), re-signed with `MOBILE/android/app/debug.keystore`: `qa-bundled-debug.apk`, sha256 `6c38892ee44d7b39…` (scratchpad only, not committed) |
| Release APK (R8) | `MOBILE/android/app/build/outputs/apk/release/app-release.apk`, 131,712,479 B, 2026-11-21 01:29, sha256 `028bf47e738dc1f2…` |
| Tools | Node v20.20.1, emulator 37.3.10.0, adb 1.0.41, build-tools 36.0.0 (`zipalign`, `apksigner`) and 37.0.0 (`aapt2`), Pillow 11.3.0, macOS `sips` (HEIC/AVIF) |
| D1 | `lt-api37`, emulator-5554, API 37, heapgrowthlimit 192m → I3 budget 48 MiB |
| D4 | `lt-api36-lowram`, emulator-5558, API 36, `hw.ramSize=2048` (MemTotal 2,531,868 kB), heapgrowthlimit 192m, `ro.config.low_ram` unset |
| D5 | `lt-api24`, emulator-5560, API 24, MemTotal 2,057,188 kB, heapgrowthlimit **48m** → I3 budget 12 MiB |

## 2. QA-015 — Hermes self-check and MO-010 harness, verified independently

**How JS was loaded (no Metro, no `ACCESS_LOCAL_NETWORK`):** the debug APK ships no JS bundle, so a debug build normally needs Metro. I built a dev bundle into the scratchpad, added it to a copy of the APK and re-signed it. With no packager reachable (`adb reverse --remove-all`), the RN debug host loads `assets/index.android.bundle`. Nothing under `MOBILE/` was written.
```
cd MOBILE && npx react-native bundle --platform android --dev true --entry-file index.js \
  --bundle-output $SCRATCH/qa015/index.android.bundle --assets-dest $SCRATCH/qa015/res --reset-cache
cp app-debug.apk unsigned.apk && zip -d unsigned.apk 'META-INF/*.SF' 'META-INF/*.RSA' 'META-INF/MANIFEST.MF'
(cd stage && zip -q ../unsigned.apk assets/index.android.bundle)
zipalign -f -p 4 unsigned.apk aligned.apk
apksigner sign --ks MOBILE/android/app/debug.keystore --ks-pass pass:android --ks-key-alias androiddebugkey \
  --key-pass pass:android --out qa-bundled-debug.apk aligned.apk && apksigner verify qa-bundled-debug.apk
adb -s emulator-5554 reverse --remove-all; adb -s emulator-5554 uninstall com.lord.expenseTracker
adb -s emulator-5554 install -g qa-bundled-debug.apk; adb -s emulator-5554 shell am start -W -n com.lord.expenseTracker/.MainActivity
```
**D1 logcat, fresh install (real output):**
```
11-23 18:50:43.190 20426 20469 I ReactNativeJS: [money-self-check] 15/15 PASS engine=hermes
11-23 18:50:44.108 20426 20469 I ReactNativeJS: '[MO-010]', 'open', 'OK', '912ms', 'file', 'ledger.db'
11-23 18:50:44.109 20426 20469 I ReactNativeJS: '[MO-010]', 'cipher_version', '4.19.0 community'
11-23 18:50:44.109 20426 20469 I ReactNativeJS: '[MO-010]', 'cipher_provider_version', 'OpenSSL 3.6.2 7 Apr 2026'
11-23 18:50:44.115 20426 20469 I ReactNativeJS: '[MO-010]', 'user_version', 1, 'foreign_keys', 1
11-23 18:50:44.122 20426 20469 I ReactNativeJS: '[MO-010]', 'counts', 'before', 'person', 0, 'bill', 0, 'payment_event', 0, 'txn', 0
11-23 18:50:44.144 20426 20469 I ReactNativeJS: '[MO-010]', 'counts', 'after-commit', 'person', 2, 'bill', 1, 'payment_event', 1, 'txn', 1
11-23 18:50:44.157 … 'probe', 'second-self', 'rejected', 'UNIQUE'          (9/9 probes 'rejected', 0 UNEXPECTED_OK)
11-23 18:50:44.201 20426 20469 I ReactNativeJS: '[MO-010]', 'rollback', 'bill count unchanged', true
11-23 18:50:45.884 20426 20469 I ReactNativeJS: '[MO-010]', 'bench', 'insert10k', '1681ms', 'filteredQuery', '1ms', 'rows', 2503
11-23 18:50:45.885 20426 20469 I ReactNativeJS: '[MO-010]', 'done', '2690ms'
```
After `kill -9` and a relaunch: `open OK 397ms`, `counts before … person 2, bill 1, payment_event 1, txn 1` (= the previous after-commit). The pulled `databases/ledger.db` starts `14d1 3dc8 f3aa…`, and `sqlite3 ledger.db "select count(*) from sqlite_master"` → `Error: in prepare, file is not a database (26)`. The fixture strings (`Spike friend`, the amounts, `IDR`) appear 0 times in app-process logcat lines.

The same 15/15 Hermes line and the full MO-010 sequence were also seen on **D4** (open 411 ms) and **D5 / API 24** (open 727 ms), each with 9/9 probes rejected (§6).

## 3. I11 intake corpus (QA-013, HO-0111, HO-0138)

Fixtures: MO's set (`genfx.py`, `gennoisy.py`, `genpdf.py`) plus QA additions from [`QA/tools/intake/gen-intake-fixtures.py`](../tools/intake/gen-intake-fixtures.py). All are synthetic (fake receipt "TOKO CONTOH", fake EXIF/GPS). Driver: [`QA/tools/intake/pickq.sh`](../tools/intake/pickq.sh), which pushes only the fixture, fires `ltdebug://receipt/<pick|pdf>`, selects it in the Photo Picker / DocumentsUI, and prints the `[MO-030]` lines, the pid before/after and `run-as … find cache -type f`. On API 24, DocumentsUI ignores injected taps on list items, so D5 selects with DPAD keys (`KEYS=1`).

**Note on "256,000,001 px":** no image can declare exactly 256,000,001 px with both sides ≤ 32,768 (no factor pair exists). The over-cap fixture is the smallest legal area above the cap: **10,426 × 24,554 = 256,000,004**.

Legend: ✔ = result equals expected, no crash (pid unchanged), `cache/` empty after the case (only RN's `http-cache`/`image_cache` excluded).

| # | Fixture | Expected | D1 API 37 | D4 API 36 2 GB | D5 API 24 |
|---|---|---|---|---|---|
| 1 | receipt-small.jpg 1200×1500 | OK + OCR | ✔ OK, OCR 6/6 | ✔ OK, OCR 6/6 | ✔ OK, OCR 6/6 |
| 2 | receipt-rot6.jpg (EXIF Orientation 6) | OK 1200×1500 | (MO, ADR §5.1) | ✔ 1200×1500 | ✔ 1200×1500 |
| 3 | jpeg-256mp-exact.jpg 16000×16000 | accept | ✔ OK → 3200×3200, OCR 6/6 | ✔ OK → 3200×3200 | ✔ OK → **1000×1000** (12 MiB budget), OCR 6/6 |
| 4 | jpeg-256000004.jpg 10426×24554 | TOO_LARGE | ✔ TOO_LARGE | ✔ | ✔ |
| 5 | over-cap-132mb.jpg (132.5 MB) | TOO_LARGE | (MO) | ✔ | ✔ |
| 6 | stream-64mib.jpg (exactly 67,108,864 B: JPEG + zero trailer) | accept | ✔ OK | ✔ OK | ✔ OK |
| 7 | stream-64mib-plus1.jpg (67,108,865 B) | TOO_LARGE | ✔ TOO_LARGE | ✔ | ✔ |
| 8 | tall-32769.png (1 × 32,769) | TOO_LARGE | (MO) | ✔ | ✔ |
| 9 | png-bomb.png 20000×20000, 76 KB | TOO_LARGE | (MO) | ✔ | ✔ |
| 10 | png-50000000.png 5000×10000 | accept (boundary) | ✔ OK → 1666×3333 | ✔ OK → 1666×3333 | ✔ OK → 1250×2500 |
| 11 | png-50000001.png 3561×14041 | TOO_LARGE | ✔ | ✔ | ✔ |
| 12 | webp-50000001.webp 3561×14041 | TOO_LARGE | ✔ | ✔ | ✔ |
| 13 | receipt-small.png / .webp | OK | ✔ / ✔ (OCR 6/6 both) | ✔ / ✔ | ✔ / ✔ |
| 14 | receipt-small.heic (`ftypheic`) | API ≥ 28 accept; API < 28 reject | ✔ OK, OCR 6/6 | ✔ OK, OCR 6/6 | not offered by the picker (API 24 has no `image/*` MIME for `.heic`). Same bytes named `heic-as.jpg`: ✔ **UNSUPPORTED** |
| 15 | avif-as.heic (`ftypavif` + `mif1`) | UNSUPPORTED | ✔ UNSUPPORTED | ✔ | as `avif-as.jpg`: ✔ UNSUPPORTED |
| 16 | truncated50.jpg | API ≥ 28 CORRUPT | (MO) | ✔ CORRUPT | **OK** (partial decode; residual, see D-2) |
| 17 | truncated50 .png / .webp | CORRUPT | ✔ / ✔ | ✔ / ✔ | **OK / OK** (partial decode; D-2) |
| 18 | truncated50 .heic | API ≥ 28 CORRUPT | ✔ CORRUPT (IOException) | ✔ CORRUPT | as `.jpg`: ✔ UNSUPPORTED |
| 19 | html-as.jpg | UNSUPPORTED | (MO) | ✔ | ✔ |
| 20 | two-pages.pdf | OK 2 pages | ✔ | ✔ 1652×2336 ×2 | ✔ on a fresh process (1491×2108 ×2); **crash after a failed PDF (D-1)** |
| 21 | huge-page-14400pt.pdf | OK, bounded | (MO) | ✔ 4096×1024 | ✔ 3547×886 (12 MiB budget) |
| 22 | eleven-pages.pdf | TOO_MANY_PAGES | (MO) | ✔ | ✔ |
| 23 | encrypted.pdf | ENCRYPTED | ✔ | ✔ | ✔ (but poisons the next render, D-1) |
| 24 | truncated50.pdf (new) | CORRUPT | ✔ CORRUPT | not run | ✔ CORRUPT (poisons the next render, D-1) |
| 25 | **64 MiB + 1 with SIZE = 1 KB** | abort at cap | **Partial**, see below | — | Blocked |
| 26 | **Multi-file share (2 images)** | first only | ✔ `'shared', 'OK', 'firstOnly'`, one copy, OCR 6/6, `files/` holds only `profileInstalled` | — | Blocked (no share grant) |

Counts: D4 **25/25** as expected. D1 **19/19** cases run this cycle (row 25 counted separately as Partial; MO ran 7 more rejection cases in ADR §5.4). D5 **22/26** as expected; the other 4 are D-1 (1 crash) and D-2 (3 partial decodes, a Low residual). No case left a file in `cache/` except the two D-1 crashes, which left `cache/lt-staging/<uuid>.pdf`. The **launch sweep removed it** on the next start (`find cache -type f` empty after relaunch).

**Row 25, SIZE lie (Partial).** I made a MediaStore row with `_size=1024` while the file held 67,108,865 bytes: I pushed a 1 KB stub, scanned it, then wrote the full file under `adb root` straight to `/data/media/0/…`, which bypasses FUSE. `content query` showed `_size=1024`, and `content read … | wc -c` returned `67108865`. Picking it through the **Photo Picker** returned `CORRUPT DecodeException` twice, even after `drop_caches`. So the picker's stream for that stale row is short, and the app never received more than the cap. A share-in with a shell URI grant is refused on API 37 (`SecurityException … has no access`; the app mapped it to `CORRUPT`, no crash) and on API 24 (`Permission Denial`). **No emulator path delivers a stream longer than its declared SIZE.** Evidence that remains: (a) `copyBounded` reads at most cap + 1 bytes and never queries `OpenableColumns.SIZE` (`ReceiptIntake.kt` L70–90); (b) rows 6/7 show abort at exactly cap + 1 on all three APIs. **Ask MO:** a JVM unit test of `copyBounded` with an `InputStream` of cap + 1 bytes behind a provider that reports SIZE = 1024.

## 4. O1 — OCR peak memory on D4 (REVIEW-ADR-MO-005 §2)

Method: MO's `memsample.sh`, parameterised by serial, samples `dumpsys meminfo` (Native Heap Alloc) continuously while `pickq.sh` picks the fixture with OCR on.

| Device | Fixture | Working copy | Decode | OCR | Native Heap Alloc baseline → peak (Δ) | Total PSS peak | Crash / LMK / ANR |
|---|---|---|---|---|---|---|---|
| D4 | receipt-200mp.jpg | 4080×3060 | 288 ms | 436 ms, 6/6 | 93,602 → 212,700 KB (**+116.3 MiB**) | 318,464 KB | none (pid 5051 unchanged; 0 lmk/ANR lines) |
| D4 | receipt-200mp-noisy.jpg (37.7 MB) | 4080×3060 | 518 ms | 116 ms, 6/6 | 159,061 → 268,799 KB (+107.2 MiB) | 342,634 KB | none |
| D4 | jpeg-256mp-exact.jpg | 3200×3200 | 393 ms | 184 ms, 6/6 | 159,059 → 270,369 KB (+108.7 MiB) | 344,094 KB | none |
| D5 | receipt-200mp-noisy.jpg | 2040×1530 | 564 ms | 306 ms, 6/6 | 95,788 → 166,858 KB (+69.4 MiB); Dalvik alloc peak 22,621 KB (limit 48 MB) | 263,441 KB | none |
| D5 | jpeg-256mp-exact.jpg | 1000×1000 | 77 ms | 118 ms, 6/6 | 165,656 → 186,766 KB (+20.6 MiB); Dalvik peak 14,336 KB | 259,927 KB | none |

**O1 verdict: PASS on D4.** No crash, LMK kill or ANR. The baseline after the first OCR stays about 65 MiB higher (the ML Kit model stays resident). Caveat: D4 is not flagged low-RAM (`isLowRamDevice()` = false), so the O1 fallback branch (`inSampleSize = 2` on low-RAM devices) was **not** exercised. TEST_STRATEGY §6 now requires one D4 run with `-prop ro.config.low_ram=true` per RC.

## 5. PRV-21 — corrected C2 (REVIEW-ADR-MO-005 §1, HO-0135, HO-0141)

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Only the bundled artifact is declared | **Pass** | `MOBILE/android/app/build.gradle:145 implementation("com.google.mlkit:text-recognition:16.0.1")`; line 144 is the "never switch" comment; no `play-services-mlkit` dependency line. The Gradle dependency tree was **not** re-run (MO was building in parallel); MO's tree in ADR-MO-005 §6 shows `text-recognition-bundled-common:17.0.0` |
| 2 | No `com.google.mlkit.vision.DEPENDENCIES` | **Pass** | `aapt2 dump xmltree` on the release APK → count `0`; ML Kit meta-data present: component registrars + `com.google.android.gms.version` only |
| 3 | Engine + models in the APK | **Pass** | release APK: `libmlkit_google_ocr_pipeline.so` for arm64-v8a (11,064,544 B), armeabi-v7a, x86, x86_64; 21 entries under `assets/mlkit-google-ocr-models/` |
| 4 | OCR in airplane mode on a fresh install | **Pass on debug; Blocked on release** | D1: uninstall → `cmd connectivity airplane-mode enable` (`airplane=1`, "Active default network: none", ping "Network is unreachable") → install → launch → OCR receipt-small: `'ocr', 'OK', '930ms', 'lines', 19, … 'fixtureTokens', '6/6'`. logcat: `DynamiteModule: Selected local version of com.google.mlkit.dynamite.text.latin` (local 10000 vs remote 0). The **release** build has no OCR entry point until MO-031 (the harness is debug-only), so check 4 on release is Blocked |

Permissions (release, `aapt2 dump permissions`): `INTERNET`, `ACCESS_NETWORK_STATE`, the app's own `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. No CAMERA, no AD_ID.

**PRV-22 hint (not a PRV-22 run):** in airplane mode, ML Kit queued `FIREBASE_ML_SDK` events for destination `cct` whose context decodes to `…firebaselogging.googleapis.com/v0cc/log/bat…`. That is the allowlisted Expected host, and the events would be flushed later. The capture itself (PCAPdroid) is still to do.

**O3 (interim, debug build):** during the airplane-mode OCR, logcat across all tags contained 0 lines with OCR text (`TOKO CONTOH`, `NASI GORENG`, `SUBTOTAL`, `87.450`, `TERIMA KASIH`), and our app pid printed no file name, path or URI. The only path line is from **MediaProvider** (system pid 1884: `Open with lower FS for /storage/emulated/0/Pictures/ltfx/receipt-small.jpg`), which is outside our process. O3 on a **release** build is Blocked until MO-031.

**PRV-25 (new, `loadExtension`):** `grep -rnE "loadExtension|load_extension" MOBILE/src | wc -l` → **0**. But op-sqlite 19.0.5 `cpp/OPBridge.cpp:183` runs `sqlite3_enable_load_extension(db, 1)` on every connection unless built with `OP_SQLITE_USE_PHONE_VERSION`. Its Android flags have no `SQLITE_OMIT_LOAD_EXTENSION`, and the release `lib/arm64-v8a/libop-sqlite.so` contains the `load_extension` SQL function name. → Finding **D-3**.

## 6. Persistence (HO-0120, cases in [`../cases/persistence.md`](../cases/persistence.md))

| Case | Device | Result |
|---|---|---|
| PER-01 kill -9 during the open bench transaction ×10 | D1 | **10/10 pass**. For each iteration: `open OK`; `before.txn` = the previous `after-commit.txn` (1→2 … 11→12); kill at +0.37…+1.07 s after `after-commit`, `done` never logged before the kill |
| PER-02 kill -9 mid-UoW on a real save path | — | **Blocked**: no fault-injection hook yet (TEST_STRATEGY §9.3, MO-040) |
| PER-03 DB open on API 24 | D5 | **Pass**: `[money-self-check] 15/15 PASS engine=hermes`; `open OK 727ms`; `cipher_version 4.19.0 community`; `user_version 1, foreign_keys 1`; 9/9 probes rejected; rollback true; `done 2338ms` |
| PER-04 R8 release DB open | D4 | **Blocked** (partial): the release APK installs and launches under R8 (`TotalTime 649`, `Running "SplitBillExpenseTracker"`, no FATAL), but `/data/data/com.lord.expenseTracker/databases` does not exist. No release code path opens the ledger yet (`openLedgerDb` is called only from the debug harness) |

## 7. Defects

| ID | Sev | Title | Owner |
|---|---|---|---|
| **D-1** | **S2** | API 24: after any PDF fails to open (encrypted or corrupt), the next PDF render crashes the app with a native SIGSEGV in system `libpdfium` | lt-mobile-engineer |
| D-2 | S4 (residual Low, not blocking) | API 24: truncated PNG and WebP (not only JPEG) are accepted as partial images | lt-devops-security (record), MO (none) |
| **D-3** | S3 (security, defense in depth) | op-sqlite enables SQLite extension loading on every connection in the release build | lt-devops-security (ruling), MO (fix) |

**D-1 detail.** Build: QA bundled debug of `de7fa63` on D5 (`lt-api24`, API 24). Reproducibility **2/2** for encrypted → valid, **1/1** for corrupt → valid, **0/1** for valid on a fresh process. Not reproduced on D1 API 37 (truncated → encrypted → two-pages: all correct, no crash).
Steps:
1. `ltdebug://receipt/pdf`, pick `encrypted.pdf` → `'pdf', 'ENCRYPTED'` (correct).
2. In the same process, `ltdebug://receipt/pdf`, pick `two-pages.pdf` → `'pdf', 'OK', 'pages 2'`, then the process dies.

Expected: page 0 rendered (it renders on a fresh process). Actual:
```
F libc    : Fatal signal 11 (SIGSEGV), code 1, fault addr 0x10 in tid 11717 (pool-2-thread-1)
F DEBUG   :     #00 pc 0000000000137764  /system/lib64/libpdfium.so (_ZN15CPDF_ColorSpace10GetStockCSEi+20)
F DEBUG   :     #01 pc 000000000013fb04  /system/lib64/libpdfium.so (_ZN18CPDF_GraphicStates13DefaultStatesEv+116)
F DEBUG   :     #02 pc 0000000000177ba8  /system/lib64/libpdfium.so (_ZN24CPDF_ProgressiveRenderer8ContinueEP9IFX_Pause+740)
F DEBUG   :     #04 pc …  boot-framework.oat (android.graphics.pdf.PdfRenderer.nativeRenderPage+224)
```
After a corrupt PDF (`truncated50.pdf` → `CORRUPT`) the next render faults at `0x118`. Each crash left `cache/lt-staging/<uuid>.pdf`, which the launch sweep removed. A "keeps stopping" dialog appeared.

Likely cause (unverified): Android 7.0 `PdfRenderer` tears down pdfium's global state when a constructor fails, so later renders read freed or null module state. Because the fault is in native code and looks like a use-after-free in the parser, DevOps-Sec should also look at it under T4.

Possible fixes, MO decides:
- on API < 26, detect encrypted or corrupt PDFs without constructing `PdfRenderer` (for example parse the trailer for `/Encrypt`, or check the `%PDF-` header plus `startxref`); or
- render PDFs in a separate `:pdf` process on API < 26; or
- disable PDF intake on API 24–25.

Severity rule: a crash on a P1 flow, no data loss, D5 row → **S2** (TEST_STRATEGY §6/§10). It blocks G3 unless it is fixed, or PM + owner accept it.

**D-2 detail.** D5: `truncated50.jpg` → OK (60,421 B copy), `truncated50-receipt-small.png` → OK (10,859 B copy), `…webp` → OK (43,732 B copy). This is the BitmapFactory partial-decode residual from REVIEW-image-caps §2.3 / HO-0111 ("record, don't block"). The review text names JPEG only, but the residual also covers PNG and WebP. DevOps-Sec should widen the residual wording.

**D-3 detail.** See §5 PRV-25. Exploiting it needs a separate SQL-injection bug (the app uses bound parameters), so the risk is Low. But the HO-0135 grep check passes while the capability is still on. Ask: DevOps-Sec rules on whether v1.0 needs it off. MO can then add `-DSQLITE_OMIT_LOAD_EXTENSION` via the `op-sqlite` `sqliteFlags` (check that it links), or disable it per connection through `sqlite3_db_config(SQLITE_DBCONFIG_ENABLE_LOAD_EXTENSION, 0)` if op-sqlite exposes it.

## 8. Not run / blocked (honest list)

- I11 "real 200 MP JPEG from D3": no physical device (DEC-T-107) → residual R-E1 in TEST_STRATEGY §6.1.
- Row 25 SIZE lie: Partial (above). Multi-share on D4/D5: not run on D4 (D1 covers API ≥ 33 Files UI); Blocked on D5 (shell grant refused).
- PRV-21 check 4 and O3 on the **release** build: Blocked until MO-031 gives release an OCR entry point.
- PER-02, PER-04: Blocked (no fault hook; no release DB-open path).
- EXIF on working copies: not re-checked this run (MO evidence in ADR-MO-005 §5.5).
- `truncated50.pdf` on D4: not run.

Raw logs (scratchpad, not committed): `qa015/d1-firstlaunch.log`, `qa/d1-corpus.txt`, `qa/d4-corpus.txt`, `qa/d5-corpus.txt`, `qa/d5-pdf.txt`, `qa/d5-pdf-repro.txt`, `qa/d5-twopages-crash.log`, `qa/mem-*.txt`, `qa/d1-kill9.txt`, `qa/d1-airplane.log`, `qa/d1-multishare.txt`.
