# App Identity and Versioning — REL-001

**Owner:** lt-release-manager · **Date:** 2026-11-20 (rev 2, HO-0042) · **Status:** Decided by the owner (DEC-T-035, one-way door). lt-mobile-engineer implements it (MO-006).
**Inputs:** HO-0006 (Mobile baseline), RELEASE_PLAN §6, ADR-MO-001.

## 1. Application ID (one-way door)

**Rev 2, 2026-11-20 (HO-0042):** the owner chose the ID (DEC-T-035). It replaces DEC-T-029 (`com.lordtetsu.splitbill`).

| Item | Value |
|---|---|
| `applicationId` | **`com.lord.expenseTracker`**, exactly as written: lowercase except the capital **T** |
| `namespace` (R / BuildConfig package) | `com.lord.expenseTracker` (recommended: same as the ID, see R5) |
| Kotlin source package (`MainActivity`, `MainApplication`) | `com.lord.expenseTracker`, directory `android/app/src/main/java/com/lord/expenseTracker/` |
| Future staging flavor (only if F4 needs it) | `applicationIdSuffix ".staging"` → `com.lord.expenseTracker.staging` |
| Future iOS bundle ID (v1.2) | `com.lord.expenseTracker`, *verify Apple's rules at v1.2* |
| Value being replaced | `com.splitbillexpensetracker` (template placeholder, never uploaded) |
| Gradle change | MO-006 (lt-mobile-engineer). Release does not edit `MOBILE/` |

### 1.1 When it locks

The lock now comes **earlier than the first upload**. Play Console's **Create app** form asks for the package name (step 4), and the help page says: "Package names for app files are unique and permanent, so name them carefully" and "Package names can't be deleted or re-used" (C3). The Android developer verification guide says that when you create an app, "Google Play automatically registers the package name and links it to your account" (C4).

So the string is fixed the moment the owner clicks **Create app** in HUM-002 step 10. That is before any AAB exists. The first AAB must then carry exactly the same string. This is why MO-006 must merge, and an AAB built from it must be checked with `aapt2 dump badging` or bundletool, before the first upload (TRACKS.md §4 T1).

### 1.2 Does the capital letter work? Yes. Sources checked 2026-11-20.

| # | Source | What it says |
|---|---|---|
| C1 | developer.android.com/build/configure-app-module | Application ID rules: "at least two segments", "Each segment must start with a letter", "All characters must be alphanumeric or an underscore [a-zA-Z0-9_]". Uppercase is in the allowed set. "Keep the application ID the same as the namespace." |
| C2 | developer.android.com/guide/topics/manifest/manifest-element (`package`) | "The name can contain uppercase or lowercase letters, numbers, and underscores ('_'). However, individual package name parts can only start with letters." |
| C3 | Play Console Help "Create and set up your app", support.google.com/googleplay/android-developer/answer/9859152 | Create app → "Enter a package name". "unique and permanent"; "can't be deleted or re-used". No case rule is stated. |
| C4 | developer.android.com/developer-verification/guides/google-play-console | New apps: the package name is registered automatically at Create app. If another developer already uses the name, you are asked to pick another. |
| C5 | Google Play Developer API, developers.google.com/android-publisher/api-ref/rest/v3/edits/insert | `packageName`: "Package name of the app." (string). The page says nothing about case. |
| C6 | AdMob Help, support.google.com/admob/answer/9972781 (Google page, seen in search results only, not fetched) | "package names are case-sensitive and must exactly match the package name in the app stores." |

**Verdict:** `com.lord.expenseTracker` is valid for Gradle, the manifest and Play (C1, C2). No official page we checked rejects uppercase. Treat it as a **case-sensitive, exact string everywhere**. Android and Play compare package names as plain strings, and no tool lowercases them for you (C6 is a Google product saying so; C5 is silent). The capital letter causes no technical failure. It does create a **typo risk**, because people and tools tend to write package names in lowercase. A lowercase mistake is either rejected (an upload with a mismatched ID) or permanent (a mistyped name at Create app).

### 1.3 Consequences of the capital letter and how we handle them

| # | Where | Risk | Rule |
|---|---|---|---|
| R1 | Play Console **Create app** (HUM-002 step 10) | Typing `com.lord.expensetracker` registers a different name permanently (C3, C4). Every AAB would then be rejected as a mismatch, and the name could never be reused | **Copy and paste** `com.lord.expenseTracker` from this file. Check it before clicking Create app. Send a screenshot of the app's dashboard to Release |
| R2 | CI upload (OPS-004): `packageName` in the upload step / Play Developer API path (C5) | A wrong case gives a 404 or "package not found" error | Define it once as the workflow env `PLAY_PACKAGE_NAME: com.lord.expenseTracker`, and never retype it in steps |
| R3 | Store URL `play.google.com/store/apps/details?id=…` | Assume the `id` value is case-sensitive *(verify after first publish)* | Copy the link from Play Console. Never type it by hand in the listing, the privacy policy, support pages or marketing |
| R4 | `adb` / Maestro (`appId:`) / `pm clear` / `bmgr backupnow <pkg>` (OPS-005) | A lowercase value makes the command fail or quietly match nothing | QA and DevOps use the exact string. Maestro flows read it from one variable |
| R5 | Kotlin/Java package and source directory | Java/Kotlin convention is all-lowercase packages. A mixed-case package compiles, but linters (ktlint/detekt "package naming") may warn. On macOS (case-insensitive APFS) a later `expensetracker/` directory would collide in git | Mobile's choice in MO-006. Recommendation: namespace = applicationId, as C1 recommends. Suppress the lint rule for that one package if it fires. Never create a second directory that differs only in case |
| R6 | `FileProvider` authority (camera intent `EXTRA_OUTPUT`, export share) | Authorities are matched as exact strings. A hard-coded lowercase authority breaks camera capture and sharing | Use `${applicationId}.fileprovider` in the manifest and `context.packageName + ".fileprovider"` (or `BuildConfig.APPLICATION_ID`) in code. Never hard-code it |
| R7 | DB file name / Keystore alias, if derived from the package | No user data exists yet, so nothing to migrate, provided MO-006 lands **before MO-010 writes data on any tester device** | Derive from `context.packageName` or use a fixed name. No migration needed |
| R8 | Deep links / App Links (none in v1.0) | `assetlinks.json` `package_name` must match exactly *(verify at use)*. URI schemes should be lowercase | When links arrive (v1.3+), use a fixed lowercase scheme or host. Never derive a scheme from the package name |
| R9 | Google OAuth Android client / Firebase app registration (v1.3, DEC-T-055) | The package name is entered by hand in the Cloud console | Copy and paste it. *Verify at use* |
| R10 | Reverse-domain meaning | `lord.com` belongs to an unrelated third party. Neither Play nor Android requires owning the reversed domain (C1–C4 state no such rule). The package name barely appears in user-facing UI | Accepted, owner decision. Never present "lord" as a brand in copy. The developer name stays **lordtetsu** |

**Still true from rev 1:** after the lock, the name can never change, including after a future app transfer to an organization account (TRACKS.md §7). The upload-key alias `lordtetsu-splitbill-upload` and the key file names in `RELEASE/scripts/gen-upload-key.sh` are internal labels, not derived from the package. They stay as they are (two-way door; no key exists yet).

## 2. Names

| Surface | en | id | Limit | Status |
|---|---|---|---|---|
| Launcher label (`app_name`, `strings.xml` / `values-in/strings.xml`) | **Split Bill** | **Split Bill** | ~12 chars visible under the icon | Decided |
| `app.json` `displayName` | Split Bill | — | — | Decided |
| Play store title | Split Bill & Expense Tracker (28) | Split Bill & Catat Pengeluaran (30) | ≤30 | Decided 2026-11-29 (HO-0230): Console still says "Expense Tracker"; owner renames it with `play/LISTING.md` §1 (HUM-027). PM-004 may change it only together with `app.name` |
| Developer name (Play profile) | **LordTetsu** (DEC-T-076, rev 3) | LordTetsu | — | Decided. Shown publicly on Play. Must match the privacy policy exactly; owner confirms the Play profile spelling (PRIVACY_HOSTING.md) |

Notes:
- "Split Bill" is the term Indonesian users already use, so both locales share one launcher label. Android uses the `values-in` qualifier for Indonesian, not `values-id`.
- Don't use trademarked names or competitor names (e.g. Splitwise) in the title or keywords. Don't put "E2EE", "bank" or "#1" in the title (RELEASE_PLAN §6, store claims).
- The `app.json` `name` (`SplitBillExpenseTracker`) is the RN module name registered in `index.js` and `MainActivity`. It is internal and stays unchanged, because renaming it touches native code for no user-visible gain.

## 3. Versioning

- **`versionName`** = semver `MAJOR.MINOR.PATCH`, with `-rc.N` for pre-release builds. It is shown to users in Play and in the app's About screen. Trains: v1.0.0 Local Ledger, v1.1.0 …, hotfixes bump PATCH.
- **`versionCode`** = `MAJOR*1000000 + MINOR*10000 + PATCH*100 + B`, where `B = N` for `-rc.N` (1–98) and `B = 99` for the final release.
  - `v1.0.0-rc.1` → 1000001 … `v1.0.0` → 1000099 → `v1.0.1-rc.1` → 1000101 → `v1.1.0` → 1010099.
  - It always increases when semver increases, and a final release sorts after its RCs. MINOR and PATCH must be ≤ 99. The ceiling is far below Play's 2,100,000,000 limit.
- **Source of truth is the git tag.** Every AAB uploaded to any Play track is built by CI from a tag `vX.Y.Z` or `vX.Y.Z-rc.N`. To re-upload, cut a new rc tag. Never re-use a tag.
- **Derivation:** `RELEASE/scripts/version-from-tag.sh <tag>` prints `VERSION_NAME=` and `VERSION_CODE=`. `--self-test` checks the edge cases (verified passing 2026-11-20). OPS-004 calls it and passes the values to Gradle.
- **Gradle contract (Mobile implements):** `versionCode` comes from the Gradle property `-PversionCode` or env `LT_VERSION_CODE`, and `versionName` from `-PversionName` or env `LT_VERSION_NAME`. With neither set (local/dev builds), they default to `1` and `"0.0.0-dev"`. A dev build can never collide with a store build, because store codes start at 1000001.
- Every tag gets an entry in `RELEASE/CHANGELOG.md`, and Play release notes (en/id, ≤500 chars) are taken from it.
