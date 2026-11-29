# Release Plan — Split Bill & Expense Tracker

**Task:** PM-001 · **Owner:** lt-product-manager · **Date:** 2026-11-20 · **Status:** Approved by owner (HUM-005, G0 passed, DEC-T-019). **Rev 2 (2026-11-20, cycle 2):** personal Play account (DEC-T-020), security review REVIEW-PM-001 applied (HO-0022, DEC-T-021), MO estimate and dated range (§7), money rules ([MONEY_RULES.md](MONEY_RULES.md)).

**Sources:** [PRD v1.1.2](../../PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md) (FR/NFR/AC/PD IDs), [Addendum v1.2](../../PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md) (SRC/LOC/CUR/IDN/MER/REL IDs), [Decision register](../../DELIVERY_ROADMAP_AND_DECISIONS.md) (DEC-*), [Baselines](../../RECOMMENDED_DECISION_BASELINES.md), [Wizard log](../../PRODUCT_WIZARD_DECISIONS.md), [MOBILE/BACKLOG](../../../MOBILE/BACKLOG.md), [BACKEND/BACKLOG](../../../BACKEND/BACKLOG.md).

---

## 1. Why we need a release train

- **Scope and time.** The PRD plus the addendum covers local finance, OCR, E2EE cloud with dual recovery, multi-device sync, Google sign-in, friends, assignment inbox, push, a global merchant directory with community moderation, a Gmail connector, voice calls, 9 locales and Android + iOS. Today the repository has a React Native 0.88 scaffold and no domain, persistence or backend code. PD-09 asks for all of it before **31 Dec 2026**, which is six weeks away. That cannot be done safely, and pretending otherwise would put money correctness and privacy at risk.
- **Play Store has fixed lead time.** lordtetsu is not a registered legal entity, so v1.0 ships on the owner's **personal** Play developer account (DEC-T-020). A new personal account must run a closed test with at least 12 opted-in testers for 14 days in a row before it can apply for production, and the developer's legal name and country are shown publicly. Moving to an organisation account later is an app transfer (RELEASE/TRACKS.md). Store review adds days. That time cannot be squeezed.
- **Decision.** Ship value early with the part of the product that needs **no account, no server and no network**. Add each risky dependency (crypto, backend, identity, social, community) in its own train behind its own gate. **No scope is dropped.** Every PRD/addendum item has a target train in §4 and §8. This changes PD-09, so it is an **owner gate (HUM-005)**.

§7 gives the sequence and a **date range** based on the lt-mobile-engineer estimate (REVIEW-PM-001-feasibility §4). It is a range with stated assumptions, not a commitment.

## 2. Train overview

| Train | Theme | Platform | Account / server | One-line value |
|---|---|---|---|---|
| **v1.0** | Local Ledger (MVP) | Android | None. Guest only, fully offline | Scan or type a bill, split it exactly, track who paid, track your own spending, export it |
| **v1.1** | Keep it safe | Android | Light: FX proxy only (no user data) | Encrypted backup/restore, FX conversion, groups, local merchant/branch, payment evidence |
| **v1.2** | Global reach | Android + iOS | Same as v1.1 | 7 more locales incl. Arabic RTL, iOS app, budgets and recurring |
| **v1.3** | Cloud account | Android + iOS | Google sign-in, E2EE vault, sync | Multi-device sync, E2EE cloud backup, dual recovery, guest merge, account deletion |
| **v1.4** | Social settle | Android + iOS | + friends, assignment, push | Mutual friends, assignment inbox with approval, generic push, invitations |
| **v1.5.x** | Community & connectors | Android + iOS | + catalog, Gmail, calling | Global merchant directory, Gmail import, voice calls. Each ships as its own 1.5.x once ready |
| P2 / later | Insights | — | — | Smart categorisation, insights (PRD §3 P2), MO-052 |

**Rule for slicing.** A train may start only after its required DEC-* items are closed (§5). A train may ship only when its exit criteria pass (§4). If an item is late, the train ships without it only after PM records a decision; the item moves to the next train. Nothing is silently dropped.

## 3. v1.0 product rules (decided here so v1.0 is buildable)

These rules make a guest-only v1.0 consistent with the later account/assignment design. All of them already follow the baselines.

| # | Rule | Source / reason |
|---|---|---|
| R1 | Every bill includes a local participant **"Me"** (the device owner) by default. The user can remove "Me" when they only organise the bill. | Needed to know which share is the user's own spending. Same as IDN-031: a personal expense = own share only. |
| R2 | **One payer per bill** in v1.0 (any participant, default "Me"). Every other participant owes their obligation to the payer. Multi-payer bills move to v1.1. | FR-041 needs "who pays whom". One payer keeps the ledger simple and correct. |
| R3 | **No double counting.** Expense reports count only "Me"'s share of a bill. When "Me" paid, the amounts others owe are receivables, not expenses. When someone else paid, "Me"'s share is still an expense with a payable. **A recorded settlement payment is neither income nor expense** (HO-0028): it only reduces a receivable or payable. A bill where Me is a participant shows one row in the transaction list with Me's share. A bill where Me is not a participant shows no expense row. | FR-037 ("no double counting of split share"), IDN-031. |
| R4 | A payment is an **append-only ledger event** in the bill currency. A correction is a reversal event plus a new event (FR-044 is pulled into v1.0). Paying more than the obligation is allowed only as **OVERPAID**, with no automatic credit or refund. | FR-040, FR-044, CUR-009, IDN-014, WIZ-13/22/23. Without reversal a user cannot fix a typo without breaking the audit trail. |
| R5 | Editing a confirmed bill creates a **new revision** with a calculation snapshot. Recorded payments stay attached to the participant and are re-applied to the new revision. Changed balances are shown before saving (PRD §6.5). A participant **removed** in a new revision keeps their recorded payments, gets obligation 0 and shows **OVERPAID** by the amount paid (HO-0028). Numeric rules: [MONEY_RULES.md](MONEY_RULES.md). | FR-028, WIZ-07/22, baseline §1. Single-user version of the later re-approval flow. |
| R6 | A transaction in a currency other than the base currency is saved with **CONVERSION_PENDING**. v1.0 never converts. Reports show totals **per currency** and never add different currencies together. | CUR-006/007/008/010, PD-02 (FX itself is v1.1). Correct by construction, no fabricated rate. |
| R7 | OCR, PDF and share-in output is always a **draft** that the user confirms. Merchant name, branch address and phone are editable text with source provenance. There are no merchant entities yet. | FR-013/014, SRC-005, MER-001, MER-004 (lite). Keeps the data model ready for MO-033. |
| R8 | Your records are **only on this device** (bills, receipts, amounts, names, notes). User copy: "Your bills, receipts and amounts stay on this phone." Never "nothing leaves the device" or "no internet" (DEC-T-021: ML Kit sends usage diagnostics to Google). Onboarding and Settings say so clearly, including that uninstalling, resetting or losing the phone deletes the data until backup exists (v1.1). Users can export CSV/JSON at any time and can delete all local data. | FR-002, baseline §6. Main v1.0 risk (see §6). |
| R9 | "Latest two major Android versions" (REL-002 / DEC-PLAT-01) is the **guaranteed QA matrix**, not the minSdk. minSdk stays at the project value (24) unless SQLCipher or ML Kit needs more (MO-002 confirms). | Setting minSdk to the two newest versions would exclude most users. Tested coverage is what the policy protects. |

## 4. Scope, exit criteria and risks per train

### v1.0 — Local Ledger (Android, guest, offline)

**In scope — requirements**

| Area | PRD / addendum IDs |
|---|---|
| Onboarding & prefs | FR-001, FR-002, FR-003 (language, format locale, timezone, base currency, week start), PD-01, CUR-002, AC-001 |
| Localization | LOC-001, LOC-002, LOC-003, LOC-004, LOC-005, LOC-007. LOC-006 limited to **English + Indonesian**. Layouts are RTL-ready and pass a pseudo-RTL check so v1.2 only adds content |
| Currency | CUR-001 (bundled ISO 4217 registry), CUR-003, CUR-004, CUR-005, CUR-007, CUR-009. CUR-006/008/010 via R6 (pending only) |
| Expense & income | FR-030, FR-031, FR-032, FR-033, FR-037 (basic: income, expense, net, by category, per currency, R3), AC-008 |
| Receipt intake | FR-010, FR-011 (keep only if MO-030 shows a benefit; otherwise PM decides), FR-012 (ML Kit on-device, **bundled Latin** model via a thin TurboModule, DEC-T-026; kept with disclosure, see "OCR engine decision" below), FR-013, FR-014, FR-015, FR-016, FR-017 (local only), SRC-001 (camera, device image, PDF, image shared from an email app), SRC-002 and SRC-007 (share/open-in part only), SRC-003, SRC-004, SRC-005, SRC-006, SRC-009, MER-001, MER-004 (lite, R7), AC-002, AC-003 |
| Split bill | FR-020, FR-021, FR-023, FR-024, FR-025, FR-026, FR-027, FR-028, PD-03, IDN-001, PRD §6 (largest remainder, deterministic tie-break), AC-004, AC-005, AC-006 |
| Settlement | FR-040, FR-041, FR-042, FR-044, FR-043 (outstanding balances only; suggestions in v1.1), PD-05, IDN-012, IDN-014, AC-007, R2/R4/R5 |
| Export & share | PRD §5.6 CSV with date range, JSON export with inclusion manifest (baseline §6/§8), plain-text bill summary through the OS share sheet (§5.6 "basic"), AC-009 |
| Local security | PRD §10.1: SQLCipher DB, key in Android Keystore, attachments in app-private storage `filesDir` with EXIF stripped (at-rest design: MO-010 ADR, recommended Tink AEAD; reviewed in OPS-005), no secrets or financial data in logs. **Biometric/PIN app lock (PRD §10.1) → v1.1** (residual risk T1b accepted below) |
| Data lifecycle | Delete one attachment (SRC-009, DEC-ATTACH-01 local part), delete all local data, R8 disclosure |
| NFR | NFR-001, 002, 003, 004, 005, 006, 007, 010, 011, 012 (measured). NFR-009 through Play Console Android vitals. NFR-008 does not apply |

**In scope — backlog:** MO-002, MO-003, MO-004, MO-005 (en/id), MO-010, MO-011, MO-012, MO-013, MO-014, MO-015, MO-016, MO-017 (CSV/JSON/text), MO-020 (local DB key only), MO-030, MO-031, MO-035 (local subset → new MO-037), MO-036 (camera only), MO-040, MO-041, MO-042 (local subset), MO-043. BE-001 (this plan), BE-003 (local threat model with OPS-002), BE-006 (new: sync-forward review of the local model). No backend runtime.

**Explicitly not in v1.0 (target train):** encrypted backup/restore and AC-012 (v1.1), app lock (v1.1), in-app theme override (v1.1; v1.0 follows the system theme), decimal quantity (v1.1), multi-file share-in (v1.1), FX conversion (v1.1), groups FR-022 (v1.1), expense attachments FR-034 (v1.1), payment evidence IDN-029/030 (v1.1), settlement suggestions FR-043 (v1.1), PDF/image share summary (v1.1), multi-payer bills (v1.1), voiding a bill with payments (v1.1), local merchant entities MER-003/005/006 (v1.1), 7 more locales (v1.2), iOS (v1.2), budgets/recurring FR-035/036 (v1.2), everything account/cloud/social/catalog/Gmail/call (v1.3+).

**Cut line (if MO estimates do not fit, cut in this order and move to v1.1):** 1) PDF intake SRC-004, 2) FR-011 preprocessing, 3) hybrid split method (keep equal/item/multi-share/percentage/fixed). The money engine, ledger, offline durability, exports and R8 disclosure are **never** cut.
**Partial cut 1a (D-1 fallback, P5-2):** if MO-056 has no QA pass on D5 when QA-004 starts G3, or DevOps-Sec rejects the fix, PDF intake is hidden on **API 24–25 only** (shared PDF → `receipt.error.unsupported`). The fix then ships in v1.0.x. API ≥ 26 keeps PDF. **Status (P7-2, [DECISIONS-cycle7](DECISIONS-cycle7.md)):** not used. D-1 closed by QA (cycle 6 §1) with a separate `:pdf` process; PDF stays on API 24–25. Reopen trigger in the D-1 row of the residual register.

**Exit criteria (G6 for v1.0)**
1. All v1.0 stories in [stories/](stories/) accepted by QA. AC-001 to AC-009 pass on the Android QA matrix (latest two majors + one minSdk-floor device + one low-RAM device).
2. NFR-006: zero invariant failures in property-based tests for split and ledger (PRD §6.6, §13.3). NFR-007: committed data survives force-close and reboot. NFR-005: every v1.0 flow works in airplane mode.
3. NFR-012 / AC-014 checked with network inspection (OPS-005): **no financial records, receipt images, OCR text, names or notes leave the device; the only egress is disclosed SDK diagnostics (ML Kit)**, and the Data safety form declares exactly that.
4. The SQLCipher DB file cannot be opened without the key (OPS-005 evidence). Without that evidence we do not claim "encrypted".
5. NFR-001/002/004 measured on the emulator matrix (DEC-T-107; there is no physical reference device). The G5 proxy rule is in R-E3 of the test-coverage register below. PM accepts or blocks any result outside target.
6. Accessibility review (TalkBack labels/roles/order, 200% font, contrast) has no blocking issues. Real-hardware TalkBack is residual R-E2 below. Indonesian critical strings reviewed by a native speaker (HUM-006, done: DEC-T-120).
7. No open critical/high security or privacy findings (G4-style review by lt-devops-security on the local scope).
8. Play: Data safety (declares ML Kit diagnostics + device IDs, HO-0023), content rating, target audience, financial features declaration and privacy policy (names "lordtetsu" and the individual developer, never a company, DEC-T-032) are done. **Closed test passed:** ≥12 testers opted in for ≥14 consecutive days, ≥2 updated builds shipped, feedback log kept (RELEASE/TRACKS.md T2), and production access granted. The pre-launch report shows no crash. Owner approves production (HUM-008).
9. Residual risks T1b, T2, T6, T12 and "no backup" are accepted by PM (below) and still match the shipped build. **The test-coverage residuals (R-E1 to R-E7, DEC-T-107, DEC-T-121) are listed in the G5 and G6 go/no-go summaries with the status of each mitigation** (register below, PM cycle 5 P5-1).

**Key risks**

| Risk | Impact | Mitigation |
|---|---|---|
| Data loss: no cloud and no backup in v1.0 | User loses records when the phone is lost or reset | R8 disclosure, CSV/JSON export always available, v1.1 backup first in line. `allowBackup=false` plus `dataExtractionRules` excluding **all** domains for cloud backup and device transfer. "DB present, key missing" offers a reset and never crashes (MO-037). OPS-005 verifies |
| SQLCipher / ML Kit compatibility with RN 0.88 new architecture | Rework of the persistence or OCR layer | MO-010 and MO-030 spikes in F1 before any feature work. Thin native adapters are allowed |
| OCR quality on Indonesian receipts | Wrong amounts | Review is mandatory (R7), totals are checked (FR-016), manual entry always works (AC-003). QA builds its own receipt set (QA-004) |
| Play lead time (14-day closed test, review time) | Adds weeks after G5 | Personal account decided (DEC-T-020). Closed test starts at the **first G2 build**, not G5, so the 14 days overlap F3/F5 (HO-0040) |
| **Closed-test recruitment** (personal account) | <12 testers opted in for 14 continuous days blocks production; restarts the clock | Owner recruits a target of 20 real users through a Google Group now (HUM-007). Ask 2 flows per week. RELEASE checks opt-in count within 48 h of D0. The G2 build must be stable enough that nobody uninstalls. Avoid starting D0 in the Lebaran travel week (≈ 2027-03-09) |
| Developer legal name is public (personal account) | Owner's privacy | Owner-accepted with DEC-T-020. Store and policy copy call lordtetsu the developer's brand, never "company", "PT" or "Inc." |
| Camera via system intent | A few OEM camera apps also save the photo to the gallery | MO-030 checks on the reference device. If it happens, add one line to the receipt microcopy |
| PD-09 conflict | Disagreement on scope | Resolved: HUM-005 approved |

**OCR engine decision (HO-0022 item 5): keep ML Kit with disclosure.** Options: (a) ML Kit bundled Latin + disclosure, (b) telemetry-free engine (Tesseract via tesseract4android), (c) no OCR in v1.0. (a) wins. It sends only usage metrics and device/app IDs, never images or text (vendor terms S2). It gives strong on-device accuracy for Latin-script (Indonesian/English) receipts, adds about 4 MB per ABI, and MO's custom module is already scoped (DEC-T-026). (b) needs a new spike (~2–3 days), is generally less accurate on photographed receipts without heavy preprocessing (industry experience, not measured by us), and adds 4–15 MB of model data. It would trade receipt correctness for an empty Data safety row. Correctness of amounts is the higher product value, and honest disclosure is policy-compliant. (c) removes the headline differentiator. **Revisit triggers:** OPS-005 sees egress beyond the S1 categories, a Play policy issue, or user feedback about the Data safety label during the closed test. Then MO-030 compares (b) as an ADR. iOS (v1.2) may use Apple Vision, which has no telemetry.

**Accepted residual risks for v1.0** (THREAT_MODEL §5; PM sign-off, re-checked at G5):

| Risk | Decision | Reason | Follow-up |
|---|---|---|---|
| T1b No app lock: an unlocked or stolen phone gives full access | **Accept for v1.0** | Phone lock is the boundary. R8 copy tells users that the phone's screen lock protects their data. App lock is a UI layer, not encryption (PRD §10.1) | Biometric/PIN app lock → **v1.1** |
| T2 Rooted / compromised device | **Accept** | No effective defence without a server; root detection is bypassable and causes false positives (DEC-T-023). Key is non-exportable | Revisit with Play Integrity in v1.3 |
| T6 Screenshots allowed, recents thumbnail hidden on API 33+ | **Accept** | Screenshots of a bill are a real sharing use case (DEC-T-022) | Optional "hide screen content" setting → v1.1 |
| T12 Repackaged APK outside Play | **Accept** | Play App Signing; no server or secret to protect in v1.0 | Play Integrity API in v1.3 |
| No backup: lost or reset phone = lost data | **Accept** (R8 product choice) | Export always available; disclosure at onboarding | Encrypted backup is v1.1's first item |

**Test-coverage residuals for v1.0** (emulator-only testing, DEC-T-107; real D2D transfer, DEC-T-121; source: QA TEST_STRATEGY §6.1; PM decision P5-1, cycle 5, [DECISIONS-cycle5.md](DECISIONS-cycle5.md)). Copy this table, with a status per row, into the G5 verdict (QA-005) and the G6 go/no-go summary.

"CT" = closed-test tasks on testers' real phones (SUPPORT/CLOSED_TEST_PLAYBOOK §3). Testers answer only yes/no and 1–5 questions. **We never ask testers for receipt photos, OCR text or exports.** "Vitals" = Play Console crashes and ANRs for the closed-track builds. With few testers Play may show no rate, so we read the individual crash and ANR reports.

| # | Residual | Decision | Mitigation / evidence (pass rule) | Checked at | Post-launch owner |
|---|---|---|---|---|---|
| R-E1 | Physical camera: optics, OEM camera apps, odd URIs, real 200 MP files (ST-RCP-01 AC1/AC6) | **Accept with mitigation** | (1) CT Task 2a: "Take a photo of a receipt with the **Camera** option". Pass: ≥ 8 testers report trying it, with 0 open S1/S2 from it. (2) 0 camera-path crashes in vitals. (3) Emulator: synthetic 200 MP fixtures pass on D1/D4/D5 (done 2026-11-23). (4) Optional HUM: the owner, as a tester, takes one 200 MP photo on their own phone. Whether this is needed for the I11 "real 200 MP" condition is DevOps-Sec's call | G5 (CT data), G6 (vitals) | AN-002 |
| R-E2 | TalkBack on real hardware (UX-007) | **Accept with mitigation** | Required: L2b label/role assertions + `uiautomator` content-desc on all P0 screens + Accessibility Scanner on emulator, with no S1/S2 (G5). Required at G6: pre-launch report has 0 accessibility errors on P0 screens. Optional: one TalkBack pass on an emulator, only if QA can install TalkBack from an official source | G5, G6 | UX-007, AN-002 |
| R-E3 | Mid-range performance (NFR-001 OCR, NFR-002 cold start; NFR-004 app size is measured from the AAB and is not a device residual) | **Accept with mitigation** | Proxy on emulator D4 (2 GB, release build): OCR p95 ≤ **0.75 s/page** on the QA-004 gate set (half the 1.5 s budget, because a budget phone's CPU is slower than the Apple-silicon emulator). Cold start p50/p95 is measured on D4 and reported. Real-device cold start comes from the Play pre-launch report (physical devices, free). If OCR is over the proxy but within 1.5 s, or the pre-launch cold start is > 1.0 s, PM asks the owner for one Firebase Test Lab run (HUM-017, free Spark quota) before G6 and then accepts or blocks. CT check-in question "Did scanning a receipt feel slow? 1 = very slow … 5 = fast". Pass: median ≥ 3, and 0 ANRs in vitals | G5 (proxy, CT), G6 (vitals, pre-launch) | AN-002 |
| R-E4 | Real device-to-device transfer and OEM backup (PRV-01/02/03) | **Accepted by the owner** (DEC-T-121, HUM-019) | Static review of `allowBackup`/`dataExtractionRules`/`fullBackupContent` is the gate (OPS-005 C3) + `bmgr`/local-transport simulation on the emulator. No tester task (we do not ask testers to move phones). The support playbook says: data does not move to a new phone, export first (matches "no backup" above) | G5 (C3 config) | AN-004 |
| R-E5 | OEM share-in sources (Samsung Gallery, WhatsApp, email apps) | **Accept with mitigation + one required check** | Required: JVM unit test of `copyBounded` with a provider that reports SIZE = 1024 and serves cap + 1 bytes → rejected at cap (HO-0167). CT Task 2b: "Share a receipt photo or PDF **from another app** (gallery, WhatsApp, email) into Split Bill". Pass: ≥ 5 testers report trying it, 0 open S1/S2 from it, 0 share-in crashes in vitals | G3 (JVM test), G5 (CT) | AN-002 |
| R-E6 | Low-RAM OEM behaviour (LMK, background killers) | **Accept with mitigation + one required check** | Required per RC: D4 run with `ro.config.low_ram=true` (TEST_STRATEGY §6), so the O1 `inSampleSize` branch runs; process-death checks (§7). Vitals: 0 ANRs on P0 flows | G5, G6 | AN-002 |
| R-E7 | Truly low storage on real flash | **Accept** | Saves are single transactions (all-or-nothing, PER-01/02); intake checks free space first (`NO_SPACE`); emulator `fallocate` test at RC | G5 | AN-002 |
| D-1 | API 24–25: system pdfium is unpatched; a failed PDF once crashed the next render | **Accept** (closed defect; availability Low, REVIEW-cycle5 §2.5; P7-2) | Separate `:pdf` process (MO-056); ST-RCP-02 AC3 re-run at every RC. **Reopen → hide PDF on API 24–25 as a v1.0.x hotfix** if: any native crash in `libpdfium` or the `:pdf` process on API 24–25 in closed-test/production vitals, an AC3 regression, or DevOps-Sec raises it above Low | G3, G5, G6 (vitals) | AN-002 |
| D-3 | op-sqlite turns on `load_extension` for every connection | **Accept** (Low security residual, REVIEW-cycle5 §2.3, THREAT_MODEL §5; P7-3) | Unreachable while all SQL is constant or bound: S1 `sqlSafety.test.ts` stays in PR CI and covers every SQL directory; PRV-25 reports the native capability as D-3. **Reopen** (patch or upstream fix before merge) if a feature builds SQL from user/file/network/OCR input, a SQL console or debug SQL entry reaches release, or op-sqlite is upgraded. Search, sort-by-column and import stories must cite this trigger in their ACs | every PR (S1), G5 | lt-devops-security |
| D-2 | API 24: truncated PNG/WebP/JPEG accepted as partial images | **Accept** (Low, security residual REVIEW-image-caps §2.3; DevOps-Sec owns the wording) | The user sees the partial image in review and can retake or enter items manually. No money or privacy impact | G5 | — |

If a pass rule fails, the residual is not silently accepted: QA logs a defect at its severity, and PM decides fix vs. v1.0.x with a DECISION_LOG entry.

**DEC-* that must close first:** DEC-PRD-01 (addendum disposition by train), DEC-PLAN-01 (this train plan, HUM-005), DEC-ARCH-01 (local DB/SQLCipher, MO-003/MO-010), DEC-CUR-01 (registry source and versioning; redenomination may follow in v1.1), DEC-LOC-01 (v1.0 = en + id; reviewer ownership for the rest by v1.2), DEC-PLAT-01 / DEC-GLOBAL-01 (Android matrix per R9; v1.0 countries = all Play countries, because there is no provider dependency and English is available), DEC-MER-02 (only the OCR "flag for review" threshold; no auto-resolution in v1.0), DEC-PAY-01 / DEC-PAY-02 (local edge cases, R4). Already decided and only implemented: DEC-ATTACH-01 (local part).

### v1.1 — Keep it safe (Android)

- **Scope:** PRD §10.3 manual encrypted backup/restore file with manifest/checksum and atomic restore (AC-012; crypto per DEC-SEC-01 part 1: passphrase KDF + AEAD, reused later for E2EE). FX: PD-02, PD-07, CUR-006, CUR-008 (resolve pending), §6.7 (MO-032, BE-032, small FX proxy if the provider needs an API key). FR-022 groups. FR-034 expense attachments. IDN-029/030 payment evidence (local). FR-043 settlement suggestions. PDF/image share summary (§5.6 P1, MO-051 part). Multi-payer bills. Local merchant/branch entities MER-002 (local part), MER-003, MER-004, MER-005, MER-006, MER-008 (local part) (MO-033 local). CUR-001 redenomination/retired codes. **Added in rev 2 (moved from v1.0, not dropped):** biometric/PIN app lock (PRD §10.1, T1b); optional "hide screen content" FLAG_SECURE setting (T6); in-app theme override Light/Dark/System (HO-0010); decimal quantity (MONEY_RULES M7); several shared images as one multi-page draft (ST-RCP-02). **Added cycle 3B:** void a confirmed bill that has payment events (v1.0 allows deleting only bills without payments, ST-SPL-04 AC5; payments are never hard-deleted, PRD §7.1).
- **Backlog:** MO-032, MO-033 (local), MO-051 (share), MO-017 (PDF); BE-002 (stack ADR, free tier, valid through v1.3), BE-004/005 (minimum for the FX proxy), BE-032, BE-040–042 (FX proxy scope).
- **FX date rule (BE-032 input):** the rate date is the transaction's stored local date, sent unchanged. Unpublished or future dates stay `CONVERSION_PENDING`. The table date actually used is stored and shown (MONEY_RULES R3-7).
- **Exit:** AC-012 restore drill on a clean device. Wrong passphrase is rejected without touching active data. FX snapshots are immutable and pending rows are never summed. The Data safety form is updated if FX calls leave the device. Crypto reviewed by lt-devops-security.
- **Risks:** crypto mistakes (independent review, no "E2EE" claim), FX licence and coverage, restore corrupting live data (staging + swap).
- **DEC first:** DEC-SEC-01 (backup part), DEC-FX-01, DEC-PAY-03, DEC-MER-02 (local matching threshold).

### v1.2 — Global reach (Android + iOS)

- **Scope:** LOC-006 rest: zh-Hans, zh-Hant, es-419, es-ES, ar (RTL), hi. MO-005 complete. iOS build of v1.0 + v1.1 scope (needs Apple Developer Program, owner gate). FR-035, FR-036 budgets and recurring (MO-050). MO-051 import (must accept JSON exports from every earlier schema version, starting with v1.0's; not promised publicly until built). REL-001 country/provider matrix. REL-002 iOS matrix.
- **Exit:** critical strings reviewed by native speakers per locale. RTL screens pass QA. iOS parity on AC-001–009 and AC-012. Store listings localised.
- **Risks:** translation reviewer capacity (owner may need to pay → HUM), iOS-specific SQLCipher/OCR (ML Kit on iOS, or Vision as an alternative via ADR), Apple fee.
- **DEC first:** DEC-LOC-01 (reviewers), DEC-GLOBAL-01, DEC-PLAT-01 (iOS).

### v1.3 — Cloud account

- **Scope:** FR-004, IDN-011, IDN-013, IDN-016, IDN-019, IDN-020, PD-06, PD-08, PD-10, App. B.2/B.3, PRD §8 sync, §10.2, §10.3 cloud backup, FR-017 cloud part, AC-010, AC-011, AC-013, AC-014 (with cloud), device list and revocation, guest-to-account merge (baseline §2).
- **Backlog:** MO-020 (full), MO-021, MO-022, MO-023, MO-035, MO-042 (full); BE-003 (full), BE-004, BE-005, BE-010, BE-011, BE-012, BE-013, BE-014, BE-020, BE-031, BE-040, BE-041, BE-042, BE-050, BE-051.
- **Exit:** G4 security review with no critical/high findings. Both recovery paths restore on a clean device. Idempotency and conflict tests pass. Account deletion works in-app **and** through a web link (Play requirement once accounts exist). The Data safety form is rewritten.
- **Risks:** E2EE/key sharing complexity (largest risk in the product), free-tier quotas, merge bugs.
- **Story ST-PPL-13-01 · Merge two people** (BE K2/K1, MONEY_RULES R3-4/R3-5, HO-0091; MO-021 sync model, BE-006 schema check). *As a user, I want to combine two People entries that are the same person, so that their balances show as one person.*
  - **AC1** **Given** Budi and "Budi (2)" never appear in the same bill revision, **when** I merge "Budi (2)" into Budi and confirm, **then** Settlements show one Budi per currency with the two balances added. Every earlier bill revision and payment still opens unchanged, and the stored person IDs are not rewritten (redirect `merged_into_person_id` plus tombstone).
  - **AC2** **Given** both people appear in the same bill revision, **when** I try to merge them, **then** the merge is refused with a reason, and nothing changes.
  - **AC3** **Given** a guest vault joins an account that already has a Me, **then** the incoming Me merges into the account's Me automatically, and the merge summary lists it. **Given** a same-normalised-name pair across the two vaults, **then** it shows only as a suggestion in the review queue and is never merged automatically.
  - **AC4** **Given** a merge is synced to a second device, **then** both devices show the same canonical person and the same balances. There is no unmerge in v1.3 (backlog). The confirm screen shows the combined balances before I confirm.
- **Rename conflicts:** person display names resolve per field (higher `rev`, then later `updated_at`, then device ID). Money facts never do (MONEY_RULES R3-6).
- **Participant cap (P7-1, PM-006):** v1.0–v1.2 cap a bill at 20 participants (local CHECK `position 0..19`). Re-decide before the v1.3 server schema freezes, using counted closed-test/support requests. The server validates the cap in the API from one constant and does not copy the CHECK into its schema before PM-006 closes.
- **DEC first:** DEC-AUTH-01, DEC-AUTH-02, DEC-SEC-01 (full), DEC-ACCOUNT-01, DEC-ACCOUNT-02, DEC-ATTACH-01 (sync/delete propagation).

### v1.4 — Social settle

- **Scope:** IDN-002 to IDN-010, IDN-015, IDN-017, IDN-018, IDN-021 to IDN-028, IDN-031 to IDN-036, PD-04.
- **Backlog:** MO-024, MO-025, MO-026, MO-036 (contacts, notifications); BE-021, BE-022, BE-023, BE-024.
- **Exit:** assignment state machine fully tested (idempotent, no duplicate obligations). Anti-enumeration tests pass. Push previews are generic. The contact picker never reads the whole address book.
- **Risks:** social/financial harm from wrong assignments, invitation abuse, notification privacy.
- **DEC first:** DEC-ASSIGN-01 to DEC-ASSIGN-10, DEC-FRIEND-01 to DEC-FRIEND-04, DEC-NOTIF-01.

### v1.5.x — Community & connectors (each ships independently)

- **1.5.a Global merchant directory:** MER-002 (global part), MER-007, MER-009 to MER-016; MO-033 (global), BE-033. **Launch condition:** enough active verified accounts for 10-vote quorums (MER-014) **and** a named support/moderation owner (baseline §8). DEC-MER-01, 03, 04, 05, 06.
- **1.5.b Gmail import:** SRC-008 and SRC-007 (Gmail part); DEC-EMAIL-01. A Gmail read scope is a Google **restricted scope**. It needs OAuth app verification and a recurring third-party security assessment, which costs money → owner gate before work starts.
- **1.5.c Voice calls:** IDN-037; MO-034, BE-030, [ADR-VOICE-CALLING-001](../../../BACKEND/decisions/ADR-VOICE-CALLING-001.md). TURN relay cost (owner gate). Play foreground-service/microphone declarations.

## 5. DEC-* closure map

| Must close before | DEC items |
|---|---|
| v1.0 (G0/F1) | DEC-PRD-01, DEC-PLAN-01, DEC-ARCH-01, DEC-CUR-01, DEC-LOC-01 (v1.0 part), DEC-PLAT-01 (Android), DEC-GLOBAL-01 (Android countries), DEC-MER-02 (flag threshold), DEC-PAY-01, DEC-PAY-02 |
| v1.1 | DEC-SEC-01 (backup crypto), DEC-FX-01, DEC-PAY-03, DEC-MER-02 (local matching) |
| v1.2 | DEC-LOC-01 (reviewers), DEC-GLOBAL-01 (full), DEC-PLAT-01 (iOS) |
| v1.3 | DEC-AUTH-01, DEC-AUTH-02, DEC-SEC-01 (full), DEC-ACCOUNT-01, DEC-ACCOUNT-02, DEC-ATTACH-01 (sync) |
| v1.4 | DEC-ASSIGN-01 to DEC-ASSIGN-10, DEC-FRIEND-01 to DEC-FRIEND-04, DEC-NOTIF-01 |
| v1.5.x | DEC-MER-01, DEC-MER-03, DEC-MER-04, DEC-MER-05, DEC-MER-06, DEC-EMAIL-01, voice ADR |

## 6. Google Play implications of the v1.0 scope

lt-release-manager owns the final answers. lt-devops-security confirms the privacy facts (OPS-005). Items marked *verify* depend on the Play/SDK documentation at submission time.

| Topic | v1.0 position |
|---|---|
| Account deletion policy | Does not apply. v1.0 has no account creation. It applies from v1.3 (in-app path + web link). We still provide "Delete all local data" |
| Data safety form | **Not "no data collected"** while ML Kit ships (security veto DEC-T-021). Declare: Collected → App info and performance (Diagnostics) and Device or other IDs; purpose Analytics; not shared; encrypted in transit; collection required (HO-0023). User financial data is not collected: it never leaves the device. ML Kit sends usage/diagnostic metrics to Google; receipt images and recognised text stay on the device. OPS-005 confirms the endpoints on a release build, and REL-003 declares exactly what is sent |
| Crash/analytics SDK | **None in v1.0.** Crashes and ANRs come from Play Console Android vitals, which needs no SDK and no declaration. Opt-in analytics (AN-001) waits for a train with a privacy-reviewed design |
| Permissions | **Target: no dangerous permission at all.** Camera via the system camera intent with no `CAMERA` in the merged manifest (HO-0028; MO-030 confirms). Fallback if MO-030 disproves it: `CAMERA` requested at point of use. Gallery uses the **Android Photo Picker** (no `READ_MEDIA_IMAGES`, which Play's photo/video policy restricts). PDF import and CSV/JSON export use the Storage Access Framework or share sheet (no storage permission). Receiving shared images/PDFs uses intent filters (no permission). **No** contacts, microphone, location or notification permission in v1.0. `INTERNET` **stays** (ML Kit needs it); it is not a runtime permission, and no copy may say the app never uses the internet |
| Target API | Must meet the then-current Play target API requirement for new apps (project already targets 36; *verify* at submission) |
| Android backup | `allowBackup=false` plus `dataExtractionRules` excluding every domain in `<cloud-backup>` and `<device-transfer>` (REVIEW-PM-001 row 8). State in R8 copy that nothing is backed up |
| Privacy policy | Required. Must name Google's processing of ML Kit metrics (vendor terms). Responsible party: "lordtetsu" as the brand of the individual developer (legal name, country; HUM-013), never a company (DEC-T-032). Hosted free on GitHub Pages of the `lordtetsu` org (HUM-011, REL-006) |
| Financial features declaration | Required for all apps. v1.0 records spending and IOUs only; it does not move money, lend or hold funds. Declare accordingly (*verify* the exact option) |
| Target audience & content | 13+ per the age policy. No ads (baseline §8), so "contains ads = no". IARC questionnaire |
| Store claims | Do not claim "E2EE", "cloud backup" or "bank-grade". "Encrypted on your device" only after evidence for exit criterion 4, and only for "records" unless attachments are also encrypted (REVIEW-PM-001 row 13). No "no data collected", "works without internet" or "nothing leaves your phone". Never call lordtetsu a company, PT or Inc. Say clearly that the app does not transfer money. **Public roadmap statements** (FAQ, listing, review replies; HO-0085): never a date, a version number, "soon" or "next update". Only items in this plan, worded "planned for a later update". Allowed today: backup and restore. Not allowed: import, cloud backup, sync, automatic backup, moving data between phones |
| Testing track | **Personal account (decided, DEC-T-020)** → closed test with ≥12 testers for 14 consecutive days, starting at the first G2 build (DEC-T-031). Organisation account is a future app transfer |
| App size | ML Kit bundled Latin model adds a few MB; check NFR-004 (≤45 MB) on the AAB download size |
| Countries | All Play countries. v1.0 has no provider or legal service dependency beyond the privacy policy. Listing in en + id |

## 7. Sequence and date range to v1.0

### 7.1 Sequence

1. **F0:** done. PM-001 → HUM-005 → G0 (DEC-T-019). Owner starts HUM-002 (personal Play account + ID verification, ~1–2 weeks) and the HUM-007 tester Google Group **now**, because those are the longest external lead times.
2. **F1:** MO-002, MO-003 → MO-010 + MO-030 spikes; MO-012 money domain (unblocked by [MONEY_RULES.md](MONEY_RULES.md)); MO-006 rename/signing; UX-001, UX-002, UX-006; OPS-001, OPS-002, **OPS-004 release pipeline** (must sign the G2 closed-test build); REL-001, REL-002; QA-001, QA-002 → **G1**. First internal-track AAB (T1).
3. **F2:** MO-011, MO-004, MO-005, MO-013, MO-014, MO-015, MO-016, MO-040; BE-006; QA-003 → **G2**. **The G2 build goes to the closed track (T2, HUM-007). The 14-day clock starts when the 12th tester opts in.**
4. **F3** (closed test running): MO-031, MO-017, MO-037; OPS-005; QA-004 → **G3**. Ship ≥1 updated closed build. In parallel: BE-002, BE-032 prepare v1.1.
5. **F4 is not on the v1.0 path.** Cloud & social are v1.3/v1.4.
6. **F5:** MO-041, MO-042 (local), UX-007, HUM-006, PM-004, QA-005 → **G5**. G5 RC is promoted to closed → **Apply for production** (TRACKS T3).
7. **F6:** REL-003, REL-004, REL-005, MO-043, HUM-008 → staged rollout 10/25/50/100 % → **G6**.
8. **F7:** AN-002.

### 7.2 Date range (estimate, not a commitment)

Inputs: lt-mobile-engineer estimate ≈ 80 ideal days (range 60–110), × 1.4 for review, handoff and bug loops ≈ 22 working weeks for one engineer (REVIEW-PM-001-feasibility §4). F1–F2 work up to G2 is ≈ 57 of the remaining ideal days, F3–F6 ≈ 21.5. Closed test plan and Play lead times from RELEASE/TRACKS.md §5.

| Milestone | Optimistic | **Likely** | Pessimistic |
|---|---|---|---|
| G2 build → closed test D0 | early Mar 2027 | **late Mar 2027** | mid May 2027 |
| 14-day closed test complete | mid Mar 2027 | **mid Apr 2027** | end May 2027 |
| G5 (RC passes regression) | early Apr 2027 | **mid May 2027** | early Jul 2027 |
| v1.0 in production at 10 % | mid Apr 2027 | **late May – mid Jun 2027** | late Jul 2027 |
| 100 % rollout | late Apr 2027 | **June 2027** | early Aug 2027 |

With the closed test starting at G2, it finishes about 4 weeks before G5 in the likely case. Production then costs only ≈ 2 weeks after G5 (production-access review ≤ 7 days, release review, then ≥ 48 h per rollout step). That is ~4 weeks better than starting the test at G5 (HO-0040).

**Assumptions** (each one moves the dates if it breaks):
- A1. One mobile engineer at MO's estimated pace, starting 2026-11-23. MO-030/MO-031 run serially. A second engineer would shorten F3 by ~2–3 weeks.
- A2. About 2 weeks of non-working time: year-end 2026 and Lebaran 2027 (≈ 9–10 Mar 2027 plus cuti bersama).
- A3. Owner gates on time: HUM-002 account verified by mid-Dec 2026; HUM-007 has ≥ 12 committed testers (target 20) before G2; HUM-012 reference device before F5; HUM-006 Indonesian review during F5. **HUM-007 has ~4 weeks of slack in the likely case** (the test must end before G5), and none in the optimistic case.
- A4. Play reviews take typical times (first closed release a few days; production access ≤ 7 days). New personal accounts can take longer, and Google can ask for more testing. That would add ≥ 2 weeks.
- A5. No scope added to v1.0. The cut line (PDF → FR-011 crop/rotate → hybrid split) saves ≈ 5 ideal days ≈ 1 calendar week, used only if F3 slips past the pessimistic G3.
- A6. QA, UX and DevOps are not the bottleneck. G2/G3/G5 bug loops are inside the 1.4 factor.

PM re-forecasts at every gate with actual velocity. A date goes to users only after G5.

## 8. Backlog coverage check (nothing dropped)

| Item | Train(s) |
|---|---|
| MO-001, BE-001 | F0 (this plan + PM-002) |
| MO-002, 003, 004, 010, 011, 012, 013, 014, 015, 030, 031, 040, 041, 043 | v1.0 |
| MO-005 | v1.0 (en/id, RTL-ready) · v1.2 (other locales) |
| MO-016 | v1.0 (ledger, reversal, balances) · v1.1 (suggestions, multi-payer) |
| MO-017 | v1.0 (CSV/JSON/text) · v1.1 (PDF) |
| MO-020 | v1.0 (DB key) · v1.3 (tokens, vault keys) |
| MO-021, 022, 023 | v1.3 |
| MO-024, 025, 026 | v1.4 |
| MO-032 | v1.1 |
| MO-033 | v1.1 (local) · v1.5.a (global) |
| MO-034 | v1.5.c |
| MO-035 | v1.0 (local delete, as MO-037) · v1.3 (account) |
| MO-036 | v1.0 (camera) · v1.4 (contacts, notifications) · v1.5.c (microphone) |
| MO-042 | v1.0 (local) · v1.3 (full) |
| MO-050 | v1.2 |
| MO-051 | v1.1 (share PDF/image) · v1.2 (import) |
| MO-052 | F7, after opt-in analytics design (≥ v1.3) |
| BE-002, 004, 005, 032 | v1.1 (FX proxy scope) · v1.3 (full) |
| BE-003 | v1.0 (local threat model) · v1.3 (full) |
| BE-010, 011, 012, 013, 014, 020, 031, 050, 051 | v1.3 |
| BE-021, 022, 023, 024 | v1.4 |
| BE-033 | v1.5.a |
| BE-030 | v1.5.c |
| BE-040, 041, 042 | each train with backend (v1.1 light, v1.3 full) |
| PRD P2 (smart categorisation, insights) | Later, not scheduled |

Requirement-level coverage (each FR/NFR/AC/SRC/LOC/CUR/IDN/MER/REL ID → train → story → evidence) is PM-002 `TRACEABILITY.md`.

## 9. Proposed board tasks for the v1.0 path (F2+, plus F0/F1 gaps)

IDs follow TASK_BOARD after DEC-T-018: **OPS-004 = release pipeline, OPS-005 = v1.0 privacy & egress review, UX-006 = microcopy, UX-007 = a11y/RTL review.**

Existing board tasks stay as they are. BE-002 and OPS-003 remain valid but **leave the v1.0 critical path** (first consumer is the v1.1 FX proxy). HUM-004 (Firebase/GCP project) is not needed for v1.0.

| ID | Title | Owner | Depends | Phase |
|---|---|---|---|---|
| HUM-005 | Approve release train and PD-09 scope/date change (this plan, §1–§4) | owner | PM-001 | F0 |
| MO-010 | Encrypted local persistence spike (SQLCipher + Keystore, RN 0.88) | lt-mobile-engineer | MO-003 | F1 |
| MO-030 | Receipt/OCR spike: ML Kit bundled, Photo Picker, PdfRenderer, share-in, size impact | lt-mobile-engineer | MO-003 | F1 |
| MO-012 | Money & currency domain (ISO 4217 registry, minor units, largest remainder) | lt-mobile-engineer | MO-003, PM-003 | F1 |
| UX-006 | v1.0 microcopy en/id: local-only disclosure (R8), OCR-is-a-draft, "app does not move money", empty/error/offline states | lt-ux-designer | UX-002 | F1 |
| QA-002 | Golden vectors + property-based invariant suite spec for split/ledger (PRD §6.6, §13.3, R1–R5) | lt-qa-engineer | PM-003, MO-012 | F1 |
| MO-011 | Domain model & repositories (sync-ready IDs, revisions, tombstones) | lt-mobile-engineer | MO-010 | F2 |
| BE-006 | Review the v1.0 local data model for v1.3 sync compatibility (no runtime) | lt-backend-engineer | MO-011 | F2 |
| MO-004 | Design system & navigation for v1.0 screens | lt-mobile-engineer | UX-001, UX-002 | F2 |
| MO-005 | i18n/a11y foundation: en + id, English fallback, pseudo-RTL check | lt-mobile-engineer | MO-004 | F2 |
| MO-013 | Guest onboarding & preferences (FR-001–003, PD-01, R8) | lt-mobile-engineer | MO-005, MO-010 | F2 |
| MO-014 | Expense/income slice + dashboard + search/filter + basic reports (R3, R6) | lt-mobile-engineer | MO-011, MO-012, MO-013 | F2 |
| MO-015 | Bill split, manual entry (all FR-023 methods, tax/discount/fees, snapshot, R1, R5) | lt-mobile-engineer | MO-012, MO-014 | F2 |
| MO-016 | Settlement ledger (R2, R4, balances, OVERPAID) | lt-mobile-engineer | MO-015 | F2 |
| MO-040 | Domain & persistence verification (invariants, kill/restart, migrations) | lt-mobile-engineer | MO-014, MO-015, MO-016, QA-002 | F2 |
| QA-003 | G2 acceptance run: AC-001, AC-004–AC-008, airplane mode, force-close | lt-qa-engineer | MO-040 | F2 |
| MO-031 | Unified receipt review flow (camera/image/PDF/share-in → draft → bill), attachment-only delete | lt-mobile-engineer | MO-030, MO-015 | F3 |
| MO-017 | CSV + JSON export (manifest), plain-text bill summary share | lt-mobile-engineer | MO-014, MO-016 | F3 |
| MO-037 | Settings & local data lifecycle: delete all data, Auto Backup exclusion, privacy/about links | lt-mobile-engineer | MO-013, OPS-005 | F3 |
| OPS-005 | v1.0 privacy & egress review: network inspection, ML Kit disclosure, SQLCipher proof, attachments at rest, log redaction → Data safety answers | lt-devops-security | MO-010, MO-030, OPS-002 | F3 |
| QA-004 | Own receipt test set (id/en, no third-party PII) + G3 acceptance AC-002, AC-003, AC-009 | lt-qa-engineer | MO-031, MO-017 | F3 |
| BE-032 | FX source comparison spike for v1.1 (licence, coverage, key handling, proxy need) | lt-backend-engineer | BE-002 | F3 |
| UX-007 | Accessibility + RTL-readiness review of v1.0 build (TalkBack, 200% font, contrast) | lt-ux-designer | MO-031, MO-017 | F5 |
| MO-041 | Android platform & UX verification on the QA matrix | lt-mobile-engineer | MO-031, MO-037 | F5 |
| MO-042 | Privacy/security release review, local scope | lt-mobile-engineer | OPS-005, MO-041 | F5 |
| OPS-004 | CI release pipeline: signed AAB, versionCode, CI secrets, Play App Signing upload key | lt-devops-security | OPS-001, REL-001, HUM-003 | F1–F2 (before the G2 closed build) |
| PM-004 | Store listing copy inputs (en/id), value proposition, countries | lt-product-manager | HUM-005 | F5 |
| HUM-006 | Native review of Indonesian critical strings (amounts, payments, delete, disclosure) | owner | UX-006, MO-005 | F5 |
| QA-005 | Release-candidate regression on the Android matrix + pre-launch report → G5 verdict | lt-qa-engineer | MO-041, MO-042, UX-007 | F5 |
| REL-003 | Play App content: Data safety, IARC, target audience 13+, financial features declaration, ads=no, privacy policy URL | lt-release-manager | OPS-005, REL-002, HUM-002 | F6 |
| REL-004 | Store listing en/id: screenshots, feature graphic, descriptions | lt-release-manager | PM-004, QA-005 | F6 |
| REL-005 | Internal → closed → production track execution, staged rollout, rollback plan | lt-release-manager | OPS-004, REL-003, HUM-002 | F6 |
| MO-043 | Store-ready release build (with REL-005) | lt-mobile-engineer | QA-005, OPS-004 | F6 |
| HUM-007 | Recruit ≥12 closed testers and keep them opted in for 14 days (personal account only) | owner | REL-005 | F6 |
| HUM-008 | Approve production rollout of v1.0 | owner | HUM-007 or REL-005, QA-005 | F6 |
| AN-002 | v1.0 launch monitoring & support: Play vitals review cadence, support email/FAQ, feedback triage (no in-app analytics) | lt-analytics-support | AN-001, REL-005 | F6 |
