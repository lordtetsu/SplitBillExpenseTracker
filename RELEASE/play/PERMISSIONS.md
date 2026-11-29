# Permissions — v1.0 (REL-003 draft)

**Owner:** lt-release-manager · **Date:** 2026-11-23 (rev 2: §1 verified on the release APK, HO-0121/HO-0137/HO-0142) · **Status:** §1 and the CAMERA/AD_ID rows of §2 **verified** on the release APK (REVIEW-ADR-MO-005 §1, aapt2). Remaining before submission: REL-008 re-check on the store **AAB** (`bundletool dump manifest`) of the build that is uploaded.
**Target (RELEASE_PLAN §6, DEC-T-049 pending):** **no dangerous (runtime) permission** in v1.0.

## 1. Merged manifest of the release build (verified)

| Permission | Protection level | Source | Why it is needed | Play Console declaration | Evidence |
|---|---|---|---|---|---|
| `android.permission.INTERNET` | normal (install-time, no prompt) | App manifest, and ML Kit | ML Kit sends its diagnostics (DATA_SAFETY.md §2.1). The app makes no other network calls | None | `MOBILE/android/app/src/main/AndroidManifest.xml`; REVIEW-PM-001 row 5; release APK aapt2 (REVIEW-ADR-MO-005 §1) |
| `android.permission.ACCESS_NETWORK_STATE` | normal (install-time, no prompt) | Library: ML Kit's transport (telemetry) library, merged (ADR-MO-005 §6, HO-0137) | Lets ML Kit check connectivity before sending its diagnostics. Reads no personal data | None | **Verified 2026-11-21**: `aapt2 dump permissions` on the release APK, `INFRA/security/REVIEW-ADR-MO-005.md` §1 (O5). No change to the privacy policy §5, DATA_SAFETY.md or `privacy.mlkit.note` (HO-0142) |
| `com.lord.expenseTracker.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | signature (app-internal) | AndroidX core, generated per app | Protects the app's own non-exported dynamic receivers. Not visible to users and not a Play declaration | None | Same aapt2 output (REVIEW-ADR-MO-005 §1; HO-0121) |

aapt2 lists **exactly these three**; there is no `CAMERA` and no `AD_ID` (both removed with `tools:node="remove"`, HO-0137). If any other permission appears in a later build, Mobile either removes it with `tools:node="remove"` or Release adds a justification row before submission.

## 2. Deliberately not requested

| Capability | How v1.0 does it without a permission | Watch-out | Evidence |
|---|---|---|---|
| Take a receipt photo | **System camera intent** (`MediaStore.ACTION_IMAGE_CAPTURE` with `EXTRA_OUTPUT` to a `FileProvider` URI, authority `${applicationId}.fileprovider`). The camera app takes the picture | If **any** library merges `android.permission.CAMERA` into the manifest, the camera intent throws a `SecurityException` unless the permission is granted *(Android `MediaStore.ACTION_IMAGE_CAPTURE` reference; verify in MO-030)*. Remove it with `tools:node="remove"`. API 30+ package visibility needs a `<queries>` entry for the intent. That is not a permission | **Verified**: camera intent kept, `CAMERA` removed (HO-0137; REVIEW-ADR-MO-005 §1, C4). Fallback `CAMERA` at point of use is **not used** |
| Pick an image | Android **Photo Picker** (back-ported, falls back to `ACTION_OPEN_DOCUMENT`) | No `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE`, so the Photos and videos permissions declaration is **not needed** | REVIEW-PM-001 row 12; **MO-030** on API 24 and the latest API |
| Import a PDF, export CSV/JSON | Storage Access Framework / share sheet | No storage permission | RELEASE_PLAN §6 |
| Receive a shared image or PDF | Intent filters (`ACTION_SEND`) | None | RELEASE_PLAN §6 |
| Notifications, contacts, microphone, location, foreground service, exact alarms | Not used in v1.0 | — | RELEASE_PLAN §6 |
| Advertising ID (`com.google.android.gms.permission.AD_ID`) | Not used. The app has no ads or analytics | Some Google libraries merge it. It is removed with `tools:node="remove"` | **Verified** absent on the release APK (REVIEW-ADR-MO-005 §1); re-checked per upload (CHECKLIST.md A) |

## 3. Play Console App content answers that depend on this

| Item | Answer | Evidence |
|---|---|---|
| Advertising ID: "Does your app use advertising ID?" | **No** | §2 last row (verified) |
| Sensitive permissions / Photo and video permissions declaration | Not applicable (no such permission) | §1 (verified) |
| Foreground service, exact alarm, full-screen intent declarations | Not applicable | §2 |

## 4. User-facing purpose text

None needed: v1.0 requests no runtime permission. The `permission.camera.*` strings in `DESIGN/specs/MICROCOPY.md` are unused while `CAMERA` stays removed. See `RELEASE/reviews/MICROCOPY-legal.md` for the wording review.
