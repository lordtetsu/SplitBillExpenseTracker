# Security review: cycle 6, wave B

- **Reviewer:** lt-devops-security · **Date:** 2026-11-23 · **Commit reviewed:** `567cbbf` (branch `team/v1.0`, working tree)
- **Handoffs answered:** HO-0183, HO-0185, HO-0172, HO-0192, HO-0199. Timeline note on EXC-OPS-001.
- **Veto:** none. **G4:** no new critical or high finding. One new Low finding (R1, availability).

## 1. HO-0183: `PdfProbeProvider` and the `[launch] db` log line: ACCEPT

Full review: [`REVIEW-pdf-probe.md`](REVIEW-pdf-probe.md).

**What passes:**

- `exported=false`, and the provider runs in the `:pdf` process.
- Confinement uses the canonical path: only direct children of `cache/lt-staging` are probed.
- The output is codes only, and the provider does no logging.
- The process exits after any failure.
- MainApplication skips the cache sweep and React Native in non-main processes. On API < 28 the process name comes from `/proc/self/cmdline`.
- The `[launch] db <code>` line is accepted for release builds, because its value comes from a closed union of codes. Permanent condition: log `error.code` only, never the error object or `found`/`supported`.

**Required before the G5 RC (R1, Low, availability):** `ContentResolver.call` holds a *stable* provider reference. If `:pdf` dies while that reference is held (the `poisoned` branch kills it inside `call()`, or the 100 ms delayed kill races a slow release), ActivityManager also kills the app process. Fix: in `check()`, use `acquireUnstableContentProviderClient`, map `DeadObjectException` to `null`, and `close()` in `finally`.

**Optional (R2):** pass `f.canonicalFile` to `createRenderer`.

## 2. HO-0185: `.gitleaksignore` additions: ACCEPT, plus a narrow allowlist (implemented)

**Both fingerprints are false positives.** I checked them with local gitleaks 8.30.1 (Homebrew bottle, sha256 checked by brew, the same version as the CI image) on a clone with no `.gitleaksignore`:

- `ios/Podfile.lock:2109` matched `React-cxxstableapi: <40-hex SHA-1>`. The keyword "api" in the pod name triggered `generic-api-key`. The value is a CocoaPods spec checksum.
- `QA/reports/2026-11-23-intake-corpus.md:15` matched an emulator RAM-size property that follows the text "API 36" (the keyword was "API"). The literal is not repeated here so this document does not trip the same rule.

These were the only 2 findings in the full history (26 commits).

**Allowlist:** `.github/gitleaks.toml` keeps the default rules (`[extend] useDefault = true`) and adds two allowlists. Each one has `condition = "AND"` and `targetRules = ["generic-api-key"]`, so a finding is skipped only when the path, the secret's shape and the rule all match:

1. Path `^QA/reports/[^/]+\.md$`, with the secret matching `^(hw|ro|dalvik|persist|disk|vm)\.<key>=<value of 1-8 alphanumerics>$`.
2. Path `(^|/)Podfile\.lock$`, with the secret matching `^[0-9a-f]{40}$`.

CI passes it with `--config /repo/.github/gitleaks.toml`. I kept `.gitleaksignore` unchanged; its two fingerprints are now redundant, and keeping them does no harm.

**Verification:**

- History scan with the config, without `.gitleaksignore`: **no leaks found**.
- The exact CI command, run with `docker run ghcr.io/gitleaks/gitleaks:v8.30.1 … --config … --gitleaks-ignore-path …` on this repo: **no leaks found**.
- **Negative test** (a throwaway repo with random canaries): gitleaks still flagged
  - an emulator property with a long random value in `QA/reports/`,
  - `api_key = "<random>"` in `QA/reports/`,
  - `hw.ramSize=2048` outside `QA/reports/`, and
  - `api_token: <random>` in `Podfile.lock`.

  Only the two false-positive shapes were skipped.

**CI:** this is green only after the orchestrator commits `.github/gitleaks.toml` together with the `ci.yml` change. If `ci.yml` is committed without the toml file, the step fails because the config file is missing. The first CI run after the commit is the evidence.

## 3. HO-0172: I11 and the 200 MP evidence

**Ruling:** for security (T4), I11 is **closed** on the synthetic evidence. HUM-021 is **not required** for G4.

The security purpose of "a real 200 MP JPEG from D3" was to prove that memory and time stay bounded on a full-size camera file. The synthetic evidence proves that:

- 256 MP accept and 256 MP + 1 reject on D1, D4 and D5;
- `receipt-200mp.jpg` and the 37.7 MB `-noisy` variant decode to 4080×3060 (2040×1530 on D5);
- O1 PASS on D4 (+116 MiB peak, no LMK or ANR), and Dalvik peak 22.6 MB on D5;
- `cache/` empty after every case.

What a real Samsung file adds is encoder quirks (MPF / Ultra HDR gain map, trailing vendor data). Those are parsed by the platform decoders, behind the app's sniff, size cap and bounds pass. The worst case is a file over 64 MiB, which is rejected with a message. That is fail-safe.

**What remains is functional, not security:** this residual stays with PM/QA as R-E1 (`QA/TEST_STRATEGY.md` §6.1). HUM-021 stays optional. If the owner runs it and the app crashes, QA logs an S1 and I re-open T4.

**Open condition, separate from I11:** the O1 low-RAM branch (`inSampleSize = 2`) has not been exercised. TEST_STRATEGY §6 requires one D4 run with `ro.config.low_ram=true` per RC.

**PDF-off fallback (for the record; moot now that D-1 is closed):** this would have been **acceptable** under T4. Rejecting PDF on API 24-25 with the unsupported-type message removes a parser from the attack surface, so it is strictly safer. The conditions would have been:

- honest copy (no claim that the file is corrupt),
- no staging file left behind, and
- the API ≥ 26 path unchanged.

It would have been a product decision (PM), not a security one.

## 4. HO-0192: `state.dbTooNew.body` / `.keep` copy: ACCEPT. K1 confirmed.

- **`.body`** ("Nothing has been deleted. Update to the latest version…") is true. `migrate()` returns `DB_SCHEMA_TOO_NEW` before any migration runs or `user_version` is written. `openLedgerDb` then closes the DB and deletes nothing.
- **`.keep`** ("Don't uninstall the app or clear its storage. That deletes your records for good.") is true while MO-037 excludes all backup and device-transfer domains. It is the same basis as `onboarding.localOnly.loss`. The id text matches the en text.
- **No forbidden claims:** there is no "encrypted", "secure" or "backup" claim.
- **K1:** the spec (onboarding §6) never offers retry, reset, delete or export, and QA asserts the absence of `-reset`/`dialog-data-delete-*`. Today's code routes `DB_SCHEMA_TOO_NEW` to `DbOpenFailedScreen` (`launch.ts`, DEC-T-135 shortcut). That screen takes only `retrying`/`onRetry` and has no reset or export. So **K1 holds both now and after MO-057.**
- **Note (Low, Mobile, with MO-057):** the spec says the screen "never writes to the database", but `openLedgerDb` runs `PRAGMA journal_mode = WAL` before `migrate()`. This is a no-op for our DBs, which are already WAL, but it is a header write in principle. Read `user_version` before setting `journal_mode`, so a too-new DB is opened read-only in effect.
- **Residual (info, PM/Release):** a tester who leaves the closed-test track while holding a newer test build may find no "update" on Play. The `.ref` caption gives support what it needs, and the copy makes no false promise.

## 5. HO-0199: CI pins JDK 17 and Node 22: confirmed, no change needed

- **JDK:** `actions/setup-java@v6`, `distribution: temurin`, `java-version: 17` in `ci.yml` (android-debug), `release.yml` and `nightly.yml`.
- **Node:** `node-version-file: MOBILE/.nvmrc` (`22`) in all three workflows. setup-node resolves this to the newest 22.x. The last run, 45201737283 on `567cbbf`, used **v22.23.5**, which is above 22.13.
- If a runner ever resolved a 22.x below 22.13, jest would fail loudly on `node:sqlite` (a fail-closed failure, not a silent one). So I am not pinning the patch version, which would also stop security patch updates.
- **Recommendation to Mobile (not my write area):** raise `MOBILE/package.json` `engines.node` from `>= 22.11.0` to `>=22.13.0 <23`, so local `npm` warns on old Node. Local JDK 11 is a local setup issue; set `JAVA_HOME` to 17.

## 6. Timeline: EXC-OPS-001 expires 2026-12-20

The renewal conditions are pre-written in [`REVIEW-ADR-MO-004.md`](REVIEW-ADR-MO-004.md) §"EXC-OPS-001 renewal conditions" (RN1-RN5):

- one renewal only, for at most 60 days (to 2027-02-18), never past G6;
- a new per-CVE review after 3.6.5;
- no void trigger fired;
- supply-chain pins unchanged;
- a dated MO-044 plan.

Otherwise the exception lapses, and MO-044 blocks the next build. A second renewal is an owner gate.
