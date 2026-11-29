# Security review: cycle 5, wave B

- **Reviewer:** lt-devops-security · **Date:** 2026-11-23 · **Commit reviewed:** `a9469ee` (branch `team/v1.0`)
- **Handoffs answered:** HO-0151, HO-0165, HO-0152, HO-0160, HO-0144, HO-0149, HO-0125
- **Veto:** none. **G2 (security side):** nothing in this review blocks G2. The G2 items still open are listed in §8.

Devices: emulator only (DEC-T-107). I used `emulator-5554` (D1, `lt-api37`, API 37, `google_apis` userdebug) only. The physical phone was not touched.

## 1. HO-0151: REVIEW-ADR-MO-004 conditions K1, K2, D1, S1

**Verdict: K1, K2, D1 and S1 are CLOSED.** The `debugUnwrapFault` residual is accepted at Informational level, with one comment fix (D2). Closure details are also in `REVIEW-ADR-MO-004.md` §Closure.

| Cond. | Evidence I checked | Result |
|---|---|---|
| K1 | `VaultModule.unwrap()` at HEAD. Only the blob length/format check, `AEADBadTagException` and `KeyPermanentlyInvalidatedException` throw `DB_KEY_INVALID`. Every other exception from `getKey`, `Cipher.init` or `doFinal` propagates to `loadDbKey`'s `catch (e: Exception)` and becomes `KEYSTORE_FAILED`. `mapVaultError` (`src/infrastructure/security/vault.ts`) maps anything that is not `DB_KEY_MISSING` or `DB_KEY_INVALID` to `DB_OPEN_FAILED`. The ADR-MO-004 state table says the same. UX side: DbOpenFailed is retry-only, and DbKeyMissing stage 1 is retry-only (§4). Runtime: Mobile's `unwrap-fault-on` run on 5556 (MO-046 board row). I did not re-run it, because the debug build needs Metro, and the code path is a direct read. | **Closed** |
| K2 | `@Synchronized` on both `loadOrCreate` and `wipe` in the companion object, so both use the same monitor. The debug receiver also takes that monitor when it sets the hook. | **Closed** |
| D1 | `grep MO-042 ADR-MO-004-persistence.md` returns 0 hits. The G2 plan names MO-044. | **Closed** |
| S1 | `__tests__/infrastructure/sqlSafety.test.ts`: (a) no `loadExtension`/`load_extension` anywhere in `src/**/*.ts(x)`; (b) repository SQL interpolates only `UPPER_CASE` constants. I re-ran the grep: 0 hits. The SQL outside `repositories/` is `migrations.ts`, whose interpolations are code-constant column and table names, and `migrate.ts` `PRAGMA user_version = ${m.version}`, which is a constant integer. Both are fine. | **Closed** |

**Residual: the `debugUnwrapFault` name in the release dex (Informational, accepted).** I checked the R8 release APK built from the MO-046 tree (`app-release.apk`, 2026-11-23 19:12) with `dexdump`. The release dex keeps the field, a synthetic getter and a synthetic setter. The getter is read once in `unwrap()`. The setter has **0 call sites**. So the source comment "R8 folds it to null in release" is wrong. RN's `-keep class * implements NativeModule { *; }` keeps every member of `VaultModule`, so R8 cannot fold the field.

- Risk: the field can only be written by code that already runs in our process (reflection). That attacker can already use the KEK as our UID (THREAT_MODEL T2), so this adds nothing. A non-null hook that throws `AEADBadTagException` could route the user to DbKeyMissing stage 2. Reset still needs a failed retry and the typed-word confirmation.
- **D2 (Low priority, next edit to VaultModule, not a G2 item):** fix the comment. Optional: move the seam out of the `NativeModule` class (for example `internal object VaultDebugSeam { @Volatile var unwrapFault: (() -> Unit)? }`) so R8 can strip it, or guard the call with `if (BuildConfig.DEBUG)`. Either choice is fine.

**New Low residual found while checking K1 (no condition):** a *permanent* non-tag Keystore failure, such as `UnrecoverableKeyException` from `getKey`, is now classified as retryable, so the user stays on DbOpenFailed with no in-app reset. This is the safe direction, because it avoids data loss. It cannot come from `KeyPermanentlyInvalidatedException` in practice, since our KEK is not bound to user authentication. The only way out is system App info › Storage › Clear storage. Support needs an FAQ answer for this (HO-NEW to Analytics). I accept this trade-off.

## 2. HO-0165: D-3 (`load_extension`), D-1 (PdfRenderer API 24), D-2

### 2.1 D-3 facts (verified)

- `node_modules/@op-engineering/op-sqlite` is version 19.0.5. In `cpp/OPBridge.cpp` L182-184, `#ifndef OP_SQLITE_USE_PHONE_VERSION` wraps `sqlite3_enable_load_extension(db, 1);`. This runs on every open. It enables both the C API and the SQL function.
- The SQL function is registered with `SFUNCTION` (`cpp/sqlcipher/sqlite3.c` L143144-143145), which expands to `SQLITE_DIRECTONLY | SQLITE_FUNC_UNSAFE`. So `load_extension()` **cannot run from a trigger, view, CHECK or other schema object**, only from top-level SQL text that the app itself prepares. A tampered DB file cannot invoke it. The DB is also SQLCipher-encrypted with a Keystore-wrapped key, so an attacker cannot write a schema into it.
- op-sqlite's own `loadExtension` (`opsqlite_load_extension`, L897-917) enables extension loading by itself when called. So the default enable at L183 is not needed for that API to work. This is the basis for the upstream ask in §2.4.

### 2.2 Options

| Option | Assessment |
|---|---|
| `sqliteFlags: "-DSQLITE_OMIT_LOAD_EXTENSION"` in `package.json` | **Not viable without a patch.** The flag removes `sqlite3_enable_load_extension`/`sqlite3_load_extension` from the amalgamation, but `OPBridge.cpp` L183, L904 and L917 call them unconditionally, so the link fails. This is from reading the source; I did not build it. |
| `sqlite3_db_config(SQLITE_DBCONFIG_ENABLE_LOAD_EXTENSION, 0)` from JS | **Not reachable.** op-sqlite exposes no `db_config`. No PRAGMA turns the SQL function off. Also, `DBCONFIG_ENABLE_LOAD_EXTENSION` affects only the C API, not the SQL function, so it would not remove the function even if we could call it. |
| Native patch via patch-package | Works (delete L183). But it adds a dev dependency, which needs an ADR, plus a native patch on the crypto-carrying library that must be re-checked on every op-sqlite bump. MO-044 already changes this library's build. The benefit for v1.0 is marginal (§2.3). **Not required.** |
| Upstream issue | **Yes, optional and cheap.** Draft in §2.4. Filing it uses an external account, so the owner files it if they want to. |
| Accept the residual | **Chosen**, with the conditions below. |

### 2.3 Ruling: v1.0 does not have to disable it. D-3 is an accepted residual (Low)

To exploit it, an attacker needs **both** (a) attacker-controlled top-level SQL text, **and** (b) a native library at a path our process can `dlopen`. (a) does not exist: all SQL is constant or bound, and the S1 guard enforces this in CI through Jest. There is no raw-SQL console, no SQL import, and no plugin surface. (b) needs a file the attacker wrote into a location our process can map as executable. Anyone who can do both already has code execution. The `.so` containing the `load_extension` name is expected, because the code is compiled in. The finding is about reachability, and it is unreachable.

Conditions, which keep the residual valid:

1. **S1 stays enforced.** `sqlSafety.test.ts` stays in the PR CI suite. Its repository check must cover every new directory that builds SQL. Extend it when SQL appears outside `infrastructure/db/repositories/`.
2. **Reopen triggers.** The residual must be reopened (patch or upstream fix required before merge) if any feature (a) builds SQL text from user, file, network or OCR input (for example search, sort-by-column or import), (b) adds a SQL console or debug SQL entry point to release, or (c) upgrades op-sqlite. On every op-sqlite bump, re-check L183 and the `SFUNCTION` flags.
3. **EXC-OPS-001 is not voided.** That exception becomes void if code uses libcrypto through extension loading. No extension is loaded, so it stays in force.
4. **Verification:** QA keeps PRV-25 as is. Its result now reads "grep 0; native capability present, accepted residual D-3 (REVIEW-cycle5 §2.3)", not Fail.

Logged in THREAT_MODEL §5.

### 2.4 Upstream issue draft (optional, owner files it)

> Title: Do not enable extension loading by default on every connection
> `OPBridge.cpp` calls `sqlite3_enable_load_extension(db, 1)` on every `open` (non-phone builds). That turns on the `load_extension()` SQL function for every app, including apps that never load extensions, which widens the impact of any SQL-injection bug. `opsqlite_load_extension` already enables loading itself before calling `sqlite3_load_extension`, so the default call seems unnecessary. Suggest removing it, or gating it behind a config flag (and using `SQLITE_DBCONFIG_ENABLE_LOAD_EXTENSION` so only the C API is enabled when `loadExtension` is used).

### 2.5 D-1 (API 24 PdfRenderer SIGSEGV after a rejected PDF), reviewed under T4

- **What it is:** the faults are at `0x10` and `0x118`, so the crash reads a null base plus a small offset. The trace is `CPDF_ColorSpace::GetStockCS` → `CPDF_GraphicStates::DefaultStates`. That fits pdfium's global module state being torn down after a failed `FPDF_LoadDocument` on Android 7.0. It does not look like an attacker-steered pointer. **Security classification: availability (Low).** The user chooses the file, the app crashes, no data is lost, and the launch sweep removes the staged file (QA §7). It is not a T4 exploit finding, and I do not veto.
- **T4 context:** API 24-25 devices no longer get platform security patches, so their system `libpdfium` (and Skia) carry known, unpatched parser bugs. That is the existing "in-process codec exploits" residual in REVIEW-image-caps §2.3, and D-1 shows that this pdfium is fragile.
- **Security preference for the fix (MO + PM decide, HO-0168):**
  1. **Preferred:** disable PDF intake on API 24-25 (show the existing unsupported-file path; images still work). This is the smallest change, fixes D-1, and removes an unpatched parser surface.
  2. **Acceptable:** render PDFs on API < 26 in a separate `:pdf` process. This contains the crash, and also a parser exploit.
  3. **Acceptable only together with QA's repro set (encrypted → valid, truncated → valid, each 3/3 with no crash):** a pre-check that avoids building `PdfRenderer` for bad files. It is the weakest option, because a byte heuristic will miss some malformed files that still poison pdfium, and it adds a small hand-written parser.
- Whichever option is chosen, keep: one `PdfRenderer` at a time, `close()` in `finally`, and the launch sweep.

### 2.6 D-2: residual widened

REVIEW-image-caps §2.3 now says: on API 24-27, `BitmapFactory` may return a partially decoded **JPEG, PNG or WebP** (QA D5: all three). It is still a Low correctness residual, recorded and not blocking.

## 3. HO-0152: F1/F2 WebView files after a fresh install

**Ruling: F1/F2 are debug-build artifacts. They do not contradict the privacy policy for v1.0, and MO-055 needs no delete or prevention code for v1.0. MO-055 becomes a verification task with a conditional fix.**

- **Cause, from the code:** in RN 0.88.1, `NetworkingModule` holds a `ForwardingCookieHandler`. Its `CookieManager` is created **lazily** (`ForwardingCookieHandler.kt` L65-73, "Instantiating CookieManager will load the Chromium task … so we do it lazily"), on the first cookie get or put. That happens on the first JS `fetch`/XHR through RN networking, or on `clearCookies`. `CookieManager.getInstance()` loads WebView/Chromium, which creates `app_webview/` (variations seed, an empty `Default/Cookies`) and `shared_prefs/WebViewChromiumPrefs.xml`. In debug, dev tooling makes such requests (Metro and LogBox symbolication). `MOBILE/src` has **0** `fetch(`, `XMLHttpRequest` or `WebSocket` call sites.
- **Release evidence (D1, 2026-11-23):** I installed the R8 release APK (`app-release.apk`, scratch-signed) as a fresh install on `emulator-5554` with `adb root` (userdebug image). I launched it (`ReactNativeJS: Running "SplitBillExpenseTracker"`), waited 12 s, and ran `find /data/data/com.lord.expenseTracker /data/user_de/0/com.lord.expenseTracker -type f`. The only files were `files/profileInstalled` and `cache/oat_primary/arm64/base.art` (ART). There was **no** `app_webview/` and **no** `WebViewChromiumPrefs.xml`, and `shared_prefs/` existed but was empty. Afterwards I reinstalled the debug APK and ran `adb unroot`.
  - Limit: release JS does not open the DB or run onboarding yet (MO-054). So this proves cold start only.
- **Privacy policy:** §7 says "Delete all data to erase everything the app has stored". In release the WebView files do not exist, so the claim holds. Even in debug they hold no user data: the cookie store is empty and the rest is the Chromium config seed.
- **What MO-055 must do:**
  1. In `DebugHooksReceiver.FRESH_INSTALL_ALLOWLIST`, mark the two WebView entries as debug-only, as is already done for the RN dev entries. PRV-13 judges **release** with no WebView entries allowed.
  2. **OPS-008/PRV-13 (I run this on D1 with `adb root`; see OPS-005-PLAN §7):** after MO-054, run the release build through onboarding, S1 data, one receipt, and Delete all. Assert at each point that `app_webview/` and `WebViewChromiumPrefs.xml` are absent.
  3. **Only if** they appear in release: Delete all must also call `CookieManager.getInstance().removeAllCookies(null)` + `flush()`, and then delete `app_webview/` and `shared_prefs/WebViewChromiumPrefs.xml`, before the Keystore alias step. Do **not** try to prevent WebView init by patching RN networking.
  4. **Reopen trigger:** the first feature that makes a network call from JS (v1.1 FX, v1.3 cloud) has to add item 3 to Delete all.

## 4. HO-0160 and HO-0144: copy review

I checked each row against the approved en text, the code paths, and the generated `MOBILE/src/presentation/i18n/{en,id}.json`. All 16 en/id values match MICROCOPY rev 5 exactly (scripted comparison).

| Key | en meaning true to the code? | id = en meaning? | Result |
|---|---|---|---|
| `state.dbKeyMissing.retryBody` | Yes. "Sometimes temporary" is hedged correctly: after K1, the key states are mostly permanent, but a Keystore that is not ready right after boot or an OTA can briefly report the alias as missing. "Nothing has been deleted" is true: `loadOrCreate` throws before any delete when the DB exists. | Yes | **OK** |
| `state.dbKeyMissing.noExport` | Yes (the DB cannot be decrypted) | Yes ("sebelum data aplikasi di-reset" is more explicit, same claim) | **OK** |
| `state.dbOpenFailed.body` | Yes. Retry never wipes, "usually temporary" is hedged, and restarting is a valid escalation. See the §1 residual for the persistent case (FAQ, not copy). | Yes | **OK** |
| `dataDelete.step1.bodyNoExport` | Yes. `wipe` removes DB + WAL/SHM, `files/`, `cache/`, blob and alias. Settings live in the vault DB (`migrations.ts` L179, no AsyncStorage). "No backup" holds while the MO-037 exclusions stand. | Yes | **OK** |
| `dataDelete.step1.body` | Unchanged en, policy §7 | Yes (subject fix only) | **OK** |
| `onboarding.localOnly.loss` | DevOps verbatim (HO-0082) unchanged | Yes. The last sentence, "Ekspor data untuk menyimpan salinannya", keeps the meaning of "Export a copy to keep one". | **OK** |
| `onboarding.localOnly.screenLock` | "helps" kept (no absolute claim) | Yes ("biarkan tetap aktif" = "keep it turned on") | **OK** |

**The veto holds:** none of the rows adds an absolute claim ("encrypted", "no data leaves", "safe"), and none promises recovery. No rewrite is needed.

**K1 and the retry-only stage 1: confirmed.** K1 required that a transient error never lead straight to data loss, and that retry come before reset. The design (onboarding.md §4-5) meets this. DbOpenFailed (`KEYSTORE_FAILED`/`DB_OPEN_FAILED`) never shows reset. DbKeyMissing stage 1 shows no reset. Reset appears only after a failed retry in the same launch, then goes through the two-step Delete-all flow with a typed word. Stage resets to 1 on every launch. QA's negative assertions (HO-0162) cover it.

## 5. HO-0149: OPS-005-PLAN rev 2

Updated `OPS-005-PLAN.md` as follows:

- **Device:** D1 emulator, not the physical phone.
- **§3.1:** I install PCAPdroid on the emulator myself, from the official GitHub release, after checking the checksum and the signer.
- **§6.3:** now mandatory, on D1 (and D2 if it is free).
- **§6.4:** real D2D is an accepted residual (DEC-T-121), and the evidence for it is listed.
- **§7:** `adb root` on the emulator lists the release build's private files directly.

## 6. HO-0125: FAQ wording

Both adjustments are **confirmed**:

1. The ML Kit parenthesis "an identifier for this app installation" / "sebuah ID untuk instalasi aplikasi ini" matches `privacy.mlkit.note` and policy §3, and stays within the HO-0083 meaning. The FAQ also lists "error codes", which is broader than the in-app note. That is fine: the FAQ may disclose more, never less.
2. "untuk pembaruan mendatang" (no promise of the next release) follows the Store-claims rule.

The pending HO-0146 glossary changes ("backup" → "cadangan", "teks yang dikenali" → "teks yang terbaca") do not change the meaning, and I pre-approve them.

## 7. Files updated in this review

- `INFRA/security/REVIEW-ADR-MO-004.md`: §Closure and the condition table status.
- `INFRA/security/REVIEW-image-caps.md`: §2.3 (D-2 widened, D-1 note).
- `INFRA/security/OPS-005-PLAN.md`: rev 2 (header, §0.4, §3.1, §6.3, §6.4, §7).
- `INFRA/security/THREAT_MODEL.md`: §5 residual D-3.

## 8. G2 security status

Closed: K1, K2, D1, S1. Still open for G2, none of them from this review:

- the R8 DB-open smoke test on the first internal build (needs MO-054 wiring; HO-0120/HO-0121);
- EXC-OPS-001 must still be in force (it expires 2026-12-20, or at G6, or when MO-044 lands).
