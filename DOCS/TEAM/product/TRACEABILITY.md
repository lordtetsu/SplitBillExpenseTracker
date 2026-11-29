# Traceability — PRD → story → task → acceptance → evidence

**Task:** PM-002 · **Owner:** lt-product-manager · **Date:** 2026-11-20 · **Status:** v1.0 slice complete. Trains v1.1+ are traced at train level, and each gets story-level rows when its stories are written.
**Sources:** [PRD v1.1.2](../../PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md), [Addendum v1.2](../../PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md), [RELEASE_PLAN](RELEASE_PLAN.md), [stories](stories/v1.0_stories.md), [MONEY_RULES](MONEY_RULES.md), [QA cases](../../../QA/cases/money-split.md).

The evidence column says **what will prove it**. Evidence becomes a path or a test run when QA passes the gate. "Planned" means nothing is proven yet.

## 1. v1.0 requirements

| PRD / addendum ID | Story | UX flow (UX-002) | Tasks | Acceptance / tests | Evidence (gate) |
|---|---|---|---|---|---|
| FR-001, FR-002, AC-001, R8 | ST-ONB-01 | Onboarding | MO-013, UX-006 | ST-ONB-01 AC1–3; QA-006 Maestro J1 | Planned (G2) |
| FR-003, PD-01, CUR-002, LOC-001/003/004/007 | ST-ONB-02 | Onboarding, Settings | MO-013, MO-005, MO-012 | ST-ONB-02 AC1–5 | Planned (G2) |
| LOC-002, LOC-005, LOC-006 (en+id) | DoD-2, all | All | MO-005, HUM-006, UX-007 | Pseudo-RTL check, native review | Planned (G5) |
| CUR-001, CUR-003/004/005, DEC-CUR-01 | ST-EXP-01 AC5, DoD-5 | Add transaction | MO-012 | PF-01…PF-09; MONEY_RULES B1 | Planned (G1/G2) |
| CUR-006/007/008/010 (pending only, R6) | ST-EXP-04 AC4, ST-ONB-02 AC5 | Reports | MO-014 | GV-23 | Planned (G2) |
| CUR-009, DEC-PAY-02 | ST-SET-01 AC3 | Payment | MO-016 | ST-SET-01 AC3 | Planned (G2) |
| FR-030, FR-031, FR-032, AC-008, NFR-007 | ST-EXP-01, ST-EXP-02 | Add/edit transaction, Categories | MO-014, MO-011, MO-010 | ST-EXP-01 AC1–4; force-close and reboot | Planned (G2) |
| FR-033 | ST-EXP-03 | List/filter | MO-014 | ST-EXP-03 AC1–2; MONEY_RULES B8 | Planned (G2) |
| FR-037, IDN-031 (R3) | ST-EXP-04 | Home/Reports | MO-014 | GV-21, GV-22, ST-EXP-04 AC5–6 | Planned (G2) |
| FR-020, FR-021, PD-03, IDN-001 (R1, R2) | ST-SPL-01 | Split: participants | MO-015, MO-011 | ST-SPL-01 AC1–3; VC-07, VC-08 | Planned (G2) |
| FR-023, FR-024, AC-004, AC-006, PRD §6.3–6.4 | ST-SPL-02 | Split: allocation | MO-012, MO-015, QA-002 | GV-01…GV-13, GV-16, AC8–AC9; VC-01…VC-03 | Planned (G2) |
| FR-025, FR-026, FR-027, AC-005 | ST-SPL-03 | Split: charges | MO-015 | GV-04, GV-05, GV-14; MONEY_RULES B3–B6 | Planned (G2) |
| FR-028, PRD §6.5 (R5), FR-030 (bill delete), PRD §7.1 | ST-SPL-04 | Bill detail/edit/delete | MO-015, MO-011 | VC-09, GV-20, AC4, AC5 (delete only without payments) | Planned (G2) |
| PRD §6.6, NFR-006 | ST-SPL-02 AC10 | — | QA-002, MO-040, OPS-006 | Property suite I1–I13 (100/PR, 10k nightly) | Planned (G2) |
| FR-040, FR-041, FR-042, AC-007, IDN-012, IDN-014, DEC-PAY-01 | ST-SET-01 | Payment | MO-016 | GV-06, GV-17, GV-18, VC-06 | Planned (G2) |
| FR-044 (R4) | ST-SET-02 | Payment history | MO-016 | GV-19, ST-SET-02 AC2 | Planned (G2) |
| FR-043 (balances), PD-05 | ST-SET-03 | Settlements | MO-016 | ST-SET-03 AC1 | Planned (G2) |
| FR-010, FR-015, SRC-001, SRC-006, MO-036 (camera) | ST-RCP-01 | Scan receipt | MO-030, MO-031 | ST-RCP-01 AC1–3, AC5, AC6 (200 MP working copy, EXIF stripped); T4 fuzz corpus | Planned (G3) |
| FR-011 (cut-line 2) | ST-RCP-01 AC4 | Crop/rotate | MO-030, MO-031 | Fixture R-CROP | Planned (G3) or v1.1 |
| SRC-002/007 (share), SRC-003, SRC-004 (cut-line 1) | ST-RCP-02 | Share-in, PDF pages | MO-030, MO-031 | ST-RCP-02 AC1–2; T5 tests | Planned (G3) |
| FR-012, FR-013, FR-014, FR-016, SRC-005, MER-001, MER-004 lite, AC-002, AC-003 (R7) | ST-RCP-03 | OCR review | MO-031, QA-004, PM-005 | QA-004 synthetic gate set, X = 85 % (clean ≥ 95, degraded ≥ 70; P5-5), NFR-001 proxy p95 ≤ 0.75 s on D4 (R-E3) | Planned (G3) |
| FR-017 (local), SRC-009, DEC-ATTACH-01 (local) | ST-RCP-04 | Bill detail | MO-031 | ST-RCP-04 AC1–2 | Planned (G3) |
| PRD §5.6 export, AC-009 | ST-DAT-01 | Export | MO-017 | ST-DAT-01 AC1–3; CSV injection test | Planned (G3) |
| PRD §5.6 basic share | ST-DAT-02 | Share summary | MO-017 | ST-DAT-02 AC1 | Planned (G3) |
| R8, PRD §10.1 delete, T3 | ST-DAT-03 | Settings | MO-037 | ST-DAT-03 AC1–2; `bmgr` and D2D test | Planned (G3/G5) |
| PRD §10.1 SQLCipher + Keystore | DoD, exit 4 | — | MO-010, MO-020 (local), OPS-005 | DB unreadable without key | Planned (G5) |
| NFR-012, AC-014 (local), DEC-T-021 | ST-RCP-03 AC5, exit 3 | — | OPS-005, MO-042, REL-003 | Release-build traffic capture | Planned (G5) |
| NFR-001/002/004 | Exit 5 | — | MO-041, QA-005, HUM-012 | Measured on reference device | Planned (G5) |
| NFR-003, NFR-010, NFR-011 | DoD-1, DoD-2 | All | UX-007, MO-041 | TalkBack, 200 % font, contrast | Planned (G5) |
| NFR-005 | All stories (offline) | — | QA-003 | Airplane-mode run | Planned (G2/G3) |
| NFR-009 | — | — | AN-002 | Play Android vitals | Planned (F7) |
| PRD §12.2 (no sensitive logs) | DoD-4 | — | MO-042, OPS-005 | Log inspection | Planned (G5) |
| REL-001/002 (Android matrix), DEC-PLAT-01 | Exit 1 | — | QA-001, QA-005 | D1, D2, D5 (API 24), low-RAM | Planned (G5) |
| Play policy (Data safety, privacy policy, closed test) | Exit 8 | — | REL-002/003/005/006, HUM-002/007/008/013 | Play Console state | Planned (G6) |

## 2. Moved out of v1.0 (not dropped)

| Item | Target train | Reason |
|---|---|---|
| PRD §10.1 biometric/PIN app lock | v1.1 | Residual risk T1b accepted for v1.0 |
| FLAG_SECURE option ("hide screen content") | v1.1 | T6 accepted (DEC-T-022) |
| In-app theme override | v1.1 | HO-0010; v1.0 follows the system |
| Decimal quantity (PRD §6.2) | v1.1 | MONEY_RULES M7 |
| Multi-file share-in draft | v1.1 | ST-RCP-02 AC1 |
| AC-012, FR-022, FR-034, FR-043 suggestions, IDN-029/030, MER-002–008 local, FX (PD-02/07, CUR-006/008) | v1.1 | RELEASE_PLAN §4 |
| LOC-006 other locales, iOS, FR-035/036 | v1.2 | RELEASE_PLAN §4 |
| Account, sync, E2EE, recovery (FR-004, IDN-011/013/016/019/020, AC-010/011/013) | v1.3 | RELEASE_PLAN §4 |
| Merge two people (BE K2), rename sync conflict (K3) | v1.3 | RELEASE_PLAN v1.3 ST-PPL-13-01; MONEY_RULES R3-5, R3-6 |
| Friends, assignment, push (IDN-002–010, 015, 017, 018, 021–028, 032–036) | v1.4 | RELEASE_PLAN §4 |
| Global merchant directory, Gmail, voice call | v1.5.a/b/c | RELEASE_PLAN §4 |

Requirement IDs not listed in either table are covered at train level in RELEASE_PLAN §4 and §8. When a train's stories are written, its rows move into §1.
