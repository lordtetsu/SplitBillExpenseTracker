# Mobile development setup (Android)

This is a reproducible setup for `MOBILE/`. The reasons behind each version are in [ADR-MO-001](decisions/ADR-MO-001-toolchain-and-android-baseline.md).

## Required versions

| Tool | Version | Notes |
|---|---|---|
| Node.js | 22 LTS (>= 22.11.0) | Pinned in `.nvmrc`. Node 20 is too old. |
| npm | Bundled with Node 22 | Always install with `npm ci` |
| JDK | 17 (Zulu / Temurin / Corretto) | Gradle 9.4.1 and AGP 9.2.1 fail on JDK 11 |
| Android SDK Platform | 37 (`platforms;android-37.0`) | compileSdk 37 |
| Android SDK Build-Tools | 37.0.0 | |
| Android NDK | 27.1.12297006 | Used for New Architecture C++ builds |
| CMake | Version AGP picks; install through SDK Manager when prompted | |
| Gradle | 9.4.1 (wrapper) | Always use `./gradlew`, never a system Gradle |

App levels: minSdk 24, targetSdk 36, compileSdk 37. Hermes and New Architecture are on.

## One-time setup (macOS)

```sh
# Node 22 via nvm
nvm install 22 && nvm use        # run inside MOBILE/, reads .nvmrc

# JDK 17: any distribution, e.g.
brew install --cask zulu@17
export JAVA_HOME=$(/usr/libexec/java_home -v 17)

# Android SDK (Android Studio installs it to ~/Library/Android/sdk)
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH
sdkmanager "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006" "platform-tools"
```

Put the `export` lines in your shell profile. If you use sdkman or several JDKs, check with `java -version` that the build sees **17**. A JDK 11 default is the most common cause of Gradle failures.

## Install and checks

```sh
cd MOBILE
npm ci
npm run lint
npx tsc --noEmit
npm test -- --ci
```

## Run on Android

```sh
cd MOBILE
npm start                 # Metro, terminal 1
npm run android           # build debug + install on emulator/device, terminal 2
```

Build only, without a device:

```sh
cd MOBILE/android
./gradlew assembleDebug   # → app/build/outputs/apk/debug/app-debug.apk
```

The first build downloads Gradle and dependencies and compiles C++ for 4 ABIs, which takes several minutes. For a faster local build, target only your emulator's ABI:

```sh
./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a
```

## Build variants

| Variant | Use | Signing |
|---|---|---|
| `debug` | Development with Metro | Template debug keystore |
| `release` | Store builds | **Debug keystore for now. Do not upload.** Upload signing comes with REL-001 / MO-043 |

There are no product flavors. See ADR-MO-001 §4 for why there's no staging flavor.

## Troubleshooting

- `Unsupported class file major version` or a Gradle JVM error: JAVA_HOME is not set to 17.
- `SDK location not found`: set `ANDROID_HOME`, or create `android/local.properties` with `sdk.dir=...`. That file is git-ignored.
- Jest `Unexpected token 'export'` from a new dependency: add its package to `transformIgnorePatterns` in `jest.config.js`.
