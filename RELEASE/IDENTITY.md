# App Identity and Versioning — REL-001

**Owner:** lt-release-manager · **Date:** 2026-11-20 · **Status:** Decided (one-way door). Review requested from lt-mobile-engineer (implements it) and lt-product-manager (names).
**Inputs:** HO-0006 (Mobile baseline), RELEASE_PLAN §6, ADR-MO-001.

## 1. Application ID (one-way door)

| Item | Value |
|---|---|
| `applicationId` | **`com.lordtetsu.splitbill`** |
| `namespace` (R class / Kotlin package) | `com.lordtetsu.splitbill` |
| Kotlin source package (`MainActivity`, `MainApplication`) | moved to `com.lordtetsu.splitbill` |
| Future iOS bundle ID | `com.lordtetsu.splitbill` (same string, kept for symmetry) |
| Current value being replaced | `com.splitbillexpensetracker` (template placeholder, never uploaded) |

**Why it is a one-way door.** Google Play identifies an app by its package name. After the first upload to *any* track, including internal testing, the name is locked to that app forever. It cannot be renamed, and it cannot be reused even if the app is deleted. So the rename must land **before the first AAB upload**. Uploads don't happen before OPS-004, so there is time, but it must be done in F1.

**Why this string.**
- `com.lordtetsu.` puts every lordtetsu app under one reverse-domain prefix.
  - **Owning a domain or a company is not required.** The official rules (developer.android.com "Configure the app module", checked 2026-11-20) are: at least two segments, each segment starts with a letter, and only `[a-zA-Z0-9_]`. The ID "uniquely identifies your app on the device and in the Google Play Store", and "once you publish your app, you should never change the application ID".
  - Play enforces uniqueness at the first upload, so the ID is ours from then on.
  - It stays valid on the personal account (owner decision HUM-001, 2026-11-20) and after a future transfer to an organization account (TRACKS.md §7).
  - Low risk: someone else owns `lordtetsu.com`. That causes no technical conflict, and the app ID never appears in user-facing copy.
- `splitbill` names the core use case and stays valid if the marketing name changes ("Split Bill & Expense Tracker" is long, and listing copy may change per locale). It contains no version, platform or locale.
- Lowercase ASCII with no underscores, so it is valid in Java packages, iOS bundle IDs and URLs.
- Rejected options: `com.lordtetsu.splitbillexpensetracker` (too long, and ties the ID to a tagline); `com.lordtetsu.splitbill.android` (redundant); `id.lordtetsu.*` (country TLD, but we target all countries).
- **Future flavors:** if F4 needs a side-by-side staging app, use `applicationIdSuffix ".staging"` → `com.lordtetsu.splitbill.staging` (ADR-MO-001). Don't create it now.

**Things the rename must not break:** the v1.0 encrypted DB key alias and file names, if Mobile derives them from the package. MO-010 has not shipped, so no user data exists yet. There is no migration concern **as long as the rename lands before MO-010 persists anything on a tester device.**

## 2. Names

| Surface | en | id | Limit | Status |
|---|---|---|---|---|
| Launcher label (`app_name`, `strings.xml` / `values-in/strings.xml`) | **Split Bill** | **Split Bill** | ~12 chars visible under the icon | Decided |
| `app.json` `displayName` | Split Bill | — | — | Decided |
| Play store title | Split Bill & Expense Tracker (28) | Split Bill & Catat Pengeluaran (30) | ≤30 | Provisional; final copy in REL-004 with PM-004 |
| Developer name (Play profile) | **lordtetsu** | lordtetsu | — | Decided. Shown publicly on Play |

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
