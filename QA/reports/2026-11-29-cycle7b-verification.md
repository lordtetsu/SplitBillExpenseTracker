# Cycle 7 wave B verification: MO-016 settlement ledger, MO-072 PDF probe, PER-07 step 5/5b, QA-019 (QA)

**Date:** 2026-11-29 (Asia/Jakarta) · **Tester:** lt-qa-engineer · **Scope:** HO-0218, HO-0220, PER-07 steps 5/5b (MO-057), QA-019 · **Devices:** emulators only (DEC-T-107): emulator-5554 and emulator-5560. I did not use the physical phone or 5556/5558.

## 0. Environment and build

| Item | Value |
|---|---|
| Source | `team/v1.0` **`405c777`**, exported with `git archive 405c777 MOBILE DESIGN QA` into the QA scratchpad (`c7b/head`). Nothing under `MOBILE/` in the main tree was read for the build or written |
| Deps | `npm ci` in the snapshot (880 packages). The cycle-7a `node_modules` clone was incomplete (`.bin/jest` was a dangling link), so I discarded it |
| Build | `./gradlew --no-daemon assembleDebug` (JDK 17 Zulu) → `BUILD SUCCESSFUL in 2m 16s`. **Debug only**: no release build, so **no scratch keystore was created** |
| Debug APK | `app-debug.apk` plus a dev JS bundle (`react-native bundle --dev true`), then `zipalign -p 4` and `apksigner sign` with `debug.keystore` → `VERIFIED`, sha256 `9f8aaaad8dd91ecb…`. The image `res/` assets were not injected (icons/images only; no hook depends on them) |
| D1 | `lt-api37`, emulator-5554, `google/sdk_gphone64_arm64/emu64a:17/CE2A.260420.051.A3/16571990:userdebug/dev-keys`, airplane mode on (`airplane_mode_on=1`). Upgrade install over the cycle-7a debug data: `user_version` 6 after the first launch, so **m006 ran on a device DB** with `[launch] db OK` |
| D5 | `lt-api24`, emulator-5560, `google/sdk_google_phone_arm64/generic_arm64:7.0/NYC/8695085:userdebug/dev-keys`. Its cycle-7a **release** app (scratch signature) was uninstalled so the debug APK could be installed. Started for this run and stopped afterwards |
| Host | Heavily loaded throughout: load average 12–17. Mobile's emulators 5556/5558 were running too. One `uiautomator dump` took minutes |
| Tools | Node 22.23.3 (Jest, `node:sqlite`), build-tools 36, `QA/tools/persistence/ui.sh` testID driver, PDF corpus from `QA/tools/intake/gen-malformed-pdfs.py` (fresh venv: Pillow, pypdf, cryptography) |

## 1. Automated tests (L1)

### 1.1 `QA/tests/jest/ho0176.qa.test.ts`: fixed (HO-0218 part 2)
Before the fix, against `405c777`:
```
FAIL __tests__/qa/ho0176.qa.test.ts
  ● PER-06 … › stores occurred_on 2026-11-23 / Asia/Jakarta and shows 23 Nov from a Tokyo device
    TypeError: Provided value cannot be bound to SQLite parameter 13.
      at Object.append (src/infrastructure/db/repositories/paymentEvent.ts:78:56)
Tests:       1 failed, 6 passed, 7 total
```
Parameter 13 is m006's `corrects_event_id`. `PaymentEventFields` now requires `correctsEventId` and `note`. I added `correctsEventId: null, note: ''` to the `payments.append` call in the test and changed nothing else.

### 1.2 New `QA/tests/jest/mo016.qa.test.ts` (HO-0218)
The expected values come from QA's own `status()` (the same rule as `QA/tools/money-ref.mjs`), not from the product.

| Test | What it proves |
|---|---|
| GV-06, GV-17, GV-18, GV-19 through `recordPayment` / `correctPayment` | 150 → pay 50 = PARTIAL 100 → correct to 40 = 3 events, 110 → pay 110 = PAID → 20 more is refused with `OVERPAY {outstanding: 0}` until confirmed, then OVERPAID −20 |
| Correction is one UoW | I made the **second** `append` (the new payment) throw. The reversal rolls back too: `payment_event` stays 1, and A stays PARTIAL 100. A clean retry then gives 110 |
| Insert-only | `DELETE` and `UPDATE` on `payment_event` are both refused by the DB |
| Property, 300 seeded steps (seed 20261129) | Random payments (overpay sometimes confirmed), corrections and corrections to 0 on a 3-way USD 10.01 bill. After **every** step, both debtors match `obligation − Σ signed` and the status. The event count only grows. Re-reversing a reversed event always gives `ALREADY_REVERSED` (A20) |
| B7 / IDN-014 | Budi owes IDR on bill 1, overpays IDR bill 2 by Rp10.000, and owes USD 5.00 on bill 3. Result: IDR owed stays **Rp50.000** (no credit taken from bill 2), USD 500 stays a separate line, `overpaid` = IDR 1.000.000 minor, and the totals have 2 currencies with no netting |
| ST-EXP-04 AC5 | Payment, overpay and correct-to-0 → `loadReport` is identical before and after |

Run (scratch snapshot, test files copied to `MOBILE/__tests__/qa/`):
```
$ ./node_modules/.bin/jest __tests__/qa --verbose
PASS __tests__/qa/mo015.qa.test.ts      (4 tests)
PASS __tests__/qa/ho0176.qa.test.ts     (3 tests)
PASS __tests__/qa/mo016.qa.test.ts
  ✓ GV-06, GV-17, GV-18, GV-19 match QA reference status() (16 ms)
  ✓ a failure while writing the new payment rolls back the reversal too (no half correction) (23 ms)
  ✓ events are insert-only: UPDATE and DELETE on payment_event are refused by the DB (5 ms)
  ✓ 300 seeded operations on a 3-way USD bill; every step matches the reference, nothing is deleted (1424 ms)
  ✓ Budi OVERPAID on IDR bill 2 does not reduce what he owes on IDR bill 1; USD stays separate (9 ms)
  ✓ ST-EXP-04 AC5: recording, overpaying and correcting payments never changes income/expense (5 ms)
Tests:       13 passed, 13 total
$ ./node_modules/.bin/jest            → Test Suites: 24 passed, 24 total · Tests: 4 todo, 304 passed, 308 total
$ ./node_modules/.bin/tsc --noEmit    → exit 0
$ node QA/tools/money-ref.mjs         → 92 passed, 0 failed (exit 0)
```
One assertion records **observed** behaviour, not a spec rule. `combinedStatus([UNPAID, OVERPAID, UNPAID])` gives **PARTIAL** for Budi's person badge, even though he paid nothing on the two bills that are still open. No spec defines this case, so I raised it as Q-C7B-1 (§6) and did not file it as a defect.

## 2. HO-0218: MO-016 on the device (D1, debug), TC-SET-16-01

The bill is USD 4.50, equal split over [Me (payer), QAA, QAB], so each person owes 1.50. The UI was in Indonesian with base USD (prefs from cycle 7a). Values below are `content-desc`/`text` from `uiautomator dump`.

| Step | Observed | Result |
|---|---|---|
| Record screen (AC3) | `record-payment-disclaimer` "Aplikasi ini mencatat pembayaran yang dilakukan di luar aplikasi. Aplikasi ini tidak memindahkan atau mentransfer uang." The amount field is "Nominal, USD" with "Dalam USD, mata uang tagihan" and no currency picker. `record-payment-amount-outstanding` "Sisa, USD 1,50". `record-payment-field-from-row-0` (QAA) is preselected | Pass |
| VC-06: amount 0 | `record-payment-field-amount-error` "Nominal harus lebih dari 0", `record-payment-state-validation` | Pass |
| VC-06 / A19: date 2026-11-30 (today is 11-29) | `record-payment-field-date-error` "Tanggal tidak boleh di masa depan" | Pass |
| GV-06: QAA pays 0,50 with note | Row 1 "Dibayar sebagian", "Sudah dibayar USD 0,50", "Sisa USD 1,00". History row: "Pembayaran, QAA → Saya, USD 0,50, 29 Nov 2026" with `-correct` | Pass |
| GV-19: correct 0,50 → 0,40 | The correction screen says "Pembayaran awal USD 0,50 tetap di riwayat. Pembatalan dan pembayaran baru ditambahkan." Then QAA shows "Sudah dibayar USD 0,40", "Sisa USD 1,10". History, newest first: `event-row-0` "Koreksi … USD 0,40" (has `-correct`), `event-row-1` "Pembatalan USD 0,50 …" with text `USD -0,50` (no `-correct`), `event-row-2` "Pembayaran … USD 0,50, Dibatalkan" (no `-correct`). `ltdebug://db/counts` gives `payment_event=3` | Pass |
| GV-17: QAA `record-payment-pay-full` | Prefills `1,10` → "Lunas", "Sudah dibayar USD 1,50", "Sisa USD 0,00" | Pass |
| GV-18: QAB 1,70 | `dialog-payment-overpay`: "Catat lebih dari jumlah utangnya?" / "QAB berutang USD 1,50. Jika Anda mencatat USD 1,70, statusnya menjadi lebih bayar USD 0,20. Kelebihan ini tidak otomatis dikreditkan atau dikembalikan." **Cancel** → `payment_event` stays 4. **Confirm** → "Lebih bayar USD 0,20", "Sudah dibayar USD 1,70", "Sisa USD 0,00", `payment_event=5` | Pass |
| ST-SET-03: Settlements, per person | `settlements-currency-row-0` USD: owed to you **USD 0,00**, you owe USD 0,00. The overpay is not credited and the total never goes negative. QAB shows "LEBIH BAYAR USD 0,20", "100% terbayar". QAA is under `settlements-paid-toggle` "Lunas (1)". Footer: "Saran pelunasan akan hadir nanti." | Pass |
| Settlements, per bill | Person rows are "Lunas" / "Lebih bayar USD 0,20". The **bill chip shows "LEBIH BAYAR " with no amount** → D-QA-C7B-02 | **Partial** |
| ST-EXP-04 AC5 (D1) | Home: income `USD 0,00`, expense `USD 11,50` = the cycle-7a USD 10.00 expense + Me's share 1,50. The 3,20 recorded as payments is in neither | Pass |
| Durability | `run-as kill -9` → relaunch → `'[launch] db', 'OK'`. Per bill: "Lunas", "QAA, Sisa USD 0,00", "Lebih bayar USD 0,20", "QAB, Sisa USD 0,00". Owed to you USD 0,00 | Pass |
| Privacy | After the relaunch, `logcat -d` matched 0 lines for `QAnote50|QAsettle|QAA|QAB`. **Limit:** the driver cleared logcat several times while I was entering data, so this covers the relaunch, not the entry session | Partial evidence |

**Not run on the device for MO-016:** cross-currency settlements (L1 only, §1.2), GV-20/R5 revision after payment (no bill-edit UI tested), offline (D1 was in airplane mode the whole time, so everything above ran offline), D5, RTL, low storage, and TalkBack speech.

**HO-0218 verdict: PASS with two open S3/S4 defects (§6).** Neither blocks the ledger maths. No financial invariant failed.

## 3. HO-0220: MO-072 PDF probe on D5 (API 24) — **PASS**

Command (in the scratchpad `c7b/`):
```
QA/tools/intake/pdf-rounds.sh emulator-5560 4 pdf/qa-valid-2p.pdf pdf/qa-enc-rc4-128.pdf pdf/qa-trunc70.pdf pdf/qa-enc-aes128.pdf pdf/qa-bad-xref.pdf
```
Output. The `CRASHLOG` field shows only the `ActivityManager` start/died lines of the `:pdf` probe process, which starts and dies by design.
```
'[launch] db', 'OK'   pid 3318   tomb before 0
device emulator-5560 sdk 24 start app pid 3318
round 1 bad  qa-enc-rc4-128.pdf: 'pdf', 'ENCRYPTED', ''   app=3318
round 1 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'   app=3318
round 2 bad  qa-trunc70.pdf: 'pdf', 'CORRUPT', ''   app=3318
round 2 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'   app=3318
round 3 bad  qa-enc-aes128.pdf: 'pdf', 'ENCRYPTED', ''   app=3318
round 3 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'   app=3318
round 4 bad  qa-bad-xref.pdf: 'pdf', 'CORRUPT', ''   app=3318
round 4 good qa-valid-2p.pdf: 'pdf', 'OK', 'pages 2' 'pdf-page', 0, 'OK' 'pdf-page', 1, 'OK'   app=3318
cache:            crashbuf 0            tomb after 0
```
The app pid was **3318 across all 8 picks**. Every valid file opened with 2 pages, and both pages rendered OK. The encrypted (RC4-128 and AES-128) and corrupt files gave their own codes. Crash buffer 0, no tombstones, cache empty. HO-0220's pass rule is met. The run was 4 rounds, not the 10 of ST-RCP-02 AC3; cycle 6 already ran 10 rounds on the pre-R1 code.

## 4. PER-07 steps 5 and 5b (MO-057), D1 debug

### Step 5: DbSchemaTooNew — **PASS**
`ltdebug://db/user-version?v=7` → `'user-version', 'set', 7` → force-stop. Hashes (sha256, first 16 hex characters, taken through `run-as cat`):
```
before launch:  ebc8495bb835e76e databases/ledger.db   e3b0c44298fc1c14 databases/ledger.db-wal (0 bytes)   9a7985d01c64b479 no_backup/lt_db_dek_v1.bin
after 1-4:      ebc8495bb835e76e databases/ledger.db   (wal: file removed)                                  9a7985d01c64b479 no_backup/lt_db_dek_v1.bin
```
The second WAL "hash" (`97a4e033…`) is the hash of `cat: databases/ledger.db-wal: No such file or directory`, which I checked by re-running it. SQLite removed the empty WAL when the last connection closed. `ledger.db` (mtime 00:32, the bump) and the DEK are byte-identical.

| Sub-step | Present | Forbidden (`-retry`, `-reset`, `db-key-missing-*`, `dialog-data-delete-*`) |
|---|---|---|
| 1 first launch (`'[launch] db', 'DB_SCHEMA_TOO_NEW'`) | `db-schema-too-new-screen`, `-keep`, `-ref` ("Reference: data version 7, app supports 6"), `-update` | 0 |
| 2 after Back | same | 0 |
| 3 after force-stop + relaunch | same | 0 |
| 4 tap `-update` | Chrome opened (`FirstRunActivity`, the https fallback; the emulator has no store app). Back in the app: same hooks | 0 |

The case listed `db-schema-too-new-state-error` as always present. The spec (`onboarding.md` test hooks) says it is "absent until both store intents fail", and here the https intent succeeded. **The case was wrong, not the app.** I corrected `QA/cases/persistence.md` PER-07 step 5. Afterwards `user-version?v=6` restored the DB.

### Step 5b: tab labels
- `node QA/tools/i18n/nav-tab-length.mjs` first **failed** on the tool itself. It read the new `currencyNames.json` as a locale (5 × `undefined`). I fixed the tool to read locale files only (`xx.json` / `xx-YY.json`). Re-run: en `Home 4, History 7, Split bill 10, Settle up 9, Settings 8`; id `Beranda 7, Transaksi 9, Split bill 10, Pelunasan 9, Pengaturan 10` → `nav.tab PASS`, exit 0.
- Tabs were selected only by testID (`tab-home`, `tab-transactions`, `tab-split`, `tab-settlements`, `tab-settings`): Pass.
- Font scale 1.0 and 1.15: labels "Beranda", "Transaksi", "Split bill", "Pelunasan", "Pengaturan", untruncated, and content-desc equals the label: **Pass**.
- Font scale **1.5**: labels are empty (icon-only) and content-desc still equals the `nav.tab.*` text: **Pass**.
- Font scale **1.3** (`settings get system font_scale` → `1.3`): **labels still shown**, both live and after a cold relaunch (below). COMPONENTS §L2 says icon-only **at or above** 1.3. → **D-QA-C7B-01 (S3)**.

Cold-relaunch check of the 1.3 result (`font_scale 1.3` → `am force-stop` → `am start` → 12 s):
```
relaunch at 1.3
text="" text="Beranda" text="" text="Transaksi" text="" text="Split bill" text="" text="Pelunasan" text="" text="Pengaturan"
```
Font scale was reset to `1.0` afterwards. **Step 5b: Partial** (key length, testID selection, 1.0, 1.15 and 1.5 pass; the 1.3 boundary fails, D-QA-C7B-01).

## 5. QA-019 on D5 — **Blocked**

The task asks for these runs "when the host is idle". The host never was: load average 12–17 for the whole session, with Mobile's 5556/5558 running. Single `uiautomator dump` calls took minutes on D1 (API 37), and in cycle 7a API 24 dumps already took over 60 s under lighter load. So VC-09 ×20, NEG-01b, the ST-EXP-03 category filter and ST-ONB-02 on D5 were **not run**. D5 was used only for HO-0220. Note that D5 now holds the **debug** build with a fresh (empty) DB, because the release app was uninstalled.
The ST-EXP-04 AC5 payment step is now unblocked by MO-016's UI. It **passed on D1** (§2) and at L1 (§1.2). The D5 row is still Blocked with QA-019.

## 6. Defects and questions

### D-QA-C7B-01 (S3): tab labels are not icon-only at font scale exactly 1.3 (COMPONENTS §L2, UX-005)
- **Owner:** lt-mobile-engineer (MO-060/MO-061). **Build:** `405c777` debug, D1 API 37.
- **Steps:** `adb shell settings put system font_scale 1.3` → open the app → `uiautomator dump` the tab bar.
- **Expected:** at `fontScale >= 1.3` the tabs are icon-only (`tabBarShowLabel: false`).
- **Actual:** at 1.3 the five labels are still rendered. At 1.5 they are hidden. 1.3 is a standard Android font-size step.
- **Likely cause (from the code, not proven on the device):** `useLargeText()` compares `useWindowDimensions().fontScale >= layout.largeTextScale (1.3)`. Android stores font scale as a float, so `1.3f` reaches JS as about `1.2999999523`, which is `< 1.3`. A small epsilon (`>= 1.3 - 1e-3`) or a rounded comparison would fix it. Every L1–L4 rule that uses `useLargeText` has the same boundary bug.

### D-QA-C7B-02 (S3): the bill-level OVERPAID chip in Settlements has no amount
- **Owner:** lt-mobile-engineer (MO-016). **Build:** `405c777` debug, D1.
- **Steps:** a bill where one debtor overpaid (TC-SET-16-01 step 6) → Settlements → `settlements-view-bill`.
- **Expected:** the status chip states the overpaid amount, as the person rows do ("Lebih bayar USD 0,20").
- **Actual:** `settlements-bill-row-0-status` text "LEBIH BAYAR " and content-desc "Lebih bayar " end in an empty amount. `SettlementsScreen.tsx:145` passes no `overpaid` to `StatusChip`, and the `settle.status.overpaid` string interpolates `{amount}` with `''`. TalkBack reads an incomplete status.
- **Note:** a bill can have overpaid debtors in more than one currency only if it has several currencies, which it cannot. So the sum of the excess over the bill's positions is well defined.

### D-QA-C7B-03 (S4): the Settlements bill caption uses the question string as a label
`settlements-bill-row-0` caption: "29 Nov 2026 · Siapa yang membayar? Saya" (`t('bill.payer.title')` = "Who paid?"). It should be a statement such as "Paid by Me". The same content-desc also repeats each name ("QAA, QAA, Sisa …"). The bill review row repeats names too: "QAA, berutang ke Saya, QAA, USD 1,50". Owner MO-016 / UX copy.

### Notes (not filed)
- `bill.overpaid.explain` on bill detail says "QAB sudah membayar USD 1,70, USD 0,20 lebih dari **bagian barunya**" ("their new share"), even when no revision exists. This is copy for UX (MICROCOPY).
- The reversal row is `text="USD -0,50"`, but its amount content-desc reads "USD 0,50" without a sign. The row title "Pembatalan USD 0,50" carries the meaning, so this is S4 at most, for UX-007.

### Q-C7B-1 (PM/UX): person badge when one bill is overpaid and others are open
For Budi with [UNPAID, OVERPAID, UNPAID] across three bills, `combinedStatus` shows **PARTIAL** ("Dibayar sebagian") although nothing was paid on the open bills. ST-SET-03 does not define this case. Should it be UNPAID plus an overpaid note? I pinned the current behaviour in `mo016.qa.test.ts` so that any change is deliberate.

## 7. Not run / Blocked
- QA-019 (VC-09, NEG-01b, ST-EXP-03 category, ST-ONB-02, and ST-EXP-04 AC5 on D5): **Blocked**, the host was not idle (§5).
- MO-016 on D5, RTL, low storage, TalkBack speech, and the cross-currency device check: not run (cross-currency is covered at L1).
- No release build this wave, so the release log-privacy check for payment data is not done. It is needed for G5.
- MO-072 ran 4 alternating rounds, not 10.
