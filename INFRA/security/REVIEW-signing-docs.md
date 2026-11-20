# Security review: signing and Play service-account docs, rev 3 (REL-001)

- **Handoff:** HO-0088 (lt-release-manager → lt-devops-security) · re: REL-001, HO-0079, DEC-T-071
- **Reviewer:** lt-devops-security · **Date:** 2026-11-20
- **Reviewed:** `RELEASE/SIGNING.md` §4 rev 3 (plus §1, §2 and §5 where they touch secrets), `RELEASE/TRACKS.md` §6 rev 2 (labelled "rev 3" in HO-0088; the file says "Rev 2, 2026-11-20 (HO-0065)", with the DEC-T-071 changes in S13 and step C8). The reference is `INFRA/ENVIRONMENTS.md` §2–§3. Cross-checked against `.github/workflows/release.yml` and the `ci.yml` secret guard.

## Verdict: PASS

There are no blocking differences. The secret names, the repository-secret model (no Environment), the D-before-C order, the testing-track-only Play permission, the `PLAY_INTERNAL_STATUS` draft default and the "secrets as late as possible" rule all match ENVIRONMENTS §3 and the workflow. The differences below are wording issues. I fixed the ones in my own files. Release may apply R1 at the next edit; it does not block HUM-009 or HUM-010.

## 1. Point-by-point

| # | Check | SIGNING §4 / TRACKS §6 | ENVIRONMENTS §3 / workflow | Result |
|---|---|---|---|---|
| 1 | Five secret names | `ANDROID_UPLOAD_KEYSTORE_BASE64`, `_STORE_PASSWORD`, `_KEY_PASSWORD`, `_KEY_ALIAS`, `PLAY_SERVICE_ACCOUNT_JSON` | Same five. `release.yml` reads exactly these. | Match |
| 2 | Secret type | Repository secrets, no Environment `play-release` (DEC-T-071) | Repository secrets. `release.yml` has no `environment:` | Match |
| 3 | Variable | `PLAY_INTERNAL_STATUS`, unset = `draft`, set to `completed` after the first manual rollout | Same. `release.yml`: `vars.PLAY_INTERNAL_STATUS \|\| 'draft'` | Match |
| 4 | Order | Upload-key secrets just before the first rc tag. First AAB uploaded by hand. HUM-010 **D (Play permission) before C (key + secret)** | §3.3 steps 1→2→3→4 ("invite … **then** add the secret") | Match |
| 5 | Play permission | Only "Release apps to testing tracks" for `com.lord.expenseTracker`. No production, no "Manage testing tracks", no account permissions, no admin. No GCP IAM role. | §2: this app only, testing tracks, no production or admin | Match |
| 6 | Keystore handling in CI | `$RUNNER_TEMP/upload.p12`. Gradle fails if any `LT_UPLOAD_*` is missing and never falls back to the debug key | `umask 077` decode, `rm -f` in an `if: always()` step, debug-cert refusal in "Verify signature" | Match |
| 7 | Secret entry | Passwords typed at the `gh secret set` prompt, never as arguments. JSON piped from the file, then the file deleted. The alias goes in via `--body` (not secret) | §3.3 same rules. §5: never `echo`, never on the command line | Match |
| 8 | Residual risk | Any workflow on any pushed branch can read repository secrets. Re-decide at G6 (HUM-016) | §3.1 same | Match |
| 9 | Production | Never from CI. `track: internal` is hard-coded. Promotion is an owner action (HUM-008) | `release.yml` `track: internal` | Match |

## 2. Differences (none blocking)

- **D1 — "internal track only" vs "testing tracks" (fixed in ENVIRONMENTS).** ENVIRONMENTS §3 described `PLAY_SERVICE_ACCOUNT_JSON` as "internal track only". The real Play permission (TRACKS §6 step 14) covers **all testing tracks**, including open testing, which is public. Only CI is limited to internal. I corrected the wording and recorded the consequence in §3.2. Someone who controls a pushed workflow holds both the upload key and the service-account key, so they could publish a signed build to closed or open testing. This falls under the existing residual risk (push access = release secrets). It does not reach production. Keep the open-testing track unused until G6, so that such a build would have no audience.
- **D2 — two owner command lists (fixed in ENVIRONMENTS).** ENVIRONMENTS §3.3 had its own `gh secret set` lines without `-R`, and they did not mention the alias. SIGNING §4 has the complete sequence. ENVIRONMENTS §3.3 now points to SIGNING §4 for the upload-key commands and to TRACKS §6 for the service-account steps, so there is a single procedure.
- **D3 — decision reference (fixed).** ENVIRONMENTS §3 and the `release.yml` comment said "decision 2026-11-20" / "(DEC, …)". Both now cite DEC-T-071.
- **R1 — revision label (Release, optional).** HO-0088 calls TRACKS §6 "rev 3", but the section header still says "Rev 2 … (HO-0065)". Add "Rev 3, 2026-11-20 (HO-0079, DEC-T-071): repository secrets, D before C" to the header so the two docs cite the same revision.

## 3. Things checked and found fine

- `HAS_PLAY_SA` in `release.yml` exposes only a boolean, never the value. The upload step is skipped until HUM-010.
- The third-party upload action is pinned to a commit SHA, and `persist-credentials: false` is set on checkout.
- The ref check uses `fetch-depth: 0`, so `git branch -r` sees `origin/main` and `origin/release/*`.
- TRACKS §6 C9 tells the owner to delete the downloaded JSON and empty the trash, and never to paste it into chat or send it to an agent. This matches ENVIRONMENTS §2.
- SIGNING §5 compromise procedure: delete the secrets first, then reset. This matches the ENVIRONMENTS §5 rotation table.
