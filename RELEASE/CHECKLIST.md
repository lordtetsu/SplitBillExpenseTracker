# Release checklist — v1.0 (REL-008, gate G6)

**Owner:** lt-release-manager · **Date:** 2026-11-23 · Use: section A for **every** AAB before it goes to any Play track; section B once, before the production upload. The owner-facing summary is [G6-GO-NO-GO.md](G6-GO-NO-GO.md). Each line needs an evidence link (path, CI run, screenshot name); "—" means not done.

## A. Every AAB, before upload (REL-008)

| # | Check | How | Pass rule | Evidence |
|---|---|---|---|---|
| A1 | Package | `bundletool dump manifest --bundle app-release.aab` | `package="com.lord.expenseTracker"` | — |
| A2 | Permissions | same output | Exactly `INTERNET`, `ACCESS_NETWORK_STATE`, `com.lord.expenseTracker.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. **No `CAMERA`, no `AD_ID`** (PERMISSIONS.md §1) | Release APK 2026-11-21: PASS (`INFRA/security/REVIEW-ADR-MO-005.md` §1). AAB: — |
| A3 | **DB opens under R8** (HO-0121) | **First internal build:** install from the Play internal track (not sideloaded), fresh install, launch, add one expense, force-close, relaunch | Home screen shows the record; no DbOpenFailed / DbKeyMissing screen; no crash in Play Console for that build. Repeat for every build that changes ProGuard/R8 rules or op-sqlite/SQLCipher/OpenSSL | Emulator R8 smoke PASS (MO-054, PER-04). Play internal build: — |
| A4 | FileProvider authority | same manifest | `com.lord.expenseTracker.fileprovider` | — |
| A5 | Version | `versionCode` > every previous upload; `versionName` = tag (`RELEASE/scripts/version-from-tag.sh`) | monotonic | — |
| A6 | Signed with the upload key from CI secrets (SIGNING.md) | CI log of `release.yml` | no debug key | — |
| A7 | No `libssl.so`, debug-only entries off | `unzip -l` on a universal APK from the AAB | EXC-OPS-001 void condition not hit | — |
| A8 | CHANGELOG entry | `RELEASE/CHANGELOG.md` | tag section exists | — |

## B. Once, before the production upload

| # | Check | Evidence |
|---|---|---|
| B1 | Data safety form submitted = `play/DATA_SAFETY.md` = OPS-005 results | — |
| B2 | Content rating (IARC), target audience 13+, Financial features "none", Ads "no" | — |
| B3 | Privacy policy URL live and linked in-app (Settings › About) | https://lordtetsu.github.io/splitbill/privacy/ (HTTP 200, REL-002) |
| B4 | Open-source licences screen shows LICENSES.md content | — (gap, LICENSES.md §2) |
| B5 | Store listing en/id within limits (REL-004) | — |
| B6 | EXC-OPS-001 closed: MO-044 merged (own OpenSSL 3.6.5 AAR) | — |
| B7 | Everything in G6-GO-NO-GO.md is green or has a recorded owner decision | — |
