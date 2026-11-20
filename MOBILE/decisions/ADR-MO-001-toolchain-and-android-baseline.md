# ADR-MO-001 — Toolchain and Android platform baseline

- **Status:** Accepted (two-way door). The minSdk interpretation of DEC-PLAT-01 still needs PM confirmation; see Decision 3.
- **Date:** 2026-11-20
- **Owner:** lt-mobile-engineer · **Task:** MO-002
- **Related:** DEC-PLAT-01 and DEC-GLOBAL-01 (`DOCS/DELIVERY_ROADMAP_AND_DECISIONS.md`), REL-001 (applicationId, signing, versioning), OPS-001 (CI)

## Context

`MOBILE/` is an unmodified React Native CLI 0.88.1 template. Before any feature work we need a fixed toolchain, an Android API baseline that Google Play accepts, and a minimal set of build variants. This ADR records what is in the repo and what we decided.

### Current versions found (2026-11-20)

| Item | Value | Source |
|---|---|---|
| React Native / React | 0.88.1 / 19.3.0 | `package.json` |
| Node engine | `>= 22.11.0` | `package.json` `engines` |
| TypeScript | ^6.0.3 | `package.json` |
| Gradle wrapper | 9.4.1 | `android/gradle/wrapper/gradle-wrapper.properties` |
| Android Gradle Plugin | 9.2.1 (resolved through the RN gradle plugin; the root `build.gradle` has no version) | `node_modules/react-native/gradle/libs.versions.toml` |
| Kotlin | 2.2.0 | `android/build.gradle` `ext.kotlinVersion` |
| compileSdk | 37 (Android 17) | `android/build.gradle` |
| targetSdk | 36 (Android 16) | `android/build.gradle` |
| minSdk | 24 (Android 7.0) | `android/build.gradle` |
| buildToolsVersion | 37.0.0 | `android/build.gradle` |
| NDK | 27.1.12297006 | `android/build.gradle` |
| New Architecture | `newArchEnabled=true` | `android/gradle.properties` |
| Hermes | `hermesEnabled=true` | `android/gradle.properties` |
| Edge-to-edge | `edgeToEdgeEnabled=true` | `android/gradle.properties` |
| AGP 9 opt-outs | `android.builtInKotlin=false`, `android.newDsl=false` (removed in AGP 10) | `android/gradle.properties` |
| ABIs | armeabi-v7a, arm64-v8a, x86, x86_64 | `android/gradle.properties` |
| applicationId / namespace | `com.lord.expenseTracker` (owner decision DEC-T-035, applied in MO-006, 2026-11-20; was template `com.splitbillexpensetracker`) | `android/app/build.gradle` |

All of these match the RN 0.88.1 template defaults. Nothing has drifted.

## Decisions

### 1. Keep the RN 0.88.1 template toolchain as is

We pin to what RN 0.88.1 ships with: Gradle 9.4.1, AGP 9.2.1, Kotlin 2.2.0, NDK 27.1.12297006, build-tools 37.0.0, Hermes on, New Architecture on. We do not upgrade anything. Diverging from the template makes later RN upgrades (Upgrade Helper diffs) harder and buys us nothing today.

### 2. JDK 17 and Node 22 LTS

- **JDK 17** (Zulu, Temurin or Corretto). This is the version React Native documents for Android builds, and Gradle 9 plus AGP 9 need at least 17. JDK 11 fails. We don't use JDK 21+ because RN does not document it for 0.88.
- **Node 22 LTS, at 22.11.0 or later.** This is the `engines` floor. `MOBILE/.nvmrc` pins major version `22`. Node 20 is below the floor.
- **npm.** Use `npm ci` against the committed `package-lock.json`. Don't use yarn.
- CI (OPS-001) must use the same versions: JDK 17 and Node from `MOBILE/.nvmrc`.

### 3. API levels

**targetSdk = 36: no change needed.** The Play Console Help page "Target API level requirements for Google Play apps" (support.google.com/googleplay/android-developer/answer/11926878, checked 2026-11-20) says: *"Starting August 31, 2026: New apps and app updates must target Android 16 (API level 36) or higher to be submitted to Google Play"*. Developers could request an extension to November 1, 2026, and that date has now passed. targetSdk 36 meets the requirement. Google usually raises the bar every August, so expect API 37 around **August 31, 2027**. Track this in MO-043 or the release checklist.

**compileSdk = 37: keep.** compileSdk must be at least targetSdk, and 37 is the RN template default.

**minSdk = 24: keep. Our reading of DEC-PLAT-01:**
DEC-PLAT-01 and DEC-GLOBAL-01 say we "support latest two major Android versions at launch". Today that would be Android 17 (API 37) and Android 16 (API 36). If minSdk were 36, the app could not be installed on most active Android devices. That conflicts with DEC-GLOBAL-01 ("launch in all countries"), because older devices are common in key markets like Indonesia. So we split the policy into two tiers:

| Tier | Android versions | Meaning |
|---|---|---|
| **Supported (guaranteed)** | Latest two majors at launch. Today: 16 and 17 (API 36–37) | Full QA device matrix, release-blocking bugs, performance budget |
| **Installable (best effort)** | API 24 (Android 7.0) up to the supported tier | The app installs and runs. Crash and ANR fixes are prioritized by impact. No dedicated QA pass beyond smoke tests on one low-API emulator |

- minSdk 24 is the RN 0.88 floor and gives the widest reach without any custom native work.
- **When to raise it:** if the encrypted persistence or keystore design (MO-010 / DEC-ARCH-01) needs a higher API, raise minSdk in that ADR. For example, API 28+ for StrongBox and BiometricPrompt. Don't raise it speculatively now.
- **Action:** PM confirms this two-tier interpretation (handoff). QA uses the Supported tier for the device matrix (QA-001).

### 4. Build variants: debug and release only, no flavors

- `debug` runs Metro with dev tools and is signed with the template debug keystore.
- `release` uses a bundled Hermes bytecode JS bundle. It is currently signed with the **debug** keystore. That is the template default and **must not ship**: REL-001 / MO-043 will add upload-key signing from a secret store.
- **No `staging` flavor for now.** v1.0 is local-first and the backend is not chosen yet (BE-002), so there are no endpoints to switch between. A flavor doubles native variants, CI time and the `debuggableVariants` config. When cloud sync lands (F4), runtime endpoint config through build config fields is enough unless we need a second installable app id side by side. In that case, add a `staging` product flavor with an `applicationIdSuffix ".staging"` in that phase's ADR.
- `enableProguardInReleaseBuilds = false` stays for now. Turning on R8 is MO-043's job, together with a release smoke test.

### 5. Out of scope here

- applicationId and namespace rename: done in MO-006 as `com.lord.expenseTracker` (DEC-T-035).
- versionCode and versionName strategy, and upload signing: REL-001 / lt-release-manager.
- iOS baseline (Xcode, CocoaPods, deployment target): to be done when iOS work starts. Android comes first.

## Security and privacy

No new dependencies, permissions or data flows. The only open risk is that `release` is signed with the debug key. Play would reject that upload, and REL-001 will fix it.

## Bundle and build impact

None. No configuration values changed.

## Migration path

All the decisions here are two-way. A toolchain upgrade follows an RN upgrade through the RN Upgrade Helper in its own ADR. Raising minSdk is a one-line change in `android/build.gradle`, but it drops existing installs on older devices, so treat a raise after launch as one-way and record it in DECISION_LOG.
