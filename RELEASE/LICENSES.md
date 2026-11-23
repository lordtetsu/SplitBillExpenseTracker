# Third-party licence inventory — v1.0 (HO-0121)

**Owner:** lt-release-manager · **Date:** 2026-11-23 · **Status:** inventory of the components that ship in the release AAB and carry an attribution or terms obligation. Licences as reported by Mobile (HO-0121) and the licence files in the repo; not a legal opinion.

**Release build facts that matter here**
- **R8 is ON** for release (`MOBILE/android/app/build.gradle`: `enableProguardInReleaseBuilds = true` → `minifyEnabled`). R8 strips unused code but **not** licence obligations, and it can drop `META-INF` licence files, so attribution must come from the in-app licences screen, not from files inside the APK.
- The first internal build must prove the encrypted DB still opens under R8 (CHECKLIST.md A3).

## 1. Components

| Component | Version | Licence | Obligation for us | Evidence |
|---|---|---|---|---|
| op-sqlite (`@op-engineering/op-sqlite`) | 19.0.5 | MIT | Include copyright + licence text | `MOBILE/package.json`; HO-0121 |
| SQLCipher Community Edition (via op-sqlite, `sqlcipher: true`) | bundled by op-sqlite | BSD-style (Zetetic) | Include copyright + licence text in the docs/notices of the binary | `MOBILE/package.json` `op-sqlite.sqlcipher`; HO-0121 |
| OpenSSL `libcrypto` (`io.github.ronickg:openssl:3.6.2-3`; MO-044 replaces it with our own 3.6.5 AAR) | 3.6.2 → 3.6.5 | Apache-2.0 | Include licence text; keep any NOTICE | HO-0121; `INFRA/security/REVIEW-ADR-MO-004.md` (EXC-OPS-001) |
| Google ML Kit Text Recognition (bundled Latin, `com.google.mlkit:text-recognition`) | 16.0.1 | **ML Kit Terms of Service** (proprietary, not open source) + Google APIs Terms | Inform users of the data ML Kit sends (done: privacy policy §3, `privacy.mlkit.note`, DATA_SAFETY.md). List in notices as "Google ML Kit — used under the ML Kit Terms" | `MOBILE/android/app/build.gradle`; ML Kit terms page developers.google.com/ml-kit/terms (S2 in RELEASE_PLAN) |
| Fonts: Geist, Space Grotesk, JetBrains Mono | as bundled | SIL OFL 1.1 | Ship the OFL text with the fonts; do not sell the fonts alone; Reserved Font Names not used for modified fonts | `MOBILE/android/app/src/main/assets/fonts/OFL-*.txt` |
| Icons: Material Symbols Outlined (font) | as bundled | Apache-2.0 | Include licence text | `MOBILE/android/app/src/main/assets/fonts/LICENSE-MaterialSymbols.txt` |
| React Native, React, React Navigation, react-native-screens, react-native-safe-area-context | see `MOBILE/package.json` | MIT | Include copyright + licence text | `MOBILE/package.json` |
| AndroidX, Google Play services base libraries (transitive) | transitive | Apache-2.0 / Android SDK terms | Include licence text | Gradle dependency tree |

## 2. Open gap (blocks G6, not internal/closed testing)

- Settings › About has the row `privacy.licenses.link` ("Open-source licences"), but in `MOBILE/src/presentation/screens/main/MainScreens.tsx` it has **no target screen yet**. MIT, BSD, Apache-2.0 and OFL all require the licence text to travel with the binary. Mobile adds a licences screen (static text generated from this table plus the Gradle and npm licence reports) before the production AAB. Release checks it in CHECKLIST.md B4.
- Before G6, Mobile attaches the full transitive list (npm `license-checker` or equivalent + Gradle licence report) to this file; any GPL/LGPL/AGPL or unknown licence blocks G6 until reviewed.
