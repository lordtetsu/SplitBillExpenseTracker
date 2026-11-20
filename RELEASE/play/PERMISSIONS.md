# Permissions — v1.0 (REL-003 draft)

**Owner:** lt-release-manager · **Date:** 2026-11-20 · **Status:** DRAFT. The target is set; the merged-manifest evidence is pending MO-030 (camera intent spike) and OPS-005.
**Target (RELEASE_PLAN §6, DEC-T-049 pending):** **no dangerous (runtime) permission** in v1.0.

## 1. Expected merged manifest of the release AAB

| Permission | Protection level | Source | Why it is needed | Play Console declaration | Evidence |
|---|---|---|---|---|---|
| `android.permission.INTERNET` | normal (install-time, no prompt) | App manifest today, and ML Kit | ML Kit sends its diagnostics (DATA_SAFETY.md §2.1). The app makes no other network calls | None | `MOBILE/android/app/src/main/AndroidManifest.xml` line 3; REVIEW-PM-001 row 5 |
| `android.permission.ACCESS_NETWORK_STATE` *(expected, merged from ML Kit's transport library)* | normal | Library | Lets the library wait for connectivity | None | **to verify in OPS-005 / MO-030** (`bundletool dump manifest` on the release AAB) |

Nothing else is expected. If any other permission appears in the merged manifest, Mobile either removes it with `tools:node="remove"` or Release adds a justification row before submission.

## 2. Deliberately not requested

| Capability | How v1.0 does it without a permission | Watch-out | Evidence |
|---|---|---|---|
| Take a receipt photo | **System camera intent** (`MediaStore.ACTION_IMAGE_CAPTURE` with `EXTRA_OUTPUT` to a `FileProvider` URI, authority `${applicationId}.fileprovider`). The camera app takes the picture | If **any** library merges `android.permission.CAMERA` into the manifest, the camera intent throws a `SecurityException` unless the permission is granted *(Android `MediaStore.ACTION_IMAGE_CAPTURE` reference; verify in MO-030)*. Remove it with `tools:node="remove"`. API 30+ package visibility needs a `<queries>` entry for the intent. That is not a permission | **pending MO-030** (DEC-T-049). Fallback: `CAMERA` at point of use, with rationale copy `permission.camera.*` and a row in §1 |
| Pick an image | Android **Photo Picker** (back-ported, falls back to `ACTION_OPEN_DOCUMENT`) | No `READ_MEDIA_IMAGES` / `READ_EXTERNAL_STORAGE`, so the Photos and videos permissions declaration is **not needed** | REVIEW-PM-001 row 12; **MO-030** on API 24 and the latest API |
| Import a PDF, export CSV/JSON | Storage Access Framework / share sheet | No storage permission | RELEASE_PLAN §6 |
| Receive a shared image or PDF | Intent filters (`ACTION_SEND`) | None | RELEASE_PLAN §6 |
| Notifications, contacts, microphone, location, foreground service, exact alarms | Not used in v1.0 | — | RELEASE_PLAN §6 |
| Advertising ID (`com.google.android.gms.permission.AD_ID`) | Not used. The app has no ads or analytics | Some Google libraries merge it. If it appears, remove it with `tools:node="remove"` | **OPS-005** merged-manifest check |

## 3. Play Console App content answers that depend on this

| Item | Answer | Evidence |
|---|---|---|
| Advertising ID: "Does your app use advertising ID?" | **No** | §2 last row; **OPS-005** |
| Sensitive permissions / Photo and video permissions declaration | Not applicable (no such permission) | §1; **MO-030** |
| Foreground service, exact alarm, full-screen intent declarations | Not applicable | §2 |

## 4. User-facing purpose text

The rationale strings (`permission.camera.*` in `DESIGN/specs/MICROCOPY.md`) are used **only** if MO-030 falls back to `CAMERA`. See `RELEASE/reviews/MICROCOPY-legal.md` for the wording review.
