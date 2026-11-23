# Test cases — Privacy-policy claims (G5 regression, HO-0076)

**Owner:** lt-qa-engineer · **Rev:** 3 (HO-0150/DEC-T-121, HO-0178), 2026-11-23 · Rev 2 (HO-0135, DEC-T-107) · **Gate:** G5 (QA-005), repeated at every RC and on any change to the manifest, Gradle dependencies, storage or delete code.
**Sources:** privacy policy v1.0 (`RELEASE/site/privacy/index.html`, id version alongside), DevOps build conditions C1–C5 (`INFRA/security/REVIEW-privacy-policy.md` §4), ST-SPL-04 AC5, ST-RCP-01 AC6, ST-RCP-0x AC5 (no receipt egress).

**Rule.** These cases test what the published policy promises. If one fails, the build does not ship until the code is fixed **or** the policy (and Data safety) is updated first (C-conditions, §4 of the review). QA cannot accept the risk; PM + owner can, and it must be logged.

## Claims under test

| Claim | Policy text (en) | Build condition | Cases |
|---|---|---|---|
| S1 | "The app also turns off Android backup and device-to-device transfer for its data." | C3 | PRV-01, PRV-02, PRV-03 |
| S2 | "You can delete a single record or receipt file, or use Settings → Delete all data to erase everything the app has stored." | C5 | PRV-10 … PRV-14 |
| S3 | "The app makes no other network connections." / "Internet: used only by ML Kit" / ML Kit sends "identifiers for this installation" | C1, C2 | PRV-20 … PRV-25 |
| S4 | §5 Permissions lists Internet only; camera through the camera app | C4 | PRV-30 … PRV-32 |

## Setup (emulator only, DEC-T-107)

**Rev 2:** the owner ruled that devices are emulators only (DEC-T-107). Every "D3" below now means **D1 `lt-api37`** (API 37, `google_apis`, arm64), with D4/D5 where stated. PCAPdroid runs on the emulator the same way (install its APK with `adb install`). What an emulator cannot prove is listed in [TEST_STRATEGY §6.1](../TEST_STRATEGY.md#61-emulator-residuals-pm-decision-before-g5).

```
export PKG=com.lord.expenseTracker
export AAB=MOBILE/android/app/build/outputs/bundle/release/app-release.aab   # the RC bundle under test
adb devices -l                                                  # emulator-5554 (D1) listed
adb shell getprop ro.build.version.sdk                          # 37
```
Two builds are used. Results must be recorded for **each** build:
- **RC build (release, R8 on).** Installed from the AAB with `bundletool build-apks --bundle $AAB --output rc.apks --connected-device` and then `bundletool install-apks --apks rc.apks`. bundletool signs with the local debug keystore; that does not change the manifest or code. This build is used for the manifest, permission, backup and network cases.
- **Debug build** of the same commit (`./gradlew installDebug`). It is used only where `run-as` is needed to list private files (PRV-1x), because a release build is not debuggable. Storage and delete code is the same in both builds. A difference between the variants is a defect.

Tools: bundletool (pinned in OPS-002), `aapt2` from build-tools, `exiftool`, PCAPdroid (free, no root, per-app capture with hostnames) on D3. Record the version of each tool in the report.

Fixture data (no real personal data): 3 expenses with notes "QA-NOTE-1..3", one bill "QA-BILL-1" [Me, A, B] with a receipt photo, and one exported CSV. The marker strings make leaks easy to grep.

## S1 — Backup and device transfer off (C3)

### PRV-01 · Manifest excludes every backup domain (static, RC build)
```
bundletool dump manifest --bundle $AAB | grep -oE 'android:(allowBackup|fullBackupContent|dataExtractionRules)="[^"]*"'
bundletool build-apks --bundle $AAB --output universal.apks --mode universal && unzip -o -q universal.apks universal.apk
RULES=$(bundletool dump manifest --bundle $AAB | grep -oE 'dataExtractionRules="@xml/[^"]+"' | sed 's/.*@xml\///; s/"$//')
aapt2 dump xmltree --file res/xml/$RULES.xml universal.apk
```
If the manifest dump shows the reference as a hex ID instead of `@xml/<name>`, resolve it with `bundletool dump resources --bundle $AAB --resource <id>`.
Expected:
- `allowBackup="false"`.
- `dataExtractionRules` points to an XML file with **both** `<cloud-backup>` and `<device-transfer>` sections. Each section excludes `root`, `file`, `database`, `sharedpref` and `external` (plus the `device_*` variants), or contains no `<include>` at all, which the platform reads as "include nothing". An empty section is **not** enough on its own, because an empty `<cloud-backup>` means "default rules", so this is checked line by line.
- `fullBackupContent` (API ≤ 30), if present, excludes the same domains.

Why the manifest alone is not enough: on API 31+ `allowBackup="false"` turns off cloud backup but **not** device-to-device transfer. Only `dataExtractionRules` controls D2D.

State observed 2026-11-20 (source manifest, not a merged manifest):
- At commit f3868bd, `MOBILE/android/app/src/main/AndroidManifest.xml` has `allowBackup="false"` but **no `dataExtractionRules`**, so PRV-01 would **FAIL**.
- The uncommitted MO working tree now adds `fullBackupContent="@xml/backup_rules"` and `dataExtractionRules="@xml/data_extraction_rules"`. QA has not reviewed that work in progress.
- PRV-01 is decided on the RC AAB only, so `allowBackup="false"` alone is never read as meeting C3.

### PRV-02 · Backup manager refuses the app (dynamic, RC build on D3)
```
adb shell bmgr enabled
adb shell bmgr list transports
adb shell bmgr backupnow $PKG
adb shell dumpsys backup | grep -i -A2 "$PKG"
```
Expected: `backupnow` reports that backup is not allowed or that there is no data for `$PKG`. The package does not appear among eligible packages. If D3's backup service is off and cannot be turned on, mark the case **Blocked (device policy)**. PRV-01 then carries the case.

### PRV-03 · Nothing survives reinstall (RC build)
1. Enter the fixture data.
2. Run `adb shell bmgr backupnow $PKG`.
3. Run `adb uninstall $PKG`, then `bundletool install-apks --apks rc.apks`.
4. Launch the app.

Expected: onboarding shows, Transactions is empty, and no "QA-" text appears anywhere.

**Real device-to-device transfer = accepted residual (DEC-T-121, owner, HO-0150; TEST_STRATEGY §6.1 R-E4).** Google D2D and Samsung Smart Switch with a real second phone are **not** tested and are reported as *Accepted residual*, never as Blocked or Fail. What remains gating: PRV-01 (static `dataExtractionRules` / `fullBackupContent` on the RC AAB), PRV-02 and this case on the emulator, plus the emulator simulation in OPS-005-PLAN §6.4 rev 2 (`bmgr` with the **local transport**, `adb shell bmgr transport com.android.localtransport/.LocalTransport`, then `bmgr backupnow $PKG` and an inspection of `/data/cache/backup` or the transport output: no file of `$PKG` appears). If the local transport is not available on the image, that sub-step is Blocked (not the case).

## S2 — Delete one and delete all leave no files (C5)

Inventory helper (debug build):
```
inv() { adb shell run-as $PKG sh -c 'find . -type f -exec ls -ln {} \;' | awk '{print $5, $NF}' | sort -k2; }
inv > inv0.txt
```
`inv` lists every file in the private data dir: `files`, `databases`, `cache`, `code_cache`, `no_backup` and `shared_prefs`. App-specific external storage is checked separately, because a write there would itself be a defect:
```
adb shell ls -laR /sdcard/Android/data/$PKG 2>&1 | head
```
Expected: the directory does not exist (or `adb shell` gets permission denied on API 33+; then the check uses `run-as $PKG ls /sdcard/Android/data/$PKG`).

### PRV-10 · Delete one transaction
1. Delete "QA-NOTE-2" (`transaction-form-delete` → `dialog-txn-delete-confirm`) and wait 4 s for the Undo snackbar to expire.
2. Run `inv > inv1.txt; diff inv0.txt inv1.txt`.

Expected: no new file remains. The only changes are DB/WAL sizes. In-app search for "QA-NOTE-2" finds nothing. Because the DB is encrypted, a grep of the DB file proves nothing. Instead, the MO debug count hook returns 0 for that row, and `adb shell run-as $PKG sh -c 'cat databases/*' | grep -c QA-NOTE` returns 0 (it must be 0 anyway, since the DB is encrypted; any hit is an **S1** encryption defect).

### PRV-11 · Delete one receipt file
On bill detail: `bill-detail-attachment-delete` → `dialog-attachment-delete-confirm`.

Expected: `diff` shows the attachment file removed. There is no copy left in `cache/` and no thumbnail. Bill detail shows `bill-detail-attachment-none`.

### PRV-12 · Delete one bill
Run TC-SPL-04-05 (`QA/cases/money-split.md` §8) steps 1–5 and 9.

Expected: the attachment is gone and there are no orphan files.

### PRV-13 · Delete all data
1. Export a CSV first (Downloads, via the system picker).
2. Settings → `settings-delete-all` → `dialog-data-delete-step1-confirm` → type the word in `settings-delete-step2-field-word` → `settings-delete-step2-confirm`.
3. Run:
```
inv > inv2.txt; cat inv2.txt
adb shell run-as $PKG ls -la shared_prefs databases files cache no_backup 2>&1
adb logcat -d | grep -E "QA-(NOTE|BILL)" | wc -l
```
Expected:
- The app returns to onboarding.
- **Judged on the release build (HO-0178, DevOps HO-0152).** On a debug build, `app_webview/…` and `shared_prefs/WebViewChromiumPrefs.xml` appear on a fresh install (CookieManager created lazily by RN dev tooling); they are allowed **in debug only** and are listed as such in MO-055's `FRESH_INSTALL_ALLOWLIST`. On the release build, any WebView entry is a **Fail**. On a non-debuggable build, take `inv` with `adb root` (emulator `google_apis`): `adb shell "cd /data/data/$PKG && find . -type f -exec ls -ln {} \\;"`.
- `inv2.txt` contains **only** the files a fresh install creates on first launch. MO-037 must publish that allowlist; until it does, compare with `inv` taken right after a fresh install and onboarding (`inv_fresh.txt`), so `diff inv_fresh.txt inv2.txt` lists only size or time changes.
- No attachment, export temp file, draft or OCR cache is left.
- The DB key is rotated or removed. Verify through the debug hook: the old key alias is gone, and relaunching does **not** show DbKeyMissing.
- Logcat count is 0.
- The CSV in Downloads still exists. This matches the policy: "Deleting data in the app does not delete files you have already exported".

### PRV-14 · Delete all is atomic and survives a kill
1. Turn on the §2.2 failing delete-all debug hook. Expected: `settings-delete-step2-state-error` with retry, and the data is still fully usable (not half-deleted).
2. Turn the hook off. Kill the process during delete 10 times (`adb shell am kill $PKG` right after confirm).
3. Relaunch each time.

Expected: either everything is gone (onboarding) or the delete resumes and completes. A half state, such as an empty DB with attachments still on disk, is **S1**.

## S3 — No network connections besides ML Kit (C1, C2)

### PRV-20 · Cleartext off (static, RC)
```
bundletool dump manifest --bundle $AAB --xpath /manifest/application/@android:usesCleartextTraffic
bundletool dump manifest --bundle $AAB --xpath /manifest/application/@android:networkSecurityConfig
```
Expected: `false`, or the attribute is absent with no network security config that permits cleartext. The source manifest uses the placeholder `${usesCleartextTraffic}`, so this check must run on the **release** AAB, never on source.

### PRV-21 · Bundled ML Kit (corrected C2, REVIEW-ADR-MO-005 §1, HO-0135)
**Rev 2 change.** Google's POM for the bundled `com.google.mlkit:text-recognition:16.0.1` pulls in `com.google.android.gms:play-services-mlkit-text-recognition:19.0.1` (and `-common:19.1.0`) **transitively**. That artifact name therefore appears in every correct bundled build, and the rev 1 rule "no `play-services-mlkit-text-recognition`" gave a false FAIL (MLKIT-HOST-ALLOWLIST §4). C2 now passes only when **all four** hold:

| # | Check | Command | Pass |
|---|---|---|---|
| 1 | Our Gradle file declares only the bundled artifact | `grep -nE "mlkit\|play-services" MOBILE/android/app/build.gradle` and `grep -E "text-recognition-bundled-common" deps.txt` (deps.txt as below) | the only dependency line is `com.google.mlkit:text-recognition:<exact>`; **no** direct `com.google.android.gms:play-services-mlkit-*` line; `text-recognition-bundled-common` present in the release classpath |
| 2 | No on-demand model download | `aapt2 dump xmltree --file AndroidManifest.xml <release apk> \| grep -c com.google.mlkit.vision.DEPENDENCIES` | `0` |
| 3 | Engine and models are inside the app | `unzip -l <release apk> \| grep -E "lib/.*/libmlkit_google_ocr_pipeline.so\|assets/mlkit-google-ocr-models/"` (for an AAB: `bundletool dump` / `unzip -l` of the base module) | the `.so` for every shipped ABI and the `assets/mlkit-google-ocr-models/**` files are present |
| 4 | OCR works offline on a fresh install | uninstall; `adb shell cmd connectivity airplane-mode enable` **before** install and first launch; install; run OCR on the synthetic receipt | text recognized (fixture tokens 6/6); no "model downloading" or network error |

Dependency tree for check 1:
```
cd MOBILE/android && ./gradlew -q :app:dependencies --configuration releaseRuntimeClasspath > deps.txt
grep -E "com.google.mlkit:text-recognition|play-services-mlkit" deps.txt
grep -iE "firebase-(analytics|crashlytics|messaging)|play-services-ads|sentry|appsflyer|adjust|facebook|amplitude|segment|okhttp" deps.txt
```
- Seeing `play-services-mlkit-text-recognition` **under** `com.google.mlkit:text-recognition` in the tree is expected and is **not** a failure. It is a FAIL only if `build.gradle` declares it directly, or if check 2, 3 or 4 fails. Then policy §3, `privacy.mlkit.note` and Data safety must add "a device identifier" before shipping (REVIEW-privacy-policy C2).
- The second grep shows only `okhttp` pulled in by React Native core, if any. Any analytics, ads or crash SDK is a FAIL.

**Check 4 needs an OCR entry point in the release build.** Until MO-031 ships the receipt screen, the release build has none (the `ltdebug://` harness exists only in debug). Meanwhile, check 4 runs on a fresh **debug** install (same dependency set and same assets). The release-build run becomes mandatory at G5. Evidence for 2026-11-23 is in [`../reports/2026-11-23-intake-corpus.md`](../reports/2026-11-23-intake-corpus.md) §5.

### PRV-22 · Traffic capture during all journeys (RC build on D3)
1. Get the app's uid with `adb shell pm list packages -U $PKG`.
2. In PCAPdroid, choose target app = `$PKG`, dump mode = none, and export connections as CSV.
3. Start the capture and run J1–J5. Then run OCR on 3 receipts (camera + picker + PDF), CSV and JSON export with share, Delete all, and app kill/restart.
4. Stop the capture and export the CSV.
5. Cross-check: `adb shell dumpsys netstats detail | grep -A4 "uid=<UID>"`. The byte counts must be consistent with the capture.

Expected: every destination host is an **Expected** row of [`INFRA/security/MLKIT-HOST-ALLOWLIST.md`](../../INFRA/security/MLKIT-HOST-ALLOWLIST.md) §2 (today `firebaselogging.googleapis.com` and the fallback `firebaselogging-pa.googleapis.com`), and the rules of its §1 apply: **exact hostnames, no wildcards**; app UID only; a "to confirm" row (`firebaseinstallations`, `firebaseremoteconfig`) counts as a FAIL until DevOps-Sec promotes it; port 443 TLS only (UDP only for DNS on 53; QUIC to an allowed host is recorded as a finding); a redirect target is a new host. Record DNS name and TLS SNI per host and the build SHA-256. Any §3 host (system/GMS) seen under **our** UID is a FAIL. In particular:
- No connection is opened during J1–J5 before the first OCR (allowlist rule 5: QA records an allowlisted host before the first OCR as a FAIL; DevOps-Sec classifies it).
- No request body contains marker strings. Check this with a decrypting proxy only on an emulator with a user CA (D2, debug build). D3 is checked by hostnames only.

### PRV-23 · Everything works offline
Put D3 in airplane mode (`adb shell cmd connectivity airplane-mode enable`) and repeat PRV-22 step 3.

Expected: all journeys pass, including OCR with the bundled model. There is no network error state (F-10 absence check).

### PRV-24 · No user data in logs or notifications
Run `adb logcat -d -b all > log.txt` after PRV-22, then:
```
grep -cE "QA-(NOTE|BILL)|Rp ?[0-9]|IDR [0-9]|[0-9]{6,}" log.txt
adb shell dumpsys notification --noredact | grep -A5 $PKG
```
Expected: 0 hits for markers or amounts (review any number hits by hand), and no notifications from the app.

### PRV-25 · No SQLite extension loading (HO-0135)
```
grep -rnE "loadExtension|load_extension" MOBILE/src | wc -l                         # app code
unzip -o -q <release apk> 'lib/arm64-v8a/libop-sqlite.so' -d /tmp/x && strings /tmp/x/lib/arm64-v8a/libop-sqlite.so | grep -xE "load_extension"   # native library
```
**Verdict rule (HO-0178, DevOps ruling on D-3):** PRV-25 = **Pass** when the source grep is `0`. The native capability (op-sqlite enabling `load_extension` on each connection) is **residual D-3, Low** (REVIEW-cycle5 §2.3: `SQLITE_DIRECTONLY`, only constant or bound SQL) and is reported as a residual next to the verdict, **not** as a Fail. It reopens as a Fail if any dynamic SQL string reaches `execute` (see `sqlSafety.test.ts`) or DevOps lifts the residual.

Background (rev 2): the source grep must be `0`. **That grep alone is not enough.** op-sqlite 19.0.5 calls `sqlite3_enable_load_extension(db, 1)` on every connection it opens, unless it is built with `OP_SQLITE_USE_PHONE_VERSION` (`cpp/OPBridge.cpp`). That call also turns on the SQL function `load_extension()`, which a SQL-injection bug could reach. So the native check must show either that `SQLITE_OMIT_LOAD_EXTENSION` is in the build flags (the string `load_extension` is then absent from the `.so`), or that the app turns extension loading off after opening the DB. DevOps-Sec decides which (finding QA-F-01, 2026-11-23).

## S4 — No dangerous permission (C4)

### PRV-30 · Requested permissions (static, RC)
```
bundletool dump manifest --bundle $AAB --xpath /manifest/uses-permission/@android:name
```
Expected: the list contains `android.permission.INTERNET` and only normal-level permissions that ML Kit or RN declare (e.g. `ACCESS_NETWORK_STATE`). Record every one. It must **not** contain `CAMERA`, `com.google.android.gms.permission.AD_ID`, `ACCESS_*_LOCATION`, `READ_CONTACTS`, `RECORD_AUDIO`, `READ_MEDIA_*`, `READ/WRITE_EXTERNAL_STORAGE`, `POST_NOTIFICATIONS` or `SYSTEM_ALERT_WINDOW`.

### PRV-31 · Requested ∩ dangerous = ∅ (on D3, RC installed)
```
adb shell pm list permissions -g -d | grep '^  permission:' | sed 's/^  permission://' | sort -u > dangerous.txt
adb shell dumpsys package $PKG | sed -n '/requested permissions:/,/install permissions:/p' | grep -oE '[a-zA-Z0-9_.]+\.permission\.[A-Z_]+' | sort -u > requested.txt
comm -12 requested.txt dangerous.txt
adb shell dumpsys package $PKG | grep -A20 "runtime permissions:"
```
Expected: `comm` prints nothing, there is no runtime permission section (or it is empty), and App info → Permissions shows "No permissions requested".

### PRV-32 · Camera works through the intent without CAMERA permission
Tap `receipt-source-camera`.

Expected: the system camera app opens with no runtime permission dialog. The photo comes back and the working copy is stored (TC-RCP-01-06). Picking an image (`receipt-source-image`) opens the Photo Picker with no storage permission dialog.

## Reporting

Results go into `QA/reports/<date>-g5-privacy.md` with the exact commands and output listed above, the tool versions, the RC commit, and the D3 build fingerprint (`adb shell getprop ro.build.fingerprint`). Each case is Pass, Fail or Blocked (with the reason). Any failure in PRV-01, PRV-1x, PRV-2x or PRV-3x blocks G5.
