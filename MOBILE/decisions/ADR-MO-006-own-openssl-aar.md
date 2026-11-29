# ADR-MO-006 · Our own OpenSSL (libcrypto) prefab AAR for SQLCipher

- **Status:** Accepted with conditions M1–M3 (`INFRA/security/REVIEW-ADR-MO-006.md`, 2026-11-28); EXC-OPS-001 closed. **M1/M2 done in MO-075 (2026-11-29): retargeted to OpenSSL 3.5.9 (3.5 LTS) with `.comment` stripped.**
- **Task:** MO-044, MO-075 · **Handoffs:** HO-0187, HO-0212, HO-0219 · **Date:** 2026-11-23, rev 2026-11-29
- **Inputs:** ADR-MO-004 Decision 5, `INFRA/security/REVIEW-op-sqlite-openssl.md` (F1–F4, C1–C4, option B), `INFRA/security/REVIEW-ADR-MO-004.md` (EXC-OPS-001).
- **Dependencies added:** none at runtime beyond what op-sqlite already pulls. The OpenSSL artifact changes from `io.github.ronickg:openssl:3.6.2-3` (Maven Central) to `com.lord.thirdparty:openssl:3.5.9-lt1` (in-repo Maven, built by us; was `3.6.5-lt1` until MO-075). Build-time tool only: a PGP verifier (`gpg`, or PGPy in a throwaway venv when gpg is absent).

## 1. Context

op-sqlite 19.0.5 with `sqlcipher: true` hard-codes `implementation('io.github.ronickg:openssl:3.6.2-3')`. That build is three security releases behind (3.6.3, 3.6.4, 3.6.5). No newer ronickg build exists on Central (checked again 2026-11-23). EXC-OPS-001 lets us ship 3.6.2 to closed test only until 2026-12-20 and requires this task (review option B) before then.

## 2. Options

| Option | Verdict |
|---|---|
| A. Wait for a ronickg 3.6.5 build | Not available; no date. Rejected as the plan, still welcome. |
| B. **Build our own prefab AAR from the official release, in-repo Maven, Gradle `dependencySubstitution`** | **Chosen.** We control provenance, version and contents. |
| C. Patch op-sqlite (patch-package) to point elsewhere | Rejected: same artifact work as B plus a patch to maintain on every op-sqlite bump. Substitution needs no patch. |
| D. Zetetic `sqlcipher-android` | Rejected for v1.0: different RN binding, re-does ADR-MO-004. |

## 3. Decision

0. **Line: OpenSSL 3.5 LTS** (supported to 2030-04-08), currently **3.5.9** (2026-09-29). MO-044 first shipped 3.6.5; the 3.6 line reached end of life on 2026-11-01 (review F1), so MO-075 moved to 3.5 LTS: same 3.x API/ABI family as SQLCipher expects, fewer forced bumps. 4.x is not used (deprecated APIs removed; SQLCipher compatibility unchecked).
1. **Recipe:** `MOBILE/scripts/openssl/build-openssl-aar.sh` (pinned, re-runnable). It follows ronickg/ndkports `openssl/build.gradle.kts` (tag `openssl-3.6.2-3`): same `Configure` flags (`android-<arch> shared no-sctp`, `-Wl,-z,max-page-size=16384 -Wl,-z,common-page-size=16384`, `-fstack-protector-strong -D_FORTIFY_SOURCE=2`, `make SHLIB_EXT=.so`). Differences, all deliberate:
   - API **24** (our minSdk), not 21. NDK **27.1.12297006** (already the app's `ndkVersion`).
   - **libcrypto only** (`make build_libs`, only `libcrypto.so` packaged; review F2). `no-apps no-docs no-tests` to shorten the build.
   - **Per-ABI headers.** `configuration.h` differs between 32- and 64-bit ABIs (`THIRTY_TWO_BIT` vs `SIXTY_FOUR_BIT_LONG`, `BN_LLONG`, `RC4_INT`). The ronickg AAR ships one module-level header set (the 32-bit one) for all ABIs; we ship `libs/android.<abi>/include` per ABI.
   - `abi.json` says `"stl":"none"` (libcrypto is C; ronickg says `c++_shared`).
   - `llvm-strip --strip-unneeded --remove-section=.comment` (MO-075, review F8: `.comment` holds the host clang flavour, Darwin `-bolt, -mlgo` vs Linux `+bolt, +mlgo`, so without it the AAR sha256 differs per host OS), no `-ffile-prefix-map`, `SOURCE_DATE_EPOCH` and a fixed-mtime, sorted, `zip -X` archive, so a re-run gives the same bytes (§5).
2. **Source verification (fail closed):** the tarball must match (a) the sha256 pinned in the script, (b) the `.sha256` published beside the release, and (c) a valid OpenSSL PGP signature by the pinned primary key **`B146 647E 45A7 B339 47AB 226B 2A2C 87D1 6169 2D40`** (signing subkey `64ED7B1DCCE71CB2`). The key file `scripts/openssl/openssl-release-key.asc` is openssl-library.org's `pubkeys.asc`; the same fingerprint was fetched independently from keyserver.ubuntu.com.
   - **Note for reviewers:** ronickg's recipe pins `BA5473A2…D0CB81EF`. That key expired 2026-09-08 and **3.6.5 is not signed by it**; OpenSSL rotated to `B146647E…` (created 2026-05-26). A ronickg 3.6.5 build with the old pin would fail its own check.
   - `gpg` path: `--status-fd` must report `VALIDSIG … <pinned primary fpr>`. PGPy fallback (`verify-pgp.py`): signature issuer must be the pinned key or its subkey and the signature must verify. PGPy does **not** check self-signatures or revocation; CI should use gpg. Negative tests: tampered tarball → `BAD signature`; old key pinned → `issuer 64ED7B1DCCE71CB2 is not BA54…`.
3. **Consumption:** `android/build.gradle` adds an `allprojects` Maven repo `android/third-party-maven` restricted to group `com.lord.thirdparty`, and `dependencySubstitution` `io.github.ronickg:openssl → com.lord.thirdparty:openssl:3.5.9-lt1` for every configuration (op-sqlite's own CMake build consumes the prefab, so it must be substituted there too). Prefab package name `openssl`, module `crypto` (op-sqlite: `find_package(openssl)`, `openssl::crypto`).
4. **Pinning:** `gradle/verification-metadata.xml` pins the `.aar` and `.pom` by sha256. The trust regex now excludes both `io.github.ronickg` and `com.lord.thirdparty`, so: a changed AAR fails the build, and a silent fall-back to ronickg (substitution removed) also fails (no entry). The old ronickg component entry is removed; its key stays in `verification-keyring.keys` for a revert.
5. `packaging.jniLibs.excludes += "**/libssl.so"` stays as a guard.

## 4. Security / privacy

- Same primitives used by SQLCipher (AES-256-CBC, HMAC-SHA512, PBKDF2, RAND); no API change. Provenance moves from "trust ronickg's CI + key" to "official OpenSSL tarball, PGP-verified by us, NDK from the Android SDK". Residual trust: the NDK toolchain and the build machine. No SLSA attestation yet (CI job is OPS follow-up).
- Binary in git: the 3.5.9 AAR is **10,882,774 B (10.4 MiB)**; the 3.6.5 AAR it replaced was 11,027,358 B (review F5/M2; the earlier "~9 MB" was wrong). Each version bump adds one such blob to git history. Anyone can rebuild with the script and compare the sha256 (§5).
- No data, permissions or network behaviour change.

## 5. Evidence

### MO-075 (3.5.9 LTS, `.comment` stripped), 2026-11-29, macOS host, NDK 27.1.12297006

| Check | Result |
|---|---|
| Source | `openssl-3.5.9.tar.gz` sha256 `603f5602…eb859a` = pinned = published `.sha256`; **gpg** `VALIDSIG … B146647E45A7B33947AB226B2A2C87D161692D40` (same key as 3.6.5). |
| Reproducible | Two runs → identical AAR sha256 **`f07b51d4c3517234ada187eec4692eef96918d9ffede7e3819bcc1c089a26781`**, POM `3fcf8362…d836bf`. No `.comment` section in any of the 4 `libcrypto.so` (`llvm-readelf -S`), so the Linux rebuild in `openssl-aar.yml` should now be byte-identical (the job's `.comment`-tolerant compare still passes either way). |
| Binaries | `strings` → `OpenSSL 3.5.9 29 Sep 2026` in all 4 ABIs; no `libssl.so` in the AAR or the APKs. |
| Size (`libcrypto.so`, stored) | arm64-v8a 5,635,280 B (−144,312 vs 3.6.5); armeabi-v7a 3,868,096 B (−63,336); x86 5,321,068 B (−76,156); x86_64 6,046,736 B (−90,440). AAR 10,882,774 B (−144,584). |
| Runtime (debug, lt-api36) | Harness `ltdebug://db/open` on the app connection: `user_version 7`, **`cipher_provider_version` = `OpenSSL 3.5.9 29 Sep 2026`**. The existing DB written by the 3.6.5 build opened unchanged and kept its rows (`counts`: bill=1, payment_event=4). |
| Release DB (PER-04 style) | R8 `assembleRelease`, scratch keystore, APK `lib/*/libcrypto.so` = `OpenSSL 3.5.9`. lt-api36-lowram (`ro.config.low_ram=true`): fresh install → `Status: ok`, `[launch] db OK`, `ledger.db` header not `SQLite format 3`, onboarding finished, force-stop + relaunch → Home (prefs kept). lt-api36: onboarding + one USD 12.50 expense, force-stop + relaunch → `[launch] db OK`, row `USD -12.50` and spending `USD 12.50` still shown, header encrypted, 0 FATAL. |

### MO-044 (3.6.5), 2026-11-23

MO-044 run, 2026-11-23, macOS host, NDK 27.1.12297006, emulator `lt-api24` (arm64, API 24):

| Check | Result |
|---|---|
| Source | `openssl-3.6.5.tar.gz` sha256 `a2157c28…97df98` = pinned = published `.sha256` = GitHub asset digest. PGP: `Good signature by B146647E…61692D40 (subkey 64ED7B1DCCE71CB2, created 2026-09-29)` (PGPy path; no gpg on this host). Negative: tampered tarball → `BAD signature`; old key `BA54…` → issuer mismatch. |
| Reproducible | Two clean work dirs → identical AAR sha256 `50907d22c248987ca048511fd3decf14111c8950e6f49b8221a2d91f8a2f676c` (POM `88640c86…68423`). A first attempt differed because `-ffile-prefix-map=<workdir>` is embedded in OpenSSL's `compiler:` string; the flag was removed (sources build by relative path). |
| Binaries | Per ABI: `SONAME libcrypto.so`, `NEEDED libc.so, libdl.so`, every `LOAD` aligned `0x4000`, triple `*-linux-android24`, `strings` → `OpenSSL 3.6.5 29 Sep 2026`. No `libssl.so` in the AAR. |
| Substitution | `dependencyInsight` → `com.lord.thirdparty:openssl:3.6.5-lt1 (selected by rule)`. Wrong sha256 in metadata → `Dependency verification failed … openssl-3.6.5-lt1.aar`. |
| Runtime (debug) | On the debug app, over CDP: `PRAGMA cipher_version` = `4.19.0 community`, `cipher_provider` = `openssl`, **`cipher_provider_version` = `OpenSSL 3.6.5 29 Sep 2026`** (throwaway DB and key, deleted afterwards). |
| Release DB (PER-04 style) | R8 release, scratch keystore: cold launch `Status: ok`, `ledger.db` header not `SQLite format 3`, WAL written, force-stop + relaunch → `ReactNativeJS: '[launch] db', 'OK'`, 0 FATAL. |
| 16 KB | `zipalign -c -P 16 -v 4` → `Verification successful` for debug, release and releaseVerify APKs. |
| APK `lib/` | `libcrypto.so` + app libs only; no `libssl.so`. |
| Size delta (stored, uncompressed libs; old = ronickg after strip) | arm64-v8a −42,520 B; armeabi-v7a −43,504 B; x86 +582,352 B; x86_64 −38,944 B. Universal APK ≈ +0.44 MiB (x86 growth not investigated; x86 is emulator-only for us), Play arm64 split ≈ −42 KB. |

## 6. Maintenance and migration

- **New OpenSSL patch:** stay on the newest **3.5.x** LTS patch. Bump `VERSION`, `TARBALL_SHA256`, `EPOCH` (release day) (and `PGP_FPR` if OpenSSL rotates), run the script twice and compare, update `AAR_VERSION` in `android/build.gradle` and the two sha256 lines in `verification-metadata.xml`, delete the old version dir. DevOps C4 monthly watch continues for OpenSSL advisories.
- **op-sqlite bump:** check its `io.github.ronickg:openssl` line; the substitution matches any version, so it keeps working. If op-sqlite moves to another coordinate the build fails at verification, which is the intended signal.
- **Exit:** if ronickg/op-sqlite ship ≥ the patched version with a verified key, delete the substitution and the in-repo repo and restore the ronickg entry.
- **CI:** DevOps may run the script in a job (Linux host path supported) and compare the sha256 with the committed AAR.
