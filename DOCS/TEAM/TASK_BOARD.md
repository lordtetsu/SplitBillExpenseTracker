# Task Board

**Fase aktif:** F2 Local-first core · **Gate berikutnya:** G2 (QA)
**Jalur v1.0 (disetujui owner, HUM-005):** F0 → F1 → F2 → F3 → F5 → F6 → F7. F4 Cloud & social dipindah ke v1.3/v1.4 (lihat [RELEASE_PLAN](product/RELEASE_PLAN.md)).
**Writer:** orkestrator `/lordtetsu-team` saja. Status: `Todo` · `In progress` · `Blocked` · `Review` · `Done`.
Format kolom tetap (dibaca oleh `dashboard/build.mjs`): `| ID | Task | Owner | Depends | Status | Evidence |`.

## Owner gates

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| HUM-001 | Pilih akun Play Console: organisasi lordtetsu (D-U-N-S) atau personal (closed test 12 tester / 14 hari) | owner | REL-001 | Done | Owner 2026-11-20: **akun personal** (lordtetsu belum berbadan hukum) — DEC-T-020 |
| HUM-002 | Daftar Google Play Console **personal** + verifikasi identitas + bayar USD 25 sekali — mulai minggu ini (verifikasi ~1–2 minggu), langkah di `RELEASE/TRACKS.md` §2 | owner | HUM-001 | Done | Owner 2026-11-29: screenshot dashboard Play Console — akun pribadi "LordTetsu" aktif tanpa banner verifikasi, "Buat aplikasi" tersedia; app "Expense Tracker" `com.lord.expenseTracker` status Draf, belum ada upload |
| HUM-003 | Buat repo GitHub privat dan push (langkah di HO-0001) | owner | OPS-001 | Done | Repo privat `lordtetsu/SplitBillExpenseTracker`; `team/v1.0` di-push; draft PR #1 memicu CI pertama |
| HUM-004 | Project Google Cloud/Firebase | owner | — | Done | Owner 2026-11-20: project ID `expense-tracker-a4d87` (Spark). Dipakai untuk HUM-010 dan opsi Test Lab HUM-012; aplikasi v1.0 tidak memasang SDK Firebase (DEC-T-055) |
| HUM-005 | Setujui release train & perubahan PD-09 (RELEASE_PLAN §1–§4) | owner | PM-001 | Done | Disetujui owner di chat 2026-11-20 |
| HUM-006 | Review native string kritis Bahasa Indonesia | owner | UX-006, MO-005 | Done | Owner 2026-11-23 menyetujui 19 perubahan string id + glosarium (`DESIGN/specs/HUM-006-id-review.md`) dan rekomendasi Q1–Q5; MICROCOPY rev 5 + i18n diregenerasi (495 key, jest 192 lulus) |
| HUM-007 | Rekrut ≥12 (target 20) closed tester di Google Group, siap saat build G2 (`RELEASE/TRACKS.md` §3) | owner | HUM-002 | In progress | 2026-11-23: kit rekrutmen siap kirim `SUPPORT/closed-test/RECRUITMENT_KIT.md` (pesan id/en per tahap + checklist); target ≥20 bergabung sebelum G2 (~akhir Mar 2027) |
| HUM-008 | Setujui rollout produksi v1.0 | owner | REL-005, QA-005 | Todo | 2026-11-20: owner menyatakan niat menyetujui rollout produksi v1.0; konfirmasi final tetap diminta saat G6 dengan ringkasan go/no-go (belum ada build/closed test) |
| HUM-009 | Buat upload key dengan `RELEASE/scripts/gen-upload-key.sh`, set 4 secret `ANDROID_UPLOAD_*`, 2 backup offline | owner | HUM-003, MO-006 | Done | Owner 2026-11-23: upload key dibuat & di-backup 2 tempat offline (konfirmasi owner). Fingerprint SHA-256 belum dicatat → dicocokkan Release saat upload pertama (REL-008). 4 secret GitHub tetap dipasang tepat sebelum tag rc pertama (DEC-T-071) |
| HUM-010 | Service account `play-uploader` di project `expense-tracker-a4d87` (hanya rilis ke testing track) → secret `PLAY_SERVICE_ACCOUNT_JSON` | owner | HUM-002 | Todo | |
| HUM-011 | Repo publik `lordtetsu.github.io` + Pages | owner | — | Done | Dibuat orkestrator atas permintaan owner 2026-11-20: repo PUBLIC `lordtetsu/lordtetsu.github.io` (hanya README), Pages main/root, HTTPS dipaksa |
| HUM-012 | Perangkat uji | owner | QA-001 | Done | Diganti emulator atas permintaan owner (DEC-T-107): AVD arm64 API 37/36/36-lowram/24; HP SM-S928B tidak dipakai lagi |
| HUM-013 | Data developer untuk privacy policy | owner | — | Done | Owner 2026-11-20: nama "LordTetsu", negara Indonesia, email kontak `tetsulord@gmail.com` (HO-0086) |
| HUM-014 | Buat Google Form feedback closed test + atur Google Group hanya owner yang bisa posting (`SUPPORT/CLOSED_TEST_PLAYBOOK.md` §1.1) | owner | HUM-002, HUM-007 | Done | Form: https://docs.google.com/forms/d/e/1FAIpQLSfm-W6rmSw7AA5cwHk36E67by-trXolkKuuVkTDK3NDHB6Txw/viewform (HTTP 200, tanpa "saldo"); Group `split-bill-tester@googlegroups.com` ("Split Bill Testers", HTTP 200, deskripsi berisi link Form) |
| HUM-015 | Akun Cloudflare gratis + MFA + API token terbatas (baru saat kerja FX v1.1) | owner | BE-002 | In progress | Owner 2026-11-23: akun Cloudflare (Free) + MFA aktif; Account ID `cd5cc2729d2080558c853cc7b4fb266f`. Token API scoped (Workers Scripts Edit + D1 Edit) ditunda sampai kerja v1.1 FX (S2) |
| HUM-016 | Sebelum G6: putuskan GitHub Pro (berbayar) atau repo publik agar environment secrets, reviewer & branch protection tersedia; sampai itu berlaku model Free (`INFRA/ENVIRONMENTS.md` §3) | owner | — | Done | 2026-11-29: repo publik dieksekusi via OPS-012 setelah konfirmasi akhir owner |
| HUM-017 | (Opsional, ~2 menit) Firebase Console → Test Lab → Robo → Select dimensions: tempel daftar model fisik/virtual API 36/37 | owner | — | Todo | |
| HUM-018 | Pastikan nama developer di Play Console (Settings → Developer account → Account details) persis `LordTetsu` agar sama dengan privacy policy | owner | HUM-002 | Done | Owner 2026-11-20: nama developer Play Console = `LordTetsu` (sama dengan privacy policy) |
| HUM-019 | PCAPdroid + HP kedua untuk uji transfer antar-perangkat | owner | OPS-008 | Done | Owner 2026-11-23: **terima residual** — tanpa uji D2D nyata (dua HP fisik); diganti review `dataExtractionRules` + simulasi local transport di emulator; PCAPdroid dipasang agent di emulator saat OPS-008 |
| HUM-020 | (Opsional) Ajukan permintaan build OpenSSL 3.6.5 ke ronickg/ndkports atau op-sqlite dari akun GitHub owner | owner | — | Todo | |
| HUM-021 | (Opsional, saat closed test) foto 1 struk Anda dengan mode 200 MP lewat app; laporkan hanya diterima/error/crash | owner | MO-031 | Todo | |
| HUM-022 | (Opsional) ajukan issue upstream op-sqlite soal `load_extension` dengan draft di `INFRA/security/REVIEW-cycle5.md` §2.4 | owner | — | Todo | |
| HUM-023 | Setujui batch 2 string id (35 string + kategori bawaan + 2 pertanyaan) di `DESIGN/specs/HUM-006-id-review.md` §7 | owner | UX-006 | Done | Owner 2026-11-23: "setuju batch 2 + ikut rekomendasi" — 35 string id + kategori bawaan disetujui; Q1 "Minggu", Q2 "Kebutuhan dapur"/"Belanja" (sesuai MICROCOPY rev 7, tanpa perubahan string) |
| HUM-024 | Tambah pertanyaan check-in C1–C4 secara manual ke Google Form closed test yang sudah live (setelah Q8, semua opsional, teks persis `SUPPORT/CLOSED_TEST_PLAYBOOK.md` §3.1). **Jangan jalankan ulang script** (membuat form + link baru) | owner | HUM-014 | Todo | Sebelum closed test D8 (~Apr 2027) |
| HUM-025 | Setujui 8 string id baru batch 3 (`DESIGN/specs/HUM-006-id-review.md` §8) | owner | UX-006 | Todo | |
| HUM-026 | Listing Play: (1) review native teks id `LISTING_COPY_v1.0.md` §4; (2) konfirmasi `tetsulord@gmail.com` boleh tampil publik di Play atau beri alamat support lain; (3) konfirmasi baris "Tanpa iklan"; (4) opsional batasi negara (PM: semua negara) | owner | PM-004 | Todo | |
| HUM-027 | Ganti nama app di Play Console "Expense Tracker" → en `Split Bill & Expense Tracker` / id `Split Bill & Catat Pengeluaran` (langkah di `RELEASE/play/LISTING.md` §1), kirim screenshot | owner | HUM-002 | Todo | ~3 menit, gratis, tanpa review selama Draf |

## F0 — Align

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| PM-001 | Release train + scope MVP v1.0 | lt-product-manager | — | Done | `RELEASE_PLAN.md` rev 2: akun personal, koreksi REVIEW-PM-001, ML Kit + disclosure, residual risk diterima, tanggal Mei–Jun 2027 |
| PM-002 | Traceability matrix PRD → task → acceptance | lt-product-manager | PM-001 | Review | `DOCS/TEAM/product/TRACEABILITY.md` |
| PM-003 | User stories v1.0 Given/When/Then | lt-product-manager | PM-001 | Done | `MONEY_RULES.md` rev 3 (R3-1..R3-8: basis adjustment setelah diskon, BILL_TOO_LARGE subtotal, I8 → I8a/I8b, tanggal FX); money-ref 82/82, `03366f5cdd61cfda` OK |
| QA-001 | Test strategy + device/locale matrix | lt-qa-engineer | PM-001 | Done | TEST_STRATEGY §6 matriks emulator + §6.1 residual R-E1..R-E7 untuk PM |
| AN-001 | KPI v1.0 dari Play Console (tanpa SDK analytics) | lt-analytics-support | PM-001 | Done | FAQ rev 2 (16 penggantian UX, rewrite DevOps, teks persis PM, entri policy+kontak), EVENT_TAXONOMY aturan 7–9, KPI "rasio basis terpasang"; DevOps konfirmasi 2 penyesuaian kata (HO-0125); review DevOps/PM/UX ditutup (HO-0083, HO-0097, HO-0102) → Done 2026-11-29 |

## F1 — Foundation & spikes

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| UX-001 | Design tokens RN dari Ledger Flow | lt-ux-designer | — | Done | `DESIGN/specs/TOKENS.md` v1.1 (aturan shadow, lineHeight, ikon dari HO-0009) |
| UX-002 | Flow + screen spec v1.0 (epic ONB, EXP, SPL, SET, RCP, DAT) | lt-ux-designer | PM-003 | Review | flows + 16 screens diperbarui (hooks, aturan B1–B8, jawaban PM) |
| UX-003 | Inventaris komponen | lt-ux-designer | UX-001 | Review | `DESIGN/specs/COMPONENTS.md` v0.2 (38 komponen) |
| UX-006 | Microcopy v1.0 en/id (disclosure lokal, OCR draft, empty/error) | lt-ux-designer | UX-002 | Review | MICROCOPY rev 7 (+22 key: kategori bawaan, tanggal Dari/Sampai, chip periode, persen); batch 2 id menunggu owner |
| OPS-001 | `.gitignore`, CI PR, Dependabot | lt-devops-security | — | Done | `.github/gitleaks.toml` allowlist sempit (path + bentuk + aturan), canary 4/4 tertangkap; CI hijau 3e600a1 & ce5a57a |
| OPS-002 | Threat model scope lokal (bersama BE) | lt-devops-security | PM-001 | Done | `INFRA/security/THREAT_MODEL.md` rev 3: T4 batas baru (I1–I11), §7.5 input PoP/refresh |
| MO-002 | Toolchain baseline, API level, build variants | lt-mobile-engineer | — | Done | `MOBILE/decisions/ADR-MO-001-…`, `MOBILE/DEVELOPMENT.md`; lint 0 error, tsc OK, jest 1/1, assembleDebug OK (diverifikasi ulang orkestrator) |
| MO-002a | Bereskan warning lint `no-unstable-nested-components` | lt-mobile-engineer | MO-004 | Done | `tabIcon()` level modul; eslint 0 warning |
| MO-003 | ADR arsitektur mobile | lt-mobile-engineer | PM-001 | Done | `ADR-MO-002` + Decision 9 (C1–C7 dari BE, HO-0029/0050), `ADR-MO-003-test-tooling.md` |
| MO-010 | Spike persistence terenkripsi (SQLCipher + Keystore) | lt-mobile-engineer | MO-003 | Done | ADR-MO-004 **Accepted** dengan syarat (`INFRA/security/REVIEW-ADR-MO-004.md`): K1/K2 → MO-046, smoke DB-open R8 sebelum G2, pengecualian OpenSSL EXC-OPS-001 s.d. 2026-12-20 |
| MO-030 | Spike receipt/OCR (ML Kit, Photo Picker, PdfRenderer, share-in) + salinan kerja ≤4096 px tanpa EXIF, ukur file 200 MP di D3 | lt-mobile-engineer | MO-003 | Done | ADR-MO-005 Accepted; kode intake native baru + `limit`, NO_ACTIVITY; JVM `CopyBoundedTest` 4/4 (diverifikasi orkestrator); wiring UI dialog → MO-031 |
| MO-012 | Money & currency domain | lt-mobile-engineer | MO-003, PM-003 | Done | Engine + Hermes 15/15 (QA-015); I8-CX, ADJ-03, GV-15e, property I8a/I8b ditambahkan | split | ledger | people`; 90 test (83 golden + 6 property), FC 10k run lulus, diferensial 40.012 kasus 0 selisih; setelah merge jest 105 lulus (diverifikasi orkestrator). Done setelah self-check Hermes di perangkat (MO-012a) |
| QA-002 | Golden vectors + property-based invariant suite | lt-qa-engineer | PM-003, MO-012 | In progress | `QA/cases/money-split.md` rev 2 final (calculation_version 1); port Jest menunggu MO-012 (QA-009) |
| REL-001 | Package `com.lord.expenseTracker` (owner), versioning, signing, track plan | lt-release-manager | PM-001 | Done | `RELEASE/IDENTITY.md` §1 rev 2 (`com.lord.expenseTracker`, aturan R1–R10), `SIGNING.md`, `TRACKS.md`; diimplementasikan MO-006. Cek AAB → REL-008 |
| REL-002 | Privacy policy + hosting gratis (Pages privat berbayar) | lt-release-manager | OPS-001 | Done | **Tayang:** https://lordtetsu.github.io/splitbill/privacy/ dan /id/ — HTTP 200 keduanya; review DevOps PASS (`INFRA/security/REVIEW-privacy-policy.md`); commit publik c6d029e |
| MO-006 | Rename applicationId/namespace ke `com.lord.expenseTracker` (keputusan owner, DEC-T-035), label "Split Bill", versi & signing release dari env (HO-0037, HO-0043) | lt-mobile-engineer | REL-001 | Done | aapt2: `package: name='com.lord.expenseTracker'`, label "Split Bill"; terpasang & berjalan di SM-S928B; `bundleRelease` tanpa env gagal dengan pesan jelas; tanpa fallback debug key (diverifikasi orkestrator) |
| OPS-006 | Workflow nightly: Jest 10k property runs + emulator Maestro (HO-0035) | lt-devops-security | OPS-001, QA-001 | Review | `.github/workflows/nightly.yml`; budget 2.000 menit/bln (estimasi ~775) di `INFRA/README.md`; dispatch butuh file di main |
| REL-006 | Privacy policy en/id di `RELEASE/site/` (deklarasi ML Kit, nama developer) | lt-release-manager | HUM-011, HUM-013 | Done | Policy v1.0 en + id efektif 2026-11-20; banner DRAFT & ID internal dihapus; gate grep kosong; dipublikasikan (REL-002) |
| OPS-004 | Pipeline rilis: AAB bertanda tangan, versionCode, upload ke Play internal — harus siap untuk build closed test G2 (dipindah ke F1–F2) | lt-devops-security | OPS-001, REL-001, HUM-003 | Review | `.github/workflows/release.yml`: repository secrets (GitHub Free, DEC-T-071), tag harus di main/release/*, internal track saja; dry-run menunggu HUM-009 |
| QA-007 | Hitung ulang vectors sesuai MONEY_RULES (PF-01, GV-15/15b, tie-break, hybrid, adjustment, pajak) | lt-qa-engineer | PM-003 | Done | `node QA/tools/money-ref.mjs` → 68 passed, 0 failed, fingerprint `03366f5cdd61cfda` (dijalankan ulang orkestrator) |
| REL-008 | Sebelum upload pertama: cek AAB = `com.lord.expenseTracker` (`bundletool dump manifest`), tanpa CAMERA/AD_ID, authority FileProvider dari `${applicationId}` | lt-release-manager | MO-006, MO-030, OPS-004 | Blocked | CHECKLIST rev 2 (A9 releaseVerify tak terunggah, A10 versi OpenSSL, B6 PASS, B8 M1). Butuh AAB pertama: G2 build + secret HUM-009 di `play-release` + tag rc |
| MO-044 | Build AAR OpenSSL 3.6.5 sendiri (verifikasi PGP), Maven in-repo, dependencySubstitution + verification — syarat C1 sebelum G2 | lt-mobile-engineer | MO-010 | Done | ADR-MO-006 Accepted (`INFRA/security/REVIEW-ADR-MO-006.md`); rebuild Linux cocok (https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/45227527429). M1 → MO-075 |
| OPS-009 | Laporkan build Android CI pertama di push ke main sebagai bukti C2 di runner bersih | lt-devops-security | merge ke main | Blocked | `main` = aa3d2c6 (2 commit awal), belum ada run CI di main; butuh merge `team/v1.0` → `main` |
| OPS-010 | Job CI: build ulang AAR OpenSSL dengan `gpg` di Linux dan cocokkan sha256 yang di-commit | lt-devops-security | MO-044 | Done | `.github/workflows/openssl-aar.yml` + `compare-openssl-aar.sh`; hijau di GitHub: https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/45227527429 (d992da3 memperbaiki pin-check) |
| OPS-011 | Cek advisory OpenSSL (C4) & keputusan tutup/perpanjang EXC-OPS-001 sebelum 2026-12-20 | lt-devops-security | MO-044 | Done | EXC-OPS-001 CLOSED (ADR-MO-006 Accepted); cek advisory bulanan otomatis `.github/workflows/openssl-advisory.yml` |
| OPS-012 | Publikasikan repo: tulis ulang author (37 commit) → arsipkan repo privat lama (rename, tetap privat) → repo publik baru dengan riwayat bersih → Environment `play-release` + reviewer owner, branch protection, secret scanning/push protection | orchestrator + lt-devops-security | HUM-016 | Review | 2026-11-29: author 44 commit → LordTetsu noreply (0 rujukan identitas lama di commit/isi), gitleaks 0 leak (fingerprint di-remap, 6b0fd84); repo lama → `SplitBillExpenseTracker-private-archive` (privat); repo publik baru + PR #1 baru; secret scanning + push protection aktif; `main` dilindungi (cek gitleaks, tanpa force push/hapus); Environment `play-release` (reviewer owner, tag `v*`). CI + OpenSSL hijau di 6b0fd84. Sisa: hapus repo arsip (konfirmasi owner) + `release.yml` memakai environment; 2026-11-29: `release.yml` memakai `environment: play-release`, ENVIRONMENTS §3 ditulis ulang + diverifikasi (gh api read-only); G-1..G-4 diterapkan orkestrator (Dependabot alerts + security updates, admin bypass `play-release` off, approval semua kontributor eksternal, private vulnerability reporting) dan diverifikasi. Sisa: hapus repo arsip (owner) |
| OPS-013 | Run pertama workflow GitHub baru (M3): `openssl-aar.yml` hijau, URL dicatat di REVIEW-ADR-MO-006 | lt-devops-security | OPS-010 | Done | Run hijau di repo publik: https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/46168263587 (6b0fd84), dicatat di REVIEW-ADR-MO-006 M3; run 45227527429 = repo lama (arsip) |
| OPS-014 | Cek OpenSSL manual bulanan sampai `openssl-advisory.yml` ada di `main` (jadwal hanya jalan dari default branch) | lt-devops-security | — | Todo | |
| OPS-015 | Triase 8 alert Dependabot (G-1): `MOBILE/Gemfile.lock` activesupport 6.1.7.10 (2 high/3 medium), concurrent-ruby 1.3.3 (1 high/2 low, dipin `< 1.3.4` template RN); npm minimatch 10.2.6 (medium). Semua tooling build/iOS, bukan runtime Android — putuskan bump atau dismiss dengan alasan sebelum G4 | lt-devops-security | — | Todo | https://github.com/lordtetsu/SplitBillExpenseTracker/security/dependabot |

## F2 — Local-first core

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| MO-011 | Domain model & repositories (ID siap-sync, revisi, tombstone) | lt-mobile-engineer | MO-010 | Review | b475c83: entity domain + port repository + repository SQLCipher + migrasi 002 + event UoW; test di `node:sqlite` dengan migrasi asli; round-trip 6 entity di emulator, insert 10k 135 ms; BE review m002 (HO-0155) |
| BE-006 | Review model data lokal untuk kompatibilitas sync v1.3 | lt-backend-engineer | MO-011 | Done | `BACKEND/reviews/REVIEW-MIGRATION-004-006.md`: m004–m006 aman untuk sync (F1/F2/E1/E2 ditutup); jest 4 suite/60 tes; probe constraint node:sqlite. R1 → MO-077, R2 → kontrak S6–S9 |
| MO-004 | Design system & navigasi layar v1.0 | lt-mobile-engineer | UX-001, UX-002 | Review | UX-005: lulus dengan perbaikan F1–F16 (0 S1, 6 S2) → MO-060/MO-061; kontras AA, target ≥48dp, TalkBack OK |
| UX-004 | Mockup light mode 5 layar v1.0 | lt-ux-designer | UX-001 | Todo | |
| UX-005 | Design review implementasi tema | lt-ux-designer | MO-004 | Done | `DESIGN/reviews/UX-005-design-review.md` (emulator 360dp, terang/gelap, font 1.0/2.0) |
| MO-005 | i18n/a11y foundation en + id, pseudo-RTL | lt-mobile-engineer | MO-004 | Review | f8e8185 + 1600b20 + 33d74f7: `t()` ICU-lite tanpa dependensi, 495 key en/id dari MICROCOPY rev 5, tes drift; native review HUM-006 Done |
| MO-013 | Guest onboarding & preferences | lt-mobile-engineer | MO-005, MO-010 | Review | 470212d: preferensi bahasa/format/zona waktu/awal minggu (m005) + dialog ganti mata uang |
| MO-014 | Expense/income + dashboard + laporan | lt-mobile-engineer | MO-011, MO-012, MO-013 | Review | 470212d: use case + layar Home/Transaksi/Form/Periode di repository nyata; bukti emulator (buat/ubah/hapus, bertahan setelah force-stop, total benar); jest 247; QA verifikasi AC (HO-0198) |
| MO-015 | Bill split manual (semua metode FR-023) | lt-mobile-engineer | MO-012, MO-014 | Done | QA c7 (`QA/reports/2026-11-23-cycle7-verification.md` §2): perangkat 16.923/24.539/24.538 = 66.000; `QA/tests/jest/mo015.qa.test.ts` 4/4; VC-09 kill saat confirm 20/20 (D1) |
| MO-016 | Settlement ledger (reversal, OVERPAID) | lt-mobile-engineer | MO-015 | Done | 6620fc8 (pra-rewrite); QA c7b `QA/reports/2026-11-29-cycle7b-verification.md` §1–2: Jest 13/13, suite 304 lulus, money-ref 92/0; emulator API 37 GV-06/17/18/19, VC-06, ST-SET-03, ST-EXP-04 AC5, bertahan kill -9; koreksi rollback satu UoW; property 300 langkah I9/A20. Cacat tampilan → MO-078 (UX S2 + D-QA-C7B-02/03), wajib sebelum G2 |
| MO-040 | Verifikasi domain & persistence | lt-mobile-engineer | MO-014, MO-015, MO-016, QA-002 | Todo | |
| QA-003 | Acceptance G2 (offline, force-close) | lt-qa-engineer | MO-040 | In progress | |
| MO-003a | ESLint `no-restricted-imports` untuk aturan layer | lt-mobile-engineer | MO-011 | Todo | |
| QA-006 | Maestro P0 flow J1–J5 + dry run emulator API 36 & 24 | lt-qa-engineer | MO-004, MO-013, OPS-006 | Todo | |
| UX-008 | Hapus flag PENDING di spec UX-002 sesuai MONEY_RULES & keputusan PM | lt-ux-designer | PM-003 | Done | Flag PENDING dihapus; string baru dari PM & stories rev 3 ditambahkan |
| UX-009 | Design review onboarding & layar R8 hasil implementasi | lt-ux-designer | MO-013 | Todo | |
| QA-008 | Cek key microcopy di CI (key spec ⊆ MICROCOPY, en+id tidak kosong) | lt-qa-engineer | UX-008, OPS-001 | Todo | |
| QA-009 | Port vectors ke Jest (`MOBILE/__tests__/invariants/`) + generator property | lt-qa-engineer | MO-012 | Todo | |
| UX-010 | Konvensi testID + daftar hook per layar di spec UX-002 (QA F-1) | lt-ux-designer | UX-002 | Review | G-1/G-2/G-3/G-5 ditutup (`-error` hook, rename camera-unavailable, indeks baris orang); QA re-run (HO-0127) |
| OPS-007 | Cek patch OpenSSL di review dependensi bulanan | lt-devops-security | MO-010 | Done | Dicakup `.github/workflows/openssl-advisory.yml` (OPS-011); cek manual 2026-11-28 "Pinned 3.5.9 · latest 3.5.9 · EOL 2030-04-08"; parsing pin diperbaiki untuk komentar di baris VERSION |
| QA-010 | Vectors baru C-3, C-4, TX-09, NEG-01 + test SPL-03 AC6, SPL-04 AC5, RCP-01 AC6 | lt-qa-engineer | PM-003 | Review | `QA/cases/money-split.md` rev 3, `money-ref.mjs` 82/82, fingerprint suite `d2afb79b70ae43b7`, rev 2 terkunci `03366f5cdd61cfda` (diverifikasi orkestrator); PM konfirmasi C-2a/b, NEG-01b (HO-0109) |
| MO-038 | Hapus bill tanpa catatan pembayaran (ST-SPL-04 AC5) | lt-mobile-engineer | MO-015, MO-011 | Review | `deleteBill` tolak bila ada payment, tombstone dalam satu UoW; tes use case + emulator |
| MO-012a | Baca log `[money-self-check] 12/12 PASS` di perangkat (Hermes) | lt-mobile-engineer | MO-012 | Done | Laporan agent: `[money-self-check] 15/15 PASS engine=hermes` di emulator lt-api37; re-capture orkestrator gagal (JS tidak termuat via Metro) → verifikasi independen QA-015 |
| MO-005a | Helper list formatter `{names}` (Hermes tanpa `Intl.ListFormat`) | lt-mobile-engineer | MO-005 | Done | `formatList()` + tes en/id ("Saya, Ana, dan Budi") |
| QA-011 | Setup property `fc.configureGlobal` dari FC_NUM_RUNS/FC_SEED + port vectors rev 3 ke Jest | lt-qa-engineer | MO-012 | Todo | |
| QA-012 | Ganti I8 dengan I8a/I8b di TEST_STRATEGY + vectors ADJ-03, GV-15e, contoh-balik MO; terbitkan fingerprint rev 4 | lt-qa-engineer | PM-003, MO-012 | Done | `money-ref.mjs` 92/0; rev 2 `03366f5cdd61cfda` OK, rev 3 `d2afb79b70ae43b7` OK, rev 4 `79edfd8d633cacc4` (diverifikasi orkestrator); I8 → I8a/I8b di TEST_STRATEGY |
| MO-045 | Test engine R3-1 (basis adjustment setelah diskon), R3-2 (BILL_TOO_LARGE subtotal), I8a/I8b | lt-mobile-engineer | QA-012 | Todo | |
| MO-046 | K1 persempit pemetaan DB_KEY_INVALID di VaultModule.unwrap; K2 `@Synchronized` loadOrCreate/wipe; tanpa loadExtension (S1) — sebelum G2 | lt-mobile-engineer | MO-010 | Done | K1/K2/D1/S1 ditutup DevOps (`INFRA/security/REVIEW-cycle5.md` §1, REVIEW-ADR-MO-004 §Closure); residual `debugUnwrapFault` Informational; D2 (komentar) di MO-046 follow-up |
| QA-015 | Verifikasi independen self-check Hermes & harness MO-010 pada build debug ber-JS bundel (tanpa Metro) di emulator | lt-qa-engineer | MO-012 | Done | `[money-self-check] 15/15 PASS engine=hermes` + harness MO-010 di D1, D4, D5 (bundle aset, tanpa Metro); `ledger.db` yang ditarik → "file is not a database" |
| MO-054 | Composition root: buka ledger, bangun repository & UoW, bungkus `withDbFaults` di __DEV__ | lt-mobile-engineer | MO-011, MO-004 | Review | Composition root + routing launch (DbOpenFailed retry-only, DbKeyMissing 2 tahap → reset 2 langkah), preferensi di DB (m003); **smoke R8 rilis: DB terbuka saat launch** di emulator-5556 (PER-04); jest 208 lulus, lint 0 warning (diverifikasi orkestrator) |
| MO-055 | Hapus-semua juga menghapus `app_webview/` & `WebViewChromiumPrefs.xml`, atau cegah inisialisasi WebView (temuan F2) | lt-mobile-engineer | MO-037 | Done | 2 entri WebView ditandai debug-only; release bersih (PRV-13 PASS) |
| MO-048 | Layar lisensi OSS (OFL & Apache dari `assets/fonts`) | lt-mobile-engineer | MO-004, MO-037 | Todo | |
| UX-011 | Desain state peluncuran `DB_SCHEMA_TOO_NEW` (downgrade diblokir) | lt-ux-designer | — | Done | onboarding.md §6 DbSchemaTooNew (hanya tombol Google Play, tanpa reset/tulis DB); MICROCOPY rev 6; review OPS/REL |
| QA-017 | Jalankan PER-02 (kill -9 di tengah UoW ×20) & PER-04 (DB open di build R8) | lt-qa-engineer | MO-054 | Done | PER-02 20/20 (API 24) + 20/20 (API 37); PER-04 PASS di build R8 API 25 (DB terbuka, data bertahan); unit payment/delete-all butuh hook MO-070 |
| MO-059 | Migrasi 004: `payment_event.occurred_on/occurred_tz` (F1) + `allocation_input` bertipe & guard hitung-ulang saat simpan, tolak null (F2); E1/E2 enqueue — sebelum freeze v1.0 | lt-mobile-engineer | MO-011 | Review | 470212d: m004 (F1 trigger + backfill UTC; F2 `checkAllocation` + guard; E1/E2), 13/13 tes; re-check BE (HO-0196) |
| MO-057 | Implementasi layar `DB_SCHEMA_TOO_NEW` (setelah desain UX-011) | lt-mobile-engineer | UX-011, MO-054 | Done | 6d4f9ae, 850d018: layar DbSchemaTooNew (market:// → https → banner noStore), `packageName()` runtime; emulator 5558: hanya hook `db-schema-too-new-*`, sha256 DB tak berubah |
| MO-058 | Tambah ikon `hourglass_empty`, `file_download_off` ke subset font | lt-mobile-engineer | — | Todo | |
| MO-060 | Aturan teks besar UX-005: app bar (L1), tab `nav.tab.*` + ikon saja ≥1.3 (L2), ListRow bertumpuk (L3), ConfirmDialog scroll (L4), `app.shortName` | lt-mobile-engineer | UX-005 | Done | a5855a3; UX re-review `DESIGN/reviews/C7B-design-review.md` §3 PASS (F1–F14, F16; review dari kode — layout 200% tetap dicek QA di perangkat) |
| MO-061 | Polesan S3 UX-005 (F8–F14) + F6/F7 (baris preferensi bisa ditekan, picker mata uang nama+kode 56dp) | lt-mobile-engineer | UX-005 | Done | a5855a3; UX re-review `DESIGN/reviews/C7B-design-review.md` §3 PASS; tindak lanjut S4 (margin chip, fallback nama mata uang) → MO-080 |
| MO-064 | Seed kategori bawaan saat onboarding selesai (`default_key`, label via key) | lt-mobile-engineer | UX key `category.default.*` | Done | 6d4f9ae, a5855a3: 13 kategori bawaan di-seed di unit Finish (idempoten), "other" terakhir, string rev 7 terpasang; tes transactions/launch/i18n |
| MO-065 | Layar Settings → Kategori: tambah, ubah nama, arsip, pulihkan | lt-mobile-engineer | MO-014 | Todo | |
| MO-066 | ADR + date picker native untuk form transaksi, filter, periode kustom | lt-mobile-engineer | — | Todo | |
| MO-067 | Ringkasan split di Home, baris piutang/utang di laporan, DraftBanner | lt-mobile-engineer | MO-015, MO-016 | Todo | |
| MO-070 | Hook debug kill setelah statement ke-n dalam UoW (payment, delete-all, wipe) untuk PER-02 & PRV-14 | lt-mobile-engineer | — | Review | b2af9df: `ltdebug://fault/uow-kill?after=<n>` (unit SQL + langkah wipe, debug saja); tes `dbFaults.test.ts`; perangkat: kill setelah statement 3/4/6, relaunch tanpa sisa; APK rilis tanpa `LtDebug`/`uow-kill` |
| MO-071 | Baca `user_version` sebelum `PRAGMA journal_mode=WAL` (DbSchemaTooNew tak menulis DB); `engines.node` `>=22.13.0 <23` | lt-mobile-engineer | MO-057 | Done | 6d4f9ae: `user_version` dibaca sebelum pragma yang menulis (tes persistence); `engines.node` `>=22.13.0 <23` |
| MO-073 | Follow-up editor bill: diskon per item, urutan ulang, ganti nama peserta, ganti mata uang draft (rescale), komponen "item tertentu"/basis kustom, riwayat revisi, a11y label baris total | lt-mobile-engineer | MO-015 | Todo | |
| MO-074 | Peta region → mata uang dari CLDR untuk baris "Disarankan" di picker (ganti pencocokan prefiks) + "3 terakhir dipakai" | lt-mobile-engineer | MO-061 | Todo | |
| MO-075 | **M1 ADR-MO-006:** pindah AAR ke OpenSSL **3.5.x LTS** + `llvm-strip --remove-section=.comment`; bukti `cipher_provider_version` + PER-04; `openssl-aar.yml` hijau (sebelum G6, paling lambat 2027-01-31) | lt-mobile-engineer | MO-044 | Review | b2af9df: OpenSSL **3.5.9** LTS (gpg VALIDSIG, sha256 resmi), `.comment` dibuang, 2 build identik AAR `f07b51d4…`; runtime `cipher_provider_version` = 3.5.9; DB dari 3.6.5 terbuka utuh; PER-04 release lt-api36 + lowram OK; M2 ukuran AAR −144 KB. `openssl-aar.yml` hijau (rebuild Linux cocok): https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/46203413408. Menunggu review DevOps (HO-0255) |
| MO-076 | D-QA-C7-01 (S3): simpan form transaksi kosong → fokus input + aksesibilitas ke field invalid pertama, dengan tes | lt-mobile-engineer | MO-014 | Review | b2af9df: fokus input + pembaca layar ke field invalid pertama, timer dibersihkan saat unmount; tes `expense.test.tsx` (gagal bila cleanup dihapus); release lt-api36 amount `focused=true`. TalkBack belum dicek di perangkat → QA |
| MO-077 | Migrasi m007: unique index `payment_event_one_correction` + trigger `payment_event_link_shape` (`PAYMENT_LINK`) untuk bentuk reversal/koreksi, dengan tes (BE R1) | lt-mobile-engineer | MO-016 | Review | b2af9df: m007 `payment_link_shape` (unique index satu koreksi + trigger `PAYMENT_LINK`); tes 6 baris probe + kasus tambahan, gagal tanpa m007; diterapkan di DB perangkat (`user_version 7`) |
| MO-078 | Perbaikan UX MO-016 P1–P8 (C7B §1): nominal ganda di Settlements (S2), error dari-siapa `payment.error.fromRequired` (S2), `bill.paidBy`, ScreenFrame close, InfoBanner info, a11y riwayat, `bill.delete.failed`; + D-QA-C7B-02 (S3, chip OVERPAID tanpa nominal) & D-QA-C7B-03 (S4, caption/content-desc nama berulang); **wajib sebelum G2** | lt-mobile-engineer | MO-016 | Todo | |
| MO-079 | Perbaikan UX MO-015 (C7B §2): konfirmasi `dialog.discardDraft` sebelum buang draf (S2), testID `other-fee`, key error item/shares, nama via `formatList` | lt-mobile-engineer | MO-015 | Todo | |
| MO-080 | UX kecil (C7B §3–4): `marginEnd` chip ScreenFrame, nama mata uang id fallback ke en, tanpa subtitle bill share tanpa merchant (label TalkBack ganda) | lt-mobile-engineer | MO-061 | Todo | |
| MO-081 | D-QA-C7B-01 (S3): di font scale tepat 1.3 label tab masih tampil (dugaan float 1.29999995 vs `>= 1.3` di `useLargeText`); tes batas untuk semua aturan | lt-mobile-engineer | MO-060 | Todo | |

## F3 — Bill & receipt

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| MO-031 | Receipt review flow + hapus lampiran saja | lt-mobile-engineer | MO-030, MO-015 | Todo | |
| MO-017 | Export CSV + JSON, share ringkasan bill | lt-mobile-engineer | MO-014, MO-016 | Todo | |
| MO-037 | Settings & lifecycle data lokal, exclude Auto Backup | lt-mobile-engineer | MO-013, OPS-005 | In progress | Exclusion backup/D2D selesai; alias Keystore 0 setelah wipe (emulator); UI hapus-semua & sisa WebView (MO-055) belum |
| OPS-005 | Review privasi & trafik jaringan v1.0 → jawaban Data safety | lt-devops-security | MO-010, MO-030, OPS-002 | In progress | OPS-005-PLAN rev 2 (D1 emulator, `adb root` layer 0, local transport wajib, D2D residual, PCAPdroid resmi + checksum) |
| QA-004 | Set struk uji sendiri + acceptance G3 | lt-qa-engineer | MO-031, MO-017 | In progress | Generator set OCR + dev set seed 1001 (deterministik, tidak di-commit), `score.py --selftest` PASS; pengukuran gate menunggu parser MO-031 |
| BE-032 | Spike sumber FX untuk v1.1 | lt-backend-engineer | BE-002 | In progress | `BACKEND/decisions/BE-032-fx-spike-notes.md`: aturan R3-7 + batas tanggal masa depan; riset vendor belum |
| PM-005 | Tetapkan ambang akurasi OCR X (sementara 80%) untuk ST-RCP-03 | lt-product-manager | MO-030, QA-004 | In progress | X = 85% (bersih ≥95%, buram ≥70%) provisional, diukur QA-004 di G3 dengan set sintetis seed baru |
| PM-006 | Putuskan ulang `MAX_PARTICIPANTS` (kini 20) sebelum freeze skema server v1.3, pakai hitungan permintaan closed test & support | lt-product-manager | AN-002 | Todo | `DOCS/TEAM/product/DECISIONS-cycle7.md` P7-1 |
| BE-034 | Kontrak OpenAPI proxy FX `GET /v1/fx/daily` | lt-backend-engineer | BE-002, BE-032 | Todo | |
| QA-013 | Kasus I11 tersisa (256 MP terima / +1 tolak, PNG 50 MP+1, HEIC API ≥28 & D5, AVIF, stream 64 MiB+1, multi-file share) + puncak memori OCR di D4 (O1) | lt-qa-engineer | MO-030 | Review | `QA/reports/2026-11-23-intake-corpus.md`: D4 25/25, D1 19/19, D5 22/26 (D-1, D-2); O1 D4 PASS (+116,3 MiB tanpa crash/LMK/ANR); SIZE-lie & foto 200 MP nyata Blocked |
| MO-047 | Smoke test build rilis: OCR & intake jalan setelah R8 | lt-mobile-engineer | MO-030, MO-031 | Todo | |
| MO-056 | Perbaiki D-1 (S2): crash PdfRenderer API 24 setelah PDF gagal dibuka | lt-mobile-engineer | MO-030 | Done | **D-1 CLOSED** oleh QA (`QA/reports/2026-11-23-cycle6-verification.md` §1): API 24/25/37, 10 putaran × 8 PDF rusak, 0 crash, 0 tombstone baru; build kontrol crash di API 25 |
| QA-016 | PRV-21 cek 4 + O3 di build rilis | lt-qa-engineer | MO-031 | Todo | |
| QA-018 | Ulang D4 dengan `ro.config.low_ram=true` + skin 360dp untuk cabang O1 | lt-qa-engineer | MO-031 | Todo | |
| QA-019 | Di D5 (API 24) saat host senggang: VC-09, NEG-01b, filter kategori ST-EXP-03, ST-ONB-02 | lt-qa-engineer | — | Blocked | Host tidak pernah idle (load 12–17); ST-EXP-04 AC5 sudah lulus di API 37 + Jest. Ulang di API 24 + TC-SET-16-01 saat host senggang |
| QA-021 | Privasi logcat build rilis untuk data pembayaran (catatan, nama, nominal) sebelum G5 | lt-qa-engineer | MO-016 | Todo | |
| MO-068 | **F-R8-1 (S2, blocker G3):** keep rule R8 untuk ComponentRegistrar ML Kit; bukti OCR jalan di build rilis | lt-mobile-engineer | MO-031 | Done | QA c7 §1: release `ComponentDiscovery=0 FATAL=0` API 37 + 24; releaseVerify `ocr PASS` 6/6. **F-R8-1 CLOSED** |
| MO-069 | Pembersihan `files/receipts/` saat launch terhadap tabel lampiran (D-QA-C6-01, S3) | lt-mobile-engineer | MO-031, MO-037 | Todo | |
| MO-072 | R1 PdfProbe: `acquireUnstableContentProviderClient`, DeadObjectException → null (sebelum RC G5) | lt-mobile-engineer | MO-056 | Done | ed37e96; QA c7b `QA/reports/2026-11-29-cycle7b-verification.md` §3: API 24, 4 pasang PDF terenkripsi/rusak → valid, pid 3318 tetap, PDF valid terbuka 2 halaman, 0 crash/tombstone |

## F5 — Hardening

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| UX-007 | Review aksesibilitas + kesiapan RTL build v1.0 | lt-ux-designer | MO-031, MO-017 | Todo | |
| MO-041 | Verifikasi platform & UX di matriks QA | lt-mobile-engineer | MO-031, MO-037 | Todo | |
| MO-042 | Release review privasi/keamanan scope lokal | lt-mobile-engineer | OPS-005, MO-041 | Todo | |
| PM-004 | Input copy listing en/id + negara | lt-product-manager | HUM-005 | Review | `DOCS/TEAM/product/LISTING_COPY_v1.0.md`: en/id judul (28/30), deskripsi singkat (75/76), lengkap (1.938/2.119), aturan klaim, semua negara Play; menunggu HUM-026 + REL-004 |
| QA-005 | Regression RC + pre-launch report → verdict G5 | lt-qa-engineer | MO-041, MO-042, UX-007 | In progress | `QA/reports/G5-template.md` (tabel residual + D-3); `privacy-claims.md` rev; PRV-13 PASS, PRV-14 10/10 (atomisitas wipe belum terbukti) |
| QA-014 | Logcat build rilis saat OCR (semua tag termasuk ML Kit): tanpa teks OCR, nama file, URI (O3) | lt-qa-engineer | MO-031 | Todo | |
| MO-049 | `fontsFor(locale)` ar/hi/zh + alpha bayangan light scheme | lt-mobile-engineer | MO-005 | Todo | |

## F6 — Store release

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| REL-003 | App content Play: Data safety, IARC, 13+, deklarasi fitur finansial, privacy URL | lt-release-manager | OPS-005, REL-002, HUM-002 | In progress | Draf `RELEASE/play/DATA_SAFETY.md`, `PERMISSIONS.md`, `CONTENT_RATING.md`; tak lagi menunggu HUM-002; jawaban Data safety menunggu OPS-005, audiens 13+/fitur finansial menunggu REL-007 |
| REL-004 | Store listing en/id: screenshot, feature graphic | lt-release-manager | PM-004, QA-005 | In progress | `RELEASE/play/LISTING.md`: nama app en `Split Bill & Expense Tracker` (28) / id `Split Bill & Catat Pengeluaran` (30) = `app.name`; langkah rename owner (HUM-027); deskripsi menunggu PM-004, screenshot menunggu build QA-005 |
| REL-005 | Internal → closed → produksi, staged rollout, rollback | lt-release-manager | OPS-004, REL-003, HUM-002 | In progress | `RELEASE/ROLLBACK.md` baru; TRACKS.md rev 4 (S4 dicek ulang 2026-11-29: ≥12 tester × 14 hari berturut-turut). **v1.0.0 tidak bisa staged rollout** (Play Help 6346149): 100% negara peluncuran, staged mulai update pertama |
| MO-043 | Release build siap store | lt-mobile-engineer | QA-005, OPS-004 | Todo | |
| AN-002 | Monitoring peluncuran & support (vitals, email, FAQ) | lt-analytics-support | AN-001, REL-005 | In progress | `SUPPORT/CLOSED_TEST_PLAYBOOK.md` rev 2 (D8 dipecah 2a/2b/2c, check-in C1–C4, aturan cakupan, balasan support §4), `SUPPORT/FAQ.md` rev 3, form script + RECRUITMENT_KIT H+8 diperbarui, `ANALYTICS/KPI.md` §1.2. Monitoring vitals menunggu build closed (REL-005) |
| AN-003 | Review mingguan `ANALYTICS/reports/<date>.md` (mulai closed test) | lt-analytics-support | REL-005 | Blocked | Butuh build closed-track terbit (REL-005); template di KPI.md §4 |
| AN-004 | `SUPPORT/PLAYBOOK.md`, `REVIEW_REPLIES.md`, `INCIDENT_RUNBOOK.md` | lt-analytics-support | AN-001 | Todo | |
| REL-007 | TARGET_AUDIENCE.md (13+), jawaban Financial features, Ads/Advertising ID | lt-release-manager | REL-003 | Todo | |
| OPS-008 | Jalankan OPS-005-PLAN di D3, tulis `INFRA/security/OPS-005-RESULTS.md` (C1–C5) | lt-devops-security | MO-030, MO-037, OPS-004 | Todo | |
| REL-009 | Inventaris lisensi pihak ketiga + laporan lisensi transitif npm/Gradle sebelum G6 | lt-release-manager | MO-048 | Blocked | `RELEASE/LICENSES.md` rev 2 (AAR OpenSSL sendiri, CLDR Unicode v3); menunggu layar lisensi MO-048 |

## Ditunda (bukan jalur v1.0)

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| BE-002 | ADR stack backend free-tier (konsumen pertama: proxy FX v1.1) | lt-backend-engineer | PM-001 | Done | ADR-BE-001 **Accepted** (§10 syarat S1–S10, §11 kontrak FX & sesi); review DevOps + MO |
| OPS-003 | Bootstrap infra free-tier + COST.md (v1.1+) | lt-devops-security | BE-002 | Todo | |
| BE-003 | Threat model delta v1.1/v1.3 (`BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`, digabung DevOps ke §7) | lt-backend-engineer | OPS-002 | In progress | |
| MO-039 | v1.1: void bill yang sudah ada pembayaran | lt-mobile-engineer | MO-038 | Todo | |
| BE-035 | Kontrak auth v1.3 (OpenAPI): enrollment, refresh rotasi, PoP, kode 401/403 | lt-backend-engineer | BE-002 | Todo | |
| BE-036 | Cek Rate Limiting binding di Free saat deploy staging pertama; fallback Durable Object | lt-backend-engineer | BE-034, HUM-015 | Todo | |
| MO-053 | Registrasi font iOS (v1.2) | lt-mobile-engineer | MO-004 | Todo | |
