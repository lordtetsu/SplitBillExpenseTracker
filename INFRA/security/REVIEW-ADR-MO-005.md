# Security review: ADR-MO-005 (receipt intake and on-device OCR)

- **Request:** ADR-MO-005 review request (lt-mobile-engineer → lt-devops-security) · re: MO-030, G1
- **Reviewer:** lt-devops-security · **Date:** 2026-11-21 · **Type:** one-way door (OCR library + untrusted-file intake surface)
- **Reviewed:** `MOBILE/decisions/ADR-MO-005-ocr-intake.md`; `ReceiptIntake.kt`, `ReceiptModule.kt` (incl. `ShareInbox`), `MainActivity.kt`, `MainApplication.kt`; `src/main/AndroidManifest.xml`, `src/debug/AndroidManifest.xml`, `res/xml/file_paths.xml`, `app/build.gradle`; `MOBILE/src/infrastructure/receipt/*`, `MOBILE/src/app/debug/receiptSpike.ts`, `MOBILE/index.js`; against `REVIEW-image-caps.md` (I1–I11), `REVIEW-privacy-policy.md` (C1–C5), `MLKIT-HOST-ALLOWLIST.md`, `RELEASE/play/PERMISSIONS.md`, `RELEASE/site/privacy/index.html` §3/§5, `DESIGN/specs/MICROCOPY.md` `privacy.mlkit.note`.
- **Artifact inspected:** `MOBILE/android/app/build/outputs/apk/release/app-release.apk` (131,712,479 B, built 2026-11-21 01:29; every reviewed source file was last modified on or before 2026-11-20 22:07, so the APK matches the reviewed code). Tool: `aapt2` 37.0.0 (`dump xmltree`, `dump permissions`), `unzip -l`, `strings`.

## Verdict: ACCEPT with conditions (no veto)

No critical or high finding. All conditions below are due at MO-031 / QA-004 / G5, **none blocks G1**.

**G1 can pass from the security side.** ADR-MO-005 may move to Accepted.

## 1. C2 ruling (bundled model)

**Ruling: C2 is met.** C2 is defined, from now on, as all four of:

1. our `app/build.gradle` declares only `com.google.mlkit:text-recognition:<exact>` and no `com.google.android.gms:play-services-mlkit-*` directly;
2. the merged release manifest has **no** `com.google.mlkit.vision.DEPENDENCIES` meta-data (no on-demand model download through Play services);
3. the bundled engine and models are in the APK/AAB (`lib/*/libmlkit_google_ocr_pipeline.so`, `assets/mlkit-google-ocr-models/`);
4. OCR works in airplane mode on a fresh install of the release build.

The transitive `play-services-mlkit-text-recognition:19.0.1` / `-common:19.1.0` come from Google's own POM for the bundled artifact (already recorded in `MLKIT-HOST-ALLOWLIST.md` §4, HO-0135). Their presence in the classpath is not a C2 failure.

| Check | Result | Evidence |
|---|---|---|
| 1 | Pass | `build.gradle` line 145 is the only ML Kit line (`text-recognition:16.0.1`), with the "never switch" comment on line 144 |
| 2 | Pass | `aapt2 dump xmltree` on the release APK: no `DEPENDENCIES` meta-data. The only GMS meta-data is `com.google.android.gms.version` |
| 3 | Pass | Release APK has `libmlkit_google_ocr_pipeline.so` for arm64-v8a, armeabi-v7a, x86 and x86_64, plus `assets/mlkit-google-ocr-models/**` (Latin CTC models) |
| 4 | Pass (Mobile evidence) | ADR §5.1 airplane-mode row. Not reproduced by me. QA reproduces it on a fresh release install as PRV-21 (HO-0135) |

**Disclosures still hold.**
- Privacy policy §3 ("identifiers for this installation"), `privacy.mlkit.note` ("an identifier for this app installation") and Data safety describe the **bundled** variant. Google's ML Kit data disclosure ties the extra device identifier to the thin (Play-services-delivered) variant. We ship the bundled variant, so no change is needed.
- If a future build fails any of 1–4, C2 from `REVIEW-privacy-policy.md` applies: policy §3, `privacy.mlkit.note` and Data safety must add "a device identifier" before that build ships.

**ACCESS_NETWORK_STATE does not change any disclosure.**
- It is a normal install-time permission, merged by ML Kit's datatransport scheduler so it can wait for connectivity before flushing the metrics already declared.
- It collects no user data type, so Data safety is unchanged.
- Policy §5 is still true: Internet is used only by ML Kit, and no location, contacts, microphone or AD_ID. `aapt2 dump permissions` on the release APK lists exactly `INTERNET`, `ACCESS_NETWORK_STATE` and the app's own `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. There is no CAMERA and no AD_ID (C4 holds).
- Release action (non-blocking): in `RELEASE/play/PERMISSIONS.md` row 11, change "expected / to verify" to verified, citing this review. Adding a policy §5 line is optional, not required.

## 2. I4 deviation (`setTargetSampleSize` instead of `setTargetSize`)

**Accepted.**
- I4's purpose is "scale during decode and never build the full bitmap". The measured `setTargetSize` path breaks the I3 peak on this AVD (+136.6 MiB > 96 MiB). `setTargetSampleSize` stays inside it (+83.7 MiB).
- `sampleSize()` enforces both longest side ≤ 4096 and the area budget. `ImageDecoder` still applies EXIF orientation (rot6 fixture evidence).
- The trade-off (4097 px → 2049 px) has no security cost.
- I4 in `REVIEW-image-caps.md` now reads "`setTargetSize` or `setTargetSampleSize`, whichever measures within I3". THREAT_MODEL T4 is updated.

**OCR peak (+119.7 MiB) is outside I3.** I3 bounds the decoder, not ML Kit. I do not require a downscale up front, because recognition quality has not been measured at lower sizes. Condition **O1**:
- the QA-004 D4 (low-RAM) run records the OCR peak on the 200 MP fixture, and no crash, LMK kill or ANR is allowed;
- if D4 fails, or if `ActivityManager.isLowRamDevice()` / `bitmapBudget() < 64 MiB` devices show pressure, then `recognizeText` decodes the working copy with `inSampleSize = 2` (≈ 2040 px) on those devices. Check recognition on the QA-004 set first.
- A native OOM inside ML Kit can kill the process instead of raising `OutOfMemoryError`. MO-031 must therefore treat a lost promise as cancelled (ADR §8 already says this), and the launch sweep cleans up.
- Due: before the 64 MiB / 256 MP caps go on in a release build (G5).

## 3. Attack surface: manifest and components (release APK)

| Component | Exported | Assessment |
|---|---|---|
| `MainActivity` (LAUNCHER + `SEND`/`SEND_MULTIPLE` `image/*`, `application/pdf`) | true (required) | See share-in below |
| `androidx.core.content.FileProvider` `${applicationId}.fileprovider` | **false**, `grantUriPermissions=true` | `file_paths.xml` exposes only `<cache-path path="lt-staging/">`. A grant covers one UUID-named capture file and only for the resolved camera app (`EXTRA_OUTPUT` is migrated to ClipData with the read/write flags). No `files/receipts/`, no root, no external paths. Pass |
| `com.google.mlkit.common.internal.MlKitInitProvider` (`…mlkitinitprovider`) | false | Init-only ContentProvider, not reachable by other apps. Pass |
| `com.google.android.gms.common.api.GoogleApiActivity` | false | Play-services resolution dialog, startable only in-process. Pass |
| `MlKitComponentDiscoveryService`, `TransportBackendDiscovery`, `JobInfoSchedulerService` (`BIND_JOB_SERVICE`), `AlarmManagerSchedulerBroadcastReceiver` | false | Library plumbing. Pass |
| `com.google.android.gms.metadata.ModuleDependencies` (Photo Picker backport) | false, `enabled=false` | Metadata only. Pass |
| `androidx.profileinstaller.ProfileInstallReceiver` | true, `permission=DUMP` | Standard androidx; only shell/system can send to it. Pass |
| `<queries>` | — | `IMAGE_CAPTURE` only (minimal package visibility). Pass |
| `usesCleartextTraffic` | false | C1 holds at manifest level. Pass |

**Share-in.**
- `ShareInbox.capture` accepts `content://` only, uses the first URI, and removes `EXTRA_STREAM`, so a recreated activity does not re-import. `ReceiptIntake.stage` re-checks the scheme. `SIZE` and the declared MIME are ignored; magic bytes decide.
- If the sender did not grant read access, `openInputStream` throws and the result is `CORRUPT`.
- A shared URI pointing back at our own FileProvider can reach only `lt-staging/` (random UUID names), and the data is imported into our own sandbox, never returned. That is no confused-deputy exfiltration path.
- Residual: any installed app can push a file at the activity (an unsolicited import, or a nuisance DoS bounded at 64 MiB per item on the serial executor). Condition **O2** (MO-031):
  - a shared file only ever opens the review screen;
  - nothing reaches the ledger without the user confirming;
  - dismissing deletes the working copy (I8/C5).

**Finding F1 (Low, accepted deviation from I1).**
- In `importAny` (share-in), the stream is staged with `IMAGE_CAP` (64 MiB) before sniffing. A shared PDF is therefore read up to 64 MiB before the 20 MiB check rejects it, where I1 says PDFs abort at 20 MiB + 1.
- Disk and CPU stay inside the image bound that I1 already allows, so this is not a security issue.
- Optional cleanup: sniff the first chunk and then apply the per-type cap.

**Other code checks (pass).**
- Working-copy ids must match a lowercase-UUID regex before any file access, so there is no path traversal from JS.
- There is no `takePersistableUriPermission`.
- `finally` deletes staging on every path, the camera file is deleted after the copy, and the launch sweep covers `lt-staging/` and `*.tmp`.
- AVIF brands are rejected before HEIC. HEIC is rejected on API < 28.
- Every Throwable (including `OutOfMemoryError`) becomes a code.
- The late-result discard deletes files.

## 4. Logging

| Path | Finding |
|---|---|
| Native, all of `com/lord/expenseTracker/**` | One call: `ReceiptModule.kt:314` `Log.w(NAME, "job rejected $code ${t.javaClass.simpleName}")`. That is a code plus a class name, with no message, path, URI or text (I10). It is present in the release dex, which is acceptable |
| `MOBILE/src/infrastructure/receipt/*`, `application/ports/receipt.ts` | No `console.*`. `mapIntakeError` reads `code` only and never forwards native messages |
| `MOBILE/src/app/debug/receiptSpike.ts` | `console.log` with ids, sizes and timings. OCR lines only with `dump=1`. Loaded only through `require` inside `if (__DEV__)` in `index.js` |
| Release JS bundle | `strings assets/index.android.bundle` gives 0 matches for `ltdebug`, `receiptSpike` and `dump=1`, so the harness is stripped |

Release logs no OCR text, user file paths or URIs from our code. Condition **O3** (QA, G5): during OCR on the release build, `adb logcat` must show no OCR text, file names or URIs under any tag, **including ML Kit's own tags**, which I cannot verify statically.

## 5. `ltdebug://` deep link

- It is declared only in `src/debug/AndroidManifest.xml`.
- The release APK manifest has 0 occurrences of `ltdebug`, no `VIEW` intent filter or `scheme`, and no `DebugDeleteKekReceiver`.
- The release JS bundle has no harness code (§4). Pass.

## 6. Conditions summary

| # | Condition | Owner | Due |
|---|---|---|---|
| O1 | D4 OCR-peak run on the 200 MP fixture, with no crash, LMK or ANR. If it fails, `inSampleSize = 2` OCR input on low-RAM devices, plus a recognition check | lt-qa-engineer (measure), lt-mobile-engineer (fix) | Before release caps go on (G5) |
| O2 | Share-in opens review only; no ledger write without confirmation; dismiss deletes the working copy | lt-mobile-engineer | MO-031 |
| O3 | Release-build logcat during OCR shows no OCR text, paths or URIs (all tags) | lt-qa-engineer | G5 (PRV suite) |
| O4 | PRV-21 airplane-mode OCR on a fresh release install, and PRV-22 capture per allowlist | lt-qa-engineer | OPS-005 / G5 |
| O5 | `PERMISSIONS.md` ACCESS_NETWORK_STATE row marked verified | lt-release-manager | REL-008 |
| — | Remaining I11 corpus cases (ADR §5.4 "still to run") stay required before the new caps ship, unchanged from REVIEW-image-caps | lt-qa-engineer | QA-004 |
