# INFRA

Owner: `lt-devops-security`. Write areas: `.github/`, `INFRA/`, root dotfiles.

## What exists

| File | What it does |
|---|---|
| `.github/workflows/ci.yml` (OPS-001) | On PR and push to `main`: release-secret scope guard (only `release.yml` may reference them), gitleaks v8.30.1 secret scan (full history, redacted, honours `.gitleaksignore`); mobile Firebase guard (DEC-T-055), lint, `tsc --noEmit`, Jest. On push to `main` only: Android debug build (`arm64-v8a`). A `changes` job (paths-filter) gates jobs per area. Default token permission is `contents: read`. |
| `.github/workflows/release.yml` (OPS-004) | Tag `vX.Y.Z` / `vX.Y.Z-rc.N` → version from `RELEASE/scripts/version-from-tag.sh` → `bundleRelease` signed with the upload key → signature check (rejects unsigned or debug-signed bundles, prints the public cert SHA-256) → AAB artifact (14 days) → Play **internal** track for `com.lord.expenseTracker`, only if `PLAY_SERVICE_ACCOUNT_JSON` is set. Never closed, open or production. Uses **repository secrets** (no Environment: Free private plan). Refuses tags not on `main`/`release/*`. |
| `.github/workflows/nightly.yml` (OPS-006) | Weekdays 19:00 UTC, plus manual dispatch. Skips when `main` had no commit in 25 h. Jest with `FC_NUM_RUNS=10000` and a random printed `FC_SEED` (log uploaded on failure). Maestro P0 on an API 36 emulator, **off until `QA/e2e/maestro/*.yaml` exists**. |
| `.github/dependabot.yml` | Weekly npm (`MOBILE/`), Gradle, GitHub Actions. Ignores RN minor/major and `gradle/actions` major (v6 caching is a proprietary component under separate terms, an owner gate). |
| `.github/CODEOWNERS` | Owner review on `.github/`, `INFRA/`, `RELEASE/scripts/`. Requests reviews only; enforcement needs branch protection, which Free private repos lack. |
| `.gitleaksignore` | One fingerprint: CocoaPods SPEC CHECKSUMS false positive (DEC-T-054). Verified locally: with the file masked, gitleaks reports 1 leak; with it present, 0. |
| `.gitignore` (root) | Excludes `.env*`, `.dev.vars*`, keystores (except the RN `debug.keystore`), service-account/Play JSON, OAuth client secrets, signing properties, Firebase config files, `.p12/.pem/.key/.p8`, APK/AAB outputs. |
| `ENVIRONMENTS.md` | Environments, secret names, GCP project `expense-tracker-a4d87` (tooling only), release secrets as repository secrets (GitHub Free private), Free-compatible protections, owner steps, rotation. |
| `security/` | `THREAT_MODEL.md` (v1.0 + §7 cloud deltas) and reviews: `REVIEW-PM-001-privacy.md`, `REVIEW-op-sqlite-openssl.md`, `REVIEW-ADR-BE-001.md`, `REVIEW-copy-and-faq.md`. |

Action versions (checked 2026-11-20; every one declares `runs.using: node24`): `actions/checkout@v7`, `actions/setup-node@v7`, `dorny/paths-filter@v4`, `actions/setup-java@v6`, `gradle/actions/setup-gradle@v5`, `actions/upload-artifact@v7`, `reactivecircus/android-emulator-runner@v2`, `r0adkll/upload-google-play@e738b9d` (v1.1.5, SHA-pinned because it handles the Play credential).

Not yet: `COST.md` and the infra bootstrap (OPS-003), backend CI (when `BACKEND/` has code).

Secrets: see `ENVIRONMENTS.md` §3–§4. CI and nightly need none (`GITHUB_TOKEN` only).

## CI minutes budget (private repo)

**Allowance (docs.github.com "GitHub Actions billing", checked 2026-11-20):** GitHub Free private repos get **USD 12/month** of included usage. At USD 0.006/min for Linux 2-core that is about **2,000 Linux minutes/month**. Artifact storage is 500 MB (shared with Packages), and cache is 10 GB per repo. Public repos are free. Billing granularity is assumed to round **up per job to the minute** (conservative).

| Workflow | Per run (est.) | Runs / month (est.) | Minutes / month |
|---|---|---|---|
| CI on PR / push (3–4 jobs, ~1 min each, rounded up) | 4 | 60 | 240 |
| CI debug build on `main` push (mobile changes) | 15 | 20 | 300 |
| Nightly gate + properties (no flows yet) | 1 + 6 | 22 weekdays, fewer when idle | ≤ 155 |
| Nightly e2e (once flows exist) | 35 | ≤ 22 | ≤ 770 |
| Release (tag) | 20 | 4 | 80 |
| **Total** | | | **≈ 775 now, ≈ 1,545 with e2e** |

Rules:
- **Alert at 70%** (1,400 min): check Settings → Billing → Usage monthly. If e2e pushes usage over 70%, run e2e 3×/week (`cron: '0 19 * * 1,3,5'`) before anything else is cut.
- The emulator never runs per PR while the repo is private (TEST_STRATEGY §3).
- Artifacts: AAB 14 days, nightly logs 7–14 days, so storage stays under 500 MB.
- Upgrade trigger: e2e on 5 nights plus regular releases goes over budget for 2 months in a row → owner decides (GitHub Pro, HUM-016; or make the repo public).
