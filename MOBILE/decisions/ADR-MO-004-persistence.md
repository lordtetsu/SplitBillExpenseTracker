# ADR-MO-004 — Encrypted local persistence (op-sqlite + SQLCipher, Keystore-wrapped key)

- **Status:** Proposed (one-way door) → **review requested from lt-devops-security** (security of key design, OpenSSL C1–C3, R8). Becomes Accepted after that review; logged as DEC-ARCH-01.
- **Date:** 2026-11-20 · **Owner:** lt-mobile-engineer · **Task:** MO-010
- **Related:** ADR-MO-002 (Decision 8 criteria, Decision 9 C1–C7), REVIEW-MONEY_RULES-B7 (K1, K3), INFRA/security/THREAT_MODEL.md §4 (MO-010 row, T1–T3), INFRA/security/REVIEW-op-sqlite-openssl.md (C1–C4), HO-0062, HO-0074, HO-0080, HO-0090, HO-0104.
- **Dependencies added:** `@op-engineering/op-sqlite` **19.0.5** (exact; MIT; published 2026-11-05, 15 days before adoption). Transitive native: `io.github.ronickg:openssl:3.6.2-3` (Apache-2.0; POM label says SSLeay, see review F4). Custom code: one app-local TurboModule `LtVault` (~150 LOC Kotlin). **No** keychain/crypto JS library.

## Context

v1.0 keeps all financial data on the device; the encrypted DB is the source of truth (AGENTS.md). ADR-MO-002 shortlisted op-sqlite+SQLCipher (primary) and expo-sqlite SQLCipher (fallback) and required on-device evidence. Reference device: Samsung SM-S928B, Android 17 / API 37 (DEC-T-056), debug build.

## Decision 1 — Driver: op-sqlite 19.0.5 with `"op-sqlite": {"sqlcipher": true}`

| Criterion (ADR-MO-002 D8) | Result |
|---|---|
| RN 0.88.1 New Arch, AGP 9.2.1, Gradle 9.4.1, NDK 27, Hermes | Builds and runs (JSI host object). `assembleDebug` and a throwaway-signed `assembleRelease` with R8 both green. |
| minSdk 24 | op-sqlite minSdk ≤ 24; not yet run on an API 24 emulator (→ QA/MO-041 matrix). |
| 16 KB pages | `zipalign -c -P 16` **Verification successful** (debug and release). ELF `p_align` 0x4000 on all 64-bit libs (`libcrypto.so`, `libop-sqlite.so`). 32-bit libs 0x1000 (not required). |
| License | op-sqlite MIT; SQLCipher Community BSD-style; OpenSSL Apache-2.0 → licences screen. |
| Maintained | 25+ releases in 2026, last 2026-11-05. |
| Size | See §Bundle impact. |
| Egress | None by design (no network code in the SQLCipher build path). OPS-005 confirms with capture. |
| iOS path | Same library on iOS (SQLCipher via CocoaPods); key adapter becomes a Keychain-backed `LtVault` in v1.2. |

Runtime evidence: `PRAGMA cipher_version` = `4.19.0 community`, `PRAGMA cipher_provider_version` = `OpenSSL 3.6.2 7 Apr 2026`.

**Why not the alternatives.** expo-sqlite SQLCipher pulls in Expo Modules core (extra runtime and build surface) for no gain. Zetetic `net.zetetic:sqlcipher-android` has first-party packaging but no RN JSI binding; we would write and maintain the whole driver bridge. No blocker was found in op-sqlite, so the fallback was not built.

## Decision 2 — Key management

- **DEK:** 32 random bytes from `SecureRandom`, generated natively.
- **KEK:** Android Keystore AES-256-GCM key, alias **`lt_db_kek_v1`** (constant literal), non-exportable, `setRandomizedEncryptionRequired(true)`, no user-auth binding (app lock is v1.1, DEC-T-048), no StrongBox (latency; TEE is the default).
- **Stored:** only the wrapped blob `noBackupFilesDir/lt_db_dek_v1.bin` = `0x01 ‖ IV(12) ‖ GCM(DEK)(32) ‖ tag(16)` = 61 bytes, AAD `lt-db-dek-v1`, written with `AtomicFile`.
- **DB file:** `databases/ledger.db` (constant literal owned by native, read by JS via `dbFileName()`; not derived from the package name — HO-0074).
- **SQLCipher keying:** the DEK is passed as the raw-key literal `x'<64 hex>'` through op-sqlite's `sqlite3_key_v2` path (no `PRAGMA key` string, no PBKDF2 over a passphrase because the key is already random).
- **Adapter:** custom TurboModule `LtVault` (codegen spec `src/infrastructure/security/specs/NativeLtVault.ts`, Kotlin in `android/app/src/main/java/com/lord/expenseTracker/vault/`). `react-native-keychain` was rejected: it stores *secrets* in SharedPreferences via its own cipher layer, offers more surface than needed, and we would still need custom code for the "DB present / key missing" rule. Our module is ~150 LOC, uses only platform APIs, and has no dependency.

### State table (native `loadDbKey`)

| Keystore alias | Wrapped blob | DB file | Result |
|---|---|---|---|
| yes | yes | any | unwrap → key. **Only** `AEADBadTagException`, `KeyPermanentlyInvalidatedException` or a bad blob length/format → **`DB_KEY_INVALID`**. Any other Keystore/provider error → **`KEYSTORE_FAILED`** (JS `DB_OPEN_FAILED`, retryable, never routes to reset) — MO-046 K1 |
| no or blob missing | — | **exists** | **`DB_KEY_MISSING`** — never create a new key over an existing DB |
| no or blob missing | — | absent | fresh install: delete leftovers, create KEK + DEK, write blob |

`loadOrCreate` and `wipe` are `@Synchronized` on the same monitor (MO-046 K2).

JS (`openLedgerDb`) adds one rule: SQLCipher checks keys lazily, so the first read after `open` returning `SQLITE_NOTADB` (26) maps to **`DB_KEY_INVALID`**. Unknown failures map to `DB_OPEN_FAILED`, never to a key error. Typed union: `DbOpenError` in `src/application/ports/persistence.ts`. Presentation shows the explicit reset screen (UX spec, HO-0062); the app never resets silently.

### Delete all data (HO-0062)

`VaultLifecycle.wipeAll()` closes the DB, then native `wipeVault()` deletes in this order: `ledger.db`, `-wal`, `-shm`, `-journal` → contents of `files/` and `cache/` → wrapped blob → **Keystore alias last**. Any failure before the alias stops the wipe, so the DB is never left on disk without its key. MO-037 adds the UI and `setRecentsScreenshotEnabled(false)`.

### Residual: the key crosses JS once per open

op-sqlite's API takes the key from JS, so the hex literal exists as an immutable Hermes string while `open()` runs (it cannot be zeroed). It is never stored, logged or put in state; the DEK byte array is zeroed natively. THREAT_MODEL T1 ("never stored in plaintext in prefs or JS") is met for *storage*; for *memory* this is the same exposure as T2 (root reads process memory), which is an accepted residual. Hardening option if DevOps-Sec wants it: a C++ TurboModule that unwraps via JNI and calls op-sqlite's C++ open directly (couples us to op-sqlite internals; not proposed for v1.0). **DevOps-Sec decision requested.**

### Attachments (THREAT_MODEL §4 asks MO-010 to decide)

**Decision: (a) encrypt attachments at rest**, with a separate Keystore-wrapped file key in the same `LtVault` pattern and platform `javax.crypto` AES-256-GCM per file (no Tink, no new dependency). Designed and implemented in MO-031; until then no attachment bytes are written. If MO-031 finds this infeasible, the fallback is (b) with the limited privacy claim, which needs a new review.

## Decision 3 — Schema skeleton and plumbing (C1–C7, MONEY_RULES B1, B7 K1/K3)

Migration 001 (`src/infrastructure/db/migrations.ts`), verified on the device:

| Rule | Implementation |
|---|---|
| C1 UUIDv4 | `id TEXT PRIMARY KEY CHECK (length(id)=36)`; `IdGenerator` uses native `java.util.UUID.randomUUID()` (SecureRandom v4) and rejects non-v4 (`EntityId` brand in `src/domain/shared/entityId.ts`). |
| C2 rev / schema_version / UTC | Every syncable table: `rev ≥ 1`, `schema_version` (explicit, no default), `created_at`/`updated_at` **UTC epoch ms INTEGER**. |
| C3 rev ≠ bill revision | `bill_revision` is a new immutable row (`bill_revision` column, `UNIQUE(bill_id, bill_revision)`), triggers block UPDATE/DELETE. |
| C4 tombstones | `deleted_at` on mutable entities (`person`, `txn`, `bill`); hard DELETE of `person` blocked. |
| C5 insert-only events | `payment_event` with `CHECK (rev = 1)`, `reverses_event_id` FK, UPDATE/DELETE triggers abort. |
| C6 one write path | `SqlUnitOfWork.run()`; repositories get SQL only through `sqlOf(scope)` (throws for a foreign scope). |
| C7 outbox no-op | `TxScope.enqueue()` exists and writes nothing in v1.0. |
| K1 Me | `person.is_self` + `UNIQUE INDEX person_single_self ON person(is_self) WHERE is_self = 1 AND deleted_at IS NULL`; trigger blocks un-flagging or tombstoning Me. Me gets a random UUID. |
| K3 names | `bill_participant.person_id` FK, no name column, `UNIQUE(bill_revision_id, person_id)`. "(2)" suffix is display-only. |
| B1 money rows | `txn`, `bill_revision`, `payment_event` store `currency`, `iso_exponent`, `app_digits`; amounts `INTEGER` with `typeof = 'integer'` and `0..999999999999999`. Participant shares inherit the snapshot metadata from their `bill_revision`. Registry version on `bill_revision.registry_version`; `app_meta` key/value table for the DB-level registry version (MO-011 seeds it). |
| HO-0062 draft | `bill_draft` with `slot INTEGER UNIQUE CHECK (slot = 1)` → exactly one open draft; device-local, never synced. |
| Migrations | Forward-only runner on `PRAGMA user_version`; each migration + version bump in one transaction; a DB newer than the app → `DB_SCHEMA_TOO_NEW` (no downgrade). Never edit a shipped migration. |

Connection pragmas: `foreign_keys = ON`, `journal_mode = WAL` (WAL frames are SQLCipher-encrypted). Full repositories, categories, preferences and the change-event hook for `useLiveQuery` are MO-011.

## Decision 4 — Backup and device transfer (policy C3, HO-0074, HO-0104)

`allowBackup="false"` kept. Added `android:dataExtractionRules="@xml/data_extraction_rules"` (API 31+) excluding `root, file, database, sharedpref, external, device_root, device_file, device_database, device_sharedpref` in both `<cloud-backup>` and `<device-transfer>`, and `android:fullBackupContent="@xml/backup_rules"` (API 24–30) with the same exclusions. No `<cross-platform-transfer>` element. The wrapped key also lives in `noBackupFilesDir`. `bmgr`/D2D runtime test is OPS-005.

## Decision 5 — OpenSSL conditions (HO-0080)

- **C1 (≥ 3.6.5): not closable in the spike.** Maven Central still has only `io.github.ronickg:openssl:3.6.2-3` (metadata lastUpdated 2026-10-05); Google's `com.android.ndk.thirdparty:openssl` stops at 1.1.1q. A Gradle version override therefore has nothing to point to. **Reachability note** (from the official 3.6.3/3.6.4/3.6.5 release notes, `gh api repos/openssl/openssl/releases/tags/openssl-3.6.x`): SQLCipher 4 with the OpenSSL provider calls only AES-256-CBC, HMAC-SHA512, PBKDF2-HMAC-SHA512 and `RAND_bytes`; the only attacker-influenced input is the DB file bytes (CBC decrypt + HMAC check). The fixed issues are in PKCS7, CMS, CMP, CRMF, OCSP, CRL, PKCS#12, QUIC, DTLS/TLS/`SSL_*`, ASN.1 parsing, FFC-DH, EC/SM2 scalar multiplication, and AEAD/OCB/SIV/GCM-SIV/CCM handling on `EVP_Cipher`. None is in the CBC/HMAC/PBKDF2/RAND path SQLCipher uses, and we never parse ASN.1/X.509 or use TLS from this library (`libssl.so` is not even packaged). **Assessment: not reachable.** This is a per-function mapping, not a code audit.
  **G2 plan:** (1) MO-044: build our own prefab AAR from `ronickg/ndkports` at OpenSSL 3.6.5 in CI, verifying OpenSSL's own PGP signature on the tarball, publish into an in-repo Maven dir, and switch with Gradle `dependencySubstitution` + new verification-metadata entries (review option B). (2) In parallel, the owner may file an upstream request for a 3.6.5 build (option D; external account action, so not done by an agent). (3) If neither lands before G2: DevOps-Sec signs the reachability note above as a logged exception with 30-day expiry (review C1).
- **C2: done.** `android/gradle/verification-metadata.xml` verifies `io.github.ronickg:openssl:3.6.2-3` `.aar`, `.module`, `.pom` by sha256 (matching Central's `.sha256`) **and** PGP key `983CAC94D6092442850E0C5C43E9CCE06DB753B8` (armored keyring `android/gradle/verification-keyring.keys`, fetched from keyserver.ubuntu.com, key servers disabled at build time). Scoped with `<trust group="^(?!io[.]github[.]ronickg$).*$" regex="true"/>` so the rest of the build is unaffected. Negative tests: wrong sha256 → `One artifact failed verification: openssl-3.6.2-3.aar`; wrong key → same failure; restored → green.
- **C3: done.** `libssl.so` is **not packaged** (op-sqlite links only `openssl::crypto`; prefab packages only linked libs). APK `lib/` contains `libcrypto.so` + `libop-sqlite.so` per ABI only. A defensive `packaging.jniLibs.excludes += ["**/libssl.so"]` is added; DB still opens.
- **C4:** DevOps-Sec (OPS-007).

## Decision 6 — R8 for release: ON

`enableProguardInReleaseBuilds = true`. Reasons: THREAT_MODEL §4 / OPS-004 requires it; it removes unused code and makes reverse engineering of our adapters a little harder; op-sqlite's JNI entry points are kept by an explicit `-keep class com.op.sqlite.** { *; }` (plus the default native-method rule); our TurboModule is instantiated directly by `VaultPackage` and survives. Evidence: arm64 `assembleRelease` with a throwaway, non-committed, scratch keystore → `minifyReleaseWithR8` green, `com/op/sqlite/OPSQLiteBridge` and `LtVault` present in dex, release manifest = `INTERNET` + the AndroidX dynamic-receiver permission only. The release APK was **not** run (device rule: debug only) → REL/OPS smoke test on the first internal build must open the DB.

## Evidence (device RRCX106XHXE, SM-S928B, API 37, debug, 2026-11-20)

Harness: `src/app/debug/persistenceSpike.ts`, run from `index.js` only under `__DEV__`; logs tag `[MO-010]`, codes/counts/timings only, synthetic rows.

1. **Fresh install, write in one transaction:** `open OK 713ms file ledger.db` · `user_version 1 foreign_keys 1` · `counts before person 0 bill 0 payment_event 0 txn 0` → `after-commit person 2 bill 1 payment_event 1 txn 1` (person, bill, bill_revision, 2 participants, payment_event, txn in **one** UoW).
2. **Force-stop, reopen, read back:** `am force-stop` → relaunch: `counts before person 2 bill 1 payment_event 1 txn 1` (Me reused, not duplicated).
3. **Schema probes (all rejected):** second Me → UNIQUE; un-flag Me / tombstone Me → SELF_IMMUTABLE; UPDATE/DELETE payment_event → IMMUTABLE_ROW; UPDATE bill_revision → IMMUTABLE_ROW; duplicate participant → UNIQUE; `10.5` amount → CHECK; second bill draft → UNIQUE. UoW throw → `rollback bill count unchanged true`.
4. **Encryption:** `run-as` copy of `ledger.db` + `-wal` into the app's own `cache/` (nothing pulled off the device); `head -c 16 | od -c` = `304 307 240 \r W f 276 340 305 360 [ 330 357 303 g 202` (random salt, not `SQLite format 3`); `grep -c` for `SQLite format 3`, `CREATE TABLE`, `Asia/Jakarta`, `Spike friend` = 0 in both files; copies deleted.
5. **DbKeyInvalid:** zeroed 4 bytes of the wrapped blob (backup kept in app cache) → `open FAILED {"code":"DB_KEY_INVALID"}`; restored → `open OK`, rows intact.
6. **DbKeyMissing:** `am broadcast -n com.lord.expenseTracker/.vault.DebugDeleteKekReceiver` (debug source set only, guarded by `android.permission.DUMP` so only adb shell can send it) → `debug: KEK alias deleted` → `open FAILED {"code":"DB_KEY_MISSING"}`; DB and blob untouched (no silent re-key); second launch same result, 0 FATAL in logcat.
7. **Bench:** 10,000 single-row inserts via `tx.execute` in one transaction 4.9–8.2 s; filtered date-range query over them 2–9 ms (rolled back). Bulk paths (import/restore) should use `executeBatch`/prepared statements → MO-011.
8. **libcrypto in APK:** `strings lib/arm64-v8a/libcrypto.so` → `OpenSSL 3.6.2 7 Apr 2026` (matches runtime pragma).
9. **Manifest:** release permissions `INTERNET`, `com.lord.expenseTracker.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; debug adds `SYSTEM_ALERT_WINDOW`, `ACCESS_LOCAL_NETWORK` (RN dev tooling, debug only). **No CAMERA, no AD_ID** (C4). `allowBackup=false`, `dataExtractionRules`, `fullBackupContent` present.

## Bundle impact

| | Before | After | Delta |
|---|---|---|---|
| Debug APK, 4 ABIs (libs stored uncompressed) | 151,692,829 B | 179,629,483 B | **+27.9 MB** (native +27.5 MB) |
| arm64-v8a native, uncompressed | — | `libcrypto` 5.82 MB + `libop-sqlite` 1.87 MB (release 1.68 MB) | **+7.5 MB** |
| arm64-v8a native, gzip -9 (≈ download) | — | 2.53 MB + 0.69 MB | **≈ +3.2 MB** |
| Release arm64 APK (R8) | — | 27.2 MB total | — |

Play delivers one ABI per device from the AAB, so the user-facing cost is ≈ 3.2 MB download / 7.5 MB installed on arm64. NFR-004 budget check → QA/OPS with the first AAB.

## Security / privacy summary

Key never stored in plaintext, never logged (logcat scan for the key literal and blob name is part of OPS-005); DB + WAL encrypted; DB/key excluded from backup and D2D; key loss is explicit, never silent; debug receiver exists only in debug builds and needs `DUMP`. Open for DevOps-Sec: JS-heap exposure of the key during `open` (Decision 2 residual), C1 exception path.

## Migration path

Repositories sit behind ports (`UnitOfWork`, repository interfaces in MO-011), so a driver swap needs only infrastructure changes plus a data migration (export/import into the new store, re-key). KEK rotation: new alias `lt_db_kek_v2` + rewrap the same DEK (no DB rewrite). DEK rotation: `PRAGMA rekey` (SQLCipher) inside a maintenance task. Schema evolves only through appended migrations.
