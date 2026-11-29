# Test cases — Encrypted persistence: kill -9, API 24 open, R8 release open (HO-0120)

**Owner:** lt-qa-engineer · **Rev:** 2, 2026-11-23 (cycle 6: PER-02 driver, PER-04 runnable, PER-05..PER-07 from HO-0176 and HO-0162) · **Traces:** NFR-007, AC-008, ST-SPL-04 AC1 (all-or-nothing), ADR-MO-004 (SQLCipher via op-sqlite), MO-010, MO-011, MO-040, MO-041, TEST_STRATEGY §6 (D1/D4/D5) and §9.3 (fault-injection hook).
**Devices:** emulator only (DEC-T-107). **Evidence for the 2026-11-23 runs:** [`../reports/2026-11-23-intake-corpus.md`](../reports/2026-11-23-intake-corpus.md) §6.

The MO-010 debug harness (`MOBILE/src/app/debug/persistenceSpike.ts`, `__DEV__` only) logs `[MO-010]` lines: `open`, `cipher_version`, `counts before` / `after-commit`, 9 constraint probes, a rolled-back transaction and a 10k-row bench transaction that is rolled back. The cases below use it until MO-040 provides the real fault-injection hook (TEST_STRATEGY §9.3).

How to load JS without Metro (works on every row, including API 37 where Metro needs `ACCESS_LOCAL_NETWORK`): bundle with `npx react-native bundle --platform android --dev true --entry-file index.js --bundle-output <scratch>/index.android.bundle`, add it as `assets/index.android.bundle` to a copy of the debug APK, `zipalign -p 4`, `apksigner sign` with `MOBILE/android/app/debug.keystore`. With no packager reachable, the debug build loads the asset bundle. Record the bundle's source commit and confirm that `git status MOBILE` is clean.

## PER-01 · kill -9 during an open transaction (harness bench), ×10

| Step | Action | Expected |
|---|---|---|
| 1 | Fresh install on D1. Launch once and let the harness finish | `open OK`, `counts after-commit … txn N` |
| 2 | Loop 10×: launch; wait for `'after-commit'`; wait a random 0.15–1.15 s (inside the ~1.5 s bench transaction); `adb shell run-as com.lord.expenseTracker kill -9 <pid>` | `'done'` not logged before the kill (the kill hit the open transaction) |
| 3 | Next launch reads `counts before` | `open OK` every time. `before.txn` = the previous `after-commit.txn` exactly: the committed row is kept, and no bench row (10,000 per run) survives |

Pass: 10/10. A single extra or missing row is **S1** (data loss/corruption). Repeat on D5 at RC.

## PER-02 · kill -9 mid-UnitOfWork on a real save path

**Rev 2 (HO-0181).** Runnable now with the HEAD hooks: `ltdebug://db/fault?latency=<ms>` puts a delay before every statement and every unit of work (on the harness connection and the composition root's), and `ltdebug://db/roundtrip` runs the real repositories through `SqlUnitOfWork` (person, txn, bill create = bill + revision + 2 participants + item + 2 shares, addRevision, payment, draft). Driver: [`../tools/persistence/per02-kill-uow.sh`](../tools/persistence/per02-kill-uow.sh) `<serial> 20 200` kills at a random 2.6–9.0 s, which at 200 ms per statement falls in the bill-create and addRevision units. After relaunch it reopens and checks: `bill_participant = 2·rev`, `bill_item = rev`, `bill_item_share = 2·rev`, `bill ≤ rev ≤ 2·bill`, `payment_event ≤ bill`, and no count went down. **Limit:** the window is timed, not statement-exact. The deterministic hook below (kill after statement n) is still wanted for payment and delete-all units, which the timed window does not reach.

**Run cycle 6 (`470212d`):** D5 API 24 **20/20 Pass**, D1 API 37 **20/20 Pass** ([`../reports/2026-11-23-cycle6-verification.md`](../reports/2026-11-23-cycle6-verification.md) §2).

Original design (deterministic hook, still open with MO):

Needs the debug fault hook from TEST_STRATEGY §9.3 / UX-010 §2.2: a deep link such as `ltdebug://fault/uow-kill?after=<n>` that kills the process after the n-th statement of a bill confirm, payment record or delete-all.

| Step | Action | Expected |
|---|---|---|
| 1 | Create bill draft [Me, A, B], equal 100.00 | Draft saved |
| 2 | Arm the hook for n = 1 … k (every statement boundary of confirm), confirm, process dies | — |
| 3 | Relaunch, read bill + revision + participants + payment events (debug read-back hook or `run-as` + SQLCipher CLI with the debug key) | **Either** nothing of the confirm exists (the draft is intact), **or** everything exists and Σ shares = total (I1). Never a revision without participants, participants without a revision, or a payment without its bill |
| 4 | Repeat 20× across all boundaries (G2: 20/20), the same for record payment and delete all (PRV-14) | 20/20 all-or-nothing |

## PER-03 · DB open on the minSdk floor (D5, API 24)

| Step | Action | Expected |
|---|---|---|
| 1 | `adb -s emulator-5560 install -g <debug apk with bundle>`; launch | Installs (minSdk 24) and no crash |
| 2 | Read the `[MO-010]` lines | `open OK`; `cipher_version 4.19.0 community` (the same as D1); `user_version 1`, `foreign_keys 1`; 9/9 probes `rejected`; rollback `true`; `done` |
| 3 | Force-stop and relaunch | `open OK`; `counts before` = the previous `after-commit` |
| 4 | Pull `databases/ledger.db` with `run-as … cat`; `sqlite3 ledger.db "select 1"` | `file is not a database` (encrypted) |

## PER-04 · R8 release build opens the DB (smoke)

R8 can strip or rename classes that JNI or TurboModules reach by reflection (`LtVault` keystore wrapper, op-sqlite's JSI installer), and that breaks only release builds.

| Step | Action | Expected |
|---|---|---|
| 1 | Install `app-release.apk` (or the AAB through bundletool) on D1 and D5; launch | No `FATAL EXCEPTION`, no `UnsatisfiedLinkError` / `ClassNotFoundException` / `NoSuchMethodError` in logcat |
| 2 | Go through the first path that opens the ledger (onboarding finish → Home) | Home shows; no "database could not be opened" state (`db-open-failed-screen` not visible) |
| 3 | `adb root` (google_apis image), then `ls -l /data/data/com.lord.expenseTracker/databases/` | `ledger.db` exists, and its first 16 bytes are not `SQLite format 3\0` |
| 4 | Force-stop, relaunch | Home shows the same data (opened with the keystore key after R8) |

**Result cycle 6:** **Pass** on D5b API 25, R8 release of `470212d` ([`../reports/2026-11-23-cycle6-verification.md`](../reports/2026-11-23-cycle6-verification.md) §3). **Status (cycle 6):** runnable since MO-054 (composition root opens the DB at launch, `[launch] db <code>`). Release built from HEAD with a scratch key in the QA scratchpad (key deleted after). On a non-debuggable build use `adb root` for step 3.

**Status 2026-11-23 (cycle 5):** blocked. The release APK from 2026-11-21 launches under R8 with no crash on D4, but no release code path opens the DB yet. `openLedgerDb` is called only from the debug harness, and the release data dir has no `databases/` directory. This case becomes runnable when MO-011/MO-040 wires the DB open into the app start or onboarding.

## PER-05 · Save guard rejects an `allocation_input` that does not reproduce the stored shares (HO-0176, BE REVIEW-MIGRATION-002 F2/A3)

**Status (cycle 6, `470212d`):** Pass at L2. Steps 2 and 4 are MO's `__tests__/infrastructure/migration004.test.ts`; steps 1, 3 and 5 are QA's [`../tests/jest/ho0176.qa.test.ts`](../tests/jest/ho0176.qa.test.ts) (3/3). Device step: Blocked until a bill-save UI exists. Evidence: [`../reports/2026-11-23-cycle6-verification.md`](../reports/2026-11-23-cycle6-verification.md) §4. Layer: L2 integration (Jest, repositories against the Node SQLite double) plus one device run through the debug harness.

| Step | Action | Expected |
|---|---|---|
| 1 | Build a valid bill: IDR, [Me, A, B], one item Rp100.000 split equal; shares are what `allocateBill` returns (largest remainder by position, quantum from the stored metadata: IDR app_digits 0 → 1 rupiah) | Save OK, 1 revision |
| 2 | Same content, but move one allocation quantum from participant 0 to participant 1 (Σ shares still = total) | Rejected with the guard's code; no row in any table changes (counts identical before/after) |
| 3 | Same as 1, but `allocation_input` says `participants: [0, 1]` while 3 participants carry shares | Rejected; no rows |
| 4 | `allocation_input = null` (A4) | Rejected; no rows |
| 5 | `addRevision` with a mismatching input on an existing bill | Rejected; revision 1 still current and byte-identical (I5, I13) |

Pass: every mismatch is rejected inside the unit of work (all or nothing). A mismatch that saves is **S1** (stored shares would not be reproducible, I5).

## PER-06 · A payment keeps its local date across time zones (HO-0176, MONEY_RULES G-7, ST-SET-01 AC5)

**Status (cycle 6, `470212d`):** step 4 (Jest) Pass, [`../tests/jest/ho0176.qa.test.ts`](../tests/jest/ho0176.qa.test.ts). Steps 1–3 on a device: Blocked, no payment-recording UI yet. Evidence: [`../reports/2026-11-23-cycle6-verification.md`](../reports/2026-11-23-cycle6-verification.md) §4.

| Step | Action | Expected |
|---|---|---|
| 1 | Device zone Asia/Jakarta (`adb shell service call alarm 3 s16 Asia/Jakarta`, or `setprop persist.sys.timezone` on the emulator), clock 2026-11-23 23:30 local | — |
| 2 | Record a payment of 50.000 on bill B1 | Stored `occurred_on = 2026-11-23`, `occurred_tz = Asia/Jakarta`; `occurred_at` = 16:30 UTC (informational) |
| 3 | Change the device zone to Asia/Tokyo (now 2026-11-24 01:30 local); relaunch | Payment still listed under **23 Nov 2026**; a date filter 23–23 Nov includes it, 24–24 Nov excludes it |
| 4 | Jest: the same with a fixed clock and both zones injected | Same |

Fail = the date moves with the viewer's zone (S2: wrong data shown; S1 if a report total or settlement status changes).

## PER-07 · DB-state screens never offer reset too early (HO-0162, onboarding §4–5, flows README §2.2)

**Run 2026-11-23 (cycle 6, D1, debug `470212d`):** steps 1–4 and 6 Pass, step 5 Blocked (no `user_version` hook). Evidence: [`../reports/2026-11-23-cycle6-verification.md`](../reports/2026-11-23-cycle6-verification.md) §5. Rev 3: steps 1–2 corrected (the unwrap fault gives DbOpenFailed, not DbKeyMissing); DbKeyMissing is reached with `DebugDeleteKekReceiver`.

Hooks: `adb shell am broadcast -n com.lord.expenseTracker/.vault.DebugHooksReceiver --es cmd unwrap-fault-on|unwrap-fault-off`, `DebugDeleteKekReceiver`, `ltdebug://db/reload` (keeps native flags across a JS reload).

| Step | Action | Expected (each is a hard assertion; a violation fails the test) |
|---|---|---|
| 1 | `unwrap-fault-on` (transient Keystore `ProviderException`), then `ltdebug://db/reload` | `db-open-failed-screen` with `db-open-failed-retry` only (K1: a transient Keystore error is `KEYSTORE_FAILED` → retryable → DbOpenFailed, never a reset). **Fail if any `db-key-missing-reset` or `dialog-data-delete-*` hook appears** |
| 2 | Tap retry while the fault is still on | Still `db-open-failed-screen`, retry only; DEK file hash unchanged |
| 3 | `unwrap-fault-off`, retry | Home; data and DEK unchanged — retry never wipes or regenerates the key |
| 4 | `adb shell am broadcast -n com.lord.expenseTracker/.vault.DebugDeleteKekReceiver`, then `ltdebug://db/reload` | `db-key-missing-screen` stage 1: `db-key-missing-retry` present, **`db-key-missing-reset` and `db-key-missing-state-error` absent**. Tap retry → stage 2: `db-key-missing-state-error`, `db-key-missing-no-export`, `db-key-missing-reset` present. **Fail if `db-key-missing-reset` was ever visible before a retry failed** |
| 5 | Schema too new (debug `user_version` bump; runs once MO-057 lands) | **Present:** `db-schema-too-new-screen`, `db-schema-too-new-update`, `db-schema-too-new-keep`, `db-schema-too-new-ref` (HO-0194). `db-schema-too-new-state-error` appears **only after** `update` finds neither a store app nor a browser (onboarding.md test hooks: "absent until both store intents fail"); rev 4, cycle 7b. The ref text shows found > supported version. **Absent (hard fail if any appears, also after back, relaunch and tapping update):** `db-schema-too-new-retry`, `db-schema-too-new-reset`, any `db-key-missing-*`, any `dialog-data-delete-*`. DB file hash and DEK hash unchanged after the step (nothing wiped). `update` opens the store listing or the `state.dbTooNew.noStore` text, never a delete flow |
| 5b | Tab labels (HO-0194, COMPONENTS §L2; runs once MO-057 lands) | Tabs are selected **only by testID** (`tab-*`). `node QA/tools/i18n/nav-tab-length.mjs` → `nav.tab PASS` (all five `nav.tab.*` ≤ 10 code points in every shipped locale). On D1 at font scale 1.0 and 1.15, `uiautomator dump` shows each tab label untruncated (text equals the `nav.tab.*` value; no `…`). At font scale ≥ 1.3 the labels are icon-only and content-desc still equals the `nav.tab.*` text |
| 6 | Stage 2 → reset → the 2-step delete dialogs (`dialog-data-delete-step1` with `dataDelete.step1.bodyNoExport`) | Onboarding after confirm; PRV-13 inventory rules apply |
