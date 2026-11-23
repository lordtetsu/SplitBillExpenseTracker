# Supply-chain review: op-sqlite SQLCipher → `io.github.ronickg:openssl:3.6.2-3`

- **Handoff:** HO-0030 (lt-mobile-engineer → lt-devops-security) · re: MO-010, OPS-005
- **Reviewer:** lt-devops-security · **Date:** 2026-11-20
- **Scope:** the OpenSSL AAR that `@op-engineering/op-sqlite` 19.0.5 adds when `"op-sqlite": { "sqlcipher": true }` is set. This review does not cover SQLCipher or op-sqlite themselves.
- **Verdict: ACCEPT for development (MO-010 may adopt it now). CONDITIONAL for release.** Four conditions (C1 to C4 below) must be closed before the first closed-test AAB (G2). C1 is a **high-severity finding**: the AAR is three security releases behind upstream.

## 1. What gets pulled in

`op-sqlite/android/build.gradle` at tag 19.0.5, line 320, inside the SQLCipher branch:
`implementation('io.github.ronickg:openssl:3.6.2-3')`

Contents of the AAR (downloaded from Maven Central and inspected locally):
- Prefab modules `crypto` and `ssl`, with shared libraries `libcrypto.so` and `libssl.so` for arm64-v8a, armeabi-v7a, x86 and x86_64. The AAR is 12.3 MB.
- Headers report `OPENSSL_VERSION 3.6.2`, with empty `BUILD_METADATA` (no vendor patches declared).
- `META-INF/LICENSE.txt`. The POM declares the license as "Dual OpenSSL and SSLeay License", but OpenSSL 3.x is Apache-2.0. The POM label is wrong. That is cosmetic, but the licences screen (`privacy.licenses.link`) must list OpenSSL as Apache-2.0.

## 2. Provenance

| Check | Result | Evidence |
|---|---|---|
| Repository | Maven Central, `io.github.ronickg` namespace. Sonatype verifies GitHub-based namespaces by GitHub account ownership. | `maven-metadata.xml`: latest = release = 3.6.2-3, last updated 2026-10-05 |
| Checksum | `.aar.sha256` from Central matches the downloaded file | `shasum -a 256 -c` → OK |
| Signature | A PGP `.asc` is present for the aar, pom and module. Issuer key fingerprint `983C AC94 D609 2442 850E 0C5C 43E9 CCE0 6DB7 53B8`, signed 2026-10-05. The key is on keyserver.ubuntu.com and **not** on keys.openpgp.org. | `gpg --list-packets` |
| Maintainer | GitHub `ronickg` (Ronald Goedeke). Account created 2015, 100 public repos. Not the op-sqlite org. op-sqlite (OP-Engineering, about 1.06k stars) depends on it directly. | GitHub API |
| Source | `github.com/ronickg/ndkports`. This is a standalone repo (not a GitHub fork) based on Google's ndkports approach, with 10 stars. Tag `openssl-3.6.2-3` exists. | GitHub API |
| Build | Built in GitHub Actions: workflow `build.yml`, run 37385839968 ("Release Library", success, 2026-10-05, commit `0f5fd0f6`). All third-party actions in that workflow are pinned by SHA. The upstream tarball is downloaded from `github.com/openssl/openssl/releases` and checked against the `.sha256` published beside it. That proves integrity in transit but not authenticity, because OpenSSL's own PGP signature is not checked. | `build.yml`, `openssl/build.gradle.kts` lines 19–20 and 82–86 |
| Release asset | GitHub release `openssl-3.6.2-3` carries the zip, `.asc` and checksums. It was published at 23:12 UTC, the same minute as the AAR timestamps. | GitHub release API |
| Reproducible / attested | **No.** There is no SLSA or GitHub artifact attestation, and no reproducible-build claim. We trust the maintainer's CI and signing key. | — |

## 3. Findings

| # | Finding | Severity | Reasoning |
|---|---|---|---|
| F1 | **Outdated OpenSSL.** 3.6.2-3 was rebuilt on 2026-10-05 (16 KB page alignment fixes), but upstream had already published 3.6.3 (2026-06-09, highest CVE severity **High**) and 3.6.4 (2026-08-25, Moderate). 3.6.5 followed on 2026-09-29 (High). No newer ronickg build exists. | **High** (as a finding), likely low exploitability for us | SQLCipher uses only libcrypto's symmetric primitives: AES-256-CBC, HMAC-SHA512, PBKDF2 and the RNG. The headline fixes are in PKCS7_verify, QUIC and DTLS, and none of those parse attacker input in our app. That makes them **probably unreachable**. This is reasoning, not proof: we have not mapped every CVE in 3.6.3–3.6.5 to the functions SQLCipher calls. A Play/OSV scanner will still flag the version, and we must not ship a known-vulnerable crypto library without a recorded decision. |
| F2 | `libssl.so` ships even though SQLCipher does not need TLS | Low | It adds about 1.2 MB per ABI and attack surface that we never use. It may or may not end up in the APK depending on how prefab linking packages it. |
| F3 | Single-maintainer, low-visibility dependency on the crypto path | Medium (residual) | The account is long-lived and the build is CI-produced with signed artifacts. There is still no second party and no attestation. Mitigate by pinning (C2) and by watching for updates. |
| F4 | POM license label is wrong (SSLeay instead of Apache-2.0) | Info | Fix in the licences list only. |

## 4. Alternatives considered

| Option | Notes | Status |
|---|---|---|
| A. Keep ronickg AAR, override version when ≥ 3.6.5 is published | Smallest change, and op-sqlite stays on its tested path | **Preferred** once a fixed build exists |
| B. Build our own OpenSSL prefab AAR from ronickg/ndkports (fork, bump `libVersion` to 3.6.5, verify OpenSSL's PGP signature), publish to a local Maven repo in the repo, use Gradle dependency substitution | We fully control provenance. Costs one CI job of roughly 20–30 min per OpenSSL release. | Fallback if A does not happen in time for G2 |
| C. Zetetic `net.zetetic:sqlcipher-android` (official SQLCipher Community) | First-party SQLCipher packaging. It would need a different RN binding, not op-sqlite. **Not evaluated this cycle**: that is a Mobile ADR (MO-010) question. | Mention in ADR-MO-003 alternatives |
| D. Ask op-sqlite / ronickg upstream for a 3.6.5 build | Cheap, and it helps every user of op-sqlite | Do it in parallel (Mobile opens an issue) |

## 5. Conditions

| # | Condition | Owner | Due |
|---|---|---|---|
| C1 | Before the first closed-test AAB (G2), the shipped libcrypto must be the newest patch release of a supported OpenSSL line (today 3.6.5). Use option A or B. If neither is possible, Mobile writes a CVE-by-CVE reachability note for 3.6.3–3.6.5 that DevOps-Sec signs off, and the exception is logged in DECISION_LOG with a 30-day expiry. | lt-mobile-engineer (+ DevOps review) | G2 |
| C2 | Pin and verify. Enable Gradle dependency verification (`gradle/verification-metadata.xml`) with a sha256 for `io.github.ronickg:openssl` and its trusted PGP key `983CAC94D6092442850E0C5C43E9CCE06DB753B8`. Any change of artifact or key then fails the build. | lt-mobile-engineer | MO-010 |
| C3 | Check the APK contents. Record whether `libssl.so` is packaged (`unzip -l app-release.apk 'lib/*'`). If it is and nothing links it, exclude it (`packaging.jniLibs.excludes += "**/libssl.so"`) and confirm the app still opens the DB. | lt-mobile-engineer, OPS-005 verifies | MO-010 / OPS-005 |
| C4 | Watch for updates. Dependabot does not track a version hard-coded inside op-sqlite's Gradle file. Add an OpenSSL patch check to the monthly dependency review (OPS-005 checklist) until C1 uses our own substitution. | lt-devops-security | ongoing |

## 6. Commands used (reproducible)

```bash
B=https://repo1.maven.org/maven2/io/github/ronickg/openssl/3.6.2-3
curl -sO $B/openssl-3.6.2-3.aar; curl -sO $B/openssl-3.6.2-3.aar.sha256; curl -sO $B/openssl-3.6.2-3.aar.asc
echo "$(cat openssl-3.6.2-3.aar.sha256)  openssl-3.6.2-3.aar" | shasum -a 256 -c
gpg --list-packets openssl-3.6.2-3.aar.asc
unzip -l openssl-3.6.2-3.aar; unzip -p openssl-3.6.2-3.aar prefab/modules/crypto/include/openssl/opensslv.h | grep VERSION_
gh api repos/openssl/openssl/releases/tags/openssl-3.6.5 --jq .body | head -3
```

## Status update (cycle 7, HO-0212, 2026-11-23)

| # | Status |
|---|---|
| C1 | **Closed for G2 and closed testing.** MO-044 / ADR-MO-006 ships our own libcrypto-only OpenSSL **3.6.5** AAR, rebuilt and verified in `REVIEW-ADR-MO-006.md`. EXC-OPS-001 is closed. **Before G6:** 3.6 reached end of life on 2026-11-01, so condition M1 (retarget to the 3.5 LTS line, by 2027-01-31 at the latest) must close so that the "supported line" part of C1 holds in production. |
| C2 | Closed earlier. It now pins `com.lord.thirdparty:openssl` instead of ronickg, and a fall-back to ronickg fails verification (tested). |
| C3 | Closed earlier. The new AAR contains no `libssl.so` at all, and the `jniLibs` exclude stays as a guard. |
| C4 | **Permanent monthly advisory check (OPS-011).** Dependabot cannot see our pin. `.github/workflows/openssl-advisory.yml` runs on the 1st of each month and opens an issue when the pinned line has a newer patch release or is past end of life. DevOps-Sec triages within 7 days. See `INFRA/README.md` "Security calendar". |

F1 (outdated OpenSSL) is resolved by MO-044. F2 (libssl) is resolved, because the AAR is libcrypto only. F3 (single-maintainer dependency) is resolved, because provenance is now the official OpenSSL release, verified by us, and `openssl-aar.yml` (OPS-010) rebuilds it in CI.
