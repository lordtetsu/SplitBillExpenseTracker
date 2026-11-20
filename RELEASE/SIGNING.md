# Signing — REL-001

**Owner:** lt-release-manager · **Date:** 2026-11-20 · **Status:** Plan decided. The key does not exist yet (owner gate HUM-009). Mobile implements the Gradle side (handoff), and DevOps wires CI (OPS-004).

**Source checked 2026-11-20:** Play Console Help "Use Play App Signing", support.google.com/googleplay/android-developer/answer/9842756. Facts used here:
- A new app is enrolled in Play App Signing automatically when its first app bundle is uploaded, with a Google-generated app signing key.
- We hold the **upload key**. If it is lost or compromised, "Google can reset it for you".
- The upload key must be RSA 2048 bits or larger.

## 1. Model

| Key | Who holds it | Used for | If lost |
|---|---|---|---|
| App signing key | Google (Play App Signing, Google-generated) | Signs APKs delivered to users | Not our concern; we never hold it |
| **Upload key** | lordtetsu owner + GitHub Actions secret | Signs the AAB that CI uploads | Reset via Play Console (§5); app identity unaffected |
| Debug key | Repo (`MOBILE/android/app/debug.keystore`, public template key) | Debug builds only | n/a |

Decision: **use the Google-generated app signing key**. Don't upload our own. Holding it would mean a key that can never be recovered if lost.

## 2. Generating the upload key (owner, HUM-009)

1. Install JDK 17 (already required by ADR-MO-001).
2. From the repo root, run `RELEASE/scripts/gen-upload-key.sh` (default output `~/lordtetsu-keys`). The script refuses to write inside a git repo and refuses to overwrite an existing key. It generates PKCS12, RSA 4096, ~27 years, alias `lordtetsu-splitbill-upload`.
3. Save the password in a password manager.
4. Paste the printed **SHA-256 fingerprint** into §3 below. It is public information, so the agent commits it.
5. Set the GitHub secrets (§4), then delete `splitbill-upload.p12.base64`.
6. Back up the `.p12` file (§5).

Agents never run this script, never see the password, and never receive the keystore.

## 3. Registered fingerprints (public)

| Key | SHA-256 | Recorded |
|---|---|---|
| Upload key | _pending HUM-009_ | |
| App signing key (from Play Console → Test and release → App integrity) | _pending first upload_ | |

## 4. Secrets and Gradle contract

GitHub Actions secrets, set by the owner (see the Environment rule and plan caveat below the table):

| Secret | Value |
|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | contents of `splitbill-upload.p12.base64` (`gh secret set ANDROID_UPLOAD_KEYSTORE_BASE64 --env play-release < ~/lordtetsu-keys/splitbill-upload.p12.base64`) |
| `ANDROID_UPLOAD_STORE_PASSWORD` | keystore password |
| `ANDROID_UPLOAD_KEY_PASSWORD` | same as store password (PKCS12) |
| `ANDROID_UPLOAD_KEY_ALIAS` | `lordtetsu-splitbill-upload` |
| `PLAY_SERVICE_ACCOUNT_JSON` | JSON key of `play-uploader@expense-tracker-a4d87.iam.gserviceaccount.com` for the Play Developer API (HUM-010, TRACKS.md §6). Used by the OPS-004 upload step only |

All five are **Environment secrets** of Environment `play-release`, used only by the tag-triggered release job (OPS-004). PR workflows must never get them. Set them with `gh secret set <NAME> --env play-release -R lordtetsu/SplitBillExpenseTracker < file`, or under Settings → Environments → `play-release` → Environment secrets.

**Plan caveat (checked 2026-11-20, docs.github.com "Deployments and environments"):**
- "If you are using GitHub Free, environment secrets are only available in public repositories."
- "If you are on a GitHub Free, GitHub Pro, or GitHub Team plan, required reviewers are only available for public repositories."

`lordtetsu/SplitBillExpenseTracker` is a **private** repo on a user account. If that account is on GitHub Free, neither environment secrets nor a required-reviewer gate are available there. lt-devops-security decides the fallback (escalation in the cycle 3 report). Options:
- (a) GitHub Pro: an owner cost gate. It enables environment secrets but still has no required reviewers.
- (b) Repository secrets, read only by a workflow that runs on `v*` tags, plus a CODEOWNERS/review rule on `.github/workflows/`.
- (c) Owner-only manual upload to Play Console of the CI-built AAB until (a) or (b) is in place.

**Until that decision, the owner does not create any key or secret** (HUM-009, HUM-010), so no credential sits on disk waiting.

**Rev 2 (2026-11-20, HO-0042):** the app ID is now `com.lord.expenseTracker` (IDENTITY.md §1, DEC-T-035). Signing does not depend on the package name, and no key exists yet, so §2–§3 are unchanged.

CI decodes the keystore to `$RUNNER_TEMP/upload.p12` and exports the environment variables Gradle reads:

| Env var (Gradle reads) | Mapped from |
|---|---|
| `LT_UPLOAD_STORE_FILE` | `$RUNNER_TEMP/upload.p12` |
| `LT_UPLOAD_STORE_PASSWORD` | `ANDROID_UPLOAD_STORE_PASSWORD` |
| `LT_UPLOAD_KEY_ALIAS` | `ANDROID_UPLOAD_KEY_ALIAS` |
| `LT_UPLOAD_KEY_PASSWORD` | `ANDROID_UPLOAD_KEY_PASSWORD` |

Gradle rules (Mobile, see handoff):
- `release` uses a `release` signingConfig built from the four `LT_UPLOAD_*` variables.
- If any of them is missing when a release bundle/APK task runs, the build **fails** with a clear message. It never falls back to the debug key.
- No secret values appear in any file under `MOBILE/`. Local release builds work only if the owner exports the same variables.

## 5. Backup, rotation, loss

**Backup (owner):** keep the `.p12` file and its password in two places, not on the build machine. Examples: the password manager's file attachment, plus an encrypted USB drive stored offline. The GitHub secret is not a backup, because secrets cannot be read back.

**Planned rotation:** not needed on a schedule. A 4096-bit key with ~27 years validity has no expiry risk. Rotate only on suspected compromise or a change of custodian.

**Loss or compromise procedure** (source: answer/9842756, "Request upload key reset"):
1. **Compromise only:** delete the `ANDROID_UPLOAD_*` secrets immediately, so no further uploads can be signed in CI. Check Play Console → release history for uploads you don't recognise. A leaked upload key alone cannot ship an update without access to the Play Console account, but treat it as an incident (lt-devops-security).
2. Generate a new key with `gen-upload-key.sh` into a new folder.
3. Play Console → the app → Test and release → App integrity → Play app signing → *Upload key certificate* → **Request upload key reset**. Choose a reason, upload the new `upload_certificate.pem`, and submit.
4. Wait for Google's confirmation email. The new key becomes valid only from the date shown.
5. Update the four GitHub secrets, update the fingerprint in §3, and log the change in DECISION_LOG.
6. Releases are blocked until step 4 completes. Allow several days in a hotfix plan (ROLLBACK.md, F6).

**App signing key upgrade:** per answer/9842756, Play allows an annual key upgrade for installs on API 37+. We have no reason to do this. Revisit only if Google requires it.
