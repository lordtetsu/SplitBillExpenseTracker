# HUM-012 device options: Firebase Test Lab (Spark) vs physical phone

**Reviewer:** lt-qa-engineer · **Date:** 2026-11-20 · **Re:** HO-0066, HUM-012, QA-001 ([TEST_STRATEGY §6](../TEST_STRATEGY.md#6-device--os-matrix-ho-0007--ho-0014-r9-dec-t-006)) · **Project:** `expense-tracker-a4d87` (Spark, no billing)

## Recommendation

1. **D3 is the owner's Samsung SM-S928B (Galaxy S24 Ultra), Android 17 / API 37**, connected over adb. It is used for camera capture, TalkBack, real share-in and the privacy/logcat checks. Verified today: `adb devices -l` lists it, and the build properties report release 17, SDK 37, model SM-S928B.
2. **Firebase Test Lab on Spark is a free complement, not a replacement.** Use it at RC for two things the S24 Ultra cannot give:
   - (a) one or two runs on a **mid-range physical** device for NFR-001/002 performance;
   - (b) Robo crawls with **Accessibility Scanner** results.
   It is not part of nightly CI.
3. **Do not build anything that depends on Test Lab after v1.0.** Firebase Test Lab is **deprecated and shuts down on 30 Sep 2027**. Its successor, Developer Device Platform, **requires billing**. Plan v1.x on emulators, the owner's phone and the Play pre-launch report.
4. **Performance acceptance needs a PM decision (PM-005 / HO-0068).** NFR-001 says "reference device" and implies mid-range. The S24 Ultra is a flagship, so passing on it proves little. The candidates for the reference are:
   - (a) one Spark physical run on a mid-range model, if one is in the live catalog; or
   - (b) the D4 low-RAM emulator, treated as a lower bound; or
   - (c) accept the flagship with a logged risk.
   QA recommends (a) plus (b).

Decision type: two-way door. Spending stays at 0, so no owner gate unless billing is enabled.

## Facts checked (official docs, fetched 2026-11-20)

The firebase.google.com pages all show "Last updated 2026-11-18 UTC". That looks like a site-wide stamp, not a per-page edit date.

| Fact | Value | Source |
|---|---|---|
| Spark quota | 15 test runs/day per project: **10 virtual + 5 physical**, shared across Robo, instrumentation and Game Loop | firebase.google.com/docs/test-lab/usage-quotas-pricing; firebase.google.com/pricing |
| Max duration | 45 min per physical device run; 60 min per virtual device run | …/test-lab/android/instrumentation-test; …/android/avds |
| Robo default timeout | 300 s from the console, 900 s from gcloud | …/android/robo-ux-test |
| Blaze, for reference only | 30 physical + 60 virtual free min/day, then USD 5/h physical, USD 1/h virtual | usage-quotas-pricing |
| Deprecation | "Firebase Test Lab is deprecated and will be fully shut down on September 30, 2027." Developer Device Platform "requires your project to have billing enabled" | …/test-lab/migrate; …/test-lab/migrate-faq |
| Test types | Robo (plus Robo scripts), instrumentation (Espresso / UI Automator), Game Loop. **Maestro is not supported** | …/android/run-robo-scripts; instrumentation-test |
| Outputs | Logs, screenshots, video; Robo runs Accessibility Scanner; performance (startup, CPU, memory, network, FPS) **on physical devices only** | …/android/analyzing-results |
| Retention | Detailed results 90 days, then pass/fail only. Longer retention needs a bucket with billing | analyzing-results |

### Device catalog: Android 16 / 17 (Blocked)
The "available testing devices" page no longer lists current devices. It points to `gcloud firebase test android models list` and the console's device picker as the catalog. gcloud is not installed here, and QA did not install it.

**Whether API 36/37 physical or virtual devices exist on Test Lab today is unverified.** Status: Blocked, because there is no catalog access from this environment.

To close it: the owner opens Firebase console → Test Lab → Run a test → Robo → "Select dimensions" and filters by API level. Alternatively, OPS runs `gcloud firebase test android models list --filter="supportedVersionIds:36 OR supportedVersionIds:37"`. Takes about 2 minutes.

## What can and cannot be tested where

| Check | Emulator (D1/D2/D4/D5) | Test Lab Spark | S24 Ultra (D3) |
|---|---|---|---|
| Maestro P0 journeys | **Yes** (primary) | **No** (Maestro unsupported) | Yes, over adb |
| Camera capture via system camera intent | Emulated camera only | Not controllable: a physical camera with no scene, and no docs statement found | **Yes** (real receipts, QA-004 set) |
| TalkBack speech, order, focus | Possible but not representative | **No**: no way to enable or listen to TalkBack is documented. Robo gives Scanner findings only (labels, contrast, target size) | **Yes**, manual |
| Accessibility lint (labels, 48 dp, contrast) | Accessibility Scanner app, manual | **Yes**, automatic in Robo | Yes |
| Performance NFR-001/002 | D4 as lower bound only | **Yes**, physical metrics, if a mid-range model is in the catalog | Flagship: optimistic only |
| Share-in from another app | Yes | Not via Robo | **Yes** |
| Privacy (logcat, no data in logs) | Yes | Logs available but leave the device into Google storage, so synthetic data only | **Yes** |
| Offline / airplane mode | Yes | Network profiles (beta, physical only) | Yes |

## Conditions if Test Lab is used
- Upload only debug or RC builds seeded with **synthetic data**. Never use real receipts or personal data, because results and screenshots are stored in Google Cloud for 90 days.
- No Firebase SDK in the app (DEC-T-055 stands). Test Lab needs none.
- Daily cap: 5 physical runs, so plan RC runs as one Robo plus one perf device per day.
- Credentials: running from CI would need a service account. That is OPS's job and outside v1.0 scope; console runs by the owner are enough.
