# PM decisions — cycle 5, wave B (2026-11-23)

Owner: lt-product-manager. These decisions answer HO-0168, HO-0148, HO-0163 and HO-0139. The orchestrator gives them DEC-T numbers. Labels P5-1 to P5-5 are local to this file. The binding text is in the linked documents. This file is the summary.

| Label | Decision | Class | Where it is written |
|---|---|---|---|
| P5-1 | Emulator residuals R-E1 to R-E7: none blocks G5. Each one is accepted with a named mitigation. Closed-test tasks on real phones carry R-E1, R-E3 and R-E5. Two checks are required evidence: copyBounded JVM test (R-E5) and D4 `low_ram=true` run (R-E6) | one-way (release scope/quality bar) | [RELEASE_PLAN §4 v1.0, "Test-coverage residuals"](RELEASE_PLAN.md#v10--local-ledger-android-guest-offline) |
| P5-2 | D-1 (S2, PdfRenderer crash on API 24–25): **fix before G3** in MO-056. **Fallback:** if MO-056 has no QA pass on D5 when QA-004 starts G3, hide PDF intake on API 24–25 for v1.0 | one-way (scope per API level) | RELEASE_PLAN cut line; [stories ST-RCP-02 AC3](stories/v1.0_stories.md#st-rcp-02--pdf-and-shared-files) |
| P5-3 | DEC-T-107 and DEC-T-121 appear in the RELEASE_PLAN residual register and in the G5/G6 go/no-go summary. Exit criteria 5, 6 and 9 now refer to them | two-way (doc) | RELEASE_PLAN exit criteria + register |
| P5-4 | `bill.error.totalTooLarge` (one key for item subtotal and grand total) **confirmed** under R3-2 | two-way (copy) | [MONEY_RULES R3-2](MONEY_RULES.md) |
| P5-5 | OCR threshold **X = 85 %** total-correct (provisional, gating at G3), with tier floors and a held-out synthetic gate set | one-way (acceptance bar) | [stories ST-RCP-03 AC1](stories/v1.0_stories.md#st-rcp-03--review-the-ocr-draft) |

## P5-1 · Emulator residuals (HO-0168)

**Options:** (a) accept all as known residuals with post-launch vitals only; (b) require physical-device evidence (Firebase Test Lab or owner phones) before G5; (c) accept each with a specific mitigation, and use the closed test as real-phone evidence (chosen).

**Why (c):** the closed test (≥ 12 testers, 14 days, F3–F5) is the only free source of real OEM phones, real cameras and real share sources. It already runs before G5. (b) costs owner time and repeats what the closed test gives. (a) throws away evidence that we are already paying for. None of these residuals touches money correctness: amounts are always editable, the discrepancy rule (ST-RCP-03 AC3) and manual entry (AC4) are always there, and saves are transactional.

**What closed testers must not do:** send receipt photos, OCR text or exports to us. Feedback is yes/no and 1–5 answers only (PRD §12.2, TEST_STRATEGY §12).

Each residual's decision and pass rule is in the RELEASE_PLAN register. The tester tasks come from CLOSED_TEST_PLAYBOOK §3: Task 2 (D8) is split into camera, share-in and OCR self-check questions (handoff to lt-analytics-support).

## P5-2 · D-1 (HO-0168, HO-0164)

**Options:** (a) fix before G3 (chosen, primary); (b) disable PDF intake on API 24–25 now; (c) accept the S2 with the owner.

**Why:** PDF is cut-line 1, but email PDFs are a real Indonesian receipt source (e-commerce and restaurant e-receipts), and API 24–25 users keep the image and manual paths either way. A native crash on a P1 flow is S2, and we do not ask the owner to accept a crash that has a known fix path. (c) is rejected.

**The fix is judged by outcome, not mechanism.** MO picks the approach (pre-check without `PdfRenderer` on API < 26, or a separate `:pdf` process). A pre-check alone only covers the files it recognises. A malformed PDF that passes the header/trailer check could still poison pdfium. So the pass rule is that **no failed open of any kind** crashes the next render (ST-RCP-02 AC3).

**Fallback trigger:** if QA has no D5 pass for MO-056 when QA-004 starts the G3 run, or if DevOps-Sec (T4, HO-0165) rejects the fix: on API 24–25 the PDF option is hidden from the receipt-source sheet, and a shared PDF is rejected with the existing `receipt.error.unsupported` (no new copy). Images and manual entry stay. The fix then moves to v1.0.x (MO-056 stays open with target v1.0.x).

## P5-4 · `bill.error.totalTooLarge` (HO-0163)

**Confirmed.** R3-2 asks for one key for "item subtotal above MAX" and "grand total above MAX", because the engine returns one code (`BILL_TOO_LARGE`). UX's key does that. Moving it off `money.error.tooLarge` is better: that string says "That amount", but the user never typed this figure, and the new string tells them what to do next. R3-2 now names the key. No engine, vector or fingerprint change.

## P5-5 · OCR threshold X (HO-0139, PM-005)

**Input:** MO's baseline is 6/6 fixture tokens on clean synthetic images at 55–437 ms per page. That measures recognition, not the parsed total, because the parser (MO-031) does not exist yet. ML Kit returns the label column and the amount column as separate blocks, so pairing by bounding box is the main parser risk. "Jl." is read as "JI.".

**Options:** keep 80 %; 90 %+; 85 % with tier floors (chosen).

**Why 85 %:** the total is the field users check first. A wrong total is always caught by the discrepancy rule (sum of items ≠ total, AC3), so X protects user effort and trust, not money. 80 % means 1 in 5 receipts needs a total fix, which is too many for the headline feature. Above 90 % on degraded images is not supported by any measurement yet. The tier floors stop a good clean score from hiding bad results on realistic photos.

**Not gating (reported):** item-line accuracy, merchant name and address, tax/service lines. The "JI." → "Jl." correction is a parser task (MO-031), applies only to address text and never touches amounts.

**Re-decide X** after the first G3 measurement: PM may lower it to the measured value (logged) only if the failure analysis shows the engine is the limit and AC3/AC4 hold on 100 % of the set. A parser bug is fixed, not accepted.

## Open items assigned

| Item | Owner | Task |
|---|---|---|
| Task 2 split + 3 form questions | lt-analytics-support (draft), owner (form edit) | HO to AN-002 |
| copyBounded JVM test (R-E5 required) | lt-mobile-engineer | HO-0167 (existing) |
| D-1 fix or fallback | lt-mobile-engineer | MO-056 |
| I11 "real 200 MP" wording vs. emulator + owner camera check | lt-devops-security | HO to OPS |
| Optional owner 200 MP camera check on own phone during the closed test | owner | HUM (new, optional) |
| QA-004 set and measurement per ST-RCP-03 AC1 | lt-qa-engineer | QA-004 |
