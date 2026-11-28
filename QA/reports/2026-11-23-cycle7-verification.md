# Cycle 7 verification — F-R8-1, MO-015 bill split, VC-09, HO-0198, HO-0188 (QA)

**Date:** 2026-11-23/24 (the run crossed midnight Asia/Jakarta) · **Tester:** lt-qa-engineer · **Scope:** HO-0213, HO-0208, HO-0210, HO-0198, HO-0188, HO-0194 · **Devices:** emulators only (DEC-T-107). No physical device was targeted.

## 0. Environment and builds

| Item | Value |
|---|---|
| Source | `team/v1.0` HEAD **`c2d3a6f01e20`**, exported with `git archive HEAD MOBILE DESIGN QA` into the QA scratchpad (`c7/head`). `node_modules` was an APFS clone from the cycle-6 scratch tree (same `package-lock.json`, checked with `diff`). Nothing under `MOBILE/` was written |
| Build | `./gradlew --no-daemon assembleDebug assembleRelease assembleReleaseVerify` (JDK 17 Zulu, Gradle 9.4.1) → `BUILD SUCCESSFUL in 11m 52s`. Both `minifyReleaseWithR8` and `minifyReleaseVerifyWithR8` ran |
| Signing | Scratch RSA-2048 keystore created in the scratchpad (`keytool -genkeypair … -validity 2`), passed through `LT_UPLOAD_*` env vars, **deleted right after the build** (`ls c7/ks` → empty). Cert SHA-256 `1b51c92f8546…` (scratch, not the upload key) |
| Release APK | sha256 `0768e622ea62de04…`, `pkgFlags=[ HAS_CODE ALLOW_CLEAR_USER_DATA ]` (not debuggable). Permissions: `INTERNET`, `ACCESS_NETWORK_STATE`, `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` |
| releaseVerify APK | sha256 `d54d072c43307782…`, same permissions, not debuggable |
| Debug APK | `app-debug.apk` + dev JS bundle injected (`react-native bundle --dev true` → zip → `zipalign -p 4` → `apksigner sign` with `debug.keystore`) → `VERIFIED`, sha256 `7b3abd526cfef223…`. Debug also requests `ACCESS_LOCAL_NETWORK` (RN dev tooling; **absent from release**, see §6 note) |
| D1 | `lt-api37`, emulator-5554, `google/sdk_gphone64_arm64/emu64a:17/CE2A.260420.051.A3/16571990:userdebug/dev-keys`, airplane mode on |
| D5 | `lt-api24`, emulator-5560, `google/sdk_google_phone_arm64/generic_arm64:7.0/NYC/8695085:userdebug/dev-keys`. Started for this run and **stopped** afterwards (`adb -s emulator-5560 emu kill` → `OK: killing emulator`) |
| Tools | Node 22.23.3 (Jest), build-tools 36, `uiautomator dump` testID driver `QA/tools/persistence/ui.sh` |

Raw logs are in the QA scratchpad (`c7/*.txt`) and are not committed. The relevant lines are pasted below.

## 1. HO-0213 / HO-0208 — F-R8-1 re-verification on the R8 release — **CLOSED**

Keep rule at HEAD (`proguard-rules.pro`): `-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }`.

**Launch logcat, release, two cold launches per device** (`am force-stop` → `logcat -c` → `am start -W` → wait 8–10 s → `logcat -d`):
```
D1 API 37  run 1: TotalTime: 625  ComponentDiscovery=0 NoSuchMethod=0 FATAL=0   I ReactNativeJS: '[launch] db', 'OK'
D1 API 37  run 2: TotalTime: 340  ComponentDiscovery=0 NoSuchMethod=0 FATAL=0   I ReactNativeJS: '[launch] db', 'OK'
D5 API 24  run 1: TotalTime: 1176 ComponentDiscovery=0 NoSuchMethod=0 FATAL=0   RNJS=2 (Running "SplitBillExpenseTracker" + '[launch] db', 'OK')
D5 API 24  run 2: TotalTime: 814  ComponentDiscovery=0 NoSuchMethod=0 FATAL=0   RNJS=2
```
Cycle 6 on `470212d` showed `W ComponentDiscovery: … Could not instantiate …CommonComponentRegistrar … NoSuchMethodException: <init> []` on every release launch. That line is gone.

**releaseVerify OCR self-check** (`adb install -r app-releaseVerify.apk`; `am broadcast -n com.lord.expenseTracker/.verify.OcrVerifyReceiver`), three runs per device:
```
D1 API 37: I LtVerify: ocr PASS lines=2 ms=2330 | ocr PASS lines=2 ms=728 | ocr PASS lines=2 ms=59     ComponentDiscovery=0 FATAL=0 (each)
D5 API 24: I LtVerify: ocr PASS lines=2 ms=467  | ocr PASS lines=2 ms=401 | ocr PASS lines=2 ms=699    ComponentDiscovery=0 FATAL=0 (each)
```
**HO-0208 release log check.** On D1 every line logged by the release app's pid (`awk '$3==pid'`) was framework noise: `jni_lib_merge`, `BridgelessReact onHostResume`, `ViewManagerPropertyUpdater: Could not find generated setter …` (class names only), and `libc` property denials. The only app (JS) line was `'[launch] db', 'OK'`. On API 24, RN also logs `Running "SplitBillExpenseTracker"` (AppRegistry; carries no data). After entering real data on the D5 release build (IDR 400.000 "Food" with note `QAnote400`, IDR 1.000.000 "Salary", USD 10.00, IDR 50.000 and 150.000), a force-close and relaunch logged only `Running "SplitBillExpenseTracker"` and `'[launch] db', 'OK'`. `grep -ciE '400000|400,000|1000000|150,000|QAnote400|Salary|Food'` → 1 hit, a false positive: `ActivityManager: START u0 {flg=0x10000000 …}`. So there were **0 user-data hits**.

**Verdict: F-R8-1 CLOSED** on API 37 and API 24 at `c2d3a6f`. OCR end-to-end in the shipping UI still waits for MO-031. No negative control was rebuilt this cycle; cycle 6's failing logcat on `470212d` serves as the before-state.

## 2. HO-0210 — MO-015 bill split on the device (D1, debug)

### 2.1 TC-SPL-15-01 (the MO-015 vector) — **PASS**
The case is in `QA/cases/money-split.md` TC-SPL-15-01. The L1 test is in `QA/tests/jest/mo015.qa.test.ts`; it was copied to `MOBILE/__tests__/qa/` in the scratch tree and run there:
```
PASS __tests__/qa/mo015.qa.test.ts
  TC-SPL-15-01 (HO-0210, MO-015 emulator vector)
    ✓ gives [16.923, 24.539, 24.538] = 66.000 and every invariant holds (2 ms)
    ✓ is deterministic over a JSON round trip (I5)
  NEG-01 on the draft path (ST-SPL-03 AC6)
    ✓ NEG-01: Me 0, A 100, adjustment -10 to Me -> blocked
    ✓ NEG-01b: Me 10, A 100, adjustment -10 to Me -> totals [0, 100] allowed
Tests:       4 passed, 4 total
```
Device (testIDs, `uiautomator dump`):
```
item-sheet-amount-total        "Item total: IDR 50,000" / "Item total: IDR 15,000"
bill-items-component-row-0/1   "Bill discount, IDR -5,000" / "Service charge, IDR 6,000"   (component-sheet-amount-computed "= IDR 6,000", basis after discount)
bill-items-amount-subtotal     "Subtotal, IDR 65,000"      bill-items-amount-grand-total "Grand total, IDR 66,000"
bill-split-item-row-0/1        "Nasi goreng · Equal · Shared by Everyone (3) · IDR 50,000" / "Es teh · By item · Shared by Budi, Sari · IDR 15,000"
bill-split-person-row-0..2     "Me, IDR 16,923" (+IDR 1 rounding) / "Budi, IDR 24,539" (+IDR 2 rounding) / "Sari, IDR 24,538"
bill-review-person-row-0       items 16,667  discount -1,282  fees 1,538  total 16,923
bill-review-person-row-1       items 24,167  discount -1,859  fees 2,231  total 24,539
bill-review-person-row-2       items 24,166  discount -1,859  fees 2,231  total 24,538
bill-review-sum-check          "Shares add up to IDR 66,000"
confirm (300 ms latency/statement) → bill-detail-screen in 9.2 s
bill-detail                    "Grand total, IDR 66,000"; "Me, Share IDR 16,923"; "Budi, Share IDR 24,539"; "Sari, Share IDR 24,538"; status "Confirmed"
ltdebug://db/counts            person=3 bill=1 bill_revision=1 bill_participant=3 bill_item=2 bill_item_share=5 payment_event=0 bill_draft=0
```
On the rounding markers (Me +1, Budi +2, Sari none): I first suspected Budi's +2. The engine output, read directly, is `remainderMinor [100, 200, 0]`, discount shares `[-128200, -185900, -185900]`, service `[153800, 223100, 223100]`. Budi's discount share 24.167 × 5.000 / 65.000 = 1.859 is **exact**, so he wins no discount unit, and +2 (nasi goreng unit + service unit) is correct under the "units won" rule. My hand calculation was wrong. **No defect.**

### 2.2 Draft durability
A `kill -9` on the Review step, followed by relaunch, gave `bill_draft=1` and no bill rows. Home → manual split reopens the draft with all items. It reopens at **step 0** (Items), not at the saved step 3, and with no "restored" banner. Spec `flows/SPL.md` §0 asks for the `state.draft.restored` banner with Continue / Discard (DraftBanner #34). That belongs to **MO-067** (Todo), so I logged it as a known gap, not a defect against MO-015.

### 2.3 ConfirmDialog reopen after a Back dismiss — **PASS (bug not reproduced)**
Bill detail → More → Delete → `dialog-bill-delete` visible → Back → absent, still on `bill-detail-screen` → Delete again:
```
open1: VISIBLE
after back 1: dialog absent, screen bill-detail-screen   reopen 1: VISIBLE
after back 2: dialog absent, screen bill-detail-screen   reopen 2: VISIBLE
after back 3: dialog absent, screen bill-detail-screen   reopen 3: VISIBLE
cancel (dialog-bill-delete-cancel): dialog absent, screen bill-detail-screen
```
In `ConfirmDialog`, `onRequestClose = onCancel`, so Back resets `visible`. The earlier report most likely came from Fast Refresh.

### 2.4 VC-09 / A17 — kill -9 during confirm ×20 — **PASS 20/20**
Driver: `QA/tools/persistence/vc09-kill-confirm.sh emulator-5554 20 300 8`. Each iteration brings a draft to Review: it resumes the kept draft, or builds item "Kopi" 1 × 30.000 with Me + a new person. It then sets `ltdebug://db/fault?latency=300`, taps `bill-review-confirm`, kills at a random +0.3…8 s (the confirm takes about 9 s at this latency), relaunches, waits for the app's own `[launch] db` line, and reads `ltdebug://db/counts`. The pass rule is **KEPT** (no bill-table count changed, person unchanged, `bill_draft=1`) or **COMPLETE** (+1 bill, +1 revision, +1 item, +2 participants, +2 shares, +1 person, `bill_draft=0`). Anything else is PARTIAL, which is S1.
```
start: person=4 txn=0 bill=2 bill_revision=2 bill_participant=5 bill_item=3 bill_item_share=7 payment_event=0 bill_draft=1
it 1 kill@+2.27s … launch='[launch] db', 'OK' -> person=4 … bill=2 … bill_draft=1 :: KEPT
it 3 kill@+0.36s … -> person=4 … bill=2 … bill_draft=1 :: KEPT
it 4 kill@+7.12s … -> person=5 txn=0 bill=3 bill_revision=3 bill_participant=7 bill_item=4 bill_item_share=9 payment_event=0 bill_draft=0 :: COMPLETE
it 5 kill@+6.10s … -> person=6 … bill=4 bill_revision=4 bill_participant=9 bill_item=5 bill_item_share=11 … bill_draft=0 :: COMPLETE
it 6 kill@+7.62s … -> person=7 … bill=5 … bill_item_share=13 … bill_draft=0 :: COMPLETE
it 12 kill@+4.25s … -> person=7 … bill=5 … bill_draft=1 :: KEPT
it 14 kill@+7.46s … -> person=8 … bill=6 bill_revision=6 bill_participant=13 bill_item=7 bill_item_share=15 … bill_draft=0 :: COMPLETE
it 16 kill@+5.69s … -> person=9 … bill=7 bill_revision=7 bill_participant=15 bill_item=8 bill_item_share=17 … bill_draft=0 :: COMPLETE
it 20 kill@+2.16s … -> person=9 … bill=7 … bill_draft=1 :: KEPT
VC-09 20/20 PASS (kept=15 complete=5)
```
Every relaunch logged `'[launch] db', 'OK'`. Kills at +2…5 s land inside the about-9 s confirm unit of work, and all of them rolled back cleanly, with no orphan person, participant, item or share. A first attempt (`c7/vc09-d1.txt`) passed 4/4 and then stopped at iteration 5 on `db-open-failed-screen`. The cause was the harness, not the product: `ltdebug://db/open` opened a second connection while the app's own launch open was still running, because the debug-only `ACCESS_LOCAL_NETWORK` prompt delayed it. At 00:10 the same race showed the other way round: the harness got `DB_OPEN_FAILED` and the app got `OK`. Retry → Home with data intact. Eight clean `kill -9` + relaunch cycles without the harness gave `[launch] db OK` 8/8. The driver now waits for the app's launch line before opening the harness connection. This is noted for MO-054 (debug harness only; release has no second opener).

### 2.5 NEG-01 on the device (TC-SPL-03-06 steps 1–2) — **PASS**
Draft [Me, Q17], IDR: X = 0 by item → Me, Y = 100 by item → Q17. Receipt total 90 → `bill-items-adjust` → `dialog-bill-adjust-basis-one-person` → adjustment −10 → `bill-split-component-row-0-person-0` (Me):
```
bill-split-item-row-0 "X · By item · Shared by Me · IDR 0"     bill-split-item-row-1 "Y · By item · Shared by Q17 · IDR 100"
bill-split-person-row-0 "Me —"  bill-split-person-row-0-error "Me's total is below zero. Change how the discount or adjustment is split."
bill-split-footer-message (same text)   bill-split-blocked-reason "Fix the items marked above to confirm"   bill-split-continue enabled="false"
tap continue → still bill-split-screen;  ReactNativeJS lines containing "Q17|below zero|IDR" → 0
```
NEG-01b (total exactly 0 allowed) passed at L1 (§2.1). It was not repeated on the device.

### 2.6 Delete a bill with no payment (ST-SPL-04 AC5, MO-038) — **PASS** (no-attachment part)
Bill detail (IDR 30.000) → More → Delete → Confirm → back on `home-screen`. Transactions: 6 unique `transactions-list-row-*` remain (7 bills − 1), so the deleted bill's share row is gone. DB counts are unchanged (`bill=7 bill_revision=7 …`), which is expected because delete is a tombstone (`bills.tombstone` in one UoW); `payment_event=0`. TC-SPL-04-05 steps 1, 5 and 7–10 stay **Blocked**: there is no attachment (MO-031) and no payment UI (MO-016), so "delete disabled with payments" cannot be reached on the device. It is covered by `deleteBill` returning `HAS_PAYMENTS` in MO's use-case test.

## 3. HO-0198 — expense slice ACs (testIDs)

HO-0198 asked for API 36 & 24, and the orchestrator re-scoped it to **API 37 (D1) & API 24 (D5)**. D5 ran the **release** build, so the same run also gave the release log-privacy evidence (§1). D1 ran debug. API 24 `uiautomator dump` became too slow for the nested filter sheet (single dumps took more than 60 s while VC-09 loaded the host), so the D5 run was cut short as marked below.

Fixture data (both rows): base IDR, en-US first. IDR 400.000 expense "Food" (D5 also note `QAnote400`), IDR 1.000.000 income "Salary", USD 10.00 expense "Food", IDR 50.000 and 150.000 expenses dated `2026-11-20` (typed `YYYY-MM-DD`, known gap). There are no default categories at HEAD (MO-064), so categories were created inline with `transaction-form-category-add`.

| Story · AC | D1 API 37 (debug) | D5 API 24 (release) | Evidence (testID → observed) |
|---|---|---|---|
| ST-EXP-01 AC1 add → list + Home without restart | **Pass** | **Pass** | `home-amount-net/income/expense` right after save: D5 "−400,000 / 0 / 400,000", then "+600,000 / 1,000,000 / 400,000"; `transactions-list-row-0` "Food, QAnote400, Nov 24, 2026, Spent IDR 400,000" |
| ST-EXP-01 AC2 invalid input blocked, never rounded | not rerun | **Partial → D-QA-C7-01** | empty → "Enter an amount", "Choose a category"; `12.5` IDR → "IDR allows no decimals"; `0` → "Amount must be more than 0"; `-12` → "Enter a number like 12,345"; `1000000000000000` → "That amount is too large"; each stayed on `transaction-form-screen`. **Focus not moved** to the first invalid field (no `focused="true"`; code only announces a summary) |
| ST-EXP-01 AC3 force-close → values unchanged | **Pass** (UI) | **Pass** (UI) | D1 `am force-stop` → relaunch: "+550,000 / 1,000,000 / 450,000" as before. D5 release force-close: income 1,000,000, spent IDR 600,000, USD 10.00. JSON-export comparison **Blocked** (§7) |
| ST-EXP-01 AC4 delete → gone from list and reports | **Pass** | not run | row IDR 150.000 → `transaction-form-more` → `transaction-form-delete` → `dialog-txn-delete-confirm`: filtered list keeps only "Spent IDR 50,000"; Home spent 600,000 → **450,000**; report "Spending, IDR 450,000", "Food, IDR 450,000, 100 %" |
| ST-EXP-03 AC1 date range (inclusive, stored local date) | not rerun | **Pass** | from = to = `2026-11-20` → exactly "Food, Nov 20, 2026, Spent IDR 150,000" and "… IDR 50,000" |
| ST-EXP-03 AC1 type | **Pass** | not run | `filter-type-income` → only "Salary, Nov 24, 2026, Income IDR 1,000,000" |
| ST-EXP-03 AC1 category | not run | not run | `filter-category-row-*` exists; not exercised (time) |
| ST-EXP-03 AC2 amount (one currency, inclusive, others excluded) | **Pass** | not run | `filter-field-amount-currency` "Amounts in: IDR", min 50000, max 150000 → exactly the IDR 150.000 and 50.000 rows; IDR 400.000 / 1.000.000 and USD 10.00 excluded; 1 filter chip |
| ST-EXP-04 AC1 income/expense/net + per category | **Pass** | **Pass** | `period-overview-currency-row-0-amount-income/expense/net` "IDR 1,000,000 / 400,000 / +600,000" (D5); D1 same with 600,000 spending; category rows "Food … 100 %", "Salary … 100 %" |
| ST-EXP-04 AC4 IDR and USD separate, USD pending | **Pass** | **Pass** | `period-overview-currency-row-1` "Totals in USD", `-row-1-status` "Conversion pending" / "CONVERSION PENDING", "Spending, USD 10.00"; no combined total |
| ST-EXP-04 AC5 settlement never income/expense | Blocked | Blocked | no payment UI (MO-016) |
| ST-ONB-02 AC3 language / format change | **Pass** (UI) | not run | `settings-language` → `pref-picker-row-1` "Bahasa Indonesia"; `settings-format-locale` → `pref-picker-row-1` "id-ID": Home "IDR +550.000", "Pemasukan IDR 1.000.000"; tabs "Beranda, Transaksi, Split bill, Pelunasan, Pengaturan"; dates "24 Nov 2026", "USD 10,00". Stored amounts unchanged. JSON-export diff part **Blocked** |
| ST-ONB-02 AC4 five prefs survive restart | **Pass** | not run | after force-stop: base IDR, Bahasa Indonesia, id-ID (`1.234.567,89 · 24 Nov 2026`), Asia/Jakarta (phone), week start **Senin**. Note: week start moved from Sunday to Monday when the format locale changed, without being set. That matches spec "locale default" (onboarding.md §24) while the user has not chosen one |
| ST-ONB-02 AC5 base change → impact, then CONVERSION_PENDING | **Pass** | not run | `settings-base-currency` → USD → `dialog-prefs-base-currency-change` title "Ganti mata uang dasar ke USD?" with body "Tidak ada catatan yang dikonversi atau diubah. Nominal dalam mata uang selain USD akan tampil sebagai "Konversi tertunda"…" → confirm. Home hero now USD (−10,00). Report: "Total dalam USD" row and "Total dalam IDR" row with `-row-1-status` "Konversi tertunda", IDR amounts unchanged (Pemasukan 1.000.000, Pengeluaran 450.000) |

Totals: of the requested ACs, **11 Pass** (on at least one row; 5 on both rows), **1 Partial** (EXP-01 AC2: focus, D-QA-C7-01, S3), **1 Blocked** (EXP-04 AC5), plus the export sub-steps of EXP-01 AC3 and ONB-02 AC3 Blocked. Not run on the second row: listed in the table.

## 4. HO-0188 — "Reset app data" from DbKeyMissing wipes the same scope as Settings → Delete all — **PASS**

Code: both entry points call `AppRoot.resetAppData` → `wipeAppData` → `VaultModule.wipe`. The DbKeyMissing path gets there through `DbKeyMissingScreen onReset` → `DataDeleteStep2`, and Settings through `FlowScreens` → `DataDeleteStep2`. The native order is DB files → `files/*` → `cache/*` → wrapped DEK → KEK alias last.

Device check on D1 debug with `QA/tools/persistence/prv-reset-scope.sh`. Before each path I planted markers in five places: `files/receipts/qa-plant.jpg`, `cache/qa-plant.tmp`, `no_backup/qa-plant.bin`, `shared_prefs/qa-plant.xml` and `databases/qa-plant.db`. Path B uses `DebugDeleteKekReceiver` + `ltdebug://db/reload` → stage 1 (`db-key-missing-retry` only) → Retry → stage 2 (`-state-error`, `-no-export`, `-retry`, `-reset`) → `dialog-data-delete-step1` → type DELETE → confirm → `onboarding-welcome-screen`.
```
Path A (Settings → Delete all) after          Path B (DbKeyMissing → Reset) after
24576 ./app_webview/Default/Cookies           24576 ./app_webview/Default/Cookies
0 ./app_webview/Default/Cookies-journal        0 ./app_webview/Default/Cookies-journal
4096 ./databases/ledger.db  (fresh)            4096 ./databases/ledger.db  (fresh)
32768 ./databases/ledger.db-shm                32768 ./databases/ledger.db-shm
226632 ./databases/ledger.db-wal               226632 ./databases/ledger.db-wal
3 ./databases/qa-plant.db                      3 ./databases/qa-plant.db
61 ./no_backup/lt_db_dek_v1.bin  (new key)     61 ./no_backup/lt_db_dek_v1.bin  (new key: sha256 8b78cb8050db8048 → 9a7985d01c64b479)
3 ./no_backup/qa-plant.bin                     3 ./no_backup/qa-plant.bin
127 ./shared_prefs/WebViewChromiumPrefs.xml    127 ./shared_prefs/WebViewChromiumPrefs.xml
7 ./shared_prefs/qa-plant.xml                  7 ./shared_prefs/qa-plant.xml
aliases total=1 ours=1 lt_db_kek_v1 (re-created at relaunch, same in both)
diff of the two file sets → "A/B after: same file set"
removed by both: ./cache/qa-plant.tmp, ./files/receipts/qa-plant.jpg, old DB contents, old DEK, old alias
```
Settings (the preferences table) live in the DB, so they are wiped with it. Both paths returned to onboarding.

**Observation (no defect today, input for MO-031 and DevOps):** the wipe deletes a fixed set of locations, not the whole data directory. Files that the app itself does not create in `no_backup/`, `shared_prefs/` or `databases/` survive. On a release fresh install, nothing else lives there (cycle 6 PRV-13 inventory). The WebView entries are debug-only (HO-0178). So the rule holds only while every user-data writer stays under `files/`, `cache/` or the DB. MO-031 attachments must stay under `files/`. If anything new writes elsewhere, PRV-13 should fail it.

## 5. Doc items (HO-0208, HO-0194)

| HO | Action | Status |
|---|---|---|
| HO-0208 | `QA/reports/G5-template.md` §3 has three new mandatory rows: (1) the release logcat launch line must be `[launch] db <CODE>` only; (2) F-R8-1: 0 `ComponentDiscovery` + `releaseVerify` `ocr PASS`; (3) the D4 `ro.config.low_ram=true` + 360 dp run is **required every RC**, its O1 branch has never run before, and Blocked there means FAIL. The R-E6 row in §4 stays as well | Done |
| HO-0194 | `QA/cases/persistence.md` PER-07 step 5 now lists the present hooks (`db-schema-too-new-screen/-update/-state-error/-keep/-ref`), the hooks that must be absent (`-retry`, `-reset`, any `db-key-missing-*`, any `dialog-data-delete-*`, also after Back, relaunch and update), and DB/DEK hashes unchanged. New step 5b: tabs selected by testID only, plus the `nav.tab.*` ≤10 check. Both run once MO-057 lands | Done (cases written; device run waits for MO-057) |
| HO-0194 | `node QA/tools/i18n/nav-tab-length.mjs MOBILE/src/presentation/i18n` on HEAD: en `Home 4, History 7, Split bill 10, Settle up 9, Settings 8`; id `Beranda 7, Transaksi 9, Split bill 10, Pelunasan 9, Pengaturan 10` → `nav.tab PASS`, exit 0. Note: HEAD's tab bar still renders `nav.*` labels (`RootNavigator.tsx:41`, `label: 'nav.settings'`), so the runtime label check waits for MO-057 | Pass (keys) |

## 6. Defects and notes

### D-QA-C7-01 (S3) — form validation does not move focus to the first invalid field (ST-EXP-01 AC2)
- **Owner:** lt-mobile-engineer (MO-014). **Build:** `c2d3a6f` release, D5 API 24. Seen from the code too.
- **Steps:** Home → `home-quick-add` → leave everything empty → `transaction-form-save`.
- **Expected (AC2):** saving is blocked, **focus moves to the first invalid field** (amount), and that field's error is shown and announced.
- **Actual:** saving is blocked and the errors show ("Enter an amount", "Choose a category"), but no field has `focused="true"` in `uiautomator dump`. `TransactionFormScreen.save()` only calls `AccessibilityInfo.announceForAccessibility(t('txn.error.summary', {count}))` and never focuses a field (lines 159–175).
- **Impact:** an AC is partly unmet, and TalkBack users must find the field themselves. A workaround exists, since the errors are visible. It would become S2 if UX-007 rates it an accessibility blocker on a P0 screen.

### Notes (not filed)
- The TalkBack label on bill share rows repeats itself: `"Your share of a bill, Your share of a bill, Nov 24, 2026, Spent IDR 15,000"` (Home and Transactions). S4 copy and a11y polish, for UX-007.
- The receipt-total field on Items once held `90.` after `input text 90` and showed "Enter a number like 12,345" while `bill-items-state-success` was also visible. Re-entering 90 cleared it. It was not reproduced and is probably an adb input artifact. I am watching it for MO-073.
- `ACCESS_LOCAL_NETWORK` is a runtime-permission prompt on API 37 **debug** builds only (RN dev tooling). It is absent from the release and releaseVerify manifests (`aapt2 dump permissions`). On debug it was granted to stop the prompt from blocking automation. Not a product issue.

## 7. Not run / Blocked
- ST-EXP-04 AC5 (a settlement payment is never income or expense): **Blocked**, no payment UI (MO-016).
- ST-EXP-01 AC3 and ST-ONB-02 AC3: the JSON-export comparison part is **Blocked** (export not wired for comparison this cycle). The UI-value checks are reported in §3.
- TC-SPL-04-05 attachment and payment steps: **Blocked** (MO-031, MO-016).
- The VC-09 run on API 24 was not done: D5 `uiautomator` was too slow under host load. D1 only.
- F-R8-1 negative control (a build without the keep rule) was not rebuilt this cycle.
- Real TalkBack announcement checks: residual R-E2.
