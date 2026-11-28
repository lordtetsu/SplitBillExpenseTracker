# Environments and secrets

**Owner:** lt-devops-security · **Date:** 2026-11-20, rev 2026-11-29 (public repo, HO-0227, HO-0215) · **Handoffs:** HO-0067, HO-0038, HO-0227, HO-0215 · Secret **names only**. Values never appear in the repo, docs, reports or chat.

## 1. Environments

| Env | What runs | Where | Credentials |
|---|---|---|---|
| **local** | Developer and agent builds, `assembleDebug`, Jest | Owner's machine | None. Release builds work locally only if the owner exports `LT_UPLOAD_*` (RELEASE/SIGNING.md §4). |
| **ci** (PR, push to `main`) | `ci.yml`: gitleaks, lint, tsc, Jest, debug build | GitHub-hosted runners | `GITHUB_TOKEN` only (`contents: read`). PR jobs never get release secrets. |
| **nightly** | `nightly.yml`: 10k-run property tests; Maestro on emulator once flows exist | GitHub-hosted runners | `GITHUB_TOKEN` only |
| **release** | `release.yml` on tag `vX.Y.Z` / `vX.Y.Z-rc.N` whose commit is on `main` or `release/*`: signed AAB, Play **internal** track for package `com.lord.expenseTracker` (app already created in Play Console, name locked) | GitHub-hosted runner | Environment `play-release` secrets (owner approval, tags `v*`), §3 |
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

## 3. Release secrets (`release.yml`) — Environment `play-release` (public repo, OPS-012, HO-0227, 2026-11-29)

DEC-T-071 (repository secrets because GitHub Free + private had no environments or branch protection) **no longer applies**. The repo `lordtetsu/SplitBillExpenseTracker` is public since OPS-012 (the old private repo is archived as `lordtetsu/SplitBillExpenseTracker-private-archive`). Public repos on Free get environment secrets, required reviewers, deployment tag rules and branch protection. `release.yml`'s only job now declares `environment: play-release`.

**All five release secrets are environment secrets of `play-release`. None is a repository secret.**

| Secret (environment `play-release`) | Purpose | Set by / when |
|---|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | Upload keystore (PKCS12, base64). CI decodes it to `$RUNNER_TEMP/upload.p12` (mode 600) and deletes it at job end. | Owner, HUM-009, just before the first rc tag |
| `ANDROID_UPLOAD_STORE_PASSWORD` | → `LT_UPLOAD_STORE_PASSWORD` | Owner, HUM-009 |
| `ANDROID_UPLOAD_KEY_ALIAS` | → `LT_UPLOAD_KEY_ALIAS` | Owner, HUM-009 |
| `ANDROID_UPLOAD_KEY_PASSWORD` | → `LT_UPLOAD_KEY_PASSWORD` | Owner, HUM-009 |
| `PLAY_SERVICE_ACCOUNT_JSON` | Play Developer API. The Play permission covers **testing tracks of this app only**; CI uses it for the internal track only. If absent, the upload step is skipped and the AAB is only a workflow artifact. | Owner, HUM-010 |

Repository **variable** (not secret): `PLAY_INTERNAL_STATUS`. Unset means `draft`. Set it to `completed` once the first internal release has been rolled out by hand.

### 3.1 Where the secrets can and cannot be read

- **Only a job that declares `environment: play-release`** gets them. Today that is the single job in `release.yml`, which triggers only on `push` of tags `v*.*.*` / `v*.*.*-rc.*`, checks `startsWith(github.ref, 'refs/tags/v')`, and refuses tags whose commit is not on `main` or `release/*`.
- **The environment itself refuses** any run whose ref is not a tag matching `v*` (deployment policy, verified below), and waits for the **owner's approval** before the job starts. A workflow on a pushed branch that declares the environment is rejected by the policy.
- **Never in `pull_request` workflows.** `ci.yml` and `nightly.yml` reference no secrets, and a `ci.yml` step fails any PR in which a workflow other than `release.yml` references `secrets.ANDROID_UPLOAD_*` or `secrets.PLAY_SERVICE_ACCOUNT_JSON`.
- **Fork PRs can now happen** (public repo). GitHub gives fork PRs a read-only `GITHUB_TOKEN` and no repository or environment secrets. Runs from first-time contributors wait for approval (setting verified below). Nothing uses `pull_request_target` or `workflow_run`; adding either needs a DevOps-Sec review.
- **Residual risk:** someone with push access can push a `v*` tag on a commit that changes `release.yml`. The control is the owner's approval: **before approving a `play-release` deployment, check that you pushed that tag yourself and that the run's commit is on `main`**. Push access today: the owner only (collaborators API returns `lordtetsu`); the orchestrator pushes with the owner's credentials.

### 3.2 Settings verified (read-only `gh api`, 2026-11-28 17:12 UTC)

| Control | API call | Result |
|---|---|---|
| Visibility | `GET repos/lordtetsu/SplitBillExpenseTracker` | `visibility: public`, `default_branch: main` |
| Secret scanning | same, `security_and_analysis` | `secret_scanning: enabled`, `secret_scanning_push_protection: enabled`; `non_provider_patterns` and `validity_checks` disabled |
| `main` branch protection | `GET .../branches/main/protection` | required status check `Secret scan (gitleaks)` (`strict: false`); `allow_force_pushes: false`; `allow_deletions: false`; PR required with `required_approving_review_count: 0`; `enforce_admins: false` |
| Environment `play-release` | `GET .../environments` | `required_reviewers`: user `lordtetsu`; `prevent_self_review: false` (needed, the owner is the only reviewer); `deployment_branch_policy.custom_branch_policies: true`; `can_admins_bypass: true` |
| Deployment policy | `GET .../environments/play-release/deployment-branch-policies` | one policy: `name: v*`, `type: tag` |
| Secrets present | `GET .../environments/play-release/secrets`, `GET .../actions/secrets`, `GET .../actions/variables` | all empty (expected: the owner sets them just before the first rc tag) |
| Collaborators | `GET .../collaborators` | `lordtetsu` only |
| Actions defaults | `GET .../actions/permissions/workflow`, `.../fork-pr-contributor-approval` | `default_workflow_permissions: read`, `can_approve_pull_request_reviews: false`; fork approval `first_time_contributors` |
| Rulesets | `GET .../rulesets` | `[]` (no tag ruleset) |
| Dependabot alerts / security updates | `GET .../vulnerability-alerts`, `.../automated-security-fixes` | **404 (alerts off)**; `enabled: false` |
| Private vulnerability reporting | `GET .../private-vulnerability-reporting` | `enabled: false` |

Gaps (G-1..G-4 applied by the orchestrator 2026-11-29 under the OPS-012 approval, verified with `gh api`; none blocked the first rc build):

| # | Gap | Severity | Fix (owner, Settings or one `gh api` call) |
|---|---|---|---|
| G-1 | Dependabot **alerts** and security updates are off. `dependabot.yml` only opens weekly version bumps; no job alerts on a known CVE in the lockfiles. | Medium (G4 needs dependency CVE visibility) | Settings → Advanced Security → enable **Dependabot alerts** and **Dependabot security updates**. CLI: `gh api -X PUT repos/lordtetsu/SplitBillExpenseTracker/vulnerability-alerts` then `gh api -X PUT repos/lordtetsu/SplitBillExpenseTracker/automated-security-fixes` |
| G-2 | `play-release` allows admins to bypass the reviewer rule. | Low | Settings → Environments → play-release → untick **Allow administrators to bypass configured protection rules** |
| G-3 | Fork-PR runs need approval only for first-time contributors. | Low (no secrets reach forks; costs nothing on a public repo) | Settings → Actions → General → **Require approval for all external contributors** |
| G-4 | Private vulnerability reporting is off, so researchers have no private channel. | Low | Settings → Advanced Security → enable **Private vulnerability reporting** |
| G-5 | `enforce_admins: false` and no tag ruleset. | Info (accepted: single owner; the environment's tag policy, owner approval and the in-workflow "tag on main" check cover release) | none |

### 3.3 Owner steps

1. Just before the first rc tag (not earlier), set the upload-key **environment** secrets. Passwords are typed at the prompt, never as a command argument. Release's RELEASE/SIGNING.md §4 points here:
   ```sh
   R=lordtetsu/SplitBillExpenseTracker
   gh secret set ANDROID_UPLOAD_KEYSTORE_BASE64 --env play-release -R "$R" < ~/lordtetsu-keys/splitbill-upload.p12.base64
   gh secret set ANDROID_UPLOAD_STORE_PASSWORD  --env play-release -R "$R"   # type the password at the prompt
   gh secret set ANDROID_UPLOAD_KEY_PASSWORD    --env play-release -R "$R"   # same value, typed at the prompt
   gh secret set ANDROID_UPLOAD_KEY_ALIAS       --env play-release -R "$R" --body lordtetsu-splitbill-upload   # alias is not secret
   rm ~/lordtetsu-keys/splitbill-upload.p12.base64
   gh secret list --env play-release -R "$R"   # names only; report only "HUM-009 secrets set"
   ```
   Do **not** use `gh secret set` without `--env`: a repository secret is readable by any workflow and the job no longer needs it.
2. Push an rc tag from `main` (`git tag v1.0.0-rc.1 && git push origin v1.0.0-rc.1`). The run waits at "Waiting for review": Actions → the run → **Review deployments** → tick `play-release` → **Approve and deploy** (after the check in §3.1). Download the `aab-v1.0.0-rc.1` artifact.
3. **First upload is manual, and only after OPS-005 has passed C1–C5** (`INFRA/security/OPS-005-PLAN.md`, HO-0104): Play Console → app `com.lord.expenseTracker` → Test and release → Testing → Internal testing → Create new release → upload the AAB → roll out. This enrols Play App Signing.
4. HUM-010 in RELEASE/TRACKS.md §6, step D before step C: invite the `play-uploader` service account (this app only, "Release apps to testing tracks", **no** production release, no admin), **then** create the key and store it straight from the file, then delete the file:
   ```sh
   gh secret set PLAY_SERVICE_ACCOUNT_JSON --env play-release -R lordtetsu/SplitBillExpenseTracker < <downloaded-key>.json
   ```
5. `gh variable set PLAY_INTERNAL_STATUS -R lordtetsu/SplitBillExpenseTracker --body completed` (repository variable, not secret).

UI alternative: Settings → Environments → **play-release** → Environment secrets → Add secret.

## 4. Backend environments (v1.1+, from ADR-BE-001 review S2/S4)

Cloudflare account: created by the owner on the Free plan, MFA on, recovery codes offline (HUM-015, HO-0215). Nothing else exists in Cloudflare yet. Planned names:

| Secret / setting | Scope | Value / purpose |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Repository **variable** | `cd5cc2729d2080558c853cc7b4fb266f` (not a secret: it appears in dashboard URLs and grants nothing alone). Set when the deploy workflow lands: `gh variable set CLOUDFLARE_ACCOUNT_ID -R lordtetsu/SplitBillExpenseTracker --body cd5cc2729d2080558c853cc7b4fb266f` |
| `CLOUDFLARE_API_TOKEN` | **Environment secret** of `backend-production` (and `backend-staging`), same model as `play-release`: owner reviewer, deployment tag policy (e.g. `be-v*`), read only by the deploy job | Scoped token (§4.1). Never the Global API Key. |
| FX provider key | Cloudflare Workers secret (`wrangler secret put FX_API_KEY --env production`), per environment | Never in GitHub, the repo or the app |

Staging and production use separate Workers and D1 databases (R2 from v1.3+). Local secrets go in `BACKEND/.dev.vars`, which is git-ignored.

### 4.1 Token creation guide (owner, only when the v1.1 deploy workflow is merged; not before)

DevOps opens a `HUM-` task when `deploy-backend.yml` is ready. Then:

1. dash.cloudflare.com → profile icon → **My Profile** → **API Tokens** → **Create Token** → **Create Custom Token** → Get started.
2. Token name: `gh-actions-deploy-<staging|production>` (one token per environment, so one can be revoked alone).
3. Permissions, **Account** scope only: `Workers Scripts` → **Edit**; `D1` → **Edit**. Nothing else. No Zone permissions (v1.1 uses the `workers.dev` route or a route added by hand), no `Workers R2 Storage` until v1.3 needs it, no User or Membership permissions.
4. Account Resources: **Include → the account `cd5cc2729d2080558c853cc7b4fb266f`** only (not "All accounts").
5. Client IP Address Filtering: leave empty (GitHub-hosted runner IPs change).
6. TTL: end date **12 months** ahead; put the date in the rotation row of §5.
7. **Continue to summary** → check that it lists exactly the two permissions on one account → **Create Token**. The token is shown once: paste it straight into the prompt of
   `gh secret set CLOUDFLARE_API_TOKEN --env backend-production -R lordtetsu/SplitBillExpenseTracker`
   (and `--env backend-staging` for the staging token). Do not copy it anywhere else and never send it to an agent or chat.
8. Report only "Cloudflare token set for <env>". DevOps verifies it in the first deploy run (`wrangler whoami` prints the account and permissions, not the token). If a deploy fails with 403 on a missing permission, DevOps reviews and adds only that permission.

## 5. Rotation and incident

| Credential | Rotate when | How |
|---|---|---|
| Upload key | Compromise or change of custodian | RELEASE/SIGNING.md §5 (delete the 4 `play-release` secrets first) |
| Play service-account key | Compromise, a team change, or yearly | New key in GCP IAM → update the secret → delete the old key |
| Cloudflare token (v1.1+) | Compromise or yearly | New scoped token → update the secret → revoke the old one |
| Any secret seen in logs or chat | Immediately | Treat as compromised: rotate, then check Play release history and the GitHub Actions run list |

GitHub masks secret values in logs. Workflows never `echo` secrets, never pass them as command-line arguments, and print only public data (certificate SHA-256, versionCode).
