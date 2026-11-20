# OPS-005 plan: network and privacy evidence for the first release build

- **Task:** OPS-005 (prep only, **nothing has been run yet**) · **Owner:** lt-devops-security · **Date:** 2026-11-20
- **Proves:** conditions C1–C5 of `INFRA/security/REVIEW-privacy-policy.md` §4, plus THREAT_MODEL §6 items 2–4. They **block the first upload to any Play track** (HO-0104).
- **Device:** D3 = Samsung SM-S928B (Galaxy S24 Ultra), API 37, no root. It is in use by MO-010 now. Start only after MO confirms it is free (§0.4).
- **Package:** `com.lord.expenseTracker`.

## 0. Preconditions

1. **Build under test.** Use the `aab-vX.Y.Z-rc.N` artifact from a `release.yml` run, from a commit that includes MO-030 (ML Kit) and MO-037 (backup rules and Delete all). Record `shasum -a 256 app-release.aab` and the run URL. Run every static step on this exact file.
2. **Why it is not the Play install.** Until C1–C5 pass, nothing may go to Play. So the device gets APKs that `bundletool` derives from the CI AAB. Those APKs are signed with the local debug keystore. The manifest, code and `debuggable=false` are unchanged; only the signer differs, which has no effect on network or backup behaviour. **Confirmation run:** after the first internal-track install, repeat §3 (capture) and §6.2 (`bmgr`) once on the Play-delivered build, which is signed with the app signing key.
3. **Host tools:** `adb`, `bundletool` (≥ 1.17), `aapt2` and `apkanalyzer` (Android SDK build-tools / cmdline-tools), `tshark` (Wireshark CLI), `exiftool`, JDK 17.
4. **Device sharing.**
   - Installing a differently signed build requires `adb uninstall com.lord.expenseTracker`, which wipes MO-010's test data. Agree on a slot with lt-mobile-engineer first.
   - D3 is a real phone that may hold personal data. Therefore:
     - capture **only** our app (PCAPdroid app filter);
     - run `bmgr` **only** with our package name;
     - restore the backup transport and settings at the end (§6.3 step 8).
5. **Test data.** Use synthetic data only, with canaries that can be searched for:
   - person `Zqxcanary Person`;
   - merchant `CANARYMART`;
   - amounts `98765.43` and `12345.67`;
   - note `canary-note-7731`;
   - three receipt fixtures (a JPEG, the D3 200 MP JPEG, a PDF) that show `CANARYMART`.
6. **Evidence storage.** Keep raw `.pcap`, logcat and APK files **outside the repo**, for example in `~/ops005-evidence/<date>/`. Commit only the summary (host list, byte counts, command outputs with no personal data, and the SHA-256 of each raw file) to `INFRA/security/OPS-005-RESULTS.md`. A pcap holds device IPs and DNS data, so it never goes into git.

## 1. Install the build

```sh
AAB=~/ops005-evidence/app-release.aab
shasum -a 256 "$AAB"
bundletool build-apks --bundle="$AAB" --output=ops005.apks --connected-device   # signs with ~/.android/debug.keystore
bundletool build-apks --bundle="$AAB" --output=universal.apks --mode=universal && unzip -o universal.apks universal.apk
adb uninstall com.lord.expenseTracker            # only after MO-010 agrees (§0.4)
bundletool install-apks --apks=ops005.apks
adb shell dumpsys package com.lord.expenseTracker | grep -E 'versionCode|versionName|pkgFlags|flags='
adb shell run-as com.lord.expenseTracker id      # expect: "package not debuggable"
UID_APP=$(adb shell cmd package list packages -U com.lord.expenseTracker | sed 's/.*uid://')
```
Pass: the flags have no `DEBUGGABLE`, `run-as` is refused, and `versionCode` matches the rc tag.

## 2. Merged manifest (C3, C4; also feeds C1)

Static, from the AAB (authoritative):
```sh
bundletool dump manifest --bundle="$AAB" > manifest.xml
for x in uses-permission/@android:name application/@android:allowBackup application/@android:dataExtractionRules \
         application/@android:fullBackupContent application/@android:usesCleartextTraffic \
         application/@android:networkSecurityConfig application/@android:debuggable; do
  echo "== $x"; bundletool dump manifest --bundle="$AAB" --xpath "/manifest/$x"; done
grep -nE 'android:exported="true"|<intent-filter|<data |android:scheme' manifest.xml
```
Merge blame (shows which library added each entry), from the same commit's Gradle build:
```sh
find MOBILE/android/app/build -path '*release*' -name 'manifest-merger*report.txt'
```
On the device (cross-check that the installed APK matches the AAB):
```sh
adb shell dumpsys package com.lord.expenseTracker | sed -n '/requested permissions:/,/runtime permissions:/p'
apkanalyzer manifest permissions universal.apk                  # must equal the uses-permission list from the AAB
```
Pass:
- Permissions are only `INTERNET` and any normal ones an ADR names. There is **no** `CAMERA`, `com.google.android.gms.permission.AD_ID`, location, contacts, microphone, `READ_MEDIA_*` or `READ_EXTERNAL_STORAGE` (C4).
- `allowBackup="false"`, and `dataExtractionRules` and `fullBackupContent` both point to XML resources (checked in §6.1).
- `debuggable` is absent or false.
- `usesCleartextTraffic` is false or absent (targetSdk 36 defaults to no cleartext).
- Exported components are only the launcher activity and the share-in intake (`ACTION_SEND`/`VIEW`). There are no `http(s)` deep links (T5), and the FileProvider is `exported="false"`.

## 3. Network capture without root (C1)

### 3.1 Tool choice and limits

| Tool | Works on a release build? | What it shows | Limit |
|---|---|---|---|
| **PCAPdroid** (open source, uses the `VpnService` API; install from F-Droid or Play; the owner installs it) | **Yes**, and it can filter to one app | Every connection from our UID: DNS name, TLS SNI, IP, port, bytes, timing. It can export a `.pcap` | **No payload.** The release build does not trust user CAs, so TLS stays encrypted. Traffic that Google Play services sends *on our behalf* runs under the GMS UID and does not appear. This matters only for the thin ML Kit variant, which C2 rules out with the bundled-model checks in §4 (APK assets + S7 airplane-mode OCR). Only one VPN can run at a time. **Primary tool.** |
| `adb shell dumpsys netstats detail` | **Yes**, no install needed | Bytes and packets per UID and interface, in time buckets | No hosts. Bucket granularity is coarse, so compare snapshots taken before and after each step. **Cross-check for volume.** |
| Android Studio Network Inspector | **No**: it needs `debuggable=true` and only hooks OkHttp/HttpURLConnection | — | Not used for evidence |
| `tcpdump` on the device, or mitmproxy | No: needs root, or a user-CA trust that release does not have | — | Not used |

Payload-level proof that no C1 data is sent is **not** required for C1. It rests on three things: the vendor disclosure (bundled ML Kit sends diagnostics, not images or text), the upload volume (§3.4) and the static dependency tree (§4). If Release ever needs payload evidence, a separate, never-shipped `releaseInspect` build type that trusts user CAs would be needed. That build needs an MO change and a DevOps review, and is out of scope here.

### 3.2 Device setup (record each setting, revert in §8)

1. Settings › Connections › More connection settings › **Private DNS › Off**, so that DNS queries are visible.
2. Turn off any other VPN, including Samsung "Secure Wi-Fi" and any Always-on VPN.
3. PCAPdroid:
   - **Target apps:** Split Bill (`com.lord.expenseTracker`) only;
   - **Dump mode:** PCAP file;
   - **TLS decryption:** off;
   - **Block QUIC:** on, so all traffic is TCP/TLS with a readable SNI.
   - Start the capture.
4. `adb logcat -c`, then start `adb logcat -v threadtime > ~/ops005-evidence/logcat.txt &`.
5. Netstats snapshot N0: `adb shell dumpsys netstats detail | grep -A4 "uid=$UID_APP" > n0.txt`.

### 3.3 Scripted session (about 30 minutes; write down the wall-clock time at each step)

| Step | Action | Expected network |
|---|---|---|
| S0 | First launch, onboarding as a guest, then 5 minutes idle | **None.** If ML Kit init calls out, record it; it must be a Google host |
| S1 | Add 5 expenses and 1 bill with 3 participants, using the canaries | None |
| S2 | OCR ×3: camera intent (photo of the CANARYMART receipt), Photo Picker (the 200 MP JPEG), share-in PDF from Files | Only ML Kit diagnostics hosts, small upload |
| S3 | Export CSV through SAF to Files, JSON through the share sheet to Files | None |
| S4 | Delete one receipt, then Settings › Delete all data | None |
| S5 | Screen off, 10 minutes idle | Only batched ML Kit diagnostics, if any |
| S6 | Force-stop, relaunch, onboarding again | Same as S0 |
| S7 | **Airplane mode on**, run OCR on the JPEG fixture | OCR still works (bundled model, C2) |

Stop the capture, export the `.pcap`, stop logcat, and take netstats snapshot N1. For volume per step, run S2 separately with snapshots taken before and after it.

### 3.4 Analysis on the host

```sh
P=~/ops005-evidence/capture.pcap
tshark -r "$P" -Y 'dns.flags.response==0' -T fields -e frame.time -e dns.qry.name | sort -u -k2
tshark -r "$P" -Y 'tls.handshake.type==1' -T fields -e frame.time -e ip.dst -e tls.handshake.extensions_server_name
tshark -r "$P" -q -z conv,tcp            # bytes per connection, A->B is upload
tshark -r "$P" -q -z conv,udp            # expect only DNS (53)
strings -n 6 "$P" | grep -E 'CANARY|Zqxcanary|98765|12345\.67|canary-note' ; echo "exit=$? (1 = none found)"
grep -E 'CANARY|Zqxcanary|98765|12345\.67|canary-note' ~/ops005-evidence/logcat.txt ; echo "exit=$?"
```
Pass for C1:
- Every DNS name and SNI belongs to Google (`*.googleapis.com`, `*.google.com`, `*.gstatic.com`), and each appears only around S0/S2/S5.
- No other host.
- The upload during S2 is **< 50 KB per OCR**. A working copy is 2–6 MB, so this shows the image is not uploaded.
- Canaries do not appear in the pcap, which would mean cleartext, or in logcat (THREAT_MODEL §6 item 4).
- The netstats N1 − N0 total for our UID roughly matches the pcap total.

## 4. ML Kit endpoints and variant (C1, C2)

1. **Dependency tree (static):**
   ```sh
   cd MOBILE/android && ./gradlew :app:dependencies --configuration releaseRuntimeClasspath > ~/ops005-evidence/deps.txt
   grep -nE 'com\.google\.mlkit:text-recognition|play-services-mlkit|firebase|crashlytics|analytics|play-services-ads|measurement|sentry|bugsnag|appcenter' ~/ops005-evidence/deps.txt
   grep -nE 'play-services-mlkit' MOBILE/android/app/build.gradle ; echo "exit=$? (1 = not declared by us)"
   ```
   Pass:
   - `com.google.mlkit:text-recognition` and `com.google.mlkit:text-recognition-bundled-common` are present (C2).
   - `com.google.android.gms:play-services-mlkit-text-recognition` (+ `-common`) **may appear transitively**: the bundled `text-recognition:16.0.1` POM declares it as a compile dependency (checked 2026-11-20, see `MLKIT-HOST-ALLOWLIST.md` §4). It is a FAIL only if our own `build.gradle` declares it, or if `text-recognition-bundled-common` is missing. The runtime proof of C2 is step 2 + S7, not its absence from the tree.
   - No Crashlytics, Analytics/measurement, ads, Sentry, Bugsnag or App Center.
   - ML Kit's own transitive internals (`com.google.android.datatransport:*` and small `com.google.firebase:firebase-components` / `firebase-encoders*` libraries) are expected. They are not a Firebase SDK integration: they carry the ML Kit diagnostics. List them in the results so that nobody flags them later.
2. **Bundled model in the APK:** `unzip -l universal.apk | grep -iE 'mlkit|ocr'` shows the bundled OCR native library and model assets. S7 (OCR works in airplane mode on a fresh install) confirms it at runtime: the thin variant would have to download the model through Play services.
3. **Observed endpoints:** take the host list from §3.4 and attribute each host to ML Kit by timing (S2/S5) and by the dependency tree. Expected and to-confirm hosts are listed in `MLKIT-HOST-ALLOWLIST.md` (HO-0108); **record what is observed; do not assume**, then update that file's status column. Release copies the exact list into `RELEASE/play/DATA_SAFETY.md` §4.
4. **Hard-coded URLs (cross-check only):** `unzip -p universal.apk 'classes*.dex' | strings -n 8 | grep -Eo 'https?://[A-Za-z0-9._/-]+' | sort -u`. Limit: R8 and the datatransport library encode or obfuscate some endpoints, so this list is incomplete and only flags surprises (third-party hosts).

## 5. No cleartext (C1)

1. Static: from §2, `usesCleartextTraffic` is false or absent. If `networkSecurityConfig` is set, dump it:
   ```sh
   aapt2 dump resources universal.apk | grep -i network_security      # resolve the (possibly shrunk) path
   aapt2 dump xmltree --file res/xml/<name>.xml universal.apk
   ```
   Pass: `base-config cleartextTrafficPermitted="false"`, no `domain-config` that permits cleartext, no `<certificates src="user"/>`, and no `<debug-overrides>`. Also check that the release bundle contains no dev-server host such as `10.0.2.2` or `localhost:8081`: `unzip -p universal.apk 'classes*.dex' assets/index.android.bundle | strings | grep -E '10\.0\.2\.2|localhost:8081'` should find nothing.
2. Runtime: `tshark -r "$P" -Y 'http || tcp.port==80' | wc -l` gives **0**. `tshark -r "$P" -Y 'tcp.len>0 && !tls && !(tcp.port==53)' | wc -l` gives **0**. The `strings` canary search in §3.4 finds nothing.

## 6. Backup and device transfer (C3)

### 6.1 Rules XML (static)
```sh
aapt2 dump resources universal.apk | grep -iE 'data_extraction|backup'
aapt2 dump xmltree --file res/xml/<data_extraction_rules>.xml universal.apk
aapt2 dump xmltree --file res/xml/<full_backup_content>.xml universal.apk
```
Pass:
- Both `<cloud-backup>` and `<device-transfer>` exclude every domain: `root`, `file`, `database`, `sharedpref`, `external`, `device_root`, `device_file`, `device_database`, `device_sharedpref`.
- There is **no `<cross-platform-transfer>`** element (Android 16 QPR2+).
- The full-backup-content file excludes every domain as well (API ≤ 30).
- Reason this matters: from Android 12, `allowBackup="false"` **no longer stops device-to-device transfer**; only these rules do.

### 6.2 `bmgr` on the release build (load the S1 data first)
```sh
adb shell bmgr enabled                         # record; if disabled, note it and do NOT enable on the owner's phone without asking
adb shell bmgr list transports                 # record which transport is active (*)
adb shell bmgr backupnow com.lord.expenseTracker
adb shell dumpsys backup | grep -n -i expensetracker
adb backup -f ~/ops005-evidence/ops005.ab -noapk com.lord.expenseTracker ; ls -l ~/ops005-evidence/ops005.ab
```
Pass:
- `backupnow` reports that backup is not allowed, or that there is no data, for our package. Record the exact text.
- `dumpsys backup` shows no stored set for our package.
- The `.ab` file is header-only (well under 1 KB) or the command is refused (`adb backup` is deprecated on API 37).

### 6.3 Device-transfer simulation (Android "Test backup and restore": local transport)
Only if `bmgr list transports` lists `com.android.localtransport/.LocalTransport`. If it does not (some Samsung builds), skip to §6.4.
1. `adb shell settings get secure backup_local_transport_parameters` — record the original value.
2. `adb shell bmgr transport com.android.localtransport/.LocalTransport`
3. `adb shell settings put secure backup_local_transport_parameters 'is_device_transfer=true'`
4. `adb shell bmgr backupnow com.lord.expenseTracker` — record the output.
5. `adb shell pm clear com.lord.expenseTracker` (this wipes the app data and its Keystore keys), then `adb shell bmgr restore com.lord.expenseTracker`.
6. Launch the app. **Pass:** onboarding appears with no data, and **not** the "database present, key missing" screen. That screen would mean the DB came back without its key, which is a C3 failure.
7. Repeat steps 3–6 with `'is_encrypted=true'` (cloud backup with end-to-end encryption) and with an empty value (plain cloud).
8. Restore the device: `adb shell bmgr transport <the original transport from §6.2>`, then `adb shell settings delete secure backup_local_transport_parameters` (or put back the value from step 1).

### 6.4 Real device-to-device transfer (owner, needs a second phone)
This needs a second Android 12+ phone that can be factory-reset. Do it after the build is on the internal track, so the target phone can install the app from Play during setup. On the target phone, in the setup wizard, choose **Copy apps & data** (cable or wireless) from D3, or use Samsung Smart Switch. Then open Split Bill on the target. **Pass:** onboarding appears, with no data and no key-missing screen. This becomes a HUM task when scheduled.

## 7. No files left after delete (C5)

The release build is not debuggable and the device is not rooted, so the app's private directory cannot be listed. Three layers cover it:

1. **Release build, coarse (sizes).** Use Settings › Apps › Split Bill › Storage; opening this page refreshes the numbers. Optionally cross-check with `adb shell dumpsys diskstats | grep -A3 -i expensetracker` (this may be cached). Record "Data" and "Cache" at four points:
   - B0: after the first launch and onboarding;
   - B1: after S1 + S2 (3 receipts);
   - B2: after deleting one receipt;
   - B3: after Delete all data.

   Pass: B2 is lower than B1 by about one working copy. B3 is within ~100 KB of B0, and Cache is ~0.
2. **Release build, shared storage** (the `adb shell` user can read these):
   ```sh
   adb shell ls -laR /sdcard/Android/data/com.lord.expenseTracker /sdcard/Android/media/com.lord.expenseTracker
   adb shell content query --uri content://media/external/file --projection _id:_display_name:relative_path:owner_package_name \
     --where "owner_package_name='com.lord.expenseTracker'"
   ```
   Pass:
   - Both directories are missing or empty.
   - MediaStore has no rows owned by our app other than the two files the user exported in S3, which are the user's files (T8).
   - No receipt copy appears in Pictures or DCIM from our app. A gallery copy saved by the OEM camera app is expected and disclosed (`receipt.camera.galleryNote`).
3. **Exact file list on a debuggable build of the same commit** (MO provides it; this is the only way to list files without root):
   ```sh
   adb shell run-as com.lord.expenseTracker sh -c 'find . -type f -exec ls -ln {} \;' > files-<point>.txt
   ```
   Take the list at B1, B2 and B3, and also right after a camera capture.

   Pass:
   - After deleting one receipt: only that receipt's UUID file is gone from `files/`.
   - After Delete all data: no `databases/*` (including `-wal`, `-shm` and `-journal`), no `files/` attachments, an empty `cache/`, and no export staging.
   - Only files the app recreates at launch remain; list them, and ignore dev-only files.
   - After a camera capture: no full-size JPEG remains in `cache/` (ST-RCP-01 AC6).
   - Keystore aliases cannot be seen from the shell. MO-037's instrumented test must show that `AndroidKeyStore.aliases()` contains none of the app's aliases after Delete all. On the release build, the app must show onboarding after Delete all, never the key-missing screen.

## 8. Wrap-up and pass table

Revert the device: Private DNS back to its original value, PCAPdroid stopped (uninstall it if the owner prefers), the backup transport and settings restored (§6.3 step 8), and the test app uninstalled or handed back to MO.

| Condition | Evidence | Section |
|---|---|---|
| C1 network only to ML Kit, no cleartext | Host list, per-step upload volume, canary search, NSC and manifest | §3, §4, §5 |
| C2 bundled ML Kit | Dependency tree, APK contents, airplane-mode OCR | §4 |
| C3 backup and transfer off | Rules XML, `bmgr` output, local-transport simulation, real D2D | §6 |
| C4 no CAMERA, AD_ID or dangerous permissions | Manifest from the AAB and from the device | §2 |
| C5 delete leaves nothing | Storage sizes, shared storage, debug file list, MO-037 Keystore test | §7 |

Results go to `INFRA/security/OPS-005-RESULTS.md`, with PASS or FAIL per row. A FAIL on C1–C4 means updating the policy and Data safety (or fixing the build) before any upload.
