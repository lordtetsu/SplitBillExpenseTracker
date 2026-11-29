# PM decisions — cycle 7, wave C (2026-11-29)

Owner: lt-product-manager. These decisions answer HO-0175, HO-0180, HO-0195 and HO-0203, and set the G2 order. The orchestrator gives them DEC-T numbers. Labels P7-1 to P7-5 are local to this file. The binding text is in the linked documents. This file is the summary.

| Label | Decision | Class | Where it is written |
|---|---|---|---|
| P7-1 | `MAX_PARTICIPANTS = 20` is the product cap for **v1.0 to v1.2** (local schema, CHECK `position 0..19` stays). It is **not** declared permanent. It is re-decided once, before the v1.3 server schema freezes (new PM-006). A later raise is a planned migration (table rebuild) with BE review | one-way (financial schema constraint), reviewed by BE (raiser of HO-0175) | [stories ST-SPL-01 AC1](stories/v1.0_stories.md#st-spl-01--create-a-bill-manually-with-local-participants), [RELEASE_PLAN v1.3](RELEASE_PLAN.md#v13--cloud-account) |
| P7-2 | D-1 closed (QA cycle 6 §1, ST-RCP-02 AC3 Pass on API 24/25/37, mechanism = separate `:pdf` process). **PDF intake stays on API 24–25.** Fallback 1a is not used. Reopen trigger defined | one-way (scope per API level) | RELEASE_PLAN cut line 1a + residual register (D-1), [stories ST-RCP-02 AC3](stories/v1.0_stories.md#st-rcp-02--pdf-and-shared-files) |
| P7-3 | D-3 (op-sqlite enables `load_extension` on every connection) accepted as a **Low security residual** for v1.0, on DevOps-Sec's conditions (REVIEW-cycle5 §2.3) | one-way (accepted residual) | RELEASE_PLAN residual register (D-3) |
| P7-4 | Tab labels: en `nav.tab.transactions` = **"History"**, `nav.tab.settlements` = **"Settle up"** accepted. Screen titles stay "Transactions" / "Settlements" | two-way (wording) | DESIGN/specs/MICROCOPY.md (UX already holds it) |
| P7-5 | G2 order and MO-040 v1.0 scope (below). MO-076 (D-QA-C7-01, focus on first invalid field) and MO-077 (m007) are **in G2 scope**; JSON-export comparisons move to G3 | two-way (order) / one-way only for the G2 bar | this file §P7-5 |

## P7-1 · MAX_PARTICIPANTS (HO-0175)

**Options:** (a) declare 20 permanent for the life of the schema; (b) raise it now (for example 50) while there is no user data, so the CHECK never needs a rebuild; (c) keep 20 for the local-only trains and re-decide once before the v1.3 server schema freezes (chosen).

**Why (c):**
- 20 came from our own story (ST-SPL-01 AC1, A12), not from the PRD. The PRD sets no limit. We have no evidence yet about bill size. Restaurant and trip bills fit in 20. Office events, arisan and weddings may not. The closed test and support will give that evidence.
- (b) costs UI and QA work now (item allocation across 50 rows, a11y, performance on D4) for a need we have not seen. It also does not remove the decision, it only moves the number.
- (a) would lock a guess into the v1.3 server schema, where a change is far more expensive than a local SQLite table rebuild.
- A local table rebuild is a standard, tested migration pattern (m002 already did one inside a transaction). It is costly but safe, so 20 is a two-way door locally and a one-way door only once the server copies it.

**What this means for engineers:**
- Mobile: keep the CHECK and the constant as they are. Do not add configurability.
- Backend (v1.3): do not copy `position BETWEEN 0 AND 19` into the server schema as a DB constraint before PM-006 closes. Validate the cap in the API layer from one constant, so a raise does not need a server table rebuild.
- Support/Analytics: tag any closed-test or support request about "more than 20 people" (count only, no content). That is the PM-006 input.

## P7-2 · D-1 PDF on API 24–25 (HO-0203, HO-0180 part 2)

**Options:** (a) keep PDF on API 24–25 because the agreed pass rule passed (chosen); (b) hide PDF on API 24–25 anyway, as DevOps-Sec's first preference, to remove an unpatched pdfium surface; (c) hide PDF on all API < 26 plus image formats.

**Why (a):**
- The pass rule was fixed before the result (HO-0170, P5-2). QA cycle 6 §1 shows it passed on API 24, 25 and 37 at `470212d`, with a negative control that reproduced the crash without the `:pdf` process. Changing the bar after a pass would be moving the goalposts.
- MO's mechanism is the **separate `:pdf` process**, which DevOps-Sec rated "acceptable" (REVIEW-cycle5 §2.5 option 2) because it contains both the crash and a parser exploit. DevOps-Sec did not veto.
- The file is always chosen by the user (their own e-receipt). The unpatched-parser exposure on API 24–25 already exists for images through BitmapFactory/Skia (REVIEW-image-caps §2.3), so hiding PDF alone removes little risk.
- Email and e-commerce PDF receipts are a real Indonesian source (P5-2).

**Reopen trigger (then we ship option (b) as a v1.0.x hotfix, no new debate):** any native crash in `libpdfium` or the `:pdf` process on API 24–25 in closed-test or production vitals, a QA regression of ST-RCP-02 AC3 at any RC, or DevOps-Sec raising D-1 above Low.

## P7-3 · D-3 accepted residual (HO-0180 part 1)

Accepted as written by DevOps-Sec (REVIEW-cycle5 §2.3): Low, unreachable while all SQL is constant or bound. It holds only while the conditions hold: S1 (`sqlSafety.test.ts`) stays in PR CI and is extended to every new SQL directory; reopen if a feature builds SQL from user, file, network or OCR input, adds a SQL console or debug SQL entry to release, or op-sqlite is upgraded. **Product consequence:** any future search, sort-by-column or import story must name this trigger in its acceptance criteria. The optional upstream issue (§2.4) is the owner's choice and is not required for v1.0.

## P7-4 · Tab labels (HO-0195)

**Options:** (a) "History" / "Settle up" (chosen); (b) "Activity" / "Settle"; (c) keep "Transactions" / "Settlements" and allow ellipsis (rejected: UX-005 F2 S2, COMPONENTS §L2 forbids ellipsis).

**Why (a):** both fit (7 and 9 characters, QA `nav-tab-length` PASS). "History" is a common label for a transaction list in Indonesian banking and wallet apps that users read in English, and the list is a past record. "Activity" suggests a social feed, which v1.0 does not have. "Settle up" is a clear action and the term people know from bill-splitting apps. A tab label that differs from the screen title is acceptable because the accessible name equals the visible tab label (WCAG 2.5.3) and the screen title is shown right after the tap. id stays "Transaksi" / "Pelunasan" (HUM-006 reviewed). No story changes: stories name screens, not tab labels.

## P7-5 · G2 readiness and order

G2 = QA-003 passes. QA-003 needs MO-040, which needs MO-014, MO-015, MO-016 and QA-002. State on the board on 2026-11-29 (not re-tested by PM):

| Task | Board status | What is still missing |
|---|---|---|
| MO-015 | Done | — |
| MO-014 | Review | QA cycle 7 §3: 11 Pass, 1 Partial (ST-EXP-01 AC2, D-QA-C7-01 → MO-076, Todo), ST-EXP-04 AC5 Blocked on MO-016 payment UI, JSON-export comparison Blocked |
| MO-016 | Review | QA verification on device (a QA test file for MO-016 exists in the working tree, no verdict yet). BE found m006 sync-safe (REVIEW-MIGRATION-004-006); its R1 (m007, DEC-T-159) is MO-077, Todo |
| MO-077 | Todo | m007 unique index + link-shape trigger. BE rated it "before v1.0 freeze if possible". **PM: required before the first G2 build** (see below) |
| QA-002 | In progress | QA-009 (port golden vectors + property generator to Jest) is **Todo**. This is the longest open item on the G2 path |
| MO-040 | Todo | Starts when the above are done |
| Upstream Reviews also feeding MO-040 | MO-011 (m002, HO-0155), MO-059 (m004, HO-0196), MO-013, MO-004, MO-005 | Close-outs only. BE-006 is Done and REVIEW-MIGRATION-004-006 closes F1/F2/E1/E2, so the orchestrator can move MO-059 (and MO-011 if HO-0155 is answered there) to Done on that evidence |

**Recommended order (critical path first):**
1. **QA-009 now** (QA). It depends only on MO-012, which is done, and it is the item nothing else can speed up.
2. **MO-016 close-out** in parallel: QA verifies MO-016 on device and unblocks ST-EXP-04 AC5 and TC-SPL-04-05 payment steps. MO lands **MO-077 (m007)**.
3. **MO-076** (small, MO) and the board close-outs of MO-011 / MO-059.
4. **MO-014 → Done** after QA re-runs ST-EXP-01 AC2 and ST-EXP-04 AC5.
5. **MO-040** with the v1.0 scope below.
6. **QA-003** (AC-001, AC-004–AC-008, airplane mode, force-close, kill during save).

In parallel, not gating G2 itself but gating the G2 **closed-test build**: OPS-004 dry-run (secrets right before the first rc tag, DEC-T-071), HUM-002 identity verification, HUM-007 ≥12 testers.

**Why MO-077 before G2 (one-way, money correctness):** payment rows are immutable. The G2 build goes to closed testers, so from then on real rows exist on phones we cannot reach. If a bug writes a bad reversal link before m007, the unique index in m007 fails to create on that phone and the row can never be fixed. Adding it before the first tester build costs about a day and removes that case. Reviewed by BE (R1 is their finding).

**Export is not a G2 blocker.** ST-EXP-01 AC3 and ST-ONB-02 AC3 compare through JSON export, which is MO-017 (F3). For G2, QA judges those ACs on UI values plus the DB-row checks QA already uses; the export comparison is re-run at G3. This is not a lower bar: data integrity is still checked at the row level.

**MO-040 v1.0 scope** (the backlog text was written for the full product): money and allocation invariants (QA-002 suite green on CI), obligations, payments and reversals including OVERPAID, migrations m001 to the latest on a populated DB, atomic unit-of-work including the outbox enqueue rows (E1/E2), kill/restart during save, DbKeyMissing and DbSchemaTooNew recovery. **Out of v1.0 scope (moves to v1.3 with MO-021):** network retry, idempotency against a server, sync conflict handling.
