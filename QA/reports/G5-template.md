# G5 verdict — Release candidate regression (QA-005) — TEMPLATE

> Copy to `QA/reports/<date>-G5.md` for each RC. Fill every `…`. A row that cannot be run is **Blocked**, and Blocked counts as FAIL (TEST_STRATEGY §11). Do not delete rows. Source of the residual table: [RELEASE_PLAN §4 "Test-coverage residuals for v1.0"](../../DOCS/TEAM/product/RELEASE_PLAN.md) (PM P5-1, HO-0171), copied verbatim on 2026-11-23; if PM changes it, re-copy before the verdict.

**Verdict:** PASS / FAIL · **Date:** … · **Tester:** lt-qa-engineer
**RC:** commit `…`, versionCode …, AAB sha256 `…` (the same AAB that is uploaded, TEST_STRATEGY §11) · **Signed by:** upload key (fingerprint `…`)

## 1. Environment

| Row | AVD (port) | API | Image fingerprint (`getprop ro.build.fingerprint`) | Notes |
|---|---|---|---|---|
| D1 | `lt-api37` (5554) | 37 | … | |
| D2 | `lt-api36` (5556) | 36 | … | |
| D4 | `lt-api36-lowram` (5558) | 36 | … | one run with `-prop ro.config.low_ram=true` + 360 dp skin (R-E6) |
| D5 | `lt-api24` (5560) | 24 | … | smoke per §6 |
| D5b | `lt-api25` (5562) | 25 | … | `:pdf` probe path (D-1) |

Tools: Node …, Jest …, Maestro …, emulator …, adb …, bundletool …

## 2. Common gate criteria (TEST_STRATEGY §11)

| Criterion | Result | Evidence (command + real output) |
|---|---|---|
| 0 open S1 | … | defect list §6 |
| 0 open S2 (or PM + owner acceptance logged in DECISION_LOG) | … | |
| Financial invariants: L1b golden vectors + L1c properties at **10,000 runs**, 0 failures | … | `FC_NUM_RUNS=10000 npx jest …` |
| Jest green on the RC commit | … | |
| Open S3 ≤ 5, each with a target train | … | |

## 3. G5-specific criteria

| Criterion | D1 | D2 | D4 | D5 / D5b | Evidence |
|---|---|---|---|---|---|
| Full Maestro suite P0 + P1 (D5: P0 smoke J1–J5) | … | … | … | … | |
| AC-001 … AC-009 | … | … | … | — | |
| NFR-005 offline (airplane mode, J1–J5) | … | … | … | … | |
| NFR-006 / NFR-007 durability: PER-01, PER-02 (20/20), restart + reboot | … | … | … | … | |
| PER-04 R8 release opens the DB | … | … | … | … | |
| NFR-001/002/004 measured (PM accepts or blocks) | … | … | … | … | |
| Accessibility: no S1/S2 from UX-007; L2b labels; `uiautomator` content-desc on P0 | … | … | … | — | |
| Pseudo-RTL / expanded: no S2 | — | … | — | — | |
| Privacy checks §8 + `QA/cases/privacy-claims.md` PRV-01…PRV-32 (release build) | … | … | … | … | |
| ST-RCP-02 AC3 (D-1): 10 alternating rounds, 0 tombstones | — | — | — | … | |
| `copyBounded` JVM test (R-E5 required check) | … | | | | |
| **Release logcat launch line (HO-0208, PER-04):** `adb logcat -d \| grep '\[launch\]'` on the RC build shows only `[launch] db <CODE>` (one token, `^[A-Z_]+$`), no other field (no path, size, time, key or user data) | … | … | … | … | |
| **R8 / ML Kit (F-R8-1):** 0 `ComponentDiscovery` lines in launch logcat; `releaseVerify` of the RC commit → `LtVerify: ocr PASS` | … | … | … | … | |
| **D4 low-RAM run (HO-0208, R-E6), required every RC:** start `lt-api36-lowram` with `-prop ro.config.low_ram=true` and a 360 dp skin; record `getprop ro.config.low_ram` = `true` and `dumpsys activity \| grep -i lowram`; run P0 + intake corpus + OCR O1. The O1 `inSampleSize` branch has **never been exercised** before this row: Blocked here = FAIL | — | — | … | — | |

## 4. Test-coverage residuals (copied from RELEASE_PLAN; status per row is mandatory)

"CT" = closed-test tasks on testers' real phones (SUPPORT/CLOSED_TEST_PLAYBOOK §3). Testers answer only yes/no and 1–5 questions. **We never ask testers for receipt photos, OCR text or exports.** "Vitals" = Play Console crashes and ANRs for the closed-track builds.

| # | Residual | Decision | Mitigation / evidence (pass rule) | Checked at | Post-launch owner | **Status at this RC** | **Evidence** |
|---|---|---|---|---|---|---|---|
| R-E1 | Physical camera: optics, OEM camera apps, odd URIs, real 200 MP files (ST-RCP-01 AC1/AC6) | Accept with mitigation | (1) CT Task 2a: "Take a photo of a receipt with the **Camera** option". Pass: ≥ 8 testers report trying it, with 0 open S1/S2 from it. (2) 0 camera-path crashes in vitals. (3) Emulator: synthetic 200 MP fixtures pass on D1/D4/D5 (done 2026-11-23). (4) Optional HUM: the owner, as a tester, takes one 200 MP photo on their own phone (DevOps-Sec decides if I11 needs it) | G5 (CT data), G6 (vitals) | AN-002 | Met / Not met / Pending | … |
| R-E2 | TalkBack on real hardware (UX-007) | Accept with mitigation | Required: L2b label/role assertions + `uiautomator` content-desc on all P0 screens + Accessibility Scanner on emulator, with no S1/S2 (G5). Required at G6: pre-launch report has 0 accessibility errors on P0 screens. Optional: one TalkBack pass on an emulator, only if QA can install TalkBack from an official source | G5, G6 | UX-007, AN-002 | … | … |
| R-E3 | Mid-range performance (NFR-001 OCR, NFR-002 cold start; NFR-004 is measured from the AAB) | Accept with mitigation | Proxy on D4 (2 GB, release build): OCR p95 ≤ **0.75 s/page** on the QA-004 gate set. Cold start p50/p95 on D4 reported. Real-device cold start from the Play pre-launch report. If OCR is over the proxy but within 1.5 s, or pre-launch cold start > 1.0 s, PM asks the owner for one Firebase Test Lab run (HUM-017) before G6. CT question "Did scanning a receipt feel slow? 1–5": median ≥ 3, and 0 ANRs in vitals | G5 (proxy, CT), G6 (vitals, pre-launch) | AN-002 | … | OCR p50 … / p95 … s; cold start p50 … / p95 … ms |
| R-E4 | Real device-to-device transfer and OEM backup (PRV-01/02/03) | **Accepted by the owner** (DEC-T-121, HUM-019) | Static review of `allowBackup`/`dataExtractionRules`/`fullBackupContent` is the gate (OPS-005 C3) + `bmgr`/local-transport simulation on the emulator. No tester task. Support playbook: data does not move to a new phone, export first | G5 (C3 config) | AN-004 | Accepted residual (not Blocked) + config check: … | PRV-01 …, local transport … |
| R-E5 | OEM share-in sources (Samsung Gallery, WhatsApp, email apps) | Accept with mitigation + one required check | Required: JVM unit test of `copyBounded` with a provider that reports SIZE = 1024 and serves cap + 1 bytes → rejected at cap (HO-0167). CT Task 2b: share a receipt photo or PDF **from another app**. Pass: ≥ 5 testers report trying it, 0 open S1/S2 from it, 0 share-in crashes in vitals | G3 (JVM test), G5 (CT) | AN-002 | … | `CopyBoundedTest` … |
| R-E6 | Low-RAM OEM behaviour (LMK, background killers) | Accept with mitigation + one required check | Required per RC: D4 run with `ro.config.low_ram=true` (TEST_STRATEGY §6), so the O1 `inSampleSize` branch runs; process-death checks (§7). Vitals: 0 ANRs on P0 flows | G5, G6 | AN-002 | … | D4 low_ram run … |
| R-E7 | Truly low storage on real flash | Accept | Saves are single transactions (all-or-nothing, PER-01/02); intake checks free space first (`NO_SPACE`); emulator `fallocate` test at RC | G5 | AN-002 | … | PER-01 …, PER-02 …, fallocate … |
| D-2 | API 24: truncated PNG/WebP/JPEG accepted as partial images | Accept (Low, security residual REVIEW-image-caps §2.3; DevOps-Sec owns the wording) | The user sees the partial image in review and can retake or enter items manually. No money or privacy impact | G5 | — | … | … |
| D-3 | op-sqlite enables `load_extension` per connection (PRV-25) | Residual Low (DevOps HO-0165/HO-0178, REVIEW-cycle5 §2.3) | Source grep 0; `sqlSafety.test.ts` green (no dynamic SQL reaches `execute`) | G5 | DevOps-Sec | … | … |

If a pass rule fails, the residual is not silently accepted: QA logs a defect at its severity, and PM decides fix vs. v1.0.x with a DECISION_LOG entry.

## 5. Accepted product/security residuals (RELEASE_PLAN, re-checked at G5)

| Risk | Still matches the shipped build? | Evidence |
|---|---|---|
| T1b No app lock | … | |
| T2 Rooted / compromised device | … | |
| T6 Screenshots allowed, recents thumbnail hidden on API 33+ | … | |
| T12 Repackaged APK outside Play | … | |
| No backup: lost or reset phone = lost data | … | |

## 6. Defects

| ID | Sev | Title | Owner | Status | Blocks G5? |
|---|---|---|---|---|---|
| … | | | | | |

## 7. Not run / Blocked (honest list)

- …

Raw logs: `QA/reports/raw/<date>-G5/` (fixture data only; no real personal data).
