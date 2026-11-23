# Test Strategy — v1.0 "Local Ledger" (Android, guest, offline)

**Task:** QA-001 · **Owner:** lt-qa-engineer · **Date:** 2026-11-20 (rev 2026-11-23: §4.2 I8a/I8b, §6 emulator matrix; cycle 6: D5b API 25 row, R-E4 accepted) · **Status:** Review (PM reviews the matrix interpretation in §6, and MO reviews the testability hooks in §9)

**Sources:** [PRD v1.1.2](../DOCS/PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md) §6, §11, §12.2, §13 · [Quality plan](../DOCS/QUALITY_SECURITY_AND_ACCEPTANCE_PLAN.md) · [Release plan](../DOCS/TEAM/product/RELEASE_PLAN.md) (R1–R9, v1.0 exit criteria) · [v1.0 stories](../DOCS/TEAM/product/stories/v1.0_stories.md) · [ADR-MO-001](../MOBILE/decisions/ADR-MO-001-toolchain-and-android-baseline.md) · [CI](../.github/workflows/ci.yml) · HO-0007, HO-0014.

Principle: **every money calculation is wrong until a test proves it right.** A failing financial invariant always blocks a gate. Nobody can waive it, not even through risk acceptance.

---

## 1. Scope

In scope: everything in RELEASE_PLAN §4 "v1.0 — In scope" (epics ONB, EXP, SPL, SET, RCP, DAT), AC-001 to AC-009, the NFRs listed for v1.0, the local security items in PRD §10.1, and the privacy requirements in PRD §12.2.
Out of scope for v1.0, and covered by the strategy for each later train: sync, auth, E2EE, backup/restore (AC-010 to AC-014 with cloud), FX conversion, iOS, and the remaining 7 locales.

## 2. Test pyramid

| Layer | Tool | What it covers | Where |
|---|---|---|---|
| **L1 Domain unit** (largest) | Jest 29 (RN preset; no RN imports in `src/domain`) | Money parse/format, currency exponents, allocation methods, largest remainder, tax/discount/fee, obligation and payment status, ledger reversal/OVERPAID, report aggregation (R3, R6), CSV/JSON serializers | `MOBILE/__tests__/domain/**` |
| **L1b Golden vectors** | Jest, table-driven | Fixed input → exact expected minor units (PRD §13.3, stories, edge cases). Lives in [`cases/money-split.md`](cases/money-split.md) and is mirrored in a JSON fixture | `MOBILE/__tests__/domain/golden/*.json` |
| **L1c Property-based** | fast-check (§4) | Financial invariants over random bills | `MOBILE/__tests__/domain/*.property.test.ts` |
| **L2 Integration** | Jest + repository layer against the DB adapter (MO-010 decides between a real SQLCipher on device and a Node SQLite double) | Atomic bill confirm, revisions/snapshots, tombstones, migrations, attachment lifecycle, delete-all-data | `MOBILE/__tests__/application/**` (with fakes, per ADR-MO-002). Device-only parts run as instrumented checks in MO-040 |
| **L2b Component** | Jest + `@testing-library/react-native` (needs MO ADR if added) or `react-test-renderer` (already installed) | Form validation messages, accessibility labels/roles, RTL style mirroring | `MOBILE/__tests__/presentation/**` (per ADR-MO-002) |
| **L3 E2E** (smallest) | Maestro CLI (YAML) on Android emulator | Critical journeys J1–J8 (§5), airplane mode, kill/restart | `QA/e2e/maestro/**` |
| **L4 Manual / exploratory** | Checklists in `QA/cases/*.md` | Camera intent with the emulator virtual scene, TalkBack on emulator, 200% font, low storage, share-in from Files, native-speaker string review (physical-device items are residuals, §6.1) | Reports in `QA/reports/` |

Rule: a bug found at L3/L4 that is caused by domain logic gets a regression test at **L1** before it is closed.

## 3. Cadence: what runs when

| Trigger | Runs | Time budget | Blocks merge? |
|---|---|---|---|
| **Every PR** touching `MOBILE/**` (existing `mobile` CI job) | lint, `tsc --noEmit`, all Jest (L1, L1b, L1c at **default 100 runs/property**, L2 Node part, L2b) | ≤ 10 min | Yes |
| **Every PR** (all) | gitleaks (existing) | — | Yes |
| **Nightly** on `main` (new workflow, OPS) | Jest with property runs = **10,000** and a random seed (seed is printed, and a failure saves the seed and counterexample); Maestro **P0 suite** on an API 36 emulator; debug APK build | ≤ 45 min | Opens an S-graded bug |
| **Push to `main`** with mobile changes | Existing Android debug build. Maestro P0 is added here once it is stable for 5 nights in a row with no flakes | ≤ 45 min | Yes, once added |
| **Release candidate (G5 / G6)** | Full Maestro suite (P0 + P1) on every matrix row in §6, the manual checklists (§7), the privacy checks (§8), a performance run (NFR-001/002/004) on the reference device, and the Play pre-launch report | 1–2 days | Gate verdict |

Flaky test policy: a flaky E2E test is quarantined (tagged `flaky`, kept out of the gate) within 24 h, and an S3 bug is filed. **A flaky Jest financial test is never quarantined.** It is treated as a non-determinism bug (S1), because PRD §6.1 requires determinism.

CI minutes: emulator jobs are heavy. If the repo is private, the GitHub Free plan's included minutes are limited, so Maestro runs nightly and not per PR. OPS-001 owns the budget.

## 4. Financial invariant approach

### 4.1 Golden vectors (exact, human-checked)
- Every scenario in PRD §13.3 and every numeric example in the stories becomes a vector with **exact expected minor units per participant**. Each vector is traced to a PRD or story ID.
- Edge vectors include: zero, one, and three-decimal currencies; amounts of 1 minor unit across N participants; zero-price items; 100% discount; a single participant; ties in fractional remainders; and amounts near the maximum allowed value.
- Vectors are versioned with `calculation_version`. A change to an expected value requires a new calculation_version and a DECISION_LOG entry. Silently editing a vector is a review blocker.

### 4.2 Property-based (random, machine-checked)
Library: **fast-check**, used directly inside Jest (`fc.assert(fc.property(...))`). No Jest plugin is needed. Pin it exactly, for example `"fast-check": "4.10.2"` (published 2026-09-19; the newer 4.10.3 is less than 2 weeks old). Node ≥ 12.17. It has one dependency (`pure-rand`). Adding it is a dev dependency in `MOBILE/`, so **MO decides it through a Mobile ADR** (handoff in the cycle report). QA does not install it.

Invariants (each one is a separate property; I1–I8b also apply on every app save path through MO-040):

| ID | Invariant | Source |
|---|---|---|
| I1 | For every bill: Σ participant_obligation_minor = grand_total_minor | PRD §6.6, AC-005 |
| I2 | For every item: Σ item_share_minor = item_net_minor | PRD §6.6, AC-004 |
| I3 | For every allocated component (discount, tax, fee): Σ shares = component amount | PRD §6.5 |
| I4 | Every share is an integer and is never NaN. Shares are ≥ 0 unless the component is a discount or an explicit adjustment, which must be ≤ 0 | PRD §6.5, ST-SPL-02 |
| I5 | Determinism: the same input and calculation_version give byte-identical output across runs and after a JSON round-trip | PRD §6.1, AC-006 |
| I6 | Largest-remainder bound: \|share − ideal\| < 1 minor unit per allocation step, and units go to the largest fractions first with the documented tie-break | PRD §6.4 |
| I7 | Ineligible participants receive 0 for that component | PRD §6.5 |
| I8a | **Always (any item permutation):** the item subtotal, the grand total and every component amount are unchanged. Each participant's share of each item is the floor or the ceiling of their exact share, so each participant's item subtotal moves by at most 1 allocation unit per item where their exact share is fractional. Component shares may move with it, and Σ obligations = grand total (I1). The old I8 ("permuting items changes no obligation") is **withdrawn**: it is false under LR-POS-BAL-1 (MO's counter-example I8-CX: [4, 2, 1, 1] vs [4, 1, 2, 1] reversed). Item order is part of the bill input and is stored in the snapshot (I5) | MONEY_RULES R3-8, HO-0115 |
| I8b | **Exact:** if every item is split equally among the same participant set, every participant's item subtotal and obligation are identical for every item order (remainder units go round-robin by position) | MONEY_RULES R3-8, GV-16, BT-01 |
| I9 | Ledger: outstanding = obligation − Σ(valid payments − reversals). Status is unpaid if no payment, partial if 0 < paid < obligation, paid if paid = obligation, and OVERPAID if paid > obligation | PRD §6.6, AC-007, R4 |
| I10 | Ledger is append-only: a correction adds events, and the count of events never decreases | R4, ST-SET-02 |
| I11 | Report (R3): Σ "Me" expense over bills = Σ Me obligation. Receivables/payables never appear as expense. No total adds different currencies | R3, R6, CUR-007 |
| I12 | Parse/format round-trip: format(parse(s, locale, ccy)) = canonical s. Inputs with more fraction digits than the exponent are rejected and never rounded | ST-EXP-01 |
| I13 | Revision: editing a bill keeps the earlier snapshot unchanged, and the payments attached before the edit equal the payments after it | R5 |

Generators: currency exponent ∈ {0, 2, 3}; 1–20 participants; 1–50 items; amounts from 0 to a configured max (to be confirmed by MO-012; it must exercise products above 2^53 if the engine multiplies amount × weight); weights 1–1000; percentages in basis points; random eligibility subsets (non-empty); and random input order.

Failure handling: a counterexample is shrunk, added as a golden vector, and filed as an **S1** bug against MO.

### 4.3 Coverage target
`src/domain/**` (money, split, ledger, report): **100 % branch coverage** enforced by a Jest `coverageThreshold` once MO-012 lands. Everything else is not gated on a percentage.

## 5. Critical E2E journeys (Maestro, `QA/e2e/maestro/`)

| ID | Journey | Covers | Priority |
|---|---|---|---|
| J1 | Fresh install in airplane mode → onboarding (R8 notice ack, base currency) → add expense → Home | AC-001, ST-ONB-01/02 | P0 |
| J2 | Add expense → force-stop → relaunch → value identical | AC-008, NFR-007 | P0 |
| J3 | Manual bill, 3 participants, equal split of 100 → 34/33/33 shown → confirm | AC-004, AC-006, ST-SPL-02 | P0 |
| J4 | Bill with item discount, transaction discount, tax and fee → breakdown sums to grand total | AC-005, ST-SPL-03 | P0 |
| J5 | Record partial payment 50 of 150 → "partially paid", 100 outstanding → correct payment → audit trail | AC-007, ST-SET-01/02 | P0 |
| J6 | Pick receipt image (pushed fixture) → OCR draft → edit → bill | AC-002, AC-003 | P1 (Photo Picker automation to be confirmed in the first dry run) |
| J7 | Export CSV with a filter → file content check via `adb pull` | AC-009, ST-DAT-01 | P1 |
| J8 | Delete all data → back at onboarding | ST-DAT-03 | P1 |

Conventions: selectors use `testID`/`accessibilityLabel` (`id:` in Maestro), never visible text, so the same flows run in en, id and pseudo-locales. Each flow starts with `launchApp: { clearState: true }` unless it tests persistence. Airplane mode is set with `adb shell cmd connectivity airplane-mode enable` before the flow.

**Install (checked 2026-11-20 on docs.maestro.dev):** `curl -fsSL "https://get.maestro.mobile.dev" | bash`, with Java 17+ required. The install script honours `MAESTRO_VERSION`, so CI pins `MAESTRO_VERSION=2.12.0` (released 26 Oct, more than 2 weeks old; 2.12.1 is from 02 Nov). CI pattern: `ubuntu-latest` + enable KVM (udev rule) + `actions/setup-java` 17 + `reactivecircus/android-emulator-runner@v2` (`api-level: 36`, `target: google_apis`, `arch: x86_64`, `ram-size`, `disk-size`) → `adb install` debug APK → `maestro test QA/e2e/maestro --format junit`. JUnit output and screenshots are uploaded as artifacts. Maestro Cloud is not used (it costs money).

**Open:** official docs do not state Maestro's minimum Android API. Its support for API 24 is **unverified**. The first API 24 dry run will tell us. The fallback is a scripted `adb` smoke check plus a manual checklist.

## 6. Device / OS matrix (emulator only: DEC-T-107, HO-0123; earlier inputs HO-0007, HO-0014, R9, DEC-T-006)

**Owner decision DEC-T-107 (2026-11-20):** all device testing uses Android emulators on the build Mac (Apple silicon, arm64 system images, `google_apis`, no Play Store). The owner's phone is no longer used. The bundled ML Kit model does not need Play services, so `google_apis` images are enough. Every check is run with `adb -s emulator-<port>`.

| Row | Tier | AVD (port) | Image / hardware (from `config.ini` and the device) | Runs | Why |
|---|---|---|---|---|---|
| D1 | **Supported** | `lt-api37` (5554) | Android 17, API 37, `google_apis` arm64; 2 GB RAM; 1080 px @ 420 dpi (≈ 411 dp); heapgrowthlimit 192m → I3 bitmap budget 48 MiB | Nightly P0; full suite + manual at RC; reference row for intake/OCR evidence | Latest major |
| D2 | **Supported** | `lt-api36` (5556, shared with MO) | Android 16, API 36, `google_apis` arm64; 2 GB; 1080 px @ 420 dpi | Nightly P0 (primary CI row); full suite at RC | Second-latest major; equals targetSdk |
| D4 | **Low RAM** | `lt-api36-lowram` (5558) | API 36 arm64; `hw.ramSize=2048` (guest reports MemTotal ≈ 2.4 GiB); 1080 px @ 440 dpi (≈ 393 dp, **not** 360 dp); heapgrowthlimit 192m; `ro.config.low_ram` **unset**, so `isLowRamDevice()` = false | RC: P0 suite + I11 intake corpus + OCR peak memory (O1) + 50-item bill | OOM/LMK risk on budget phones |
| D5 | **Installable** | `lt-api24` (5560) | Android 7.0, API 24, `google_apis` arm64; 2 GB; heapgrowthlimit **48m** → I3 bitmap budget 12 MiB; bitmaps on the Java heap | RC: automated P0 smoke (J1–J5) + launch + DB open + intake corpus (BitmapFactory path) + OCR one fixture + export. No manual pass | minSdk floor (ADR-MO-001 tier 2) |
| D5b | **Installable** | `lt-api25` (5562, QA) | Android 7.1.1, API 25, `google_apis` arm64 (cloned from `lt-api24`'s config: 2 GB, 1080 px @ 420 dpi). Created 2026-11-23 for D-1 | RC: the API < 26 PDF path (`:pdf` probe) and launch + DB open. Otherwise D5 covers the 7.x floor | API 24–25 share the framework PdfRenderer bug (D-1) |
| ~~D3~~ | ~~Supported, physical~~ | — | **Removed by DEC-T-107.** Its checks move to D1 where an emulator can do them; the rest are residuals in §6.1 | — | — |

Start D4/D5: `~/Library/Android/sdk/emulator/emulator -avd <name> -port <p> -no-window -no-audio -no-boot-anim -no-snapshot-save &`. Stop them after the run. QA keeps 5554; MO may use 5556.

**Matrix gaps to close (QA, two-way):** (a) D4 is not a real "low-RAM" device for Android (`isLowRamDevice()` = false, ≈ 393 dp wide). The O1 fallback in REVIEW-ADR-MO-005 §2 branches on `isLowRamDevice()`, so one D4 run per RC must start with `-prop ro.config.low_ram=true` and a 360 dp skin (`hw.lcd.width=1080`, `hw.lcd.density=480`). (b) Emulator camera = the virtual scene or an injected image. Camera-intent coverage is the AC-003 manual path only.

D5 interpretation (unchanged from rev 1): the automated P0 suite on D5 **is** the smoke test. D5 failures are S2 at most unless they cause data loss or a wrong amount, which is always S1. Partial JPEG decode on API 24–27 is a recorded Low residual and not a blocker (REVIEW-image-caps §2.3, HO-0111).

### 6.1 Emulator residuals (PM decision before G5)

An emulator cannot prove these. Each one needs a PM decision before G5: **accept as a known residual** (logged in DECISION_LOG with an owner and a post-launch check), **or** get evidence another way (Firebase Test Lab on the Spark plan: owner gate, free quota; or the Play pre-launch report at G6, automatic and free once REL-005's internal track exists).

| # | Residual | What the emulator does instead | What stays unproven | Fallback evidence |
|---|---|---|---|---|
| R-E1 | **Physical camera** (ST-RCP-01, AC-002) | Camera intent opens `com.android.camera2` with the virtual scene; OCR of photos is tested with injected/pushed images | Real optics, focus, glare, motion blur, real 200 MP HEIC/JPEG from a Samsung camera (I11's "real 200 MP JPEG from D3"), OEM camera apps returning odd URIs | Pre-launch report (no camera content); Test Lab physical device (owner gate); post-launch crash/ANR vitals |
| R-E2 | **TalkBack on real hardware** (§7, UX-007) | TalkBack can be installed on a `google_apis` image only by sideloading; labels/roles are asserted at L2b and via `uiautomator dump` content-desc | Real speech output, gesture navigation, focus order with a real screen reader, OEM TalkBack versions | Accessibility Scanner on emulator; pre-launch report accessibility section; owner spot-check if they choose to |
| R-E3 | **Mid-range performance** (NFR-001/002/004) | Timings on an Apple-silicon arm64 emulator (e.g. OCR 0.1–0.9 s, decode 0.3–0.5 s at 200 MP on D1/D4, 2026-11-23) | The emulator is faster than a budget phone in CPU and slower in GPU. Cold start, jank, and OCR time on a real mid-range SoC are **not** represented | Test Lab physical run (owner gate) or accept with Android vitals monitoring post-launch (AN-xxx) |
| R-E4 | **Real device-to-device transfer and OEM backup** (PRV-01/02/03) | `bmgr backupnow` and the manifest/backup-rules check on the emulator | Google's D2D cable/Wi-Fi transfer and Samsung Smart Switch behaviour against our backup rules | **Accepted residual (owner, DEC-T-121, HO-0150).** Static manifest check + emulator local-transport simulation stay the gate; post-launch support playbook |
| R-E5 | **OEM share-in sources** (ST-RCP share-in) | Share from DocumentsUI/Files; `am start SEND` with a URI grant is refused on API 37 | Samsung Gallery, WhatsApp, etc. (different URI providers, `SIZE` columns, MIME types) | Pre-launch report robo crawl does not share-in; accept as residual |
| R-E6 | **Low-RAM OEM behaviour** | D4 (2 GB AVD) | Real LMK tuning, OEM memory managers and background killers | Accept with ANR/crash vitals |
| R-E7 | **Truly low storage on real flash** (§7 low storage) | Fill the emulator's `/data` with `fallocate` | Real eMMC slowness when the device is full | Accept |

## 7. Locales, accessibility and resilience (every user-facing story)

| Area | Matrix / check | How |
|---|---|---|
| Locales | **en** (en-US formats), **id** (id-ID: `12.500,50`, Monday week start, Asia/Jakarta), **pseudo-accented/expanded** (+40 % length) for truncation, **pseudo-RTL** (forced RTL layout) for mirroring | Maestro P0 runs in en and id. Pseudo locales are a manual screenshot pass at RC on D2. JS strings do not use Android resources, so Android's `en-XA`/`ar-XB` do not pseudo-translate them. MO-005 must provide a debug-only JS pseudo-locale and an RTL toggle (handoff) |
| Locale edge cases | Device language `in` (legacy Java code for Indonesian on old Android) → id; unsupported language (e.g. `fr`) → English (LOC-007); format locale ≠ UI language; timezone change after saving; date near midnight | L1 + manual |
| Font scale | 100 %, 130 %, **200 %** (`adb shell settings put system font_scale 2.0`) | Manual on P0 screens; no clipped amount, no overlapping buttons |
| Accessibility | TalkBack labels/roles/order on all P0 screens; amounts read with currency; touch targets ≥ 48 dp; contrast per TOKENS.md | L2b label assertions + `uiautomator dump` content-desc checks on D1 + Accessibility Scanner; real-hardware TalkBack is residual R-E2 (§6.1); UX-007 owns the review |
| Offline | Every P0 journey in airplane mode (NFR-005) | Maestro J1–J5 run with airplane mode on |
| Kill/restart | Force-stop after save; **kill during save** (fault injection) → all or nothing; reboot (`adb reboot`) | J2 + manual + MO debug hook (§9) |
| Permission denial | Camera denied once / "don't ask again" → image pick and manual entry still work | Manual + Maestro (`adb shell pm revoke`) |
| Low storage | Fill emulator storage (`fallocate` on /sdcard until < 50 MB) → save shows an error, no partial bill, no crash | Manual at RC |
| Process death | "Don't keep activities" developer option + backgrounding during a draft | Manual at RC |

## 8. Privacy and security checks

| Check | Method | Pass rule |
|---|---|---|
| No financial or contact data in logs | `adb logcat -d` captured during the full P0 suite, then grep for fixture amounts, participant names, merchant names, and OCR text | 0 matches (PRD §12.2) |
| No network egress of user data | Network inspection during J1–J8 (OPS-005 owns the method; QA repeats it at RC) | Only documented SDK traffic, if any |
| DB encrypted | Pull the DB from a debug build (`run-as`), then try to open it with plain `sqlite3` | "file is not a database" (OPS-005 evidence) |
| Auto Backup exclusion | `adb shell bmgr backupnow` + inspect, or check the manifest/backup rules | DB and key-dependent files excluded |
| Notifications | v1.0 has none | No `POST_NOTIFICATIONS` in the merged manifest |
| Crash/analytics payloads | No SDK in v1.0 (DEC-T-015) | Merged manifest and dependency tree contain no analytics/crash SDK |
| Exports | CSV injection: a participant/merchant named `=1+1` or `@SUM(A1)` | The cell is escaped (see review Q-DAT-2) |
| Share summary | Only the chosen bill | Text content check |

## 9. Testability requirements on MO (handoff)

1. Pure TS domain in `MOBILE/src/domain/**` with no RN imports, so Jest runs it in Node.
2. Stable `testID` on every interactive element and on every displayed amount (`amount.<context>.<participantIndex>`).
3. A debug-only fault-injection switch that kills the process between the DB writes of a bill confirm, to prove atomicity (ST-SPL-04). It must be stripped from release builds (OPS verifies).
4. A debug-only JS pseudo-locale and forced-RTL toggle (MO-005).
5. A documented rounding spec (tie-break key, rounding stages, percentage precision, max amount) in MO-012, so vectors can have exact expectations (see the review).
6. ADR approving `fast-check` as a dev dependency (and optionally `@testing-library/react-native`).

## 10. Defect severity

| Sev | Definition | Examples | Gate impact |
|---|---|---|---|
| **S1 Blocker** | Wrong money, data loss/corruption, privacy leak, security hole, crash on a P0 journey, non-determinism | Obligations do not sum to the total; expense lost after force-close; amounts in logcat; DB readable without the key | Blocks every gate. Cannot be risk-accepted |
| **S2 Critical** | A P0 or AC flow is broken with no reasonable workaround; crash on a P1 flow; accessibility blocker on a P0 screen; wrong data shown (not stored) | Cannot confirm a valid bill; TalkBack cannot reach Save; CSV missing currency column | Blocks G2/G3/G5. PM + owner may accept only with a DECISION_LOG entry |
| **S3 Major** | A feature works but is degraded, or a workaround exists; layout breaks at 200 % font or pseudo-RTL; untranslated id string | Clipped amount at 200 %; wrong week start | Max **5** open S3 at G5, each with a target train |
| **S4 Minor** | Cosmetic, copy polish | Alignment off by 2 dp | Not gating |

Bug report format (handoff to the owner): title, severity, story/PRD ID, build/commit, device row (§6), locale, steps, expected, actual, evidence (log/screenshot/test output), and reproducibility (x/y).

## 11. Gate criteria (QA verdict = PASS / FAIL)

**Common to every gate:** 0 open S1. 0 open S2 unless accepted by PM + owner in DECISION_LOG. 0 failing financial invariants (L1b/L1c) at 10,000 runs. Jest green on the gate commit. Evidence is a report in `QA/reports/<date>-<gate>.md` with the exact commands, environment, counts and real output. Anything I cannot run is marked **Blocked**, and a Blocked check means FAIL, not PASS.

| Gate | Additional criteria |
|---|---|
| **G2** Vertical slice offline (QA-003) | AC-001, AC-004, AC-005, AC-006, AC-007, AC-008 pass on D2 (en + id). J1–J5 green in airplane mode on 3 consecutive nightly runs. Kill-during-save fault injection: 20/20 all-or-nothing. Restart + reboot durability. Golden vectors for all of PRD §13.3 and the ST-SPL/SET examples pass. Domain coverage gate on. No financial data in logcat |
| **G3** Bill & merchant (QA-004) | AC-002, AC-003, AC-009 pass. The QA receipt set (≥ 30 synthetic receipts, en/id, §12) is processed offline. The OCR draft is always editable, the discrepancy rule (ST-RCP-03) holds on 100 % of the set, and manual fallback works on 100 %. The **accuracy threshold** is reported but not gating until PM sets it. CSV/JSON content checks pass, including scale, currency per row and manifest counts. Attachment delete leaves the ledger unchanged. OPS-005 network inspection shows no upload. G2 still passes (regression) |
| **G5** Release candidate (QA-005) | Full suite on D1, D2, D4, plus D5 smoke per §6. Every §6.1 emulator residual (R-E1 to R-E7) has a logged PM decision (accept, or other evidence). AC-001 to AC-009 pass. NFR-001/002/004 measured (PM accepts or blocks). NFR-005/006/007 pass. Accessibility: no S1/S2 from UX-007. Pseudo-RTL/expanded: no S2. Privacy checks §8 all pass. Open S3 ≤ 5. RC build = the AAB that will be uploaded (same commit) |
| **G6** (contribution) | Regression of the P0 suite on the exact uploaded build. Play pre-launch report has 0 crashes and 0 accessibility errors on P0 screens. QA signs the regression; Release owns the gate |

## 12. Test data policy

- **No real personal data.** Participant names come from a fixed fictitious list, including long names (40+ chars), Indonesian names, Latin with diacritics, Arabic script and emoji. Never use real contacts.
- **Receipts:** QA builds its own set (QA-004). Synthetic receipts are rendered from templates and printed/photographed, plus a few real receipts **only** from purchases by the team/owner, redacted *before* they enter the repo: no card numbers, names, loyalty IDs, personal phone numbers, or member/queue numbers tied to a person. Merchant name, address and phone are business data and are allowed. Each file has a manifest entry (source, redaction done by, date, expected values).
- No receipts scraped from the internet or shared by third parties.
- Fixtures live in `QA/fixtures/` (to be created with QA-004). Image EXIF/GPS is stripped before commit (`exiftool -all=`).
- Test exports and logs contain fixture data only, and are never sent outside the repo or CI artifacts. CI artifacts expire after 14 days.
- No production credentials and no Play/Firebase keys in QA scripts.

## 13. Traceability

Each case file in `QA/cases/` lists story ID → PRD/AC IDs → test IDs (Jest test name or Maestro flow file). PM's `TRACEABILITY.md` (PM-002) links to these test IDs as evidence.

## 14. Open items
- PM: confirm the D5 interpretation (§6) and answer the testability review [`reviews/PM-003-testability.md`](reviews/PM-003-testability.md).
- MO: fast-check ADR, the testability hooks in §9, and the rounding spec in MO-012.
- OPS: nightly workflow with an emulator job (§3, §5), artifact retention, and the CI minutes budget.
- ~~Owner: physical reference device (D3).~~ Closed by DEC-T-107 (emulator only). PM: decide the §6.1 residuals before G5.
- QA: verify Maestro on API 24 and Photo Picker automation in the first dry run (QA-003 prep).
