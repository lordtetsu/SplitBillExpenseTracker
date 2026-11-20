# Data safety form — v1.0 (REL-003 draft)

**Owner:** lt-release-manager · **Date:** 2026-11-20 · **Status:** DRAFT. Do not submit until every row marked **OPS-005** has evidence from a release build (lt-devops-security), QA has confirmed that app behaviour matches, and HUM-002 is verified.
**App:** Split Bill & Expense Tracker, `com.lord.expenseTracker` · **Inputs:** HO-0023, DEC-T-021 (security veto), DEC-T-046 (keep ML Kit), DEC-T-015 (no crash/analytics SDK), DEC-T-055 (no Firebase SDK), `INFRA/security/REVIEW-PM-001-privacy.md`.

## Sources (checked 2026-11-20)

| # | Source | Used for |
|---|---|---|
| P1 | Play Console Help "Provide information for Google Play's Data safety section", support.google.com/googleplay/android-developer/answer/10787469. Latest changelog entry 2023-12-05 | **Collect** = "transmitting data from your app off a user's device", including data sent "by libraries and/or SDKs". **Share** = "transferring user data collected from your app to a third party". Exceptions to sharing include service providers ("processes user data on behalf of the developer and based on the developer's instructions"). Pseudonymous data must be disclosed. Data processed only on the device is not collected. **Optional** = the user can opt in to or out of the collection. Data-type names and the purpose list |
| P2 | ML Kit "Android data disclosure", developers.google.com/ml-kit/android-data-disclosure. Last updated 2025-05-14 | Collected for **all** ML Kit features: device info (manufacturer, model, OS version and build, ML accelerators); app info (**package name**, app version); per-installation identifiers (bundled features) or a device identifier (thin features); performance metrics such as latency; API configuration (image format and resolution); feature input/output size, feature version, event type, error codes. Purpose: "diagnostics and usage analytics". "encrypts the data in transit using HTTPS". "does not transfer this data to third-parties". Text recognition is not in the list of features that collect extra data |
| P3 | ML Kit terms, developers.google.com/ml-kit/terms (via REVIEW-PM-001 S2) | Input images and results are not sent to Google. "You are responsible for informing users" of the ML Kit metrics processing |
| E1 | `INFRA/security/REVIEW-PM-001-privacy.md` rows 1–7 | Security-reviewed reading of P1–P3 and the veto on "no data collected" |
| E2 | `DOCS/TEAM/product/RELEASE_PLAN.md` §2, §6 | v1.0 scope: guest only, no account, no backend, no ads, no analytics/crash SDK, no Firebase SDK |

**Evidence tags:** `[P#]`/`[E#]` = the source above · **OPS-005** = must be confirmed by inspecting a release build's traffic and dependency tree before submission · **QA** = must be confirmed on a device.

## 1. Data collection and security (top-level questions)

| Question (Play Console wording, verify at submission) | Answer | Evidence |
|---|---|---|
| Does your app collect or share any of the required user data types? | **Yes** | ML Kit sends diagnostics and identifiers off the device [P1, P2, E1 row 1]. Saying "No" is forbidden (DEC-T-021) |
| Is all of the user data collected by your app encrypted in transit? | **Yes** | ML Kit uses HTTPS [P2]. The app has no other egress [E2]. **OPS-005:** confirm that no cleartext request exists and that `usesCleartextTraffic` resolves to false in release |
| Account creation (if the form asks) | **My app does not allow users to create an account** | No sign-in in v1.0 [E2]. The account-deletion URL is not applicable until v1.3 |
| Do you provide a way for users to request that their data is deleted? | **No** | The only data collected is the ML Kit metrics that Google receives. We do not hold them and cannot delete them, and P2 gives no deletion path. Records stored on the phone are not "collected" [P1], and users delete them in the app (Settings → Delete all data) or by uninstalling. The privacy policy explains this. *Re-check if Google adds a deletion path to P2.* |

## 2. Data types

### 2.1 Collected (both from Google ML Kit text recognition, bundled Latin model, DEC-T-026)

| Category → type | Collected | Shared | Processed ephemerally? | Required or optional | Purposes | Evidence |
|---|---|---|---|---|---|---|
| App info and performance → **Diagnostics** | Yes | **No** | No | **Required** | **Analytics** | P2 lists performance metrics (latency), API configuration, input/output size, event type, error codes, device and app info. Its purpose is "diagnostics and usage analytics", so it fits Play's Analytics purpose. **Not shared:** P2 says Google does not transfer it to third parties. Google receives it as the SDK provider: under P1's definition this is collection by an SDK, and Google acts as our service provider (E1 row 1). **Not ephemeral:** it is sent to Google servers. **Required:** the app has no opt-out [E1 row 3]. **OPS-005:** confirm the endpoint(s) and payload categories match P2 |
| Device or other IDs → **Device or other IDs** | Yes | **No** | No | **Required** | **Analytics** | P2: bundled features collect per-installation identifiers. P1: pseudonymous IDs must still be disclosed. **OPS-005:** confirm no Android ID or Advertising ID is present |

Considered and **not** declared, with the reason:
- *App info and performance → Crash logs*: P2 lists error codes, not crash logs. Error codes fall under Diagnostics. The app has no crash SDK (DEC-T-015), and Android vitals is OS-level, not app collection (E1 row 7). **OPS-005:** if a crash or stack-trace payload appears, add Crash logs.
- *App info and performance → Other app performance data*: everything in P2 already fits Diagnostics.
- *App activity → App interactions*: ML Kit "event type" records SDK feature events (initialisation, detection), not what the user does in the app. **OPS-005:** if the payload shows screen or user-action events, add App interactions (purpose Analytics).
- *Purpose "App functionality"*: OCR works without the metrics. The metrics are for Google's diagnostics and analytics only.

### 2.2 Not collected

Every other category is **not collected and not shared**: Location; Personal info; **Financial info**; Health and fitness; Messages; **Photos and videos**; Audio; **Files and docs**; Calendar; Contacts; App activity; Web browsing.

| Item that might look collected | Why it is not collected | Evidence |
|---|---|---|
| Bills, amounts, payments, people names, notes (Financial info / Personal info) | Stored and processed only on the phone (encrypted SQLite). The app has no backend in v1.0 | P1 (on-device data is not collected), E2, **OPS-005** traffic capture |
| Receipt photos and PDFs (Photos and videos / Files and docs) | Kept in app-private storage on the phone. ML Kit does not send images or recognised text | P3, E1 row 2, **OPS-005** |
| CSV/JSON export, share sheet | Started by the user, and the file goes to an app or location the user picks. The developer receives nothing | P1 (data is not "collected" unless it is sent off the device to the developer or a third party through our app; *verify wording at submission*), **QA** |
| Android vitals (crashes, ANRs) | Collected by Google Play from users who opted in at OS level. The app has no SDK for it | E1 row 7 |
| Play Store install and purchase data | Handled by Google Play, outside the app | — |

## 3. Security practices

| Practice | Answer | Evidence |
|---|---|---|
| Data is encrypted in transit | Yes (§1) | P2, **OPS-005** |
| You can request that data be deleted | No (§1) | P2 |
| Committed to follow the Play Families Policy | **Not selected.** The app is not designed for children; target audience 13+ (TARGET_AUDIENCE.md, REL-003) | RELEASE_PLAN §6 |
| Independent security review (MASA badge) | **No.** A paid lab assessment is not planned for v1.0 (free-tier first) | — |

**What the store listing will show (expected):** "No data shared with third parties" and "Data collected: App info and performance, Device or other IDs", "Data is encrypted in transit", "You can't request that data be deleted". *Verify in the form preview before submitting.*

## 4. Consistency checks before submission (G6 evidence)

- [ ] OPS-005 traffic capture of a release build (idle, OCR run, airplane mode then back online): the only hosts belong to ML Kit/Google, and the payload categories are within P2.
- [ ] OPS-005 release dependency tree: no Firebase SDK (DEC-T-055), Crashlytics, Sentry, analytics or ads SDK. `com.google.android.gms.permission.AD_ID` is absent from the merged manifest (PERMISSIONS.md).
- [ ] The privacy policy (`RELEASE/site/privacy/`) names ML Kit, the same data types, the purpose, not shared, HTTPS, and no deletion path.
- [ ] In-app copy `privacy.mlkit.note` matches (RELEASE/reviews/MICROCOPY-legal.md).
- [ ] No listing or in-app claim of "no data collected", "nothing leaves your phone" or "works without internet" (DEC-T-021).
- [ ] Re-read P1 and P2 on the submission date. Record the date here.

## 5. v1.1 deltas (HO-0052; not part of the v1.0 form)

| Change | Likely Data safety impact | Action |
|---|---|---|
| **FX rates (BE-032 / MO-032):** the app calls the lordtetsu FX proxy on Cloudflare Workers (ADR-BE-001). The request contains a base currency code and a date. The proxy returns the whole daily table, with no auth and no device ID. The platform sees the client IP | The **currency code and date** describe the user's transactions (spending or travel dates), so they are user data sent to the developer's server. Candidate type: *Financial info → Other financial info* or *App activity → Other actions*, purpose *App functionality*. **IP address:** decide against Play guidance at v1.1, whether it counts as Location (approximate) or Device or other IDs, or is not disclosed when it is used only for transport and rate limiting. Cloudflare is our **service provider** (not "shared", P1 exception) if its terms match P1's definition. In transit: HTTPS | Release re-checks P1 at v1.1 and picks the type. BE documents the actual log retention of the platform (Cloudflare). From v1.1 the policy and the form must **not** claim "no IP retention" (HO-0079); state what the platform logs and for how long. The privacy policy changelog gets an entry. **Do not ship v1.1 with the v1.0 form** |
| Encrypted backup file (local, user-initiated) | No collection if the file never reaches our servers | Confirm in the v1.1 OPS review |
| *(v1.3 note from HO-0052)* E2EE sync | P1 (checked 2026-11-20) says end-to-end encrypted data does not need to be disclosed as collected. **Do not claim this exemption** until the v1.3 design is reviewed against Play's E2EE definition on that date. Account info (email, user ID), device IDs and possibly IP will be declared anyway (THREAT_MODEL_v1.3_DELTAS) | Release + DevOps at v1.3 |
