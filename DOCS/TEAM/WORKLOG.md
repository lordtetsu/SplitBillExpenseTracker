# Worklog (append-only)

Satu entri per siklus orkestrator.

## 2026-11-20 · Setup
- Dibuat: 8 agent (`.claude/agents/lt-*.md`), orkestrator `/lordtetsu-team`, manual tim, ledger, visualisasi alur kerja ([WORKFLOW.html](WORKFLOW.html)).
- Board di-seed dengan task F0–F1 dan owner gates HUM-001..004.
- Berikutnya: jalankan `/lordtetsu-team` untuk siklus pertama (PM-001, UX-001, OPS-001, MO-002 siap dikerjakan paralel).

## 2026-11-20 · Siklus 1
- **Agent:** lt-product-manager, lt-ux-designer, lt-devops-security, lt-mobile-engineer (paralel).
- **Done:** MO-002 (build debug OK; lint/tsc/jest diverifikasi ulang orkestrator: 0 error, tsc OK, 1/1 test), UX-001.
- **Review:** PM-001 (menunggu HUM-005 + review MO/DevOps), PM-003 (22 stories), UX-003 (31 komponen), OPS-001 (CI belum pernah jalan → HUM-003).
- **Task baru:** 36 dari PM (jalur v1.0 F1–F6) + MO-002a, UX-004, UX-005, OPS-004. ID bentrok dirapikan (DEC-T-018).
- **Keputusan:** DEC-T-001..018; DEC-T-013/014 (release train, aturan R1–R9) Pending.
- **Gate:** G0 belum lulus — butuh HUM-005.
- **Temuan penting:** PD-09 tidak realistis → v1.0 "Local Ledger" offline Android; mockup "light" ternyata gelap; Node/JDK default mesin owner terlalu lama (pakai nvm 22 + JDK 17); GitHub Pages repo privat berbayar.
- **Owner gates terbuka:** HUM-003 (siap), HUM-005 (siap), HUM-001 menunggu REL-001.
- **Siklus 2 (siap):** review HO-0012 (MO), HO-0013 (DevOps), QA-001 + HO-0014, REL-001 + HO-0017; setelah HUM-005: MO-003, OPS-002, UX-002, AN-001.

## 2026-11-20 · Siklus 2
- **Owner:** HUM-005 disetujui → **G0 lulus** (DEC-T-019); fase maju ke F1.
- **Gelombang A (paralel):** lt-mobile-engineer (HO-0012, MO-003, HO-0009), lt-devops-security (HO-0013, OPS-002, HO-0004), lt-qa-engineer (QA-001, HO-0014, HO-0007), lt-release-manager (REL-001, HO-0017, HO-0006).
- **Gelombang B (setelah A):** lt-product-manager (PM-002, HO-0010), lt-ux-designer (UX-002, HO-0016), lt-analytics-support (AN-001, HO-0015), lt-backend-engineer (BE-002, HO-0018).
- **Perubahan rencana (owner):** rilis lewat akun Play personal (DEC-T-020). HUM-001 Done; HO-0020 dikirim ke Release yang sedang berjalan; HO-0021 ke PM untuk gelombang B.
- **Gelombang A selesai:** MO-003, OPS-002, QA-001, REL-001 → Review; QA-002, REL-002 In progress; review HO-0012 dan HO-0013 ditutup.
- **Temuan utama:** veto DevOps atas klaim "no data collected" (ML Kit); estimasi mobile ~80 hari ideal ≈ 22 minggu kalender (v1.0 realistis ~Apr–Mei 2027); B1–B8 aturan perhitungan belum terdefinisi (SPL belum Ready); risiko overflow GV-15; closed test personal mulai di G2.
- **Owner gates baru:** HUM-009..013. HUM-002 kini siap.
- **Keputusan:** DEC-T-021..033. Handoff baru HO-0022..0041.
- **Gelombang B berjalan:** lt-product-manager (B1–B8 → MONEY_RULES.md, koreksi release plan, timeline, stories), lt-ux-designer (UX-002, UX-006, update TOKENS), lt-analytics-support (AN-001, playbook closed test, FAQ), lt-backend-engineer (BE-002, review ADR-MO-002, delta threat model v1.3).
- **Owner:** HUM-002 akun Play personal terdaftar (verifikasi identitas diproses). applicationId diputuskan `com.lord.expenseTracker` (DEC-T-035, menggantikan DEC-T-029); HO-0042 ke Release, HO-0043 ke Mobile.
- **Gelombang B selesai:** PM-001 Done (rev 2); PM-002, PM-003, UX-002, UX-006, AN-001, BE-002 → Review; UX-001 v1.1; BE-006, BE-003, AN-002 In progress.
- **Keputusan kunci:** MONEY_RULES B1–B8 (DEC-T-041..045, sebagian menunggu review MO/QA/BE); stack backend Cloudflare (Pending review); v1.0 diperkirakan akhir Mei–pertengahan Juni 2027; ML Kit tetap dengan disclosure.
- **Owner:** HUM-003 Done (repo privat, `team/v1.0` di-push, draft PR #1, CI pertama berjalan). HUM-014, HUM-015 baru.
- **Handoff:** HO-0044..0063 baru; 16 handoff ditutup.
- **CI pertama:** mobile lint/tsc/jest lulus di GitHub; gitleaks false positive (Podfile.lock SPEC CHECKSUMS) → `.gitleaksignore` (DEC-T-054, HO-0064).
- **OPS-001 Done:** CI hijau di run 44745317751 (commit 0753157). Siklus 2 ditutup.
- **Owner:** HUM-004 Done — project `expense-tracker-a4d87` (DEC-T-055); HO-0065..0067 ke Release, QA, DevOps.

## 2026-11-20 · Siklus 3
- **Owner:** HUM-012 Done — Samsung SM-S928B, Android 17/API 37 via adb (DEC-T-056, HO-0068).
- **Gelombang A:** lt-mobile-engineer (MO-006 rename + signing, review MONEY_RULES, ADR fast-check), lt-devops-security (release.yml, nightly.yml, review supply-chain/ADR-BE-001/copy, ENVIRONMENTS.md), lt-qa-engineer (QA-007 vectors, review stories rev 2 & UX, opsi Test Lab), lt-release-manager (update ke `com.lord.expenseTracker`, HUM-010, draft Data safety & privacy policy).
- **Owner:** app sudah dibuat di Play Console dengan `com.lord.expenseTracker` (terkunci, DEC-T-057); GitHub paket Free → pipeline rilis pakai repository secrets (DEC-T-058), diteruskan ke DevOps yang sedang berjalan.
- **Gelombang A selesai:** MO-006, MO-003, QA-007, QA-001, REL-001, OPS-002 → Done (MO-006 & QA-007 diverifikasi ulang orkestrator); OPS-001/004/006 Review; REL-002 Blocked (HUM-011, HUM-013).
- **Penting:** package terkunci di Play; release.yml memakai repository secrets (GitHub Free); ADR-BE-001 diterima bersyarat; OpenSSL ≥ 3.6.5 wajib sebelum G2; MONEY_RULES disetujui MO → DEC-T-041..043 Accepted.
- **Owner gates baru:** HUM-016 (sebelum G6), HUM-017 (opsional). Handoff baru HO-0069..0085; 30 ditutup. Keputusan DEC-T-059..075.
- **Gate G1:** belum — menunggu ADR persistence (MO-010) dan OCR (MO-030).
- **Owner:** HUM-013 Done — "LordTetsu", Indonesia, tetsulord@gmail.com (DEC-T-076, HO-0086).
- **OPS-001 Done:** CI run 44748349800 hijau, 0 peringatan Node 20. Gelombang B berjalan: PM, UX, Release, Backend.
- **Gelombang B selesai:** BE-002, PM-003, UX-008 → Done; UX-002/006/010, REL-006 → Review; REL-002 Blocked (HUM-011, HO-0073).
- **Penting:** ADR backend Accepted; MONEY_RULES rev 2 tanpa perubahan vector (diverifikasi); 200 MP → salinan kerja tanpa EXIF; hapus bill tanpa pembayaran masuk v1.0; testID 16 layar siap; privacy policy terisi tanpa nama legal.
- **Owner gate baru:** HUM-018 (nama developer `LordTetsu`). Handoff HO-0087..0102; 16 ditutup. Keputusan s.d. DEC-T-091.
- **Gate G1:** belum — butuh spike MO-010 (persistence) dan MO-030 (OCR). Siklus 3 ditutup.

## 2026-11-20 · Siklus 3 (lanjutan) — REL-002
- Owner: "REL-002 buatkan otomatis". HUM-011 Done (repo publik + Pages). Review policy DevOps (HO-0073) berjalan; setelah PASS → Release finalisasi → publikasi.
- Owner: HUM-018 Done — nama developer Play = `LordTetsu` (HO-0087 ditutup).
- **REL-002 Done:** policy tayang di https://lordtetsu.github.io/splitbill/privacy/ (+ /id/), HTTP 200; REL-006 Done; DEC-T-093/094. Isi kolom Privacy policy di Play Console dengan URL ini.

## 2026-11-20 · Siklus 4
- **Gelombang A (paralel):** lt-mobile-engineer ×2 — MO-012 engine uang (worktree terisolasi) dan MO-010 spike SQLCipher + Keystore di perangkat D3; lt-qa-engineer (QA-010 vectors baru, review testID, kasus G5 privasi); lt-devops-security (review batas gambar T4, dokumen signing, rencana OPS-005).
- **Gelombang B (rencana):** MO-030 spike OCR (setelah MO-010 melepas perangkat), PM (HO-0091), Release (HO-0101), Analytics (FAQ HO-0083/0097/0102).
- **Gelombang A selesai:** MO-012 (merge dfa338a, 105 test lulus setelah merge), MO-010 spike (ADR-MO-004 Proposed), QA-010, review batas gambar & signing (DevOps) → Review/Done sesuai board. OpenSSL C1 belum tertutup (MO-044).
- **Perangkat:** USB terputus; app debug di state DB_KEY_MISSING — perlu disambung ulang (HO-0122).
- **Handoff:** HO-0106..0122; 13 ditutup. Keputusan s.d. DEC-T-106. Owner gates baru HUM-019, HUM-020.
- **Owner:** uji perangkat pindah ke emulator (DEC-T-107); SDK emulator 37.3.10 + image arm64 API 37/36/24 sedang dipasang; HO-0122 ditutup; HO-0123, HO-0124 baru.
- **Owner:** "Setujui rollout produksi v1.0" dicatat sebagai niat; HUM-008 tetap Todo sampai G6 + ringkasan go/no-go (belum ada build, gate G2–G6, closed test).
- **Gelombang B (sebagian) selesai:** PM (MONEY_RULES rev 3, I8a/I8b), UX (testID G-1..G-5, list formatter, LordTetsu), Analytics (FAQ rev 2), DevOps (**ADR-MO-004 Accepted**, EXC-OPS-001, allowlist host ML Kit). MO-010 Done.
- **Gate G1:** sisi keamanan PASS; menunggu ADR-MO-005 (spike OCR, berjalan di emulator).
- **Handoff:** HO-0125..0135; 12 ditutup. Keputusan s.d. DEC-T-115.
- **MO-030 Done** (ADR-MO-005 Accepted bersyarat), **MO-012/MO-012a Done** (Hermes 15/15 menurut laporan agent; re-capture orkestrator gagal → QA-015).
- **G1 LULUS** (2026-11-21, DEC-T-119); fase F2 Local-first core. CI 37e8642 hijau.
- Handoff HO-0136..0142. Siklus 4 ditutup.

## 2026-11-23 · Siklus 5 (fase F2)
- **Gelombang A (paralel):** lt-mobile-engineer #1 (MO-046 K1/K2/S1, MO-011 domain & repository, hook debug QA — tree utama), lt-mobile-engineer #2 (MO-004 theme/komponen/navigasi + testID, MO-005/005a i18n en/id + list formatter, MO-002a — worktree), lt-qa-engineer (QA-015 Hermes independen, QA-012 I8a/I8b, QA-013 korpus I11 D1/D4/D5 + O1 + PRV-21, kasus kill -9/API 24/R8), lt-ux-designer (string batas gambar, state key Keystore).
- **Perangkat:** emulator saja; port 5554 QA, 5556 Mobile #1, 5558/5560 QA (D4/D5).
- **Owner:** minta HUM-014 (Google Form + Group). Tanpa akses Forms/Groups API; diserahkan skrip Apps Script pembuat Form (10 pertanyaan dwibahasa, email hanya bila opt-in) + langkah pengaturan Group.
- **Owner:** HUM-006 Done (DEC-T-120); MICROCOPY rev 5, i18n diregenerasi. Handoff HO-0143..0147.
- **Owner:** HUM-019 Done — residual uji D2D nyata diterima (DEC-T-121); handoff ke PM, DevOps, QA.
- **Owner:** HUM-007 dimulai; kit rekrutmen dibuat (`SUPPORT/closed-test/RECRUITMENT_KIT.md`).
- **Owner:** Form feedback closed test dibuat & live (https://docs.google.com/forms/d/e/1FAIpQLSfm-W6rmSw7AA5cwHk36E67by-trXolkKuuVkTDK3NDHB6Txw/viewform); skrip diperbaiki (Q5 tanpa "saldo"); menunggu alamat Group untuk menutup HUM-014.
- **Owner:** Form dibuat ulang dengan skrip terkoreksi (tanpa "saldo"); link lama diganti di repo.
- **Gelombang A siklus 5 selesai:** MO-046, MO-011, MO-004, MO-005 → Review; MO-005a, MO-002a, QA-015 (Hermes 15/15 terverifikasi independen), QA-012 → Done; QA-013 Review; bug **D-1 (S2)** PdfRenderer API 24; temuan D-3 (load_extension) & F2 (sisa WebView).
- **HUM-014 Done** (Form + Group `split-bill-tester@googlegroups.com`); link dimasukkan ke kit rekrutmen.
- Handoff HO-0151..0168; 16 ditutup. Keputusan s.d. DEC-T-127 (6 baris sempat bernomor 108–113 karena bug penomoran, dikoreksi).
- **Gelombang B siklus 5:** DevOps (tutup K1/K2, D-3 load_extension, F2 WebView, copy legal, OPS-005 §6.4), Mobile (MO-054 composition root + routing state key + smoke DB-open R8, MO-056 D-1, kode intake native, port I8a/I8b, test JVM copyBounded), BE (review migrasi 002, catatan FX R3-7), PM (residual emulator, keputusan D-1, OCR baseline).
- **Gelombang B siklus 5 selesai:** MO-046 Done (K1/K2 ditutup DevOps); MO-054 (composition root + **smoke R8: DB terbuka di build rilis**), MO-056 (fix D-1 via process `:pdf`), BE-006 Review; residual emulator diputuskan PM; D-3 & F2 WebView dinyatakan residual/debug-only. Verifikasi orkestrator: lint 0 warning, tsc OK, jest 208, JVM 4/4, i18n tanpa drift.
- **Blocker freeze baru:** F1/F2 migrasi (→ MO-059, sebelum rilis v1.0).
- Handoff HO-0169..0184; 21 ditutup. Keputusan s.d. DEC-T-135. Owner gate opsional baru: HUM-021, HUM-022.
- **CI:** gitleaks false positive (`hw.ramSize=2048`) membuat CI a9469ee/33e0840 gagal; fingerprint ditambahkan (DEC-T-136, HO-0185).

## 2026-11-23 · Siklus 6 (menuju G2)
- **Gelombang A:** lt-mobile-engineer (MO-059 migrasi 004 F1/F2, MO-014 expense/income slice, sisa MO-013, D2/MO-055), lt-qa-engineer (verifikasi D-1 API 24/25/37, PER-02/04, TC-SPL-04-05/PRV-13/14, kasus BE, generator set OCR G3, template G5), lt-ux-designer (UX-005 design review di emulator, review layar key DB + perbaikan 200%, UX-011 DB_SCHEMA_TOO_NEW), lt-release-manager (9 handoff dokumen, template go/no-go G6, lisensi).
- **Emulator:** Mobile 5556 (lt-api36), QA 5554 + 5560 (+5562 API 25 bila bisa), UX 5558 (lt-api36-lowram).
- **QA terhenti** (API ENOTFOUND, bukan kegagalan tes) di tengah gelombang A; pekerjaan parsial disimpan (lt-api25, generator PDF rusak, set OCR, tool persistence). QA dijalankan ulang dengan cakupan sempit untuk menyelesaikan verdict D-1, PER-02/04, PRV & laporan.
- **Gelombang A siklus 6 selesai:** MO-059/MO-014/MO-013 Review (fitur pengeluaran & pemasukan berjalan di emulator); **D-1 CLOSED**; PER-02 20/20 ×2, PER-04 PASS (R8), PRV-13 PASS; UX-005 & UX-011 Done; template go/no-go G6. Blocker G3 baru: **F-R8-1** (ML Kit di R8). Temuan S3: file struk yatim (MO-069).
- Handoff HO-0186..0203; 22 ditutup. Keputusan s.d. DEC-T-141. Dev set OCR di-gitignore (dibuat ulang dari seed).
- **Gelombang B siklus 6:** Mobile #1 (MO-015 split bill manual, tree utama, emulator 5556), Mobile #2 (MO-068 keep rule ML Kit R8 + MO-044 OpenSSL 3.6.5 AAR, worktree, emulator 5560), UX (key kategori/tanggal, batch 2 string id untuk owner), DevOps (review probe PDF, gitleaks allowlist, I11, copy DbSchemaTooNew, pin CI, kondisi perpanjangan EXC-OPS-001).
- **Gelombang B siklus 6 selesai:** **MO-015 split bill manual** (emulator cocok hitungan tangan), MO-038, **MO-044 OpenSSL 3.6.5 sendiri**, **MO-068 keep rule ML Kit** (tanpa rule OCR rilis gagal total) → Review; OPS-001 Done (allowlist gitleaks); MICROCOPY rev 7. CI hijau ce5a57a.
- **Kesalahan orkestrator:** commit MICROCOPY rev 7 tanpa regenerasi i18n + review DevOps mengutip literal false positive → CI cbbb596 gagal; diperbaiki di 3e600a1.
- Handoff HO-0204..0214; 8 ditutup. Keputusan s.d. DEC-T-147. Owner gate baru HUM-023 (batch 2 string id). Siklus 6 ditutup.
- **Owner:** HUM-023 Done — batch 2 string id disetujui (DEC-T-148); MO-064 siap.

## 2026-11-23 · Siklus 7 (target G2)
- **Gelombang A:** Mobile #1 (MO-016 ledger pembayaran, tree utama, 5556), Mobile #2 (MO-064 kategori, MO-060/061 UX S2/S3, MO-057/071 DbSchemaTooNew, MO-072 R1 — worktree, 5558), QA (F-R8-1 verifikasi ulang, MO-015 di perangkat + VC-09 ×20, AC EXP/ONB, cakupan reset — 5554/5560), DevOps (review ADR-MO-006 → tutup EXC-OPS-001, CI rebuild AAR gpg, cek advisory C4).
- **Owner:** HUM-009 upload key dibuat; menunggu fingerprint + konfirmasi backup; secret GitHub ditunda sampai sebelum rc pertama.
- **Owner:** HUM-009 Done (DEC-T-149); fingerprint akan dicocokkan saat upload pertama.
- **Owner:** HUM-015 sebagian — akun Cloudflare + MFA + Account ID; token ditunda ke v1.1 (HO-0215).
- **Owner:** HUM-016 — repo publik sekarang, author ditulis ulang ke LordTetsu, tanpa lisensi (DEC-T-150); eksekusi OPS-012 setelah gelombang A selesai.
- **Owner:** minta semua jejak identitas/email kantor lama dihapus — config git lokal repo diset ke LordTetsu noreply (global tidak diubah); file 0 rujukan; history ditulis ulang di OPS-012.
- **Gelombang A selesai (2026-11-28):** Mobile #1 MO-016 → Review (6620fc8). Mobile #2 di-merge (89fd7eb): MO-064/057/071 Done, MO-060/061/072 Review. DevOps: ADR-MO-006 Accepted, EXC-OPS-001 CLOSED, OPS-010/011 Done (43f8967). QA: F-R8-1 CLOSED, MO-015 Done (66.000 di perangkat, VC-09 20/20), HO-0188 PASS, 1 defect S3 D-QA-C7-01 → MO-076.
- **CI:** OpenSSL AAR rebuild gagal di 43f8967 (pin-check membaca rebuild Linux) → diperbaiki d992da3, hijau di 89fd7eb. CI 89fd7eb gagal karena timer F13 melewati teardown Jest → diperbaiki 379d60d.
- **Task baru:** MO-074 (CLDR region→mata uang), MO-075 (OpenSSL 3.5 LTS, M1), MO-076 (D-QA-C7-01), OPS-013 (M3, run pertama), QA-019 (sisa API 24). Handoff baru HO-0216…HO-0226; 13 handoff ditutup.
- **Berikutnya:** OPS-012 publikasi repo (butuh konfirmasi owner), lalu gelombang B menuju G2: MO-040, QA verifikasi MO-016/MO-072, review BE m006, sign-off UX.
- **OPS-012 (2026-11-29):** repo publik https://github.com/lordtetsu/SplitBillExpenseTracker (riwayat bersih, PR #1 baru), repo lama → `-private-archive`. CI + OpenSSL hijau. Sisa: hapus arsip (owner), `release.yml` + ENVIRONMENTS.md (HO-0227).
- **Siklus 7 gelombang B/C (2026-11-29):** B = Mobile, QA, Backend, UX; C = DevOps, PM, Release, Analytics (8 agent paralel, area tulis terpisah). Backend selesai: BE-006 Done, MO-077 baru (m007), kontrak sync S6–S9; HO-0228, HO-0229.
- **Owner (2026-11-29):** HUM-002 Done (DEC-T-160); REL-003/REL-005 tidak lagi menunggu verifikasi akun; nama app Console "Expense Tracker" vs "Split Bill" → HO-0230.
- Analytics selesai: AN-001 Done, AN-002 maju (playbook rev 2, FAQ rev 3), AN-003 Blocked (REL-005); owner gate baru HUM-024 (tambah C1–C4 ke form live); HO-0231, HO-0232, HO-0233.
- UX selesai: MO-060/061 Done (re-review PASS dari kode), MO-016 butuh perubahan → MO-078, MO-015 → MO-079, kecil → MO-080; MICROCOPY rev 8 (+8 key, i18n diregen 538 key); owner gate baru HUM-025 (8 string id batch 3); HO-0234, HO-0235, HO-0236, HO-0237. Catatan: screenshot scratchpad s01–s07 sudah hilang, review berbasis kode.
- PM selesai: 4 handoff dijawab, PM-004 Review (draf listing en/id), PM-006 baru, owner gate HUM-026 (listing: review id, email publik, "Tanpa iklan"); urutan G2 ditetapkan (QA-009 jalur kritis); MO-077 wajib sebelum build G2; HO-0238, HO-0239, HO-0240, HO-0241, HO-0242, HO-0243.
- DevOps selesai: OPS-013/OPS-007 Done, OPS-009 Blocked (main belum di-merge), OPS-014 baru; release.yml → environment `play-release`; G-1..G-4 diterapkan orkestrator. Release selesai: v1.0.0 tidak bisa staged rollout (100% negara peluncuran), nama Play en/id ditetapkan, ROLLBACK.md, REL-008/009 Blocked; owner gate HUM-027 (ganti nama app di Console); HO-0244, HO-0245, HO-0246, HO-0247, HO-0248. HO silang DevOps↔Release soal secret repository sudah saling terpenuhi (tidak dibuat).
- QA gelombang B selesai: MO-016 Done (uang lulus L1 + API 37, property 300 langkah), MO-072 Done (PDF API 24), PER-07 langkah 5 PASS; cacat baru D-QA-C7B-01 → MO-081, D-QA-C7B-02/03 → MO-078 (wajib G2); QA-019 Blocked (host sibuk); QA-021 baru; HO-0249, HO-0250, HO-0251.
- Dependabot aktif → 8 alert (2 high) di tooling Ruby/iOS + minimatch; → OPS-015, HO-0252.
- Mobile gelombang B selesai (b2af9df): MO-076/070/075/077 Review dengan bukti; OpenSSL runtime 3.5.9; temuan calon S1 PRV-14 (kill di tengah wipe → lampiran tertinggal) → MO-069 + QA; HO-0253, HO-0254, HO-0255, HO-0256, HO-0257. Gate ulang orkestrator: lint/tsc/jest 294/i18n/gradle (JDK 17) lulus.
- **Siklus 7 ditutup (2026-11-29):** CI + OpenSSL AAR rebuild hijau di bcc373e (3.5.9 cocok di Linux). Gate G2 belum: sisa jalur PM = QA-009, MO-078 (S2 UX), verifikasi MO-076/077, MO-040, QA-003. Owner gates terbuka: HUM-007, HUM-024..027, hapus repo arsip. Keputusan owner tertunda: merge `team/v1.0` → `main` (saran: setelah G2).
