# KPI — v1.0 "Local Ledger" (no in-app SDK) — AN-001 / HO-0015

**Owner:** lt-analytics-support · **Date:** 2026-11-20 · **Status:** Review (PM confirms targets)
**Constraint:** v1.0 ships **no analytics or crash SDK** (DEC-T-015). Google ML Kit sends its own diagnostics to Google (DEC-T-021); **we never see that data**, so it is not a KPI source.
**Sources of truth:** Play Console (Statistics, Android vitals, Ratings and reviews, Pre-launch report), the closed-test feedback channels (`SUPPORT/CLOSED_TEST_PLAYBOOK.md`), and QA gate reports (`QA/reports/`).

## 0. Official sources (all checked 2026-11-20)

| # | Page | What we rely on |
|---|---|---|
| V1 | developer.android.com/topic/performance/vitals | Core vitals: **user-perceived crash rate**, **user-perceived ANR rate**, **excessive partial wake locks**, **memory usage**, **bitmap memory usage**. Bad-behaviour thresholds: crash **1.09%** overall / **8%** per phone model; ANR **0.47%** overall / **8%** per phone model; excessive partial wake locks **5%** overall. Play "uses the last **28 days** of data"; rates are per **daily active user** (a "session" = a 24 h day starting midnight PT). Exceeding a threshold may reduce visibility and show a warning on the store listing. Memory/bitmap/code-optimization visibility impact "starting from **February 2027**". "Emerging issues" flagged after 7 days. Data only from certified devices, apps installed from Play, users who agreed to share data, and only "if we have enough to make anonymous reports". |
| V2 | support.google.com/googleplay/android-developer/answer/9844486 (Android vitals) | Same thresholds, worded "at least 0.47% / 1.09% of daily active users". "Data is collected from users who have opted in to automatically share usage and diagnostics data." No minimum user count is published: "If no data is available, your app doesn't have enough data points". |
| V3 | answer/9419939 (Understanding recent changes to report metrics) | Statistics metric names: **Users > User acquisitions > New users / Returning users**, **Users > User loss > All users**, **Devices > Device acquisition > New devices**, **Devices > Lost devices**, **Users > Active users (30 day rolling average)**, **Devices > Active devices (30 day rolling average)**. "Active devices are devices that have checked in with Google at least once in the past 30 days." |
| V4 | answer/6135870 (Download and export monthly reports) | Ratings report: **Daily Average Rating**, **Total Average Rating**. The old **Retained Installers** export ("Installers retained for 1/7/15/30 days") was "available until August 2021"; the replacement Store Performance export has **no retention fields**. |
| V5 | answer/6263332 (acquisition and retention) | **User acquisitions**, **Store listing acquisitions**, **Store-listing visitors**, conversion rate. |
| V6 | answer/9842757 (Pre-launch report) | Runs on Google test-lab devices (Firebase Test Lab), app crawled for several minutes. Sections: **Stability**, **Android compatibility**, **Performance**, **Accessibility**, **Screenshots**. Triggered by uploading an app bundle. |
| V7 | answer/14151465 (via `RELEASE/TRACKS.md` S4) | Personal account: ≥12 testers opted in continuously for 14 consecutive days, then **Apply for production** (closed-test questions, app questions, readiness questions). |
| V8 | answer/9845334 (via TRACKS.md S5) | Testers can send **private feedback** through Play (not public reviews); a feedback URL/email is shown on the opt-in page. |

**Verify at use** (not confirmed on the pages above): the exact menu path where private tester feedback appears (believed: *Ratings and reviews → Testing feedback*); whether Statistics separates closed-track installs from production; whether a day-N "retained installers" view still exists in the current console UI. Record the answer in the first weekly report.

## 1. What we can measure in v1.0

### 1.1 Play Console (production and, where shown, testing tracks)

| KPI | Play Console metric (V1–V5) | Why it matters | Target | Floor / action |
|---|---|---|---|---|
| **Stability — crash** | User-perceived crash rate (28 d, per DAU) | NFR-009; Play visibility | **≤ 0.5%** (= ≥ 99.5% crash-free users, PRD §12.1) | > 0.5% during staged rollout → **halt** (TRACKS §4, DEC-T-031). Play limit 1.09% overall, 8% per model |
| **Stability — ANR** | User-perceived ANR rate | NFR-009; Play visibility | **≤ 0.3%** | > 0.3% → halt. Play limit 0.47% overall, 8% per model |
| Per-model outliers | Crash/ANR rate by phone model | Low-RAM / API 24 risk (QA matrix D5) | No model ≥ 4% | Any model ≥ 8% → S2 bug to MO, consider device exclusion (PM) |
| Battery | Excessive partial wake locks | We run no background work | **0%** | Any non-zero → S3 bug (unexpected background work) |
| Memory (visibility impact from Feb 2027) | Memory usage, Bitmap memory usage | Receipt images on low-RAM phones | Under every RAM-tier threshold | Any breach → S3 (S2 if it coincides with LMK/crash spike) |
| Startup | App startup time (vitals) | NFR-001 field check | Watch only; QA owns the lab number | Regression > 20% week over week → S3 |
| **Acquisition** | User acquisitions → New users; Store listing acquisitions; Store-listing visitors (conversion) | Listing works | Baseline in weeks 1–4, then set | — |
| **Churn** | User loss → All users | Proxy for uninstall | **User loss / New users (same 28 d) ≤ 50%** after week 4 | > 60% for 2 weeks → review themes + listing honesty |
| **Installed-base ratio** (watch target, not an exit criterion; HO-0044/HO-0097) | Active users (30 day rolling average) ÷ cumulative New users | Only retention signal without an SDK | Baseline first; watch **≥ 35%** by day 90 | Falling 3 weeks in a row → PM review |
| **Quality perception** | Total Average Rating, Daily Average Rating, review count | Store conversion | **≥ 4.3** once ≥ 20 ratings | Daily avg < 3.5 for 3 days → triage reviews same day |
| Review response | Replies in Ratings and reviews | Trust | 100% of 1–3★ replied within **72 h**; all reviews within 7 d | — |
| Data-loss / wrong-balance reports | Count from reviews + support mail | Product's core promise | **0** | Any one → S1, incident runbook, halt rollout |
| Pre-launch report | Stability / Performance / Accessibility per upload | Release gate (RELEASE_PLAN exit 8) | **0 crashes**, 0 new accessibility errors | Crash → S1/S2 bug before promotion |

Notes:
- Vitals and statistics come from users who opted in **at OS level** to share diagnostics with Google (V2). That is Google's collection, not ours, and needs no Data safety entry from us (INFRA/security/REVIEW-PM-001-privacy.md row 7).
- With 12–20 closed testers, vitals will very likely show **"no data"** (V2: anonymity floor). That is expected. During the closed test, stability evidence comes from the **pre-launch report** and tester reports, not vitals.
- Vitals rates are **per daily active user**, not per session (V1). Our 0.5% target is in the same unit as Play's threshold.

### 1.2 Closed-test feedback (T2, 14+ days)

| KPI | Source | Target |
|---|---|---|
| Testers opted in continuously | Play Console → Closed testing → Testers | **≥ 12 for 14 consecutive days** (hard rule, V7); recruit 20, keep ≥ 15 |
| Feedback response rate | Google Form + Play private feedback + mail, unique testers | **≥ 60%** of opted-in testers send ≥ 1 item |
| Core-flow coverage | Form question "which flows did you try" (self-reported) | Each of: add expense, split a bill, scan a receipt, record a payment, export — tried by **≥ 8 testers** |
| Builds shipped during test | Play Console release history | **≥ 2** updated builds (TRACKS T2 exit) |
| Feedback items triaged | `SUPPORT/CLOSED_TEST_PLAYBOOK.md` log | **100%** within 2 working days |
| Open S1 at Apply for production | QA bug list | **0**; open S2 = 0 unless accepted in DECISION_LOG |
| "Would you keep using it?" (form, 1–5) | Google Form | Median **≥ 4** |
| Camera path tried (R-E1, Task 2a) | Form C1 (CLOSED_TEST_PLAYBOOK §3.1–3.2) | **≥ 8** "Yes" responses, 0 open S1/S2, 0 camera crashes in vitals |
| Share-in tried (R-E5, Task 2b) | Form C2 | **≥ 5** "Yes" responses, 0 open S1/S2, 0 share-in crashes in vitals |
| Scan speed (R-E3) | Form C4, 1–5 | Median **≥ 3**, 0 ANRs in vitals |
| Scanned total matched (Task 2c) | Form C3 | Signal only, no target; saved wrong total = S1 |
| Pre-launch report on each closed build | Play Console | 0 crashes |

### 1.3 Engineering KPIs from tests, not from users (PRD §12.1)

| PRD §12.1 KPI | v1.0 measurement |
|---|---|
| Split calculation accuracy 100% | QA L1b/L1c invariants at 10,000 runs (QA/TEST_STRATEGY §10) |
| Local save success ≥ 99.9% | QA durability tests (force-close, low storage) + 0 data-loss reports |
| Crash-free sessions ≥ 99.5% | Replaced by **user-perceived crash rate ≤ 0.5%** (per DAU, Play) |

## 2. What we cannot measure in v1.0, and why that is acceptable

| Not measurable | Why | Why acceptable for v1.0 | When it becomes measurable |
|---|---|---|---|
| D1 / D7 / D30 cohort retention | No SDK; Play's retained-installers export ended 2021 (V4) | Active users ÷ acquisitions and User loss give a direction; the closed test gives qualitative "would keep using" | v1.3+ opt-in analytics (EVENT_TAXONOMY.md) |
| Bills split per active user (north star) | No event data | Engagement checked qualitatively in the closed test; product correctness matters more than volume at launch | v1.3+ opt-in |
| Split completion rate (PRD §12.1 ≥ 95%) | No funnel events | UX tested in closed test; QA E2E proves the flow completes | v1.3+ opt-in |
| OCR correction rate | No events; OCR text must never leave the phone anyway | Closed-test form asks "how many fields did you fix" (rough buckets) | v1.3+ opt-in, count-bucket only |
| Crash stack traces from our own SDK | No crash SDK | Play vitals shows crash/ANR clusters with stack traces for opted-in OS users | Only if a later Mobile ADR adds an opt-in crash SDK with DevOps review |
| ML Kit diagnostics | Sent to Google, not to us (DEC-T-021) | Not ours to use | Never |
| Anything about amounts, merchants, participants | Forbidden (baseline §6) | Not a KPI by design | Never |

Accepting these gaps is what keeps the v1.0 privacy story simple: the only declared collection is ML Kit's (DEC-T-021), and we add nothing on top.

## 3. North star (defined now, measured from v1.3)

**Weekly bills split per active user** — bills saved with ≥ 2 participants per opted-in weekly active user. Until v1.3, the proxy is: Active users (30 day rolling average) trend + review themes mentioning splitting.

## 4. Weekly review template

Copy to `ANALYTICS/reports/<YYYY-MM-DD>.md` every Monday (WIB). Window: previous Mon–Sun; vitals use Play's 28-day value.

```markdown
# Weekly review — <YYYY-MM-DD> · build <versionName (versionCode)> · rollout <track / %>

## 1. Vitals (Play Console → Android vitals, 28 d)
| Metric | This week | Last week | Target | Play limit | Status |
|---|---|---|---|---|---|
| User-perceived crash rate | | | ≤ 0.5% | 1.09% | |
| User-perceived ANR rate | | | ≤ 0.3% | 0.47% | |
| Worst phone model (crash / ANR) | | | < 4% | 8% | |
| Excessive partial wake locks | | | 0% | 5% | |
| Memory / bitmap breaches | | | none | tiered | |
Top 3 crash/ANR clusters: <cluster · affected models · first seen version · bug ID>

## 2. Statistics
| New users | Returning users | User loss | Active users (30 d avg) | Store-listing visitors → acquisitions | 
|---|---|---|---|---|
Churn ratio (User loss / New users): ___ · Installed-base ratio (Active / cumulative New, watch only): ___

## 3. Ratings and reviews
Total Average Rating ___ (n=___) · Daily Average this week ___ · 1–3★ replied within 72 h: ___ / ___
Themes (count): bug ___ · missing feature ___ · confusion/UX ___ · privacy/trust ___ · praise ___
Data-loss / wrong-balance reports: ___ (any > 0 → incident)

## 4. Support & closed-test feedback
Items received ___ · triaged ___ · open S1 ___ S2 ___ S3 ___ S4 ___

## 5. Pre-launch report (latest upload)
Stability ___ · Performance ___ · Accessibility ___

## 6. Decisions & outputs
- Halt / continue rollout: <decision, reason>
- New bugs → QA/MO: <IDs>
- New backlog proposals → PM: <IDs>
- Copy/FAQ updates: <list>
```

## 5. Closed-test success criteria for "Apply for production" (V7)

The form asks about recruiting, whether testers used all features, whether usage matched production, a feedback summary and how it was collected, and readiness changes. Evidence we will have ready:

| Form topic | Evidence (who produces it) |
|---|---|
| Testers & duration | Play Console Testers screenshot: ≥ 12 opted in for 14 consecutive days (Release) |
| Recruiting | Channel list and counts from HUM-007 (owner) |
| Feature coverage | Form tally: each core flow tried by ≥ 8 testers (Analytics) |
| Usage like production | Testers were real bill-splitters (friends, flatmates, travel groups); ≥ 2 check-in prompts answered (Analytics) |
| Feedback summary & method | Triage log totals by type and severity; channels = Play private feedback, Google Form, feedback mail (Analytics → Release) |
| Changes made | Bug/feature IDs fixed in the ≥ 2 builds shipped during the test, with versionCodes (QA + Release) |
| Readiness | 0 open S1; QA G5 report; pre-launch report with 0 crashes (QA + Release) |

Release (REL-005) drafts the form text; Analytics hands over the tallies on test day 15.
