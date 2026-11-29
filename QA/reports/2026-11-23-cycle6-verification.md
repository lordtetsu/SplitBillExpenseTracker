# Cycle 6 verification — D-1, PER-02/04/07, PRV-13/14, HO-0176, orphan file (QA)

**Date:** 2026-11-23 · **Tester:** lt-qa-engineer · **Scope:** HO-0182, HO-0181, HO-0153, HO-0176, HO-0162, HO-0178, HO-0150, HO-0171 · **Devices:** emulators only (DEC-T-107).
This run continues an earlier cycle-6 QA run that stopped because of an API network error, not a test failure. Every verdict below comes from a re-run on **HEAD `470212d`**. The earlier run's results on `02b5d2e` are mentioned only as extra context.

## 0. Environment and builds

| Item | Value |
|---|---|
| Source | `team/v1.0` HEAD `470212d06af5…` (includes MO-059 m004/m005, MO-014, MO-013). Built from a `git archive 470212d MOBILE` copy in the QA scratchpad. Nothing under `MOBILE/` was written |
| Debug APK | `./gradlew assembleDebug` (JDK 17 Zulu, Gradle 9.4.1). Dev JS bundle injected and re-signed with `debug.keystore` (same method as the intake-corpus report §1): `npx react-native bundle --dev true …` → `zip assets/index.android.bundle` → `zipalign -p 4` → `apksigner sign` → `apksigner verify`: VERIFIED. sha256 `46ce4b899a327683…` |
| Release APK | `./gradlew assembleRelease`, `enableProguardInReleaseBuilds = true` (`:app:minifyReleaseWithR8` ran), signed with a **scratch RSA-2048 keystore created in the scratchpad and deleted right after the build** (`ls *.jks` → no such file). sha256 `851a9e641426146c…`. Not debuggable (`pkgFlags=[ HAS_CODE ALLOW_CLEAR_USER_DATA ]`) |
| D1 | `lt-api37`, emulator-5554, `google/sdk_gphone64_arm64/emu64a:17/CE2A.260420.051.A3/16571990:userdebug/dev-keys` |
| D5 | `lt-api24`, emulator-5560, Android 7.0 (API 24) |
| D5b | `lt-api25`, emulator-5562, Android 7.1.1 (API 25), `google/sdk_google_phone_arm64/generic_arm64:7.1.1/NYC/8695018:userdebug/test-keys`. Started for this run and stopped afterwards, as was 5560 |
| Tools | Node 22.23.3 for Jest (`node:sqlite` needs ≥ 22.13), emulator 37.3.10.0, build-tools 36 |

Raw outputs are in the QA scratchpad (`qa6/h-*.txt`) and are not committed. The relevant lines are pasted below.

## 1. D-1 / ST-RCP-02 AC3 (HO-0182, HO-0170, HO-0178) — **CLOSED**

Fixtures: the cycle-5 corpus (`encrypted.pdf`, `truncated50.pdf`, `two-pages.pdf`) plus **6 extra** malformed PDFs from `QA/tools/intake/gen-malformed-pdfs.py` (`qa-enc-rc4-128`, `qa-bad-xref`, `qa-header-only`, `qa-random`, `qa-trunc70`, `qa-zero-pages`), with `qa-valid-2p.pdf` and `two-pages.pdf` as the valid files.
Command (API 24; API 25 adds `TAPS=1`):
```
QA/tools/intake/pdf-rounds.sh emulator-5560 10 pdf/qa-valid-2p.pdf,pdf/two-pages.pdf pdf/encrypted.pdf pdf/truncated50.pdf \
  pdf/qa-enc-rc4-128.pdf pdf/qa-bad-xref.pdf pdf/qa-header-only.pdf pdf/qa-random.pdf pdf/qa-trunc70.pdf pdf/qa-zero-pages.pdf
```
On D1, the same 10-round alternation runs through `pickq.sh` with `ACT=pdf`, because the picker accepts taps there.

**API 24 (D5), HEAD debug.** The `ActivityManager` start/died lines for the `:pdf` probe process are stripped here. The probe process starts for each bad file and dies when the check ends, which is the design.
```
device emulator-5560 sdk 24 start app pid 16499
round 1 bad  encrypted.pdf: 'pdf', 'ENCRYPTED', ''   app=16499
round 1 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 2 bad  truncated50.pdf: 'pdf', 'CORRUPT', ''    app=16499
round 2 good two-pages.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 3 bad  qa-enc-rc4-128.pdf: 'pdf', 'ENCRYPTED', ''    app=16499
round 3 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 4 bad  qa-bad-xref.pdf: 'pdf', 'CORRUPT', ''   app=16499
round 4 good two-pages.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 5 bad  qa-header-only.pdf: 'pdf', 'CORRUPT', ''    app=16499
round 5 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 6 bad  qa-random.pdf: 'pdf', 'UNSUPPORTED', ''   app=16499
round 6 good two-pages.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'   app=16499
round 7 bad  qa-trunc70.pdf: 'pdf', 'CORRUPT', ''    app=16499
round 7 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 8 bad  qa-zero-pages.pdf: 'pdf', 'CORRUPT', ''    app=16499
round 8 good two-pages.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 9 bad  encrypted.pdf: 'pdf', 'ENCRYPTED', ''    app=16499
round 9 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
round 10 bad  truncated50.pdf: 'pdf', 'CORRUPT', ''   app=16499
round 10 good two-pages.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'    app=16499
cache:
tombstone before=4 after=4
0            # adb logcat -d -b crash | grep -c -E "Fatal signal|FATAL"
```
**API 25 (D5b), HEAD debug:** the same 20 picks in the same order, with the same codes. App pid **3594** throughout, `cache:` empty, `tombstone before=2 after=2`, crash buffer `0`. Each valid pick returned `'pdf', 'OK', 'pages 2'` with both pages OK (full output in `qa6/h-d25-rounds.txt`).
**API 37 (D1), HEAD debug:** 20/20 picks give the same codes, `pid before=31821 after=31821` on every pick, `tombstone before=2 after=2` (the two older entries are from 2026-11-21, `system_app_native_crash`, not ours), crash buffer `0`. There is no `:pdf` process on API ≥ 26 (the probe is gated by `Build.VERSION.SDK_INT < 26`, `ReceiptIntake.kt:250`), so that path is unchanged.

| Pass rule (HO-0170 / HO-0178) | API 24 | API 25 | API 37 |
|---|---|---|---|
| 8/8 bad files give their own code | Pass | Pass | Pass |
| Valid file right after a bad one renders 2/2 pages, 10/10 | Pass | Pass | Pass |
| encrypted → valid ≥ 3/3 (rounds 1, 3, 9) | 3/3 | 3/3 | 3/3 |
| truncated → valid ≥ 3/3 (rounds 2, 7, 10) | 3/3 | 3/3 | 3/3 |
| Same app pid all run | 16499 | 3594 | 31821 |
| New dropbox TOMBSTONE / native_crash | 0 | 0 | 0 |
| `Fatal signal` / `FATAL` in the crash buffer | 0 | 0 | 0 |
| `cache/` empty after the run | yes | yes | (not printed by the D1 driver) |

Negative control, from the interrupted run on the same D5b AVD at 20:45: the build without the `:pdf` probe (no `Start proc …:pdf` line) crashed on **encrypted → valid** and on **trunc70 → valid**, 2/2, with `SIGSEGV … /system/lib64/libpdfium.so (_ZN9CPDF_PageD2Ev+32) … FPDF_ClosePage` and two new `SYSTEM_TOMBSTONE` entries. So the row reproduces D-1. That run did not record the exact build hash.

**Verdict: D-1 CLOSED.** ST-RCP-02 AC3 passes on API 24, 25 and 37 at `470212d`, and the PDF fallback (hide PDF on API 24–25) is not needed.

## 2. PER-02 — kill -9 in the middle of a unit of work ×20 (HO-0181) — **PASS**

Driver: `QA/tools/persistence/per02-kill-uow.sh <serial> 20` (200 ms of latency before every statement, `ltdebug://db/roundtrip`, kill -9 at a random 2.6–9.0 s, relaunch, recount, invariants: `bill_participant = 2·rev`, `bill_item = rev`, `bill_item_share = 2·rev`, `bill ≤ rev ≤ 2·bill`, `payment_event ≤ bill`, no count decreases).

D5 (API 24), HEAD debug, excerpt:
```
start: person=0 txn=0 bill=0 bill_revision=0 bill_participant=0 bill_item=0 bill_item_share=0 payment_event=0 bill_draft=0
it 2 kill@+3.18s pid 18710 passedBeforeKill=[person,transaction] wal=350232B relaunch='[launch] db', 'OK' -> person=3 txn=2 bill=1 bill_revision=1 bill_participant=2 bill_item=1 bill_item_share=2 payment_event=0 bill_draft=0 :: PASS
it 6 kill@+4.88s pid 19250 passedBeforeKill=[person,transaction] wal=572712B relaunch='[launch] db', 'OK' -> person=7 txn=6 bill=3 bill_revision=3 bill_participant=6 bill_item=3 bill_item_share=6 payment_event=0 bill_draft=0 :: PASS
it 15 kill@+7.86s pid 20462 passedBeforeKill=[person,transaction,bill+items+participants+shares] wal=1384352B relaunch='[launch] db', 'OK' -> person=16 txn=15 bill=11 bill_revision=12 bill_participant=24 bill_item=12 bill_item_share=24 payment_event=0 bill_draft=0 :: PASS
it 20 kill@+6.96s pid 21130 passedBeforeKill=[person,transaction,bill+items+participants+shares] wal=1862272B relaunch='[launch] db', 'OK' -> person=21 txn=20 bill=15 bill_revision=17 bill_participant=34 bill_item=17 bill_item_share=34 payment_event=0 bill_draft=0 :: PASS
PER-02 20/20 PASS
```
D1 (API 37), HEAD debug: `PER-02 20/20 PASS`. Final state: `bill=6 bill_revision=7 bill_participant=14 bill_item=7 bill_item_share=14`, and every relaunch logged `'[launch] db', 'OK'`.

Where the kills landed:
- On D5, the bill count did not change in iterations 2, 3, 5, 13 and 19. Those kills hit the bill-create unit, and it rolled back with no orphan participant, item or share rows.
- In the iterations where `bill_revision = bill` held after a bill was committed, the kill hit the `addRevision` unit, and it also rolled back.
- `payment_event` stayed at 0 on HEAD. The payment unit runs after about 9 s, outside the kill window. The payment and delete-all units are still not covered: the timed window cannot reach them, and the statement-exact hook in persistence.md PER-02 is still open with MO.

The earlier run on `02b5d2e` (D1) also passed 20/20.

## 3. PER-04 — R8 release opens the DB, and a transaction survives a relaunch — **PASS** (D5b)

R8 release of `470212d` on API 25 (`adb root`, google_apis):
```
Status: ok / TotalTime: 156                       # cold launch, no FATAL
dd if=…/databases/ledger.db bs=16 count=1 | xxd  → 4cf2 3600 8301 0da3 a05c 5e6b a55a 7065   (not "SQLite format 3")
onboard (BRL) → Add expense: amount 1234.56, category "QAFood" (no categories exist on a fresh install; added inline) → Save
Home: "BRL -1,234.56" net, "BRL 1,234.56" spending
am force-stop; am start -W → TotalTime: 307
Home after relaunch: home-recent-row-0 "YQAFood" "BRL -1,234.56" "Nov 23, 2026"; spending "BRL 1,234.56"
logcat FATAL EXCEPTION|Fatal signal → 0
cat ledger.db ledger.db-wal | grep -c QAFood → 0     (category name not in plaintext)
```
Note: the category was typed as `QAFood` with `adb shell input text`, but the app shows `YQAFood`. It may be an input artifact. It is not filed as a defect; it will be checked again in the expense-slice run.

**New finding F-R8-1 (S2, provisional, owner MO).** At every release launch, ML Kit's component discovery fails under R8:
```
W ComponentDiscovery: ge0: Could not instantiate com.google.mlkit.common.internal.CommonComponentRegistrar
W ComponentDiscovery: ge0: Could not instantiate com.google.mlkit.vision.common.internal.VisionCommonRegistrar
W ComponentDiscovery: ge0: Could not instantiate com.google.mlkit.vision.text.internal.TextRegistrar
W ComponentDiscovery: Caused by: java.lang.NoSuchMethodException: <init> []
```
R8 removed the no-arg constructors that are reached only by reflection. `proguard-rules.pro` keeps only `com.op.sqlite.**`. If this holds, on-device text recognition in a release build cannot get its components, and OCR (ST-RCP-03, NFR-001, R-E3 timing on D4 release) would fail in exactly the build that ships. Release has no UI or harness that reaches `recognize()` yet, so the actual OCR failure is **not observed**. That is why the severity is provisional.
Ask: add a keep rule for the registrars (for example `-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }`, or the ML Kit `com.google.mlkit.**.internal.*Registrar` classes), then prove OCR on the release build of the `ltdebug`-free path once MO-031 wires it. It **blocks G3**.

## 4. HO-0176 — BE checks (PER-05, PER-06) — **PASS at L2**, device steps Blocked

QA-owned Jest file `QA/tests/jest/ho0176.qa.test.ts`, run by copying it into `MOBILE/__tests__/qa/` of the scratch tree (Node 22.23.3):
```
PASS __tests__/qa/ho0176.qa.test.ts
  PER-05 (HO-0176): a revision whose allocation_input does not reproduce the stored shares is rejected
    ✓ step 1+3: IDR 100.000 equal over [Me, A, B] saves; the same rows with input participants [0, 1] are rejected, nothing written (6 ms)
    ✓ step 5: addRevision with shares moved by one quantum is rejected; revision 1 stays current and identical (3 ms)
  PER-06 (HO-0176, G-7): a payment entered 23:30 in Asia/Jakarta keeps its local date when viewed in Asia/Tokyo
    ✓ stores occurred_on 2026-11-23 / Asia/Jakarta and shows 23 Nov from a Tokyo device (10 ms)
Tests:       3 passed, 3 total
```
What the tests assert:
- Step 1: IDR 100.000 split equally over three people gives `[3_333_400, 3_333_300, 3_333_300]` minor units.
- PER-05 rejections return `ALLOCATION_MISMATCH`, and all five bill tables have the same counts before and after.
- PER-06: `todayIn('Asia/Jakarta', 16:30Z) = 2026-11-23`, while `todayIn('Asia/Tokyo', …) = 2026-11-24`. The stored row is `{occurred_on: '2026-11-23', occurred_tz: 'Asia/Jakarta'}`, and it renders as `Nov 23, 2026` (en-US) and `23 Nov 2026` (id-ID).
- Jest ignores runtime changes to `process.env.TZ`, so the viewer's zone is passed explicitly.

MO's `__tests__/infrastructure/migration004.test.ts` covers PER-05 steps 2 and 4 (one quantum moved, null input) and the m004 backfill.

Full suite on the scratch tree, Node 22: `Tests: 1 failed, 4 todo, 249 passed, 254 total`. The one failure is `i18n.test.ts › generated JSON matches MICROCOPY.md`, with `ENOENT … qa6/head/DESIGN/specs/MICROCOPY.md`. It fails only because the scratch copy has no `DESIGN/`, not because of a product problem. CI on `470212d` is green.

Device steps are **Blocked**: HEAD has no bill-save or payment-recording UI.

## 5. HO-0153 / HO-0162 runs

| Check | Device / build | Result | Evidence |
|---|---|---|---|
| **TC-SPL-04-05** (delete a bill without payments) | — | **Blocked**: there is no bill-detail or delete-bill UI and no attachment table at HEAD. Only the file-delete failure part was run (row "Orphan" below) | — |
| **PRV-13** fresh-install inventory, **release** | D5b R8 release | **Pass**: `databases/ledger.db{,-shm,-wal}`, `files/profileinstaller_profileWrittenFor_lastUpdateTime.dat` (8 B, AndroidX profile installer), `no_backup/lt_db_dek_v1.bin`, keystore `10078_USRSKEY_lt_db_kek_v1`. **No `app_webview/` and no `WebViewChromiumPrefs.xml`** (`grep -ciE webview` → 0) | `qa6/h-prv13-inv-fresh.txt` |
| PRV-13 after Delete all (release) | D5b | **Pass**: only a fresh DB plus a new DEK and KEK. The profileinstaller marker is gone, there is no WebView entry, and relaunch shows `onboarding-welcome-screen` | `qa6/h-prv13-inv-after.txt` |
| PRV-13 key rotation (release, `adb root`) | D5b | **Pass**: KEK keystore file sha256 `a67c35f45b006cc3 → d75fbd27ea604ebd`, DEK `98ed1e03aed08859 → e496b71d0e3168af`, no DbKeyMissing | below |
| PRV-13 **debug** allowlist | D1 debug | WebView entries are present and allowlisted (`file ok shared_prefs/WebViewChromiumPrefs.xml`, `file ok app_webview/Default/Cookies`). Allowed in debug only (HO-0178) | below |
| **Alias step after wipe** (HO-0112 3) | D1 debug | **Pass**: before `aliases total=1 ours=1 lt_db_kek_v1`. After `ltdebug://db/wipe`: `aliases total=0 ours=0` / `aliases PASS no app aliases`, `files PASS unexpected=0`. Relaunch logs `'[launch] db', 'OK'` → onboarding, a new alias is created, and the DEK sha256 changes from `afff58b545b5c7c5` to `8a2fc3c8536ac851` | below |
| **PRV-14** kill -9 0–0.4 s after confirming Delete all, ×10 | D5b release | **10/10 consistent**: every relaunch logs `'[launch] db', 'OK'` → `onboarding-welcome-screen`, and the new DEK timestamp shows a fresh key. **Limit:** in all 10 runs the inventory right after the kill was already the fresh state, even at +0.01 s, so no kill landed inside the wipe. Atomicity *during* the wipe is still unproven, and a statement-exact hook is needed (same request as PER-02) | `qa6/h-prv14-d5b.txt` |
| **PER-07** DB-state screens (HO-0162) | D1 debug | Steps 1–4 and 6 **Pass**, step 5 **Blocked** (no `user_version` hook). Case corrected (rev 3) | below |
| **Orphan file S3** | D1 debug | **Confirmed**, filed below | below |

PER-07 (D1, debug):
```
dek0 8a2fc3c8536ac851                                         # home with data
1: "db-open-failed-screen" "db-open-failed-retry"             # unwrap-fault-on + ltdebug://db/reload ('[launch] db', 'DB_OPEN_FAILED')
2 retry(fault on): "db-open-failed-screen" "db-open-failed-retry"   dek1 8a2fc3c8536ac851
3 fault off + retry: "home-screen"  dek 8a2fc3c8536ac851
4 KEK deleted + reload (stage 1): "db-key-missing-screen" "db-key-missing-retry"
5 after retry (stage 2): "db-key-missing-screen" "db-key-missing-state-error" "db-key-missing-no-export" "db-key-missing-retry" "db-key-missing-reset"  dek 8a2fc3c8536ac851
6a: "dialog-data-delete-step1" "Delete everything on this phone?" "…Your records can't be opened, so they can't be exported first…" (bodyNoExport)
6c: type DELETE → confirm → onboarding-welcome-screen; files PASS unexpected=0
```
No reset hook appeared before a retry had failed, and none appeared on `db-open-failed-screen`. A transient Keystore error leads to DbOpenFailed (retry only), which matches K1. PER-07 rev 1 had expected DbKeyMissing for the unwrap fault. That was QA's mistake, and the case is now corrected.

### D-QA-C6-01 (S3) — a receipt working copy whose delete failed survives a relaunch, and no reconcile removes it
- **Owner:** lt-mobile-engineer (MO-031 / MO-037). **Build:** `470212d` debug, D1 API 37.
- **Steps:**
  1. Open `ltdebug://db/fault?attach=1`. The log shows `'fault', '{…"attachmentDeleteFail":true}'`.
  2. Open `ltdebug://receipt/pick?ocr=0` and pick `prev-r001.jpg`.
  3. The log shows `'[MO-030]', 'delete', 'FAILED', 'DELETE_FAILED'`.
  4. Force-stop and relaunch, then clear the fault and relaunch again.
- **Expected:** a file whose DB row was never written, or whose delete failed, is removed at the next launch. A launch reconcile of `files/receipts/` against the attachment table is enough, in the same way that `ReceiptIntake.sweep` cleans `cache/lt-staging`.
- **Actual:** both relaunches keep the file. One older orphan from the previous run (21:06) survived as well, and `adb install -r` kept it too:
  ```
  -rw------- 1 u0_a237 u0_a237 23435 2026-11-23 21:51 47c4146a-2f00-4c6b-a824-28eebe356aa8.jpg
  -rw------- 1 u0_a237 u0_a237 98597 2026-11-23 21:06 8f14bd5b-544e-4a36-9b0d-cd666e8bbc5b.jpg
  LtDebug: file UNEXPECTED files/receipts/8f14bd5b-….jpg 98597 / file UNEXPECTED files/receipts/47c4146a-….jpg 23435 / files FAIL unexpected=2
  ```
- **Impact:** a receipt image stays on disk after a delete that looked done to the user. Delete all **does** remove it (after `wipe`: `files PASS unexpected=0`), so the S2 claim in the policy holds. "Delete one" (PRV-10/11) would leave the file behind. It becomes S2 if MO-031 shows the delete as successful while the file remains.

## 6. Doc items

| HO | Action | Status |
|---|---|---|
| HO-0150 | R-E4 / PRV-03: real D2D is an **accepted residual** (DEC-T-121), not Blocked. What still gates: PRV-01 static, PRV-02, and the local-transport simulation (`QA/cases/privacy-claims.md` PRV-03, `QA/TEST_STRATEGY.md` §6.1 R-E4) | Done (verified the wording) |
| HO-0178 | PRV-25 verdict rule: grep 0 = Pass, and the native capability is reported as residual D-3. PRV-13 is judged on release with no WebView entries, as run above. D-2 is in the G5 residual table. The D-1 3/3 rule is applied in §1 | Done |
| HO-0162 | PER-07 written and run; the key assertions in `QA/cases/receipt-intake.md` §1 | Done (step 5 Blocked) |
| HO-0171 (1) | The OCR set generator and scorer are in place. The **dev set regenerates byte-identically**: `python -I QA/tools/ocr-set/gen_ocr_set.py --seed 1001 --n 40 --out <dir>` with Pillow 11.3.0 → `seed 1001: 40 receipts … clean 16 degraded 24 \| two-column 14 \| long 2 \| pdf 2 \| IDR 28 USD 8 SGD 4 \| id 20 en 20`, and `compared 81 files … differing: 0`. `score.py --selftest` → `PASS (ceil rule 26/30, 34/40; …)`. README now gives the regeneration commands, because `QA/fixtures/ocr-set/dev-seed1001/` is not committed. The gate set uses a fresh seed when measured. The parser (MO-031) does not exist yet | Done |
| HO-0171 (2) | ST-RCP-02 AC3, see §1 | Done (Pass) |
| HO-0171 (3) | `QA/reports/G5-template.md` §4 has the RELEASE_PLAN residual table copied verbatim (R-E1…R-E7, D-2), plus D-3, with the required `copyBounded` and D4 `low_ram` rows. `CopyBoundedTest` on HEAD: `./gradlew :app:testDebugUnitTest --tests '*CopyBoundedTest*'` → `tests="4" failures="0" errors="0"` | Done |

## 7. Not run / Blocked

- TC-SPL-04-05 steps 1–10 are Blocked (no bill delete UI or attachment table). PER-05, PER-06 and PER-07 step 5 device runs are Blocked (no UI or hook).
- PRV-14 atomicity during the wipe, and the PER-02 payment and delete-all units, are not reached by timed kills. They need MO's statement-exact kill hook.
- OCR on a release build is not reachable (F-R8-1).
- Log privacy (no amounts or names in logcat) was not re-checked on the release build this cycle.
