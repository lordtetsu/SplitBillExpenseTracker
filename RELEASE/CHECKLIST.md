# Release checklist — v1.0 (REL-008, gate G6)

**Owner:** lt-release-manager · **Date:** 2026-11-23 (rev 2 2026-11-29: A6/A7/A9/A10, B6/B8 for ADR-MO-006 and the `play-release` Environment) · Use: section A for **every** AAB before it goes to any Play track; section B once, before the production upload. The owner-facing summary is [G6-GO-NO-GO.md](G6-GO-NO-GO.md). Each line needs an evidence link (path, CI run, screenshot name); "—" means not done.

## A. Every AAB, before upload (REL-008)

| # | Check | How | Pass rule | Evidence |
|---|---|---|---|---|
| A1 | Package | `bundletool dump manifest --bundle app-release.aab` | `package="com.lord.expenseTracker"` | — |
| A2 | Permissions | same output | Exactly `INTERNET`, `ACCESS_NETWORK_STATE`, `com.lord.expenseTracker.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. **No `CAMERA`, no `AD_ID`** (PERMISSIONS.md §1) | Release APK 2026-11-21: PASS (`INFRA/security/REVIEW-ADR-MO-005.md` §1). AAB: — |
| A3 | **DB opens under R8** (HO-0121) | **First internal build:** install from the Play internal track (not sideloaded), fresh install, launch, add one expense, force-close, relaunch | Home screen shows the record; no DbOpenFailed / DbKeyMissing screen; no crash in Play Console for that build. Repeat for every build that changes ProGuard/R8 rules or op-sqlite/SQLCipher/OpenSSL | Emulator R8 smoke PASS (MO-054, PER-04). Play internal build: — |
| A4 | FileProvider authority | same manifest | `com.lord.expenseTracker.fileprovider` | — |
| A5 | Version | `versionCode` > every previous upload; `versionName` = tag (`RELEASE/scripts/version-from-tag.sh`) | monotonic | — |
| A6 | Signed with the upload key from the `play-release` environment secrets (SIGNING.md §4 rev 4) | CI log of `release.yml`; run shows the owner's approval of `play-release` | no debug key; SHA-256 = SIGNING.md §3 | — |
| A7 | No `libssl.so`, debug-only entries off | `unzip -l` on a universal APK from the AAB | `libcrypto.so` only, from our own AAR `com.lord.thirdparty:openssl` (ADR-MO-006); no `libssl.so` | — |
| A8 | CHANGELOG entry | `RELEASE/CHANGELOG.md` | tag section exists | — |
| A9 | Built type is `release`, never `releaseVerify` (HO-0214, DEC-T-146) | `release.yml` runs `./gradlew bundleRelease` and uploads `bundle/release/app-release.aab` (checked 2026-11-29); A1 manifest output | manifest has **no** `.verify.OcrVerifyReceiver` | Workflow checked 2026-11-29; AAB: — |
| A10 | OpenSSL version in the build | Release DB smoke (PER-04) logs runtime `cipher_provider_version` | equals the AAR version pinned in `MOBILE/android/build.gradle`; for the production AAB it is **3.5.x LTS** (B8) | — |

## B. Once, before the production upload

| # | Check | Evidence |
|---|---|---|
| B1 | Data safety form submitted = `play/DATA_SAFETY.md` = OPS-005 results | — |
| B2 | Content rating (IARC), target audience 13+, Financial features "none", Ads "no" | — |
| B3 | Privacy policy URL live and linked in-app (Settings › About) | https://lordtetsu.github.io/splitbill/privacy/ (HTTP 200, REL-002) |
| B4 | Open-source licences screen shows LICENSES.md content, with the OpenSSL version that actually ships | — (gap, LICENSES.md §2: row `settings-licenses` still has no target screen, checked 2026-11-29) |
| B5 | Store listing en/id within limits (REL-004) | — |
| B6 | EXC-OPS-001 closed: MO-044 merged (own OpenSSL AAR) | **PASS** — ADR-MO-006 Accepted, EXC-OPS-001 CLOSED (DEC-T-151, `INFRA/security/REVIEW-ADR-MO-006.md`); Linux rebuild https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/45227527429 |
| B7 | Everything in G6-GO-NO-GO.md is green or has a recorded owner decision | — |
| B8 | **ADR-MO-006 M1** (DEC-T-152): AAR moved to OpenSSL **3.5.x LTS** with `.comment` stripped; `openssl-aar.yml` green; `cipher_provider_version` + PER-04 evidence (MO-075). Deadline: before G6 and no later than 2027-01-31; immediate blocker if an OpenSSL advisory touches libcrypto paths used by SQLCipher | — (MO-075 Todo) |
