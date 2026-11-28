# Rollback and hotfix — Split Bill (REL-005)

**Owner:** lt-release-manager · **Date:** 2026-11-29 · **Status:** Decided. Used by TRACKS.md §4, G6-GO-NO-GO.md §0 and AN-002 monitoring (`ANALYTICS/KPI.md`).

**Source checked 2026-11-29:** Play Console Help "Release app updates with staged rollouts", support.google.com/googleplay/android-developer/answer/6346149:
- Halt: Production (or Closed/Open testing) → **Releases** tab → under the release, **Manage rollout → Halt rollout**. Resume: **Manage rollout → Resume rollout**, set the percentage, **Confirm update**.
- "Users who already received the app version in your staged rollout version will remain on that version." There is **no downgrade**; the fix is a new release with a fixed bundle.
- Staged rollouts "can only be used for app updates, **not when publishing an app for the first time**."

## 1. Consequence for v1.0.0 (correction to the earlier plan)

The first production release cannot be staged, so v1.0.0 reaches 100% of the chosen countries at once. The earlier "start at 10%" (TRACKS.md §4, G6 §0) applies from the **first update** (v1.0.1 / v1.1.0) onward. Exposure for v1.0.0 is limited instead by:
1. **The closed test** (≥12 testers × 14 days) and the pre-launch report: the RC promoted to production is the **same AAB** that ran in closed testing, never a new build.
2. **Countries:** publish v1.0.0 to the launch countries PM-004 picks (proposal: Indonesia first), add the rest with the first update.
3. **Timing:** release on a working day when the owner can watch vitals for 48 hours.

## 2. Halt triggers

Any one of these halts an update rollout at once, or (for v1.0.0) starts the hotfix path in §3 at once:
- user-perceived crash rate > 0.5% (Play vitals, during rollout)
- user-perceived ANR rate > 0.3%
- **one** credible report of data loss, a wrong amount/balance, or a privacy leak (S1, `SUPPORT/CLOSED_TEST_PLAYBOOK.md` incident flow)
- a Play policy warning or a declaration found not to match app behaviour

Who: the owner presses **Halt rollout** (Console access is owner-only); Release or Analytics-Support raises it with the evidence. Halting is free and reversible, so when unsure, halt.

## 3. Hotfix path

1. **Triage (same day):** QA reproduces on the release build; PM confirms severity. S1 always gets a hotfix.
2. **Branch:** `release/1.0` from the shipped tag. Fix there with a test; cherry-pick to `main`. No unrelated changes.
3. **Version:** next PATCH rc, e.g. `v1.0.1-rc.1` → versionCode 1000101 (`RELEASE/scripts/version-from-tag.sh`). A versionCode is never reused.
4. **Gates (shortened, not skipped):** CHECKLIST.md A1–A10 on the new AAB; QA regression of the affected area + P0 smoke; DevOps-Security only if the fix touches crypto, storage, network or permissions.
5. **Ship:** CI builds from the tag (owner approves `play-release`) → internal → promote the **same AAB** to production as a staged rollout (allowed, it is an update) at 10% → watch 24–48 h → 100%. Supersedes the halted release.
6. **Data-loss incidents:** never ship a "fix" that deletes or rewrites user data without a DB migration reviewed by Backend (forward-only rule) and an export path for the user first.
7. **Record:** CHANGELOG.md entry, DECISION_LOG entry (halt + reason), support reply from `SUPPORT/FAQ.md`.

## 4. What rollback is not

- No downgrade to an older versionCode: users who got a bad build keep it until the fix arrives.
- The local DB schema never moves backwards: a newer DB on an older app shows DbSchemaTooNew ("Update app") and keeps data intact (DEC-T-139). A hotfix must keep reading every schema version already shipped.
- Upload key problems are not a rollback case: see SIGNING.md §5 (reset takes days; plan hotfixes around it).
