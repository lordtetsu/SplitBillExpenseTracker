# INFRA

Owner: `lt-devops-security`. Write areas: `.github/`, `INFRA/`, root dotfiles.

## What exists

| File | What it does |
|---|---|
| `.github/workflows/ci.yml` (OPS-001) | On PR and push to `main`: release-secret scope guard (only `release.yml` may reference them), gitleaks v8.30.1 secret scan (full history, redacted, honours `.gitleaksignore`); mobile Firebase guard (DEC-T-055), lint, `tsc --noEmit`, Jest. On push to `main` only: Android debug build (`arm64-v8a`). A `changes` job (paths-filter) gates jobs per area. Default token permission is `contents: read`. |
| `.github/workflows/release.yml` (OPS-004) | Tag `vX.Y.Z` / `vX.Y.Z-rc.N` → version from `RELEASE/scripts/version-from-tag.sh` → `bundleRelease` signed with the upload key → signature check (rejects unsigned or debug-signed bundles, prints the public cert SHA-256) → AAB artifact (14 days) → Play **internal** track for `com.lord.expenseTracker`, only if `PLAY_SERVICE_ACCOUNT_JSON` is set. Never closed, open or production. Job runs in Environment **`play-release`** (owner approval, tags `v*` only; secrets are environment secrets, ENVIRONMENTS.md §3). Refuses tags not on `main`/`release/*`. |
| `.github/workflows/nightly.yml` (OPS-006) | Weekdays 19:00 UTC, plus manual dispatch. Skips when `main` had no commit in 25 h. Jest with `FC_NUM_RUNS=10000` and a random printed `FC_SEED` (log uploaded on failure). Maestro P0 on an API 36 emulator, **off until `QA/e2e/maestro/*.yaml` exists**. |
| `.github/workflows/openssl-aar.yml` (OPS-010) | When `MOBILE/scripts/openssl/**`, `MOBILE/android/third-party-maven/**` or `verification-metadata.xml` change (PR, `main`), plus manual dispatch: installs NDK 27.1.12297006, requires `gpg`, runs `build-openssl-aar.sh` and fails unless the rebuilt AAR/POM match the committed ones (`.github/scripts/compare-openssl-aar.sh`: every entry byte-identical, `.so` compared without the host-specific `.comment` section) and the committed sha256 are pinned in `verification-metadata.xml`. Rebuilt files uploaded on failure (7 days). ADR-MO-006, `security/REVIEW-ADR-MO-006.md`. |
| `.github/workflows/openssl-advisory.yml` (OPS-011, C4) | 1st of each month 01:00 UTC + manual: compares the pinned OpenSSL `VERSION` with the newest upstream release of that line (GitHub releases) and its end-of-life date (endoflife.date). Opens one issue (deduplicated per pinned version) with the triage checklist when a newer patch exists or the line is EOL. Needs Issues enabled; `issues: write` on this job only. |
| `.github/dependabot.yml` | Weekly npm (`MOBILE/`), Gradle, GitHub Actions. Ignores RN minor/major and `gradle/actions` major (v6 caching is a proprietary component under separate terms, an owner gate). |
| `.github/CODEOWNERS` | Owner review on `.github/`, `INFRA/`, `RELEASE/scripts/`. Requests reviews only: `main` protection requires a PR and the gitleaks check but 0 approvals (single owner). |
| `.gitleaksignore` | One fingerprint: CocoaPods SPEC CHECKSUMS false positive (DEC-T-054). Verified locally: with the file masked, gitleaks reports 1 leak; with it present, 0. |
| `.gitignore` (root) | Excludes `.env*`, `.dev.vars*`, keystores (except the RN `debug.keystore`), service-account/Play JSON, OAuth client secrets, signing properties, Firebase config files, `.p12/.pem/.key/.p8`, APK/AAB outputs. |
| `ENVIRONMENTS.md` | Environments, secret names, GCP project `expense-tracker-a4d87` (tooling only), release secrets as `play-release` environment secrets, verified repo security settings (public repo), owner steps, Cloudflare account ID + token guide (v1.1), rotation. |
| `security/` | `THREAT_MODEL.md` (v1.0 + §7 cloud deltas) and reviews: `REVIEW-PM-001-privacy.md`, `REVIEW-op-sqlite-openssl.md`, `REVIEW-ADR-BE-001.md`, `REVIEW-copy-and-faq.md`. |

Action versions (checked 2026-11-20; every one declares `runs.using: node24`): `actions/checkout@v7`, `actions/setup-node@v7`, `dorny/paths-filter@v4`, `actions/setup-java@v6`, `gradle/actions/setup-gradle@v5`, `actions/upload-artifact@v7`, `reactivecircus/android-emulator-runner@v2`, `r0adkll/upload-google-play@e738b9d` (v1.1.5, SHA-pinned because it handles the Play credential).

Not yet: `COST.md` and the infra bootstrap (OPS-003), backend CI (when `BACKEND/` has code).

Secrets: see `ENVIRONMENTS.md` §3–§4. CI and nightly need none (`GITHUB_TOKEN` only).

## CI minutes budget

**Since OPS-012 (2026-11-29) the repo is public: standard GitHub-hosted runner minutes are free and the budget below no longer binds.** It is kept as the plan if the repo ever goes private again. Artifact and cache limits still apply.

**Allowance (docs.github.com "GitHub Actions billing", checked 2026-11-20):** GitHub Free private repos get **USD 12/month** of included usage. At USD 0.006/min for Linux 2-core that is about **2,000 Linux minutes/month**. Artifact storage is 500 MB (shared with Packages), and cache is 10 GB per repo. Public repos are free. Billing granularity is assumed to round **up per job to the minute** (conservative).

| Workflow | Per run (est.) | Runs / month (est.) | Minutes / month |
|---|---|---|---|
| CI on PR / push (3–4 jobs, ~1 min each, rounded up) | 4 | 60 | 240 |
| CI debug build on `main` push (mobile changes) | 15 | 20 | 300 |
| Nightly gate + properties (no flows yet) | 1 + 6 | 22 weekdays, fewer when idle | ≤ 155 |
| Nightly e2e (once flows exist) | 35 | ≤ 22 | ≤ 770 |
| Release (tag) | 20 | 4 | 80 |
| OpenSSL AAR rebuild (only when the AAR/script change) | 15 | ≤ 2 | ≤ 30 |
| OpenSSL advisory watch (monthly) | 1 | 1 | 1 |
| **Total** | | | **≈ 806 now, ≈ 1,576 with e2e** |

Rules:
- **Alert at 70%** (1,400 min): check Settings → Billing → Usage monthly. If e2e pushes usage over 70%, run e2e 3×/week (`cron: '0 19 * * 1,3,5'`) before anything else is cut.
- The emulator never runs per PR while the repo is private (TEST_STRATEGY §3).
- Artifacts: AAB 14 days, nightly logs 7–14 days, so storage stays under 500 MB.
- Upgrade trigger: e2e on 5 nights plus regular releases goes over budget for 2 months in a row → owner decides (GitHub Pro, HUM-016; or make the repo public).

## Security calendar

| When | What | How it runs |
|---|---|---|
| 1st of each month | OpenSSL advisory check (C4, OPS-011) | `openssl-advisory.yml` opens an issue when action is needed; DevOps-Sec triages it within 7 days (per-CVE mapping to SQLCipher's paths, then Mobile bumps per ADR-MO-006 §6). If the workflow failed or Issues are off, do the same check by hand from https://openssl-library.org/news/vulnerabilities/ and https://openssl-library.org/policies/releasestrat/. Scheduled workflows only run from the default branch (`main`): **as of 2026-11-28 `main` has no `.github/workflows/`, so this and `nightly.yml` do not run until `team/v1.0` is merged** (until then, DevOps runs the step by hand each month). |
