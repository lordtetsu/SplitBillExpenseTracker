# Closed-test feedback playbook — v1.0 (track T2)

**Owner:** lt-analytics-support · **Date:** 2026-11-20, rev 2 2026-11-29 · **Status:** Ready for use at T2 start
**Rev 2 (HO-0169, PM P5-1):** D8 split into Tasks 2a camera / 2b share-in / 2c total check, four check-in questions (§3.1), coverage rules for residuals R-E1/R-E3/R-E5 (§3.2), support reply for R-E4 (§4).
**Inputs:** `RELEASE/TRACKS.md` §3–§5 (HUM-007, T2), `QA/TEST_STRATEGY.md` §10 (S1–S4, bug format), `ANALYTICS/KPI.md` §1.2 and §5.
**No in-app SDK.** Every signal below comes from testers on purpose, or from Play Console.

## 1. Feedback channels

| Channel | Set up by | Used for | Notes |
|---|---|---|---|
| **Google Form** (primary) | Owner (free, lordtetsu Google Account) | Structured bug reports, check-ins, flow coverage | Link set as the **feedback URL** on the opt-in page (TRACKS S5) and pinned in the Google Group |
| **Play private feedback** | Built in | Quick comments from the Play listing | Testers can't post public reviews (TRACKS S5). Location in console: *Ratings and reviews → Testing feedback* (verify at use) |
| **Feedback mail** = developer mailbox | Owner | Screenshots, long reports | Public address (TRACKS §1); private contents |
| **Google Group** `split-bill-tester` | Owner (HUM-007) | Announcements only: new build, check-in prompts, reminders | Set **posting = owners/managers only**, so testers' reports (which may show real bills) never sit in a group thread |

### 1.1 Google Form fields (copy as-is)

1. App version (Settings → About shows it) — short text
2. Type — choice: Bug / Something confusing / Idea / Praise
3. What were you doing? — paragraph
4. What happened, and what did you expect? — paragraph
5. Did you lose data or see a wrong amount or balance? — Yes / No
6. Does it happen again if you repeat it? — Always / Sometimes / Once
7. Phone model and Android version — short text (optional)
8. Which flows have you tried so far? — checkboxes: add expense · split a bill · scan a receipt · record a payment · export · delete data
8a–8d. Task 2 check-in questions C1–C4 — optional, text in §3.1
9. How likely are you to keep using the app? — 1–5 (check-in forms only)
10. May we email you about this report? — Yes / No (collect email only on Yes)

Form header text (en/id):
> Please don't type real names, amounts or card numbers, and crop or blur screenshots of real receipts. Use made-up examples if you can. / Mohon jangan menulis nama asli, nominal, atau nomor kartu, dan potong/samarkan screenshot struk asli. Pakai contoh karangan bila bisa.

### 1.2 Privacy handling of feedback
- Raw form responses and mail stay in the owner's Google Account. Only **redacted** summaries go into the repo (it may become public).
- When copying a report into a bug: remove names, amounts, merchants, receipt text and emails. Describe amounts structurally ("3 participants, total with 2 decimal places") if the bug needs it.
- Screenshots go into a bug only after cropping/blurring personal data.
- Delete raw responses 90 days after production launch, or on a tester's request.

## 2. Triage flow

Cadence: **every working day** during the 14 days (Analytics on-call reads all four channels; owner forwards mail and Play feedback if the agent can't access them).

```
new item
  ├─ data loss / wrong amount / privacy leak? → S1 now: QA repro + MO fix; halt promotion (SUPPORT incident flow)
  ├─ Bug  → assign S1–S4 (QA/TEST_STRATEGY §10) → handoff to lt-qa-engineer (repro, bug report) → MO
  ├─ Confusing → handoff to lt-ux-designer (copy/flow), S3/S4 if a bug is involved
  ├─ Idea → handoff to lt-product-manager (backlog, target train)
  ├─ Praise → log only (counts toward Apply-for-production summary)
  └─ Question → reply with FAQ.md; if FAQ is missing it, update FAQ
```

| Severity (QA §10) | Examples from testers | Ack to tester | Handoff target |
|---|---|---|---|
| **S1 Blocker** | Expense gone after closing the app; obligations don't add up; amounts visible somewhere they shouldn't be; crash on add/split/save | Same day | QA + MO same cycle; Release told (blocks promotion) |
| **S2 Critical** | Can't confirm a valid bill; export missing a column; TalkBack can't reach Save; crash in receipt scan | ≤ 2 working days | QA → MO |
| **S3 Major** | Clipped amount at large font; untranslated Indonesian string; workaround exists | ≤ 5 working days | QA → MO / UX |
| **S4 Minor** | Alignment, wording polish | Batched weekly | UX |

### 2.1 Feedback log (one row per item)

Kept in the owner's Google Sheet (form responses) with these extra columns, and summarised weekly in `ANALYTICS/reports/<date>.md`:

| FB-ID | Date | Channel | Type | Severity | Redacted summary | Linked bug/handoff | Status (new/triaged/fixed in vX/won't fix) |
|---|---|---|---|---|---|---|---|

Bug reports passed to QA use the QA format: title, severity, story/PRD ID, build, device row, locale, steps, expected, actual, evidence, reproducibility (x/y).

## 3. Tester engagement checklist (14 days)

Day 0 = the day the closed release is **published** and the opt-in link works. The 14-day clock starts when the 12th continuous tester is opted in (TRACKS §5).

| When | Action | Owner | Done when |
|---|---|---|---|
| D-7 | Group link shared; Google Form live; FAQ link ready | Owner / Analytics | ≥ 20 joined the group |
| D0 | Send opt-in link + install steps (en/id). Remind: **don't leave the test for 14 days** | Owner | Message sent |
| D0–D2 | Check *Closed testing → Testers*; chase anyone not opted in | Owner / Release | **≥ 12 opted in** (target 15+) — the clock starts |
| D1 | Welcome note: what the app does, the 5 flows to try, how to report | Analytics drafts, owner sends | Sent |
| D3 | Task 1: "Add 3 expenses and split one real bill with friends" + check-in form | Analytics | ≥ 50% responses |
| D5 | Triage summary to PM/QA; first fixes scheduled | Analytics | Summary in weekly report |
| D7 | Ship updated build #1 with fixes; changelog post in group ("you asked, we fixed") | MO / Release / Analytics | Build live on closed track |
| D8 | Task 2 (three parts, §3.1): **2a** take a photo of a receipt with the **Camera** option; **2b** share a receipt photo or PDF **from another app** (gallery, WhatsApp, email) into Split Bill; **2c** check the scanned total against the total printed on the receipt, fix any wrong fields, then record who paid you back. Check-in = the four §3.1 questions | Analytics | ≥ 50% responses; coverage per §3.2 |
| D10 | Count opted-in testers again; replace any drop-out **only if** still ≥ 12 continuous (a re-joiner restarts their own 14 days) | Release | ≥ 12 continuous |
| D11 | Task 3: "Export your data to CSV and open it in a spreadsheet app" (do not ask testers to use Delete all data: it wipes their real records) | Analytics | Responses logged |
| D12–D13 | Ship updated build #2; final check-in form (incl. "keep using?" 1–5) | MO / Release / Analytics | ≥ 2 builds shipped |
| D14 | Thank-you post; ask testers to **stay opted in** until production | Owner | Sent |
| D15 | Hand tallies to Release for Apply for production (KPI.md §5) | Analytics | Tallies delivered; 0 open S1 |

**Engagement health checks** (any one → raise with PM and owner): fewer than 12 opted in on any day; < 30% of testers responded to a check-in; any core flow tried by < 8 testers by D11; by D11, camera (2a) tried by < 8 or share-in (2b) tried by < 5 → repost Task 2a/2b in the group on D11 with the Task 3 prompt.

### 3.1 Task 2 check-in questions (D8, en / id)

Added to the feedback form as optional questions after Q8 (form script: `closed-test/create_feedback_form.gs`; the live form needs the owner to add them by hand, see §3.3). Answers are choices or 1–5 only. **Never ask testers for receipt photos, receipt text, scanned text or export files**, and never ask them to type amounts (PRD §12.2, PM P5-1).

| # | Residual | Question (en / id) | Answers |
|---|---|---|---|
| C1 | R-E1 (Task 2a) | Did you take a photo of a receipt with the **Camera** option in Split Bill? / Apakah Anda memotret struk dengan pilihan **Kamera** di Split Bill? | Yes, it worked / Ya, berhasil · Yes, but something went wrong (describe in Q4) / Ya, tetapi ada masalah (jelaskan di Q4) · Not tried / Belum dicoba |
| C2 | R-E5 (Task 2b) | Did you share a receipt photo or PDF **from another app** (gallery, WhatsApp, email) into Split Bill? / Apakah Anda membagikan foto atau PDF struk **dari aplikasi lain** (galeri, WhatsApp, email) ke Split Bill? | same three answers as C1 |
| C3 | OCR self-check (Task 2c) | Before you fixed anything, did the scanned total match the total printed on the receipt? / Sebelum Anda memperbaiki apa pun, apakah total hasil pindai sama dengan total yang tercetak di struk? | Yes / Ya · No, I had to fix it / Tidak, saya harus memperbaikinya · No total was found / Total tidak terbaca · Not tried / Belum dicoba |
| C4 | R-E3 | Did scanning a receipt feel slow? / Apakah memindai struk terasa lambat? | 1 = very slow / sangat lambat … 5 = fast / cepat (scale; skip if not tried) |

Group post for D8 (en / id), sent by the owner:

> Task 2, three short parts: (a) in Split Bill, take a photo of a receipt with the **Camera** option; (b) from another app (gallery, WhatsApp or email), **share** a receipt photo or PDF into Split Bill; (c) check that the scanned total matches the receipt, fix anything wrong, and record who paid you back. Then answer the check-in questions in the form: <form link>. Please don't send us receipt photos, receipt text or exported files.
>
> Tugas 2, tiga bagian singkat: (a) di Split Bill, potret struk dengan pilihan **Kamera**; (b) dari aplikasi lain (galeri, WhatsApp, atau email), **bagikan** foto atau PDF struk ke Split Bill; (c) cek apakah total hasil pindai sama dengan struk, perbaiki yang salah, lalu catat siapa yang sudah membayar Anda. Setelah itu jawab pertanyaan check-in di form: <link form>. Mohon jangan kirim foto struk, teks struk, atau file ekspor kepada kami.

### 3.2 Coverage rules (feed RELEASE_PLAN §4 residual register)

| Residual | Pass rule | Counted from |
|---|---|---|
| R-E1 camera | **≥ 8 testers** answer C1 "Yes" (either outcome) **and** 0 open S1/S2 from the camera path **and** 0 camera-path crashes in vitals | C1 + triage log + Play Console crash reports for the closed track |
| R-E5 share-in | **≥ 5 testers** answer C2 "Yes" (either outcome) **and** 0 open S1/S2 from share-in **and** 0 share-in crashes in vitals | C2 + triage log + vitals |
| R-E3 scan speed | **Median C4 ≥ 3** (answers from testers who scanned) **and** 0 ANRs in vitals | C4 + vitals |
| C3 total check | No pass rule (signal only). Report the split Yes / fixed / not found. Any "No" with a wrong total that was **saved** goes to triage as S1 (wrong amount) | C3 + Q5 |

Counting limits (state them in the tally): the form is anonymous, so a tester who submits twice is counted twice. Ask for one check-in per task in the group post; when Q10 gives an email, keep only the latest response per email; report the count as "responses", not verified unique testers. Never copy emails into the repo.

Every "Yes, but something went wrong" answer is triaged like a bug (§2) even if Q4 is empty: ask for details by email only if Q10 = Yes.

### 3.3 Owner action for the live form

The form is already live (HUM-014). Add C1–C4 by hand in Google Forms, after Q8, all optional, with the exact text above. Do not re-run the script: it would create a second form with a new link.

## 4. Support replies during the closed test

Reply from the developer mailbox; answer from `FAQ.md` first.

| Topic | Reply (en / id) |
|---|---|
| New phone / moving data (R-E4) | Your records don't move to a new phone in this version, not even with Android's backup or phone-to-phone transfer. Before you switch phones, export your data (Settings → Your data → Export data) and keep the file. / Di versi ini catatan Anda tidak ikut pindah ke ponsel baru, termasuk lewat cadangan Android atau transfer antar-ponsel. Sebelum ganti ponsel, ekspor data Anda (Pengaturan → Data Anda → Ekspor data) dan simpan filenya. |
| "Records can't be opened" | FAQ entry of the same name. Never suggest Clear storage or Reset app data without saying it deletes everything permanently. |
| Tester sent a receipt photo, OCR text or an export | Thank them, don't forward or copy it, delete the message after triage, and remind them of the form header rule. |

