# Environments and secrets

**Owner:** lt-devops-security · **Date:** 2026-11-20 · **Handoffs:** HO-0067, HO-0038 · Secret **names only**. Values never appear in the repo, docs, reports or chat.

## 1. Environments

| Env | What runs | Where | Credentials |
|---|---|---|---|
| **local** | Developer and agent builds, `assembleDebug`, Jest | Owner's machine | None. Release builds work locally only if the owner exports `LT_UPLOAD_*` (RELEASE/SIGNING.md §4). |
| **ci** (PR, push to `main`) | `ci.yml`: gitleaks, lint, tsc, Jest, debug build | GitHub-hosted runners | `GITHUB_TOKEN` only (`contents: read`). PR jobs never get release secrets. |
| **nightly** | `nightly.yml`: 10k-run property tests; Maestro on emulator once flows exist | GitHub-hosted runners | `GITHUB_TOKEN` only |
| **release** | `release.yml` on tag `vX.Y.Z` / `vX.Y.Z-rc.N` whose commit is on `main` or `release/*`: signed AAB, Play **internal** track for package `com.lord.expenseTracker` (app already created in Play Console, name locked) | GitHub-hosted runner | **Repository** secrets, §3 |
| **Play Console** | Internal → closed → open → production promotion | Owner's personal Play account | Owner only. Production is **never** promoted from CI. |
| backend `staging` / `production` (v1.1+) | Cloudflare Workers + D1 + R2 (ADR-BE-001) | Cloudflare | §4, not created yet |

The app has **no runtime environments** in v1.0: no backend, no API keys, no build flavours. One `release` build type, signed with the upload key.

## 2. Google Cloud project `expense-tracker-a4d87` (tooling only)

Created by the owner (HUM-004, DEC-T-055), Spark plan, no billing account.

| Used for | Not used for |
|---|---|
| Google Play Android Developer API: service account `play-uploader` for CI uploads to the internal track (HUM-010, steps from lt-release-manager, HO-0065) | **Any SDK in the app.** No Firebase SDK, no `google-services.json`, no `GoogleService-Info.plist` in v1.0. Adding one needs a Mobile ADR, a DevOps review and a Data safety update (DEC-T-055). |
| Optional Firebase Test Lab (HUM-012, QA evaluating in HO-0066) | Storing any user data |

Enforcement:
- `.gitignore` excludes `google-services.json`, `GoogleService-Info.plist` and `*service-account*.json`.
- `ci.yml` step "No Firebase in the app" fails a PR that adds `com.google.firebase`, the `google-services` Gradle plugin or `@react-native-firebase` to `MOBILE/`.
- gitleaks catches committed GCP keys and service-account JSON.

Service-account rules: the owner creates the JSON key, pastes it straight into the GitHub secret, and deletes the local file. It is never sent to an agent or chat (HO-0065). In Play Console → Users and permissions, grant the service account access to **this app only**, with **"Release to testing tracks"** and **without "Release to production"** or any account-level admin permission. That limits what a leaked key could do. Rotate by creating a new key, updating the secret, then deleting the old key in GCP IAM.

## 3. Release secrets (`release.yml`) — repository secrets (DEC-T-071, 2026-11-20)

The account `lordtetsu` is on **GitHub Free** and the repo is private. Checked 2026-11-20: environment secrets, required reviewers and deployment tag rules are public-repo-only on Free (docs.github.com "Deployments and environments"). Rulesets (tag protection) and branch protection are also unavailable: the API returns HTTP 403 "Upgrade to GitHub Pro or make this repository public" for `GET /repos/lordtetsu/SplitBillExpenseTracker/rulesets` and `.../branches/main/protection`. So `release.yml` **does not use a GitHub Environment**. The secrets are **repository secrets**:

| Secret | Purpose | Set by / when |
|---|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | Upload keystore (PKCS12, base64). CI decodes it to `$RUNNER_TEMP/upload.p12` (mode 600) and deletes it at job end. | Owner, HUM-009 |
| `ANDROID_UPLOAD_STORE_PASSWORD` | → `LT_UPLOAD_STORE_PASSWORD` | Owner, HUM-009 |
| `ANDROID_UPLOAD_KEY_ALIAS` | → `LT_UPLOAD_KEY_ALIAS` | Owner, HUM-009 |
| `ANDROID_UPLOAD_KEY_PASSWORD` | → `LT_UPLOAD_KEY_PASSWORD` | Owner, HUM-009 |
| `PLAY_SERVICE_ACCOUNT_JSON` | Play Developer API. The Play permission covers **testing tracks of this app only**; CI uses it for the internal track only. If absent, the upload step is skipped and the AAB is only a workflow artifact. | Owner, HUM-010 |

Repository **variable** (not secret): `PLAY_INTERNAL_STATUS`. Unset means `draft`. Set it to `completed` once the first internal release has been rolled out by hand.

### 3.1 Where the secrets can and cannot be read

- **Read only by `release.yml`**, which triggers only on `push` of tags `v*.*.*` / `v*.*.*-rc.*`. The job also checks `startsWith(github.ref, 'refs/tags/v')` and refuses tags whose commit is not on `main` or `release/*`.
- **Never in `pull_request` workflows.** `ci.yml` and `nightly.yml` reference no secrets, and a `ci.yml` step fails any PR in which a workflow other than `release.yml` references `secrets.ANDROID_UPLOAD_*` or `secrets.PLAY_SERVICE_ACCOUNT_JSON`.
- **Fork PRs cannot occur**: the repo is private and the owner is its only collaborator. In any case, GitHub never passes secrets to workflows triggered from forks. Nothing uses `pull_request_target` or `workflow_run`, and adding either needs a DevOps-Sec review.
- **Residual risk:** repository secrets are readable by *any* workflow file on *any* pushed branch. Anyone with push access could write such a workflow. Today that is only the owner and the orchestrator (who pushes agent work). The CI guard catches accidents, not intent.

### 3.2 Protections that work on Free (private repo)

| Control | Available on Free private? | Status |
|---|---|---|
| Restrict who can push tags (tag rulesets) | **No** (HTTP 403, needs Pro or public) | Replaced by the in-workflow check "tag must be on `main` or `release/*`" |
| Branch protection / required reviews on `main` | **No** (HTTP 403) | Not available |
| `CODEOWNERS` on `.github/`, `INFRA/`, `RELEASE/scripts/` | The file works; **enforcement does not** (it needs branch protection) | Added (`.github/CODEOWNERS`): requests owner review automatically, enforced if the plan changes |
| Secrets kept out of `pull_request` workflows | Yes | Enforced by the `ci.yml` guard (§3.1) |
| Collaborators limited to the owner | Yes | Keep it this way; adding a collaborator gives them the release secrets |
| Play service account limited to testing tracks for this app (§2) | Yes (Play Console) | **Required** before `PLAY_SERVICE_ACCOUNT_JSON` is added: a leaked key can then never reach production. It can still reach closed and **open** testing (open is public), so keep the open-testing track unused until G6 |
| Upload key resettable by Google | Yes (Play App Signing) | RELEASE/SIGNING.md §5 |
| Add secrets only when needed | Yes | Add the HUM-009 secrets just before the first rc tag, not earlier |
| Production never from CI | Yes | `release.yml` hard-codes `track: internal`. Promotion is done by the owner in Play Console. |

Re-decide before production (G6) whether to buy GitHub Pro or make the repo public (HUM-016). Either option would bring back environment secrets, a required reviewer and tag rules.

### 3.3 Owner steps

1. Set the four upload-key repository secrets with the exact commands in RELEASE/SIGNING.md §4 "Owner steps" (the single source for them): passwords typed at the prompt, never as a command argument; then delete the local `.base64` file.
2. Push an rc tag from `main` (`git tag v1.0.0-rc.1 && git push origin v1.0.0-rc.1`). Download the `aab-v1.0.0-rc.1` artifact from the run.
3. **First upload is manual, and only after OPS-005 has passed C1–C5** (`INFRA/security/OPS-005-PLAN.md`, HO-0104): Play Console → app `com.lord.expenseTracker` → Test and release → Testing → Internal testing → Create new release → upload the AAB → roll out. This enrols Play App Signing.
4. HUM-010 in RELEASE/TRACKS.md §6, step D before step C: invite the `play-uploader` service account (this app only, "Release apps to testing tracks", **no** production release, no admin), **then** create the key and add the `PLAY_SERVICE_ACCOUNT_JSON` secret.
5. **Variables → New repository variable** `PLAY_INTERNAL_STATUS` = `completed`.

## 4. Backend environments (v1.1+, from ADR-BE-001 review S2/S4)

Not created yet. Planned names:

| Secret / setting | Scope | Purpose |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Repository secret (Free plan, same model as §3), read only by the tag-triggered deploy workflow; guard it like the release secrets | Scoped token: Workers Scripts Edit + D1 Edit, this account only. Never the Global API Key. |
| `CLOUDFLARE_ACCOUNT_ID` | Repository variable | Not a secret |
| FX provider key | Cloudflare Workers secret (`wrangler secret put FX_API_KEY --env production`), per environment | Never in GitHub, the repo or the app |

Staging and production use separate Workers, D1 databases and R2 buckets. Local secrets go in `BACKEND/.dev.vars`, which is git-ignored.

## 5. Rotation and incident

| Credential | Rotate when | How |
|---|---|---|
| Upload key | Compromise or change of custodian | RELEASE/SIGNING.md §5 (delete the 4 secrets first) |
| Play service-account key | Compromise, a team change, or yearly | New key in GCP IAM → update the secret → delete the old key |
| Cloudflare token (v1.1+) | Compromise or yearly | New scoped token → update the secret → revoke the old one |
| Any secret seen in logs or chat | Immediately | Treat as compromised: rotate, then check Play release history and the GitHub Actions run list |

GitHub masks secret values in logs. Workflows never `echo` secrets, never pass them as command-line arguments, and print only public data (certificate SHA-256, versionCode).
