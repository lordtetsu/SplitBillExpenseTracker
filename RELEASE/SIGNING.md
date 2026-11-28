# Signing — REL-001

**Owner:** lt-release-manager · **Date:** 2026-11-20 (rev 3: repository secrets, HO-0079) · **Rev 4 2026-11-29:** public repo, secrets move to the Environment `play-release` (DEC-T-157, HO-0227) · **Status:** Plan decided. Upload key exists offline with the owner (HUM-009, DEC-T-149); no secret is set yet. Mobile implements the Gradle side (handoff), and DevOps wires CI (OPS-004).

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
5. Just before the first rc tag (not earlier), set the four upload-key **environment secrets** of `play-release` (§4 owner steps), then delete `splitbill-upload.p12.base64`.
6. Back up the `.p12` file (§5).

Agents never run this script, never see the password, and never receive the keystore.

## 3. Registered fingerprints (public)

| Key | SHA-256 | Recorded |
|---|---|---|
| Upload key | _pending HUM-009_ | |
| App signing key (from Play Console → Test and release → App integrity) | _pending first upload_ | |

## 4. Secrets and Gradle contract

**Rev 4 (2026-11-29, DEC-T-150/DEC-T-157, HO-0227).** The repo `lordtetsu/SplitBillExpenseTracker` is now **public**. On GitHub Free, environment secrets and required reviewers are available for public repositories only, and a job that references an environment needing approval "cannot access the environment's secrets until a required reviewer approves it" (docs.github.com "Deployments and environments", checked 2026-11-29). Verified with `gh api` on 2026-11-29: visibility `public`; secret scanning and push protection `enabled`; Environment **`play-release`** exists with required reviewer `lordtetsu` and a deployment policy that admits only tags matching `v*`; no repository secrets and no `play-release` secrets are set yet. All five values below are **environment secrets of `play-release`**, never repository secrets. `release.yml` is being switched to `environment: play-release` by DevOps-Security (HO-0227); until that change is merged, the owner must **not** set any secret. Rev 3 (repository secrets, DEC-T-071) is superseded.

| Secret (Environment `play-release`) | Value | Set by / when |
|---|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | contents of `splitbill-upload.p12.base64` | Owner, HUM-009, just before the first rc tag |
| `ANDROID_UPLOAD_STORE_PASSWORD` | keystore password | Owner, HUM-009 |
| `ANDROID_UPLOAD_KEY_PASSWORD` | same as store password (PKCS12) | Owner, HUM-009 |
| `ANDROID_UPLOAD_KEY_ALIAS` | `lordtetsu-splitbill-upload` | Owner, HUM-009 |
| `PLAY_SERVICE_ACCOUNT_JSON` | JSON key of `play-uploader@expense-tracker-a4d87.iam.gserviceaccount.com`, Play Developer API, **testing tracks of this app only** (TRACKS.md §6) | Owner, HUM-010, only after the first manual internal upload and the Play permission is limited |

Repository **variable** (not a secret, may stay at repo level): `PLAY_INTERNAL_STATUS`. Unset means `draft` (CI uploads to internal as a draft release). The owner sets it to `completed` after the first internal release has been rolled out by hand in Play Console.

**Controls (rev 4):**
- Secrets are readable only by a job that declares `environment: play-release`, and only after the owner approves that run. A workflow pushed on any branch, or a pull request from a fork, cannot read them without that approval (the Environment's tag policy also refuses non-`v*` refs).
- `release.yml` keeps its own checks: triggers only on `v*.*.*` / `v*.*.*-rc.*` tags and refuses tags whose commit is not on `main` or `release/*`. The `ci.yml` guard against other workflows naming these secrets stays.
- **Approve only what you started.** The owner is the only reviewer and pushes the tags, so self-review is allowed (`prevent_self_review: false`, intended). Approve a `play-release` run only when it is for a tag you just pushed; reject any other pending run and tell lt-devops-security.
- Public repo: anyone can open a PR from a fork. GitHub never passes secrets to fork-triggered workflows, and nothing uses `pull_request_target` / `workflow_run` (DevOps review needed to add either).
- Secret scanning and push protection are on: a pushed keystore, base64 blob or service-account JSON that GitHub recognises is blocked or alerted. This is a safety net, not permission to handle them near the repo.
- The Play service account has **only "Release apps to testing tracks" for `com.lord.expenseTracker`**: never production, never account admin. CI hard-codes `track: internal`; promotion to production is a manual owner action (HUM-008).
- Secrets are added **as late as possible**: upload-key secrets just before the first rc tag, the service-account key only after the first manual upload.

**Owner steps (HUM-009 secrets, just before the first rc tag, and only after HO-0227 is merged),** in a terminal where `gh` is logged in as `lordtetsu`:
1. `gh secret set ANDROID_UPLOAD_KEYSTORE_BASE64 --env play-release -R lordtetsu/SplitBillExpenseTracker < ~/lordtetsu-keys/splitbill-upload.p12.base64`
2. `gh secret set ANDROID_UPLOAD_STORE_PASSWORD --env play-release -R lordtetsu/SplitBillExpenseTracker`, then type the password at the prompt. Never pass it as a command argument.
3. Same for `ANDROID_UPLOAD_KEY_PASSWORD` (same value), with `--env play-release`.
4. `gh secret set ANDROID_UPLOAD_KEY_ALIAS --env play-release -R lordtetsu/SplitBillExpenseTracker --body lordtetsu-splitbill-upload` (the alias is not secret).
5. `rm ~/lordtetsu-keys/splitbill-upload.p12.base64`. Keep the `.p12` backups (§5).
6. `gh secret list --env play-release -R lordtetsu/SplitBillExpenseTracker` shows the four names (never values), and `gh secret list -R lordtetsu/SplitBillExpenseTracker` shows **none** of them at repository level. Report only "HUM-009 secrets set in play-release" to Release and DevOps-Security.
7. Push the rc tag from `main`, open the run in the Actions tab, **Review deployments → play-release → Approve**, download the AAB artifact, upload it **manually** to Internal testing and roll out. Then do HUM-010 (TRACKS.md §6) and set `PLAY_INTERNAL_STATUS`: `gh variable set PLAY_INTERNAL_STATUS -R lordtetsu/SplitBillExpenseTracker --body completed`.

UI alternative: repo Settings → **Environments → play-release → Environment secrets → Add environment secret** (and Settings → Secrets and variables → Actions → **Variables** tab for `PLAY_INTERNAL_STATUS`).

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
5. Update the four `play-release` environment secrets, update the fingerprint in §3, and log the change in DECISION_LOG.
6. Releases are blocked until step 4 completes. Allow several days in a hotfix plan (ROLLBACK.md, F6).

**App signing key upgrade:** per answer/9842756, Play allows an annual key upgrade for installs on API 37+. We have no reason to do this. Revisit only if Google requires it.
