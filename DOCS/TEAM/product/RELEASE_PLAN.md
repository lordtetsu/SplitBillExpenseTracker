# Release Plan — Split Bill & Expense Tracker

**Task:** PM-001 · **Owner:** lt-product-manager · **Date:** 2026-11-20 · **Status:** Proposed, waiting for owner approval (HUM-005) and reviews from lt-mobile-engineer and lt-devops-security.

**Sources:** [PRD v1.1.2](../../PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md) (FR/NFR/AC/PD IDs), [Addendum v1.2](../../PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md) (SRC/LOC/CUR/IDN/MER/REL IDs), [Decision register](../../DELIVERY_ROADMAP_AND_DECISIONS.md) (DEC-*), [Baselines](../../RECOMMENDED_DECISION_BASELINES.md), [Wizard log](../../PRODUCT_WIZARD_DECISIONS.md), [MOBILE/BACKLOG](../../../MOBILE/BACKLOG.md), [BACKEND/BACKLOG](../../../BACKEND/BACKLOG.md).

---

## 1. Why we need a release train

- **Scope and time.** The PRD plus the addendum covers local finance, OCR, E2EE cloud with dual recovery, multi-device sync, Google sign-in, friends, assignment inbox, push, a global merchant directory with community moderation, a Gmail connector, voice calls, 9 locales and Android + iOS. Today the repository has a React Native 0.88 scaffold and no domain, persistence or backend code. PD-09 asks for all of it before **31 Dec 2026**, which is six weeks away. That cannot be done safely, and pretending otherwise would put money correctness and privacy at risk.
- **Play Store has fixed lead time.** A new personal Play developer account must run a closed test with at least 12 opted-in testers for 14 days in a row before it can apply for production. An organisation account needs a D-U-N-S number, which also takes weeks (HUM-001). Store review adds days. That time cannot be squeezed.
- **Decision.** Ship value early with the part of the product that needs **no account, no server and no network**. Add each risky dependency (crypto, backend, identity, social, community) in its own train behind its own gate. **No scope is dropped.** Every PRD/addendum item has a target train in §4 and §8. This changes PD-09, so it is an **owner gate (HUM-005)**.

No calendar dates are committed here. Dates come after lt-mobile-engineer estimates (HO to MO) and after the owner picks a Play account type (HUM-001). §7 gives the order and the fixed lead times.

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
| R3 | **No double counting.** Expense reports count only "Me"'s share of a bill. When "Me" paid, the amounts others owe are receivables, not expenses. When someone else paid, "Me"'s share is still an expense with a payable. | FR-037 ("no double counting of split share"), IDN-031. |
| R4 | A payment is an **append-only ledger event** in the bill currency. A correction is a reversal event plus a new event (FR-044 is pulled into v1.0). Paying more than the obligation is allowed only as **OVERPAID**, with no automatic credit or refund. | FR-040, FR-044, CUR-009, IDN-014, WIZ-13/22/23. Without reversal a user cannot fix a typo without breaking the audit trail. |
| R5 | Editing a confirmed bill creates a **new revision** with a calculation snapshot. Recorded payments stay attached to the participant and are re-applied to the new revision. Changed balances are shown before saving (PRD §6.5). | FR-028, WIZ-07/22, baseline §1. Single-user version of the later re-approval flow. |
| R6 | A transaction in a currency other than the base currency is saved with **CONVERSION_PENDING**. v1.0 never converts. Reports show totals **per currency** and never add different currencies together. | CUR-006/007/008/010, PD-02 (FX itself is v1.1). Correct by construction, no fabricated rate. |
| R7 | OCR, PDF and share-in output is always a **draft** that the user confirms. Merchant name, branch address and phone are editable text with source provenance. There are no merchant entities yet. | FR-013/014, SRC-005, MER-001, MER-004 (lite). Keeps the data model ready for MO-033. |
| R8 | Data is **only on this device**. Onboarding and Settings say so clearly, including that uninstalling, resetting or losing the phone deletes the data until backup exists (v1.1). Users can export CSV/JSON at any time and can delete all local data. | FR-002, baseline §6. Main v1.0 risk (see §6). |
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
| Receipt intake | FR-010, FR-011 (keep only if MO-030 shows a benefit; otherwise PM decides), FR-012 (ML Kit on-device, **bundled** model), FR-013, FR-014, FR-015, FR-016, FR-017 (local only), SRC-001 (camera, device image, PDF, image shared from an email app), SRC-002 and SRC-007 (share/open-in part only), SRC-003, SRC-004, SRC-005, SRC-006, SRC-009, MER-001, MER-004 (lite, R7), AC-002, AC-003 |
| Split bill | FR-020, FR-021, FR-023, FR-024, FR-025, FR-026, FR-027, FR-028, PD-03, IDN-001, PRD §6 (largest remainder, deterministic tie-break), AC-004, AC-005, AC-006 |
| Settlement | FR-040, FR-041, FR-042, FR-044, FR-043 (outstanding balances only; suggestions in v1.1), PD-05, IDN-012, IDN-014, AC-007, R2/R4/R5 |
| Export & share | PRD §5.6 CSV with date range, JSON export with inclusion manifest (baseline §6/§8), plain-text bill summary through the OS share sheet (§5.6 "basic"), AC-009 |
| Local security | PRD §10.1: SQLCipher DB, key in Android Keystore, attachments in app-private storage (at-rest design per OPS-004), no secrets or financial data in logs |
| Data lifecycle | Delete one attachment (SRC-009, DEC-ATTACH-01 local part), delete all local data, R8 disclosure |
| NFR | NFR-001, 002, 003, 004, 005, 006, 007, 010, 011, 012 (measured). NFR-009 through Play Console Android vitals. NFR-008 does not apply |

**In scope — backlog:** MO-002, MO-003, MO-004, MO-005 (en/id), MO-010, MO-011, MO-012, MO-013, MO-014, MO-015, MO-016, MO-017 (CSV/JSON/text), MO-020 (local DB key only), MO-030, MO-031, MO-035 (local subset → new MO-037), MO-036 (camera only), MO-040, MO-041, MO-042 (local subset), MO-043. BE-001 (this plan), BE-003 (local threat model with OPS-002), BE-006 (new: sync-forward review of the local model). No backend runtime.

**Explicitly not in v1.0 (target train):** encrypted backup/restore and AC-012 (v1.1), FX conversion (v1.1), groups FR-022 (v1.1), expense attachments FR-034 (v1.1), payment evidence IDN-029/030 (v1.1), settlement suggestions FR-043 (v1.1), PDF/image share summary (v1.1), multi-payer bills (v1.1), local merchant entities MER-003/005/006 (v1.1), 7 more locales (v1.2), iOS (v1.2), budgets/recurring FR-035/036 (v1.2), everything account/cloud/social/catalog/Gmail/call (v1.3+).

**Cut line (if MO estimates do not fit, cut in this order and move to v1.1):** 1) PDF intake SRC-004, 2) FR-011 preprocessing, 3) hybrid split method (keep equal/item/multi-share/percentage/fixed). The money engine, ledger, offline durability, exports and R8 disclosure are **never** cut.

**Exit criteria (G6 for v1.0)**
1. All v1.0 stories in [stories/](stories/) accepted by QA. AC-001 to AC-009 pass on the Android QA matrix (latest two majors + one minSdk-floor device + one low-RAM device).
2. NFR-006: zero invariant failures in property-based tests for split and ledger (PRD §6.6, §13.3). NFR-007: committed data survives force-close and reboot. NFR-005: every v1.0 flow works in airplane mode.
3. NFR-012 / AC-014 checked with network inspection: no user data leaves the device. Any SDK traffic (for example ML Kit) is documented in OPS-004 and reflected in the Data safety form.
4. The SQLCipher DB file cannot be opened without the key (OPS-004 evidence). Without that evidence we do not claim "encrypted".
5. NFR-001/002/004 measured on the reference device. PM accepts or blocks any result outside target.
6. Accessibility review (TalkBack, 200% font, contrast) has no blocking issues. Indonesian critical strings reviewed by a native speaker (HUM-006).
7. No open critical/high security or privacy findings (G4-style review by lt-devops-security on the local scope).
8. Play: Data safety, content rating, target audience, financial features declaration and privacy policy are done. Closed test is complete (12 testers × 14 days if personal account). The pre-launch report shows no crash. Owner approves production (HUM-008).

**Key risks**

| Risk | Impact | Mitigation |
|---|---|---|
| Data loss: no cloud and no backup in v1.0 | User loses records when the phone is lost or reset | R8 disclosure, CSV/JSON export always available, v1.1 backup first in line. Android Auto Backup excluded for the encrypted DB (the Keystore key is not backed up, so a restored DB would be unreadable). OPS-004 confirms |
| SQLCipher / ML Kit compatibility with RN 0.88 new architecture | Rework of the persistence or OCR layer | MO-010 and MO-030 spikes in F1 before any feature work. Thin native adapters are allowed |
| OCR quality on Indonesian receipts | Wrong amounts | Review is mandatory (R7), totals are checked (FR-016), manual entry always works (AC-003). QA builds its own receipt set (QA-004) |
| Play lead time (14-day closed test, review time) | v1.0 cannot hit 31 Dec | HUM-001 decided early. Closed test starts as soon as G5 passes. Date set after estimates |
| PD-09 conflict | Disagreement on scope | HUM-005 owner approval before G0 |

**DEC-* that must close first:** DEC-PRD-01 (addendum disposition by train), DEC-PLAN-01 (this train plan, HUM-005), DEC-ARCH-01 (local DB/SQLCipher, MO-003/MO-010), DEC-CUR-01 (registry source and versioning; redenomination may follow in v1.1), DEC-LOC-01 (v1.0 = en + id; reviewer ownership for the rest by v1.2), DEC-PLAT-01 / DEC-GLOBAL-01 (Android matrix per R9; v1.0 countries = all Play countries, because there is no provider dependency and English is available), DEC-MER-02 (only the OCR "flag for review" threshold; no auto-resolution in v1.0), DEC-PAY-01 / DEC-PAY-02 (local edge cases, R4). Already decided and only implemented: DEC-ATTACH-01 (local part).

### v1.1 — Keep it safe (Android)

- **Scope:** PRD §10.3 manual encrypted backup/restore file with manifest/checksum and atomic restore (AC-012; crypto per DEC-SEC-01 part 1: passphrase KDF + AEAD, reused later for E2EE). FX: PD-02, PD-07, CUR-006, CUR-008 (resolve pending), §6.7 (MO-032, BE-032, small FX proxy if the provider needs an API key). FR-022 groups. FR-034 expense attachments. IDN-029/030 payment evidence (local). FR-043 settlement suggestions. PDF/image share summary (§5.6 P1, MO-051 part). Multi-payer bills. Local merchant/branch entities MER-002 (local part), MER-003, MER-004, MER-005, MER-006, MER-008 (local part) (MO-033 local). CUR-001 redenomination/retired codes.
- **Backlog:** MO-032, MO-033 (local), MO-051 (share), MO-017 (PDF); BE-002 (stack ADR, free tier, valid through v1.3), BE-004/005 (minimum for the FX proxy), BE-032, BE-040–042 (FX proxy scope).
- **Exit:** AC-012 restore drill on a clean device. Wrong passphrase is rejected without touching active data. FX snapshots are immutable and pending rows are never summed. The Data safety form is updated if FX calls leave the device. Crypto reviewed by lt-devops-security.
- **Risks:** crypto mistakes (independent review, no "E2EE" claim), FX licence and coverage, restore corrupting live data (staging + swap).
- **DEC first:** DEC-SEC-01 (backup part), DEC-FX-01, DEC-PAY-03, DEC-MER-02 (local matching threshold).

### v1.2 — Global reach (Android + iOS)

- **Scope:** LOC-006 rest: zh-Hans, zh-Hant, es-419, es-ES, ar (RTL), hi. MO-005 complete. iOS build of v1.0 + v1.1 scope (needs Apple Developer Program, owner gate). FR-035, FR-036 budgets and recurring (MO-050). MO-051 import. REL-001 country/provider matrix. REL-002 iOS matrix.
- **Exit:** critical strings reviewed by native speakers per locale. RTL screens pass QA. iOS parity on AC-001–009 and AC-012. Store listings localised.
- **Risks:** translation reviewer capacity (owner may need to pay → HUM), iOS-specific SQLCipher/OCR (ML Kit on iOS, or Vision as an alternative via ADR), Apple fee.
- **DEC first:** DEC-LOC-01 (reviewers), DEC-GLOBAL-01, DEC-PLAT-01 (iOS).

### v1.3 — Cloud account

- **Scope:** FR-004, IDN-011, IDN-013, IDN-016, IDN-019, IDN-020, PD-06, PD-08, PD-10, App. B.2/B.3, PRD §8 sync, §10.2, §10.3 cloud backup, FR-017 cloud part, AC-010, AC-011, AC-013, AC-014 (with cloud), device list and revocation, guest-to-account merge (baseline §2).
- **Backlog:** MO-020 (full), MO-021, MO-022, MO-023, MO-035, MO-042 (full); BE-003 (full), BE-004, BE-005, BE-010, BE-011, BE-012, BE-013, BE-014, BE-020, BE-031, BE-040, BE-041, BE-042, BE-050, BE-051.
- **Exit:** G4 security review with no critical/high findings. Both recovery paths restore on a clean device. Idempotency and conflict tests pass. Account deletion works in-app **and** through a web link (Play requirement once accounts exist). The Data safety form is rewritten.
- **Risks:** E2EE/key sharing complexity (largest risk in the product), free-tier quotas, merge bugs.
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

lt-release-manager owns the final answers. lt-devops-security confirms the privacy facts (OPS-004). Items marked *verify* depend on the Play/SDK documentation at submission time.

| Topic | v1.0 position |
|---|---|
| Account deletion policy | Does not apply. v1.0 has no account creation. It applies from v1.3 (in-app path + web link). We still provide "Delete all local data" |
| Data safety form | Target answer: **no data collected, no data shared**, because data processed only on the device does not count as collected. *Verify:* ML Kit may send SDK diagnostics/usage data to Google. OPS-004 checks this on the network and in the ML Kit data-disclosure page, and Release declares whatever is actually sent |
| Crash/analytics SDK | **None in v1.0.** Crashes and ANRs come from Play Console Android vitals, which needs no SDK and no declaration. Opt-in analytics (AN-001) waits for a train with a privacy-reviewed design |
| Permissions | `CAMERA` only, requested at point of use. Gallery uses the **Android Photo Picker** (no `READ_MEDIA_IMAGES`, which Play's photo/video policy restricts). PDF import and CSV/JSON export use the Storage Access Framework or share sheet (no storage permission). Receiving shared images/PDFs uses intent filters (no permission). **No** contacts, microphone, location or notification permission in v1.0. `INTERNET` may stay in the manifest if a library needs it; it is not a runtime permission |
| Target API | Must meet the then-current Play target API requirement for new apps (project already targets 36; *verify* at submission) |
| Android backup | Exclude the encrypted DB and key-dependent files from Auto Backup and device transfer (key is in Keystore). State this in R8 copy |
| Privacy policy | Required for every Play app, even with no data collection. REL-002. Note: GitHub Pages from a private repo needs a paid plan → use a separate public site repo (owner gate HUM-003) or another free host |
| Financial features declaration | Required for all apps. v1.0 records spending and IOUs only; it does not move money, lend or hold funds. Declare accordingly (*verify* the exact option) |
| Target audience & content | 13+ per the age policy. No ads (baseline §8), so "contains ads = no". IARC questionnaire |
| Store claims | Do not claim "E2EE", "cloud backup" or "bank-grade". "Encrypted on your device" only after evidence for exit criterion 4. Say clearly that the app does not transfer money |
| Testing track | Personal account → closed test, 12+ testers, 14 consecutive days before production. Organisation account → no such rule, but D-U-N-S lead time. HUM-001 decides |
| App size | ML Kit bundled Latin model adds a few MB; check NFR-004 (≤45 MB) on the AAB download size |
| Countries | All Play countries. v1.0 has no provider or legal service dependency beyond the privacy policy. Listing in en + id |

## 7. Sequence to v1.0 (no dates until MO estimates)

1. **F0:** PM-001 (this) → HUM-005 owner approval → G0. In parallel: HUM-001/002 Play account (longest external lead time).
2. **F1:** MO-002, MO-003 → MO-010 + MO-030 spikes; MO-012 money domain; UX-001, UX-002, UX-003; OPS-001, OPS-002; REL-001, REL-002; QA-001, QA-002 → **G1**.
3. **F2:** MO-011, MO-004, MO-005, MO-013, MO-014, MO-015, MO-016, MO-040; BE-006; QA-003 → **G2**.
4. **F3:** MO-030 → MO-031, MO-017, MO-037; OPS-004; QA-004 → **G3**. In parallel: BE-002, BE-032 prepare v1.1.
5. **F4 is not on the v1.0 path.** Cloud & social move to v1.3/v1.4. Proposed: run F4 after v1.0 ships.
6. **F5:** MO-041, MO-042 (local), UX-004, HUM-006, OPS-005, PM-004, QA-005 → **G5**.
7. **F6:** REL-003, REL-004, REL-005, MO-043, HUM-007 (closed test, 14 days if personal), HUM-008 → **G6**.
8. **F7:** AN-002.

Fixed external lead time after G5: closed test 14 days (personal account) + production review (usually a few days, longer for new accounts).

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

Existing board tasks stay as they are. BE-002 and OPS-003 remain valid but **leave the v1.0 critical path** (first consumer is the v1.1 FX proxy). HUM-004 (Firebase/GCP project) is not needed for v1.0.

| ID | Title | Owner | Depends | Phase |
|---|---|---|---|---|
| HUM-005 | Approve release train and PD-09 scope/date change (this plan, §1–§4) | owner | PM-001 | F0 |
| MO-010 | Encrypted local persistence spike (SQLCipher + Keystore, RN 0.88) | lt-mobile-engineer | MO-003 | F1 |
| MO-030 | Receipt/OCR spike: ML Kit bundled, Photo Picker, PdfRenderer, share-in, size impact | lt-mobile-engineer | MO-003 | F1 |
| MO-012 | Money & currency domain (ISO 4217 registry, minor units, largest remainder) | lt-mobile-engineer | MO-003, PM-003 | F1 |
| UX-003 | v1.0 microcopy en/id: local-only disclosure (R8), OCR-is-a-draft, "app does not move money", empty/error/offline states | lt-ux-designer | UX-002 | F1 |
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
| MO-037 | Settings & local data lifecycle: delete all data, Auto Backup exclusion, privacy/about links | lt-mobile-engineer | MO-013, OPS-004 | F3 |
| OPS-004 | v1.0 privacy & egress review: network inspection, ML Kit disclosure, SQLCipher proof, attachments at rest, log redaction → Data safety answers | lt-devops-security | MO-010, MO-030, OPS-002 | F3 |
| QA-004 | Own receipt test set (id/en, no third-party PII) + G3 acceptance AC-002, AC-003, AC-009 | lt-qa-engineer | MO-031, MO-017 | F3 |
| BE-032 | FX source comparison spike for v1.1 (licence, coverage, key handling, proxy need) | lt-backend-engineer | BE-002 | F3 |
| UX-004 | Accessibility + RTL-readiness review of v1.0 build (TalkBack, 200% font, contrast) | lt-ux-designer | MO-031, MO-017 | F5 |
| MO-041 | Android platform & UX verification on the QA matrix | lt-mobile-engineer | MO-031, MO-037 | F5 |
| MO-042 | Privacy/security release review, local scope | lt-mobile-engineer | OPS-004, MO-041 | F5 |
| OPS-005 | CI release pipeline: signed AAB, versionCode, CI secrets, Play App Signing upload key | lt-devops-security | OPS-001, REL-001 | F5 |
| PM-004 | Store listing copy inputs (en/id), value proposition, countries | lt-product-manager | HUM-005 | F5 |
| HUM-006 | Native review of Indonesian critical strings (amounts, payments, delete, disclosure) | owner | UX-003, MO-005 | F5 |
| QA-005 | Release-candidate regression on the Android matrix + pre-launch report → G5 verdict | lt-qa-engineer | MO-041, MO-042, UX-004 | F5 |
| REL-003 | Play App content: Data safety, IARC, target audience 13+, financial features declaration, ads=no, privacy policy URL | lt-release-manager | OPS-004, REL-002, HUM-002 | F6 |
| REL-004 | Store listing en/id: screenshots, feature graphic, descriptions | lt-release-manager | PM-004, QA-005 | F6 |
| REL-005 | Internal → closed → production track execution, staged rollout, rollback plan | lt-release-manager | OPS-005, REL-003, HUM-002 | F6 |
| MO-043 | Store-ready release build (with REL-005) | lt-mobile-engineer | QA-005, OPS-005 | F6 |
| HUM-007 | Recruit ≥12 closed testers and keep them opted in for 14 days (personal account only) | owner | REL-005 | F6 |
| HUM-008 | Approve production rollout of v1.0 | owner | HUM-007 or REL-005, QA-005 | F6 |
| AN-002 | v1.0 launch monitoring & support: Play vitals review cadence, support email/FAQ, feedback triage (no in-app analytics) | lt-analytics-support | AN-001, REL-005 | F6 |
