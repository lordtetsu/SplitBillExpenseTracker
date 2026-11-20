# INFRA

Owner: `lt-devops-security`. Write areas: `.github/`, `INFRA/`, root `.gitignore`.

## What exists (OPS-001, 2026-11-20)

| File | What it does |
|---|---|
| `.github/workflows/ci.yml` | On PR and push to `main`: gitleaks secret scan (full history, redacted output); mobile lint, `tsc --noEmit`, Jest in `MOBILE/` (Node from `MOBILE/.nvmrc`, npm cache). On push to `main` only: Android debug build (JDK 17, Gradle cache, `arm64-v8a` only). A `changes` job (paths-filter) gates jobs per area; backend jobs plug in on `needs.changes.outputs.backend`. Default token permission is `contents: read`. |
| `.github/dependabot.yml` | Weekly updates for npm (`MOBILE/`), Gradle (`MOBILE/android/`), GitHub Actions. Minor/patch grouped per ecosystem. `react-native` and `@react-native/*` minor/major bumps are ignored: those are done by hand with the RN upgrade helper. |
| `.gitignore` (root) | Excludes `.env*`, keystores (except the RN `debug.keystore`), service-account/Play JSON, OAuth client secrets, signing properties, Firebase config files, `.p12/.pem/.key/.p8`, APK/AAB outputs. |

Not yet: GitHub remote (owner gate HUM-003), infra bootstrap, `ENVIRONMENTS.md`, `COST.md` (OPS-003), release workflow (OPS-004).

Security docs: `INFRA/security/THREAT_MODEL.md` (OPS-002, v1.0 local scope), `INFRA/security/REVIEW-PM-001-privacy.md` (HO-0013).

## Secret names future workflows expect

Names only. Values live in GitHub Actions secrets (repo or environment scope), never in the repo.

| Secret | Used by | Purpose |
|---|---|---|
| `ANDROID_UPLOAD_KEYSTORE_BASE64` | release workflow (tag `v*`) | Upload keystore, base64. Play App Signing holds the app signing key. |
| `ANDROID_UPLOAD_KEYSTORE_PASSWORD` | release workflow | Keystore password |
| `ANDROID_UPLOAD_KEY_ALIAS` | release workflow | Key alias |
| `ANDROID_UPLOAD_KEY_PASSWORD` | release workflow | Key password |
| `PLAY_SERVICE_ACCOUNT_JSON` | release workflow | Upload AAB to Play internal track |
| `GOOGLE_SERVICES_JSON_BASE64` | Android builds once Firebase is added | `google-services.json`, written at build time |
| `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` | infra/migrations deploy, if Supabase is chosen (BE-002) | Provider CLI auth |
| `FIREBASE_TOKEN` or `FIREBASE_SERVICE_ACCOUNT_JSON` | infra bootstrap, if Firebase is chosen | Provider CLI auth |
| `SENTRY_AUTH_TOKEN` | release workflow, if Sentry is chosen | Source map / mapping upload |

Current CI needs no secrets (`GITHUB_TOKEN` only).
