# ML Kit / Google telemetry hostname allowlist (PRV-22, OPS-005)

- **Handoff:** HO-0108 (lt-qa-engineer → lt-devops-security) · re: OPS-005, PRV-22
- **Owner:** lt-devops-security · **Version:** 1 · **Date:** 2026-11-20 · **Status:** published. Rows marked *to confirm* are finalized by OPS-005.
- **Applies to:** the v1.0 release build with bundled ML Kit Text Recognition v2, Latin (`com.google.mlkit:text-recognition:16.0.1`, ADR-MO-002). There is no Firebase SDK in the app (DEC-T-055).

## 1. Rules for PRV-22

1. **Match exact hostnames.** No wildcards: `*.googleapis.com` is **not** allowed. Record DNS name and TLS SNI for each host.
2. **App UID only.** PCAPdroid filters to our app. Traffic from the system UID and the GMS UID is out of scope (see §3). If any §3 host shows up under **our** UID, it is a FAIL.
3. **Any host outside §2 is a FAIL**, including a §2 "to confirm" host that OPS-005 has not yet promoted. Record it and hand it to DevOps-Sec. Do not silently pass it.
4. **Port 443 TLS only.** UDP is allowed only for DNS on port 53. QUIC (UDP 443) to an allowed host is a finding to record, not an automatic FAIL.
5. **Timing.** ML Kit diagnostics are expected only around OCR (OPS-005 S2) and in later batched flushes (S5). If an allowlisted host is contacted during J1–J5 **before the first OCR**, QA records it as a PRV-22 finding, which stays a FAIL under QA's own rule. DevOps-Sec classifies it as a disclosure-copy question, not a data leak, as long as the upload is small (< 50 KB).
6. **Redirects.** The datatransport client follows HTTP redirects. A redirect target is a new host and falls under rule 3.

## 2. Allowlist (app UID)

| Host | Status | Who / why | Evidence |
|---|---|---|---|
| `firebaselogging.googleapis.com` | **Expected** | ML Kit diagnostics / usage metrics through Google datatransport (CCT backend), default endpoint `https://firebaselogging.googleapis.com/v0cc/log/batch?format=json_proto3` | S3 (endpoint decoded from source), S4 (ML Kit `common` depends on `transport-backend-cct`), S1/S2 (ML Kit sends metrics to Google over HTTPS) |
| `firebaselogging-pa.googleapis.com` | **Expected (fallback)** | Same library, legacy endpoint `https://firebaselogging-pa.googleapis.com/v1/firelog/legacy/batchlog`. It is used only when the client selects the legacy destination, so it may never appear. | S3 |
| `firebaseinstallations.googleapis.com` | **To confirm in OPS-005. Not expected.** | Firebase Installations. Google's disclosure lists it for object/pose detection, smart reply, translate and custom models with Firebase model deployment, **not** for text recognition. | S1 |
| `firebaseremoteconfig.googleapis.com` | **To confirm in OPS-005. Not expected.** | Firebase Remote Config. Same feature list as the row above. | S1 |

Promotion rule for "to confirm" rows: if OPS-005 sees one of them under our UID, DevOps-Sec moves the row to Expected in this file only when it can be attributed to ML Kit by timing and the dependency tree. Release then checks whether Data safety and the policy copy (which say "identifiers for this installation") still hold. Until that happens, the host counts as a FAIL for PRV-22.

## 3. Out of scope for PRV-22 (not our UID)

Android and Google Play services make these connections under the system or GMS UID. PCAPdroid's per-app filter excludes them. Examples: `connectivitycheck.gstatic.com`, `www.google.com/generate_204`, `play.googleapis.com`, `android.clients.google.com`, `mtalk.google.com`. **If any of them appears under our UID, that is a FAIL.**

## 4. Related finding: the C2 dependency check needed a fix

The bundled artifact's POM (`com.google.mlkit:text-recognition:16.0.1`, S4) declares `com.google.android.gms:play-services-mlkit-text-recognition:19.0.1` as a compile dependency, next to `com.google.mlkit:text-recognition-bundled-common:17.0.0`. As a result, the thin-variant artifact name **will** appear in `releaseRuntimeClasspath` even in a correct bundled build. The check "the thin artifact is absent" therefore gives a false FAIL.

- **Corrected C2 check** (already applied in `OPS-005-PLAN.md` §4):
  - `text-recognition-bundled-common` is present;
  - our `build.gradle` does not declare `play-services-mlkit-*` directly;
  - the bundled model assets are in the APK;
  - OCR works in airplane mode on a fresh install (S7).
- QA's PRV-21 needs the same change (handoff to lt-qa-engineer).

## 5. Sources (checked 2026-11-20)

- **S1:** Google, *ML Kit Android data disclosure*, https://developers.google.com/ml-kit/android-data-disclosure (last modified 2025-05-14). It covers collected data for all features and for bundled features ("per-installation identifiers" only), says data is encrypted in transit with HTTPS, lists Firebase remote config / installations only for object detection, pose detection, smart reply and translate, and does not list text recognition. **It names no hostnames.**
- **S2:** Google, *ML Kit terms*, https://developers.google.com/ml-kit/terms (last modified 2025-05-14). It says ML Kit "send[s] metrics about the performance and utilization of the APIs … to Google", that input processing "fully happens on-device", and that images, text and results are not sent.
- **S3:** firebase/firebase-android-sdk, `transport/transport-backend-cct/src/main/java/com/google/android/datatransport/cct/CCTDestination.java` (GitHub; last change to the file 2019-11-26). The endpoints are obfuscated with `StringMerger.mergeStrings` and were decoded locally to the two URLs in §2.
- **S4:** Google Maven POMs from `dl.google.com/android/maven2`:
  - `com.google.mlkit:text-recognition:16.0.1`;
  - `com.google.mlkit:text-recognition-bundled-common:17.0.0`;
  - `com.google.android.gms:play-services-mlkit-text-recognition:19.0.1`;
  - `com.google.mlkit:common:18.11.0`, which depends on `com.google.android.datatransport:transport-api`, `transport-backend-cct`, `transport-runtime` and `com.google.firebase:firebase-components`, `firebase-encoders`, `firebase-encoders-json`.

Google does not publish an official hostname list for ML Kit. The "Expected" rows come from the open-source transport client that ML Kit depends on, which is why OPS-005 capture remains the authority. After OPS-005, this file gets an "Observed" column with the capture date and the build SHA-256, and Release copies the final list into `RELEASE/play/DATA_SAFETY.md` §4.
