# Test cases — Encrypted persistence: kill -9, API 24 open, R8 release open (HO-0120)

**Owner:** lt-qa-engineer · **Rev:** 1, 2026-11-23 · **Traces:** NFR-007, AC-008, ST-SPL-04 AC1 (all-or-nothing), ADR-MO-004 (SQLCipher via op-sqlite), MO-010, MO-011, MO-040, MO-041, TEST_STRATEGY §6 (D1/D4/D5) and §9.3 (fault-injection hook).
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

## PER-02 · kill -9 mid-UnitOfWork on a real save path (blocked until MO-040)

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

**Status 2026-11-23:** blocked. The release APK from 2026-11-21 launches under R8 with no crash on D4, but no release code path opens the DB yet. `openLedgerDb` is called only from the debug harness, and the release data dir has no `databases/` directory. This case becomes runnable when MO-011/MO-040 wires the DB open into the app start or onboarding.
