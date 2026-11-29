window.LT_DATA = {
 "generatedAt": "2026-11-29T01:11:53.209Z",
 "meta": {
  "phase": "F2 Local-first core",
  "nextGate": "G2 (QA)",
  "path": "F0 → F1 → F2 → F3 → F5 → F6 → F7. F4 Cloud & social dipindah ke v1.3/v1.4 (lihat [RELEASE_PLAN](product/RELEASE_PLAN.md))."
 },
 "tasks": [
  {
   "id": "HUM-001",
   "title": "Pilih akun Play Console: organisasi lordtetsu (D-U-N-S) atau personal (closed test 12 tester / 14 hari)",
   "owner": "owner",
   "depends": [
    "REL-001"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-20: **akun personal** (lordtetsu belum berbadan hukum) — DEC-T-020",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-002",
   "title": "Daftar Google Play Console **personal** + verifikasi identitas + bayar USD 25 sekali — mulai minggu ini (verifikasi ~1–2 minggu), langkah di `RELEASE/TRACKS.md` §2",
   "owner": "owner",
   "depends": [
    "HUM-001"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-29: screenshot dashboard Play Console — akun pribadi \"LordTetsu\" aktif tanpa banner verifikasi, \"Buat aplikasi\" tersedia; app \"Expense Tracker\" `com.lord.expenseTracker` status Draf, belum ada upload",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-003",
   "title": "Buat repo GitHub privat dan push (langkah di HO-0001)",
   "owner": "owner",
   "depends": [
    "OPS-001"
   ],
   "status": "Done",
   "evidence": "Repo privat `lordtetsu/SplitBillExpenseTracker`; `team/v1.0` di-push; draft PR #1 memicu CI pertama",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-004",
   "title": "Project Google Cloud/Firebase",
   "owner": "owner",
   "depends": [],
   "status": "Done",
   "evidence": "Owner 2026-11-20: project ID `expense-tracker-a4d87` (Spark). Dipakai untuk HUM-010 dan opsi Test Lab HUM-012; aplikasi v1.0 tidak memasang SDK Firebase (DEC-T-055)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-005",
   "title": "Setujui release train & perubahan PD-09 (RELEASE_PLAN §1–§4)",
   "owner": "owner",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "Disetujui owner di chat 2026-11-20",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-006",
   "title": "Review native string kritis Bahasa Indonesia",
   "owner": "owner",
   "depends": [
    "UX-006",
    "MO-005"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-23 menyetujui 19 perubahan string id + glosarium (`DESIGN/specs/HUM-006-id-review.md`) dan rekomendasi Q1–Q5; MICROCOPY rev 5 + i18n diregenerasi (495 key, jest 192 lulus)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-007",
   "title": "Rekrut ≥12 (target 20) closed tester di Google Group, siap saat build G2 (`RELEASE/TRACKS.md` §3)",
   "owner": "owner",
   "depends": [
    "HUM-002"
   ],
   "status": "In progress",
   "evidence": "2026-11-23: kit rekrutmen siap kirim `SUPPORT/closed-test/RECRUITMENT_KIT.md` (pesan id/en per tahap + checklist); target ≥20 bergabung sebelum G2 (~akhir Mar 2027)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-008",
   "title": "Setujui rollout produksi v1.0",
   "owner": "owner",
   "depends": [
    "REL-005",
    "QA-005"
   ],
   "status": "Todo",
   "evidence": "2026-11-20: owner menyatakan niat menyetujui rollout produksi v1.0; konfirmasi final tetap diminta saat G6 dengan ringkasan go/no-go (belum ada build/closed test)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-009",
   "title": "Buat upload key dengan `RELEASE/scripts/gen-upload-key.sh`, set 4 secret `ANDROID_UPLOAD_*`, 2 backup offline",
   "owner": "owner",
   "depends": [
    "HUM-003",
    "MO-006"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-23: upload key dibuat & di-backup 2 tempat offline (konfirmasi owner). Fingerprint SHA-256 belum dicatat → dicocokkan Release saat upload pertama (REL-008). 4 secret GitHub tetap dipasang tepat sebelum tag rc pertama (DEC-T-071)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-010",
   "title": "Service account `play-uploader` di project `expense-tracker-a4d87` (hanya rilis ke testing track) → secret `PLAY_SERVICE_ACCOUNT_JSON`",
   "owner": "owner",
   "depends": [
    "HUM-002"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-011",
   "title": "Repo publik `lordtetsu.github.io` + Pages",
   "owner": "owner",
   "depends": [],
   "status": "Done",
   "evidence": "Dibuat orkestrator atas permintaan owner 2026-11-20: repo PUBLIC `lordtetsu/lordtetsu.github.io` (hanya README), Pages main/root, HTTPS dipaksa",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-012",
   "title": "Perangkat uji",
   "owner": "owner",
   "depends": [
    "QA-001"
   ],
   "status": "Done",
   "evidence": "Diganti emulator atas permintaan owner (DEC-T-107): AVD arm64 API 37/36/36-lowram/24; HP SM-S928B tidak dipakai lagi",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-013",
   "title": "Data developer untuk privacy policy",
   "owner": "owner",
   "depends": [],
   "status": "Done",
   "evidence": "Owner 2026-11-20: nama \"LordTetsu\", negara Indonesia, email kontak `tetsulord@gmail.com` (HO-0086)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-014",
   "title": "Buat Google Form feedback closed test + atur Google Group hanya owner yang bisa posting (`SUPPORT/CLOSED_TEST_PLAYBOOK.md` §1.1)",
   "owner": "owner",
   "depends": [
    "HUM-002",
    "HUM-007"
   ],
   "status": "Done",
   "evidence": "Form: https://docs.google.com/forms/d/e/1FAIpQLSfm-W6rmSw7AA5cwHk36E67by-trXolkKuuVkTDK3NDHB6Txw/viewform (HTTP 200, tanpa \"saldo\"); Group `split-bill-tester@googlegroups.com` (\"Split Bill Testers\", HTTP 200, deskripsi berisi link Form)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-015",
   "title": "Akun Cloudflare gratis + MFA + API token terbatas (baru saat kerja FX v1.1)",
   "owner": "owner",
   "depends": [
    "BE-002"
   ],
   "status": "In progress",
   "evidence": "Owner 2026-11-23: akun Cloudflare (Free) + MFA aktif; Account ID `cd5cc2729d2080558c853cc7b4fb266f`. Token API scoped (Workers Scripts Edit + D1 Edit) ditunda sampai kerja v1.1 FX (S2)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-016",
   "title": "Sebelum G6: putuskan GitHub Pro (berbayar) atau repo publik agar environment secrets, reviewer & branch protection tersedia; sampai itu berlaku model Free (`INFRA/ENVIRONMENTS.md` §3)",
   "owner": "owner",
   "depends": [],
   "status": "Done",
   "evidence": "2026-11-29: repo publik dieksekusi via OPS-012 setelah konfirmasi akhir owner",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-017",
   "title": "(Opsional, ~2 menit) Firebase Console → Test Lab → Robo → Select dimensions: tempel daftar model fisik/virtual API 36/37",
   "owner": "owner",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-018",
   "title": "Pastikan nama developer di Play Console (Settings → Developer account → Account details) persis `LordTetsu` agar sama dengan privacy policy",
   "owner": "owner",
   "depends": [
    "HUM-002"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-20: nama developer Play Console = `LordTetsu` (sama dengan privacy policy)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-019",
   "title": "PCAPdroid + HP kedua untuk uji transfer antar-perangkat",
   "owner": "owner",
   "depends": [
    "OPS-008"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-23: **terima residual** — tanpa uji D2D nyata (dua HP fisik); diganti review `dataExtractionRules` + simulasi local transport di emulator; PCAPdroid dipasang agent di emulator saat OPS-008",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-020",
   "title": "(Opsional) Ajukan permintaan build OpenSSL 3.6.5 ke ronickg/ndkports atau op-sqlite dari akun GitHub owner",
   "owner": "owner",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-021",
   "title": "(Opsional, saat closed test) foto 1 struk Anda dengan mode 200 MP lewat app; laporkan hanya diterima/error/crash",
   "owner": "owner",
   "depends": [
    "MO-031"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-022",
   "title": "(Opsional) ajukan issue upstream op-sqlite soal `load_extension` dengan draft di `INFRA/security/REVIEW-cycle5.md` §2.4",
   "owner": "owner",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-023",
   "title": "Setujui batch 2 string id (35 string + kategori bawaan + 2 pertanyaan) di `DESIGN/specs/HUM-006-id-review.md` §7",
   "owner": "owner",
   "depends": [
    "UX-006"
   ],
   "status": "Done",
   "evidence": "Owner 2026-11-23: \"setuju batch 2 + ikut rekomendasi\" — 35 string id + kategori bawaan disetujui; Q1 \"Minggu\", Q2 \"Kebutuhan dapur\"/\"Belanja\" (sesuai MICROCOPY rev 7, tanpa perubahan string)",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-024",
   "title": "Tambah pertanyaan check-in C1–C4 secara manual ke Google Form closed test yang sudah live (setelah Q8, semua opsional, teks persis `SUPPORT/CLOSED_TEST_PLAYBOOK.md` §3.1). **Jangan jalankan ulang script** (membuat form + link baru)",
   "owner": "owner",
   "depends": [
    "HUM-014"
   ],
   "status": "Todo",
   "evidence": "Sebelum closed test D8 (~Apr 2027)",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-025",
   "title": "Setujui 8 string id baru batch 3 (`DESIGN/specs/HUM-006-id-review.md` §8)",
   "owner": "owner",
   "depends": [
    "UX-006"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-026",
   "title": "Listing Play: (1) review native teks id `LISTING_COPY_v1.0.md` §4; (2) konfirmasi `tetsulord@gmail.com` boleh tampil publik di Play atau beri alamat support lain; (3) konfirmasi baris \"Tanpa iklan\"; (4) opsional batasi negara (PM: semua negara)",
   "owner": "owner",
   "depends": [
    "PM-004"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-027",
   "title": "Ganti nama app di Play Console \"Expense Tracker\" → en `Split Bill & Expense Tracker` / id `Split Bill & Catat Pengeluaran` (langkah di `RELEASE/play/LISTING.md` §1), kirim screenshot",
   "owner": "owner",
   "depends": [
    "HUM-002"
   ],
   "status": "Todo",
   "evidence": "~3 menit, gratis, tanpa review selama Draf",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "PM-001",
   "title": "Release train + scope MVP v1.0",
   "owner": "lt-product-manager",
   "depends": [],
   "status": "Done",
   "evidence": "`RELEASE_PLAN.md` rev 2: akun personal, koreksi REVIEW-PM-001, ML Kit + disclosure, residual risk diterima, tanggal Mei–Jun 2027",
   "section": "F0 — Align",
   "ready": false
  },
  {
   "id": "PM-002",
   "title": "Traceability matrix PRD → task → acceptance",
   "owner": "lt-product-manager",
   "depends": [
    "PM-001"
   ],
   "status": "Review",
   "evidence": "`DOCS/TEAM/product/TRACEABILITY.md`",
   "section": "F0 — Align",
   "ready": false
  },
  {
   "id": "PM-003",
   "title": "User stories v1.0 Given/When/Then",
   "owner": "lt-product-manager",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "`MONEY_RULES.md` rev 3 (R3-1..R3-8: basis adjustment setelah diskon, BILL_TOO_LARGE subtotal, I8 → I8a/I8b, tanggal FX); money-ref 82/82, `03366f5cdd61cfda` OK",
   "section": "F0 — Align",
   "ready": false
  },
  {
   "id": "QA-001",
   "title": "Test strategy + device/locale matrix",
   "owner": "lt-qa-engineer",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "TEST_STRATEGY §6 matriks emulator + §6.1 residual R-E1..R-E7 untuk PM",
   "section": "F0 — Align",
   "ready": false
  },
  {
   "id": "AN-001",
   "title": "KPI v1.0 dari Play Console (tanpa SDK analytics)",
   "owner": "lt-analytics-support",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "FAQ rev 2 (16 penggantian UX, rewrite DevOps, teks persis PM, entri policy+kontak), EVENT_TAXONOMY aturan 7–9, KPI \"rasio basis terpasang\"; DevOps konfirmasi 2 penyesuaian kata (HO-0125); review DevOps/PM/UX ditutup (HO-0083, HO-0097, HO-0102) → Done 2026-11-29",
   "section": "F0 — Align",
   "ready": false
  },
  {
   "id": "UX-001",
   "title": "Design tokens RN dari Ledger Flow",
   "owner": "lt-ux-designer",
   "depends": [],
   "status": "Done",
   "evidence": "`DESIGN/specs/TOKENS.md` v1.1 (aturan shadow, lineHeight, ikon dari HO-0009)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "UX-002",
   "title": "Flow + screen spec v1.0 (epic ONB, EXP, SPL, SET, RCP, DAT)",
   "owner": "lt-ux-designer",
   "depends": [
    "PM-003"
   ],
   "status": "Review",
   "evidence": "flows + 16 screens diperbarui (hooks, aturan B1–B8, jawaban PM)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "UX-003",
   "title": "Inventaris komponen",
   "owner": "lt-ux-designer",
   "depends": [
    "UX-001"
   ],
   "status": "Review",
   "evidence": "`DESIGN/specs/COMPONENTS.md` v0.2 (38 komponen)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "UX-006",
   "title": "Microcopy v1.0 en/id (disclosure lokal, OCR draft, empty/error)",
   "owner": "lt-ux-designer",
   "depends": [
    "UX-002"
   ],
   "status": "Review",
   "evidence": "MICROCOPY rev 7 (+22 key: kategori bawaan, tanggal Dari/Sampai, chip periode, persen); batch 2 id menunggu owner",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-001",
   "title": "`.gitignore`, CI PR, Dependabot",
   "owner": "lt-devops-security",
   "depends": [],
   "status": "Done",
   "evidence": "`.github/gitleaks.toml` allowlist sempit (path + bentuk + aturan), canary 4/4 tertangkap; CI hijau 3e600a1 & ce5a57a",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-002",
   "title": "Threat model scope lokal (bersama BE)",
   "owner": "lt-devops-security",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "`INFRA/security/THREAT_MODEL.md` rev 3: T4 batas baru (I1–I11), §7.5 input PoP/refresh",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-002",
   "title": "Toolchain baseline, API level, build variants",
   "owner": "lt-mobile-engineer",
   "depends": [],
   "status": "Done",
   "evidence": "`MOBILE/decisions/ADR-MO-001-…`, `MOBILE/DEVELOPMENT.md`; lint 0 error, tsc OK, jest 1/1, assembleDebug OK (diverifikasi ulang orkestrator)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-002a",
   "title": "Bereskan warning lint `no-unstable-nested-components`",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-004"
   ],
   "status": "Done",
   "evidence": "`tabIcon()` level modul; eslint 0 warning",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-003",
   "title": "ADR arsitektur mobile",
   "owner": "lt-mobile-engineer",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "`ADR-MO-002` + Decision 9 (C1–C7 dari BE, HO-0029/0050), `ADR-MO-003-test-tooling.md`",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-010",
   "title": "Spike persistence terenkripsi (SQLCipher + Keystore)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-003"
   ],
   "status": "Done",
   "evidence": "ADR-MO-004 **Accepted** dengan syarat (`INFRA/security/REVIEW-ADR-MO-004.md`): K1/K2 → MO-046, smoke DB-open R8 sebelum G2, pengecualian OpenSSL EXC-OPS-001 s.d. 2026-12-20",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-030",
   "title": "Spike receipt/OCR (ML Kit, Photo Picker, PdfRenderer, share-in) + salinan kerja ≤4096 px tanpa EXIF, ukur file 200 MP di D3",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-003"
   ],
   "status": "Done",
   "evidence": "ADR-MO-005 Accepted; kode intake native baru + `limit`, NO_ACTIVITY; JVM `CopyBoundedTest` 4/4 (diverifikasi orkestrator); wiring UI dialog → MO-031",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-012",
   "title": "Money & currency domain",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-003",
    "PM-003"
   ],
   "status": "Done",
   "evidence": "Engine + Hermes 15/15 (QA-015); I8-CX, ADJ-03, GV-15e, property I8a/I8b ditambahkan",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "QA-002",
   "title": "Golden vectors + property-based invariant suite",
   "owner": "lt-qa-engineer",
   "depends": [
    "PM-003",
    "MO-012"
   ],
   "status": "In progress",
   "evidence": "`QA/cases/money-split.md` rev 2 final (calculation_version 1); port Jest menunggu MO-012 (QA-009)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "REL-001",
   "title": "Package `com.lord.expenseTracker` (owner), versioning, signing, track plan",
   "owner": "lt-release-manager",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "`RELEASE/IDENTITY.md` §1 rev 2 (`com.lord.expenseTracker`, aturan R1–R10), `SIGNING.md`, `TRACKS.md`; diimplementasikan MO-006. Cek AAB → REL-008",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "REL-002",
   "title": "Privacy policy + hosting gratis (Pages privat berbayar)",
   "owner": "lt-release-manager",
   "depends": [
    "OPS-001"
   ],
   "status": "Done",
   "evidence": "**Tayang:** https://lordtetsu.github.io/splitbill/privacy/ dan /id/ — HTTP 200 keduanya; review DevOps PASS (`INFRA/security/REVIEW-privacy-policy.md`); commit publik c6d029e",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-006",
   "title": "Rename applicationId/namespace ke `com.lord.expenseTracker` (keputusan owner, DEC-T-035), label \"Split Bill\", versi & signing release dari env (HO-0037, HO-0043)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "REL-001"
   ],
   "status": "Done",
   "evidence": "aapt2: `package: name='com.lord.expenseTracker'`, label \"Split Bill\"; terpasang & berjalan di SM-S928B; `bundleRelease` tanpa env gagal dengan pesan jelas; tanpa fallback debug key (diverifikasi orkestrator)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-006",
   "title": "Workflow nightly: Jest 10k property runs + emulator Maestro (HO-0035)",
   "owner": "lt-devops-security",
   "depends": [
    "OPS-001",
    "QA-001"
   ],
   "status": "Review",
   "evidence": "`.github/workflows/nightly.yml`; budget 2.000 menit/bln (estimasi ~775) di `INFRA/README.md`; dispatch butuh file di main",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "REL-006",
   "title": "Privacy policy en/id di `RELEASE/site/` (deklarasi ML Kit, nama developer)",
   "owner": "lt-release-manager",
   "depends": [
    "HUM-011",
    "HUM-013"
   ],
   "status": "Done",
   "evidence": "Policy v1.0 en + id efektif 2026-11-20; banner DRAFT & ID internal dihapus; gate grep kosong; dipublikasikan (REL-002)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-004",
   "title": "Pipeline rilis: AAB bertanda tangan, versionCode, upload ke Play internal — harus siap untuk build closed test G2 (dipindah ke F1–F2)",
   "owner": "lt-devops-security",
   "depends": [
    "OPS-001",
    "REL-001",
    "HUM-003"
   ],
   "status": "Review",
   "evidence": "`.github/workflows/release.yml`: repository secrets (GitHub Free, DEC-T-071), tag harus di main/release/*, internal track saja; dry-run menunggu HUM-009",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "QA-007",
   "title": "Hitung ulang vectors sesuai MONEY_RULES (PF-01, GV-15/15b, tie-break, hybrid, adjustment, pajak)",
   "owner": "lt-qa-engineer",
   "depends": [
    "PM-003"
   ],
   "status": "Done",
   "evidence": "`node QA/tools/money-ref.mjs` → 68 passed, 0 failed, fingerprint `03366f5cdd61cfda` (dijalankan ulang orkestrator)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "REL-008",
   "title": "Sebelum upload pertama: cek AAB = `com.lord.expenseTracker` (`bundletool dump manifest`), tanpa CAMERA/AD_ID, authority FileProvider dari `${applicationId}`",
   "owner": "lt-release-manager",
   "depends": [
    "MO-006",
    "MO-030",
    "OPS-004"
   ],
   "status": "Blocked",
   "evidence": "CHECKLIST rev 2 (A9 releaseVerify tak terunggah, A10 versi OpenSSL, B6 PASS, B8 M1). Butuh AAB pertama: G2 build + secret HUM-009 di `play-release` + tag rc",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-044",
   "title": "Build AAR OpenSSL 3.6.5 sendiri (verifikasi PGP), Maven in-repo, dependencySubstitution + verification — syarat C1 sebelum G2",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-010"
   ],
   "status": "Done",
   "evidence": "ADR-MO-006 Accepted (`INFRA/security/REVIEW-ADR-MO-006.md`); rebuild Linux cocok (https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/45227527429). M1 → MO-075",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-009",
   "title": "Laporkan build Android CI pertama di push ke main sebagai bukti C2 di runner bersih",
   "owner": "lt-devops-security",
   "depends": [
    "merge ke main"
   ],
   "status": "Blocked",
   "evidence": "`main` = aa3d2c6 (2 commit awal), belum ada run CI di main; butuh merge `team/v1.0` → `main`",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-010",
   "title": "Job CI: build ulang AAR OpenSSL dengan `gpg` di Linux dan cocokkan sha256 yang di-commit",
   "owner": "lt-devops-security",
   "depends": [
    "MO-044"
   ],
   "status": "Done",
   "evidence": "`.github/workflows/openssl-aar.yml` + `compare-openssl-aar.sh`; hijau di GitHub: https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/45227527429 (d992da3 memperbaiki pin-check)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-011",
   "title": "Cek advisory OpenSSL (C4) & keputusan tutup/perpanjang EXC-OPS-001 sebelum 2026-12-20",
   "owner": "lt-devops-security",
   "depends": [
    "MO-044"
   ],
   "status": "Done",
   "evidence": "EXC-OPS-001 CLOSED (ADR-MO-006 Accepted); cek advisory bulanan otomatis `.github/workflows/openssl-advisory.yml`",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-012",
   "title": "Publikasikan repo: tulis ulang author (37 commit) → arsipkan repo privat lama (rename, tetap privat) → repo publik baru dengan riwayat bersih → Environment `play-release` + reviewer owner, branch protection, secret scanning/push protection",
   "owner": "orchestrator + lt-devops-security",
   "depends": [
    "HUM-016"
   ],
   "status": "Review",
   "evidence": "2026-11-29: author 44 commit → LordTetsu noreply (0 rujukan identitas lama di commit/isi), gitleaks 0 leak (fingerprint di-remap, 6b0fd84); repo lama → `SplitBillExpenseTracker-private-archive` (privat); repo publik baru + PR #1 baru; secret scanning + push protection aktif; `main` dilindungi (cek gitleaks, tanpa force push/hapus); Environment `play-release` (reviewer owner, tag `v*`). CI + OpenSSL hijau di 6b0fd84. Sisa: hapus repo arsip (konfirmasi owner) + `release.yml` memakai environment; 2026-11-29: `release.yml` memakai `environment: play-release`, ENVIRONMENTS §3 ditulis ulang + diverifikasi (gh api read-only); G-1..G-4 diterapkan orkestrator (Dependabot alerts + security updates, admin bypass `play-release` off, approval semua kontributor eksternal, private vulnerability reporting) dan diverifikasi. Sisa: hapus repo arsip (owner)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-013",
   "title": "Run pertama workflow GitHub baru (M3): `openssl-aar.yml` hijau, URL dicatat di REVIEW-ADR-MO-006",
   "owner": "lt-devops-security",
   "depends": [
    "OPS-010"
   ],
   "status": "Done",
   "evidence": "Run hijau di repo publik: https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/46168263587 (6b0fd84), dicatat di REVIEW-ADR-MO-006 M3; run 45227527429 = repo lama (arsip)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-014",
   "title": "Cek OpenSSL manual bulanan sampai `openssl-advisory.yml` ada di `main` (jadwal hanya jalan dari default branch)",
   "owner": "lt-devops-security",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "F1 — Foundation & spikes",
   "ready": true
  },
  {
   "id": "OPS-015",
   "title": "Triase 8 alert Dependabot (G-1): `MOBILE/Gemfile.lock` activesupport 6.1.7.10 (2 high/3 medium), concurrent-ruby 1.3.3 (1 high/2 low, dipin `< 1.3.4` template RN); npm minimatch 10.2.6 (medium). Semua tooling build/iOS, bukan runtime Android — putuskan bump atau dismiss dengan alasan sebelum G4",
   "owner": "lt-devops-security",
   "depends": [],
   "status": "Todo",
   "evidence": "https://github.com/lordtetsu/SplitBillExpenseTracker/security/dependabot",
   "section": "F1 — Foundation & spikes",
   "ready": true
  },
  {
   "id": "MO-011",
   "title": "Domain model & repositories (ID siap-sync, revisi, tombstone)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-010"
   ],
   "status": "Review",
   "evidence": "b475c83: entity domain + port repository + repository SQLCipher + migrasi 002 + event UoW; test di `node:sqlite` dengan migrasi asli; round-trip 6 entity di emulator, insert 10k 135 ms; BE review m002 (HO-0155)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "BE-006",
   "title": "Review model data lokal untuk kompatibilitas sync v1.3",
   "owner": "lt-backend-engineer",
   "depends": [
    "MO-011"
   ],
   "status": "Done",
   "evidence": "`BACKEND/reviews/REVIEW-MIGRATION-004-006.md`: m004–m006 aman untuk sync (F1/F2/E1/E2 ditutup); jest 4 suite/60 tes; probe constraint node:sqlite. R1 → MO-077, R2 → kontrak S6–S9",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-004",
   "title": "Design system & navigasi layar v1.0",
   "owner": "lt-mobile-engineer",
   "depends": [
    "UX-001",
    "UX-002"
   ],
   "status": "Review",
   "evidence": "UX-005: lulus dengan perbaikan F1–F16 (0 S1, 6 S2) → MO-060/MO-061; kontras AA, target ≥48dp, TalkBack OK",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "UX-004",
   "title": "Mockup light mode 5 layar v1.0",
   "owner": "lt-ux-designer",
   "depends": [
    "UX-001"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "UX-005",
   "title": "Design review implementasi tema",
   "owner": "lt-ux-designer",
   "depends": [
    "MO-004"
   ],
   "status": "Done",
   "evidence": "`DESIGN/reviews/UX-005-design-review.md` (emulator 360dp, terang/gelap, font 1.0/2.0)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-005",
   "title": "i18n/a11y foundation en + id, pseudo-RTL",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-004"
   ],
   "status": "Review",
   "evidence": "f8e8185 + 1600b20 + 33d74f7: `t()` ICU-lite tanpa dependensi, 495 key en/id dari MICROCOPY rev 5, tes drift; native review HUM-006 Done",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-013",
   "title": "Guest onboarding & preferences",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-005",
    "MO-010"
   ],
   "status": "Review",
   "evidence": "470212d: preferensi bahasa/format/zona waktu/awal minggu (m005) + dialog ganti mata uang",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-014",
   "title": "Expense/income + dashboard + laporan",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-011",
    "MO-012",
    "MO-013"
   ],
   "status": "Review",
   "evidence": "470212d: use case + layar Home/Transaksi/Form/Periode di repository nyata; bukti emulator (buat/ubah/hapus, bertahan setelah force-stop, total benar); jest 247; QA verifikasi AC (HO-0198)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-015",
   "title": "Bill split manual (semua metode FR-023)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-012",
    "MO-014"
   ],
   "status": "Done",
   "evidence": "QA c7 (`QA/reports/2026-11-23-cycle7-verification.md` §2): perangkat 16.923/24.539/24.538 = 66.000; `QA/tests/jest/mo015.qa.test.ts` 4/4; VC-09 kill saat confirm 20/20 (D1)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-016",
   "title": "Settlement ledger (reversal, OVERPAID)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-015"
   ],
   "status": "Done",
   "evidence": "6620fc8 (pra-rewrite); QA c7b `QA/reports/2026-11-29-cycle7b-verification.md` §1–2: Jest 13/13, suite 304 lulus, money-ref 92/0; emulator API 37 GV-06/17/18/19, VC-06, ST-SET-03, ST-EXP-04 AC5, bertahan kill -9; koreksi rollback satu UoW; property 300 langkah I9/A20. Cacat tampilan → MO-078 (UX S2 + D-QA-C7B-02/03), wajib sebelum G2",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-040",
   "title": "Verifikasi domain & persistence",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-014",
    "MO-015",
    "MO-016",
    "QA-002"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-003",
   "title": "Acceptance G2 (offline, force-close)",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-040"
   ],
   "status": "In progress",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-003a",
   "title": "ESLint `no-restricted-imports` untuk aturan layer",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-011"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-006",
   "title": "Maestro P0 flow J1–J5 + dry run emulator API 36 & 24",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-004",
    "MO-013",
    "OPS-006"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "UX-008",
   "title": "Hapus flag PENDING di spec UX-002 sesuai MONEY_RULES & keputusan PM",
   "owner": "lt-ux-designer",
   "depends": [
    "PM-003"
   ],
   "status": "Done",
   "evidence": "Flag PENDING dihapus; string baru dari PM & stories rev 3 ditambahkan",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "UX-009",
   "title": "Design review onboarding & layar R8 hasil implementasi",
   "owner": "lt-ux-designer",
   "depends": [
    "MO-013"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-008",
   "title": "Cek key microcopy di CI (key spec ⊆ MICROCOPY, en+id tidak kosong)",
   "owner": "lt-qa-engineer",
   "depends": [
    "UX-008",
    "OPS-001"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "QA-009",
   "title": "Port vectors ke Jest (`MOBILE/__tests__/invariants/`) + generator property",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-012"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "UX-010",
   "title": "Konvensi testID + daftar hook per layar di spec UX-002 (QA F-1)",
   "owner": "lt-ux-designer",
   "depends": [
    "UX-002"
   ],
   "status": "Review",
   "evidence": "G-1/G-2/G-3/G-5 ditutup (`-error` hook, rename camera-unavailable, indeks baris orang); QA re-run (HO-0127)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "OPS-007",
   "title": "Cek patch OpenSSL di review dependensi bulanan",
   "owner": "lt-devops-security",
   "depends": [
    "MO-010"
   ],
   "status": "Done",
   "evidence": "Dicakup `.github/workflows/openssl-advisory.yml` (OPS-011); cek manual 2026-11-28 \"Pinned 3.5.9 · latest 3.5.9 · EOL 2030-04-08\"; parsing pin diperbaiki untuk komentar di baris VERSION",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-010",
   "title": "Vectors baru C-3, C-4, TX-09, NEG-01 + test SPL-03 AC6, SPL-04 AC5, RCP-01 AC6",
   "owner": "lt-qa-engineer",
   "depends": [
    "PM-003"
   ],
   "status": "Review",
   "evidence": "`QA/cases/money-split.md` rev 3, `money-ref.mjs` 82/82, fingerprint suite `d2afb79b70ae43b7`, rev 2 terkunci `03366f5cdd61cfda` (diverifikasi orkestrator); PM konfirmasi C-2a/b, NEG-01b (HO-0109)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-038",
   "title": "Hapus bill tanpa catatan pembayaran (ST-SPL-04 AC5)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-015",
    "MO-011"
   ],
   "status": "Review",
   "evidence": "`deleteBill` tolak bila ada payment, tombstone dalam satu UoW; tes use case + emulator",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-012a",
   "title": "Baca log `[money-self-check] 12/12 PASS` di perangkat (Hermes)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-012"
   ],
   "status": "Done",
   "evidence": "Laporan agent: `[money-self-check] 15/15 PASS engine=hermes` di emulator lt-api37; re-capture orkestrator gagal (JS tidak termuat via Metro) → verifikasi independen QA-015",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-005a",
   "title": "Helper list formatter `{names}` (Hermes tanpa `Intl.ListFormat`)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-005"
   ],
   "status": "Done",
   "evidence": "`formatList()` + tes en/id (\"Saya, Ana, dan Budi\")",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-011",
   "title": "Setup property `fc.configureGlobal` dari FC_NUM_RUNS/FC_SEED + port vectors rev 3 ke Jest",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-012"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "QA-012",
   "title": "Ganti I8 dengan I8a/I8b di TEST_STRATEGY + vectors ADJ-03, GV-15e, contoh-balik MO; terbitkan fingerprint rev 4",
   "owner": "lt-qa-engineer",
   "depends": [
    "PM-003",
    "MO-012"
   ],
   "status": "Done",
   "evidence": "`money-ref.mjs` 92/0; rev 2 `03366f5cdd61cfda` OK, rev 3 `d2afb79b70ae43b7` OK, rev 4 `79edfd8d633cacc4` (diverifikasi orkestrator); I8 → I8a/I8b di TEST_STRATEGY",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-045",
   "title": "Test engine R3-1 (basis adjustment setelah diskon), R3-2 (BILL_TOO_LARGE subtotal), I8a/I8b",
   "owner": "lt-mobile-engineer",
   "depends": [
    "QA-012"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-046",
   "title": "K1 persempit pemetaan DB_KEY_INVALID di VaultModule.unwrap; K2 `@Synchronized` loadOrCreate/wipe; tanpa loadExtension (S1) — sebelum G2",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-010"
   ],
   "status": "Done",
   "evidence": "K1/K2/D1/S1 ditutup DevOps (`INFRA/security/REVIEW-cycle5.md` §1, REVIEW-ADR-MO-004 §Closure); residual `debugUnwrapFault` Informational; D2 (komentar) di MO-046 follow-up",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-015",
   "title": "Verifikasi independen self-check Hermes & harness MO-010 pada build debug ber-JS bundel (tanpa Metro) di emulator",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-012"
   ],
   "status": "Done",
   "evidence": "`[money-self-check] 15/15 PASS engine=hermes` + harness MO-010 di D1, D4, D5 (bundle aset, tanpa Metro); `ledger.db` yang ditarik → \"file is not a database\"",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-054",
   "title": "Composition root: buka ledger, bangun repository & UoW, bungkus `withDbFaults` di __DEV__",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-011",
    "MO-004"
   ],
   "status": "Review",
   "evidence": "Composition root + routing launch (DbOpenFailed retry-only, DbKeyMissing 2 tahap → reset 2 langkah), preferensi di DB (m003); **smoke R8 rilis: DB terbuka saat launch** di emulator-5556 (PER-04); jest 208 lulus, lint 0 warning (diverifikasi orkestrator)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-055",
   "title": "Hapus-semua juga menghapus `app_webview/` & `WebViewChromiumPrefs.xml`, atau cegah inisialisasi WebView (temuan F2)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-037"
   ],
   "status": "Done",
   "evidence": "2 entri WebView ditandai debug-only; release bersih (PRV-13 PASS)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-048",
   "title": "Layar lisensi OSS (OFL & Apache dari `assets/fonts`)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-004",
    "MO-037"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "UX-011",
   "title": "Desain state peluncuran `DB_SCHEMA_TOO_NEW` (downgrade diblokir)",
   "owner": "lt-ux-designer",
   "depends": [],
   "status": "Done",
   "evidence": "onboarding.md §6 DbSchemaTooNew (hanya tombol Google Play, tanpa reset/tulis DB); MICROCOPY rev 6; review OPS/REL",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "QA-017",
   "title": "Jalankan PER-02 (kill -9 di tengah UoW ×20) & PER-04 (DB open di build R8)",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-054"
   ],
   "status": "Done",
   "evidence": "PER-02 20/20 (API 24) + 20/20 (API 37); PER-04 PASS di build R8 API 25 (DB terbuka, data bertahan); unit payment/delete-all butuh hook MO-070",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-059",
   "title": "Migrasi 004: `payment_event.occurred_on/occurred_tz` (F1) + `allocation_input` bertipe & guard hitung-ulang saat simpan, tolak null (F2); E1/E2 enqueue — sebelum freeze v1.0",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-011"
   ],
   "status": "Review",
   "evidence": "470212d: m004 (F1 trigger + backfill UTC; F2 `checkAllocation` + guard; E1/E2), 13/13 tes; re-check BE (HO-0196)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-057",
   "title": "Implementasi layar `DB_SCHEMA_TOO_NEW` (setelah desain UX-011)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "UX-011",
    "MO-054"
   ],
   "status": "Done",
   "evidence": "6d4f9ae, 850d018: layar DbSchemaTooNew (market:// → https → banner noStore), `packageName()` runtime; emulator 5558: hanya hook `db-schema-too-new-*`, sha256 DB tak berubah",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-058",
   "title": "Tambah ikon `hourglass_empty`, `file_download_off` ke subset font",
   "owner": "lt-mobile-engineer",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-060",
   "title": "Aturan teks besar UX-005: app bar (L1), tab `nav.tab.*` + ikon saja ≥1.3 (L2), ListRow bertumpuk (L3), ConfirmDialog scroll (L4), `app.shortName`",
   "owner": "lt-mobile-engineer",
   "depends": [
    "UX-005"
   ],
   "status": "Done",
   "evidence": "a5855a3; UX re-review `DESIGN/reviews/C7B-design-review.md` §3 PASS (F1–F14, F16; review dari kode — layout 200% tetap dicek QA di perangkat)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-061",
   "title": "Polesan S3 UX-005 (F8–F14) + F6/F7 (baris preferensi bisa ditekan, picker mata uang nama+kode 56dp)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "UX-005"
   ],
   "status": "Done",
   "evidence": "a5855a3; UX re-review `DESIGN/reviews/C7B-design-review.md` §3 PASS; tindak lanjut S4 (margin chip, fallback nama mata uang) → MO-080",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-064",
   "title": "Seed kategori bawaan saat onboarding selesai (`default_key`, label via key)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "UX key `category.default.*`"
   ],
   "status": "Done",
   "evidence": "6d4f9ae, a5855a3: 13 kategori bawaan di-seed di unit Finish (idempoten), \"other\" terakhir, string rev 7 terpasang; tes transactions/launch/i18n",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-065",
   "title": "Layar Settings → Kategori: tambah, ubah nama, arsip, pulihkan",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-014"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-066",
   "title": "ADR + date picker native untuk form transaksi, filter, periode kustom",
   "owner": "lt-mobile-engineer",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-067",
   "title": "Ringkasan split di Home, baris piutang/utang di laporan, DraftBanner",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-015",
    "MO-016"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-070",
   "title": "Hook debug kill setelah statement ke-n dalam UoW (payment, delete-all, wipe) untuk PER-02 & PRV-14",
   "owner": "lt-mobile-engineer",
   "depends": [],
   "status": "Review",
   "evidence": "b2af9df: `ltdebug://fault/uow-kill?after=<n>` (unit SQL + langkah wipe, debug saja); tes `dbFaults.test.ts`; perangkat: kill setelah statement 3/4/6, relaunch tanpa sisa; APK rilis tanpa `LtDebug`/`uow-kill`",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-071",
   "title": "Baca `user_version` sebelum `PRAGMA journal_mode=WAL` (DbSchemaTooNew tak menulis DB); `engines.node` `>=22.13.0 <23`",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-057"
   ],
   "status": "Done",
   "evidence": "6d4f9ae: `user_version` dibaca sebelum pragma yang menulis (tes persistence); `engines.node` `>=22.13.0 <23`",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-073",
   "title": "Follow-up editor bill: diskon per item, urutan ulang, ganti nama peserta, ganti mata uang draft (rescale), komponen \"item tertentu\"/basis kustom, riwayat revisi, a11y label baris total",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-015"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-074",
   "title": "Peta region → mata uang dari CLDR untuk baris \"Disarankan\" di picker (ganti pencocokan prefiks) + \"3 terakhir dipakai\"",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-061"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-075",
   "title": "**M1 ADR-MO-006:** pindah AAR ke OpenSSL **3.5.x LTS** + `llvm-strip --remove-section=.comment`; bukti `cipher_provider_version` + PER-04; `openssl-aar.yml` hijau (sebelum G6, paling lambat 2027-01-31)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-044"
   ],
   "status": "Review",
   "evidence": "b2af9df: OpenSSL **3.5.9** LTS (gpg VALIDSIG, sha256 resmi), `.comment` dibuang, 2 build identik AAR `f07b51d4…`; runtime `cipher_provider_version` = 3.5.9; DB dari 3.6.5 terbuka utuh; PER-04 release lt-api36 + lowram OK; M2 ukuran AAR −144 KB. `openssl-aar.yml` hijau (rebuild Linux cocok): https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/46203413408. Menunggu review DevOps (HO-0255)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-076",
   "title": "D-QA-C7-01 (S3): simpan form transaksi kosong → fokus input + aksesibilitas ke field invalid pertama, dengan tes",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-014"
   ],
   "status": "Review",
   "evidence": "b2af9df: fokus input + pembaca layar ke field invalid pertama, timer dibersihkan saat unmount; tes `expense.test.tsx` (gagal bila cleanup dihapus); release lt-api36 amount `focused=true`. TalkBack belum dicek di perangkat → QA",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-077",
   "title": "Migrasi m007: unique index `payment_event_one_correction` + trigger `payment_event_link_shape` (`PAYMENT_LINK`) untuk bentuk reversal/koreksi, dengan tes (BE R1)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-016"
   ],
   "status": "Review",
   "evidence": "b2af9df: m007 `payment_link_shape` (unique index satu koreksi + trigger `PAYMENT_LINK`); tes 6 baris probe + kasus tambahan, gagal tanpa m007; diterapkan di DB perangkat (`user_version 7`)",
   "section": "F2 — Local-first core",
   "ready": false
  },
  {
   "id": "MO-078",
   "title": "Perbaikan UX MO-016 P1–P8 (C7B §1): nominal ganda di Settlements (S2), error dari-siapa `payment.error.fromRequired` (S2), `bill.paidBy`, ScreenFrame close, InfoBanner info, a11y riwayat, `bill.delete.failed`; + D-QA-C7B-02 (S3, chip OVERPAID tanpa nominal) & D-QA-C7B-03 (S4, caption/content-desc nama berulang); **wajib sebelum G2**",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-016"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-079",
   "title": "Perbaikan UX MO-015 (C7B §2): konfirmasi `dialog.discardDraft` sebelum buang draf (S2), testID `other-fee`, key error item/shares, nama via `formatList`",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-015"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-080",
   "title": "UX kecil (C7B §3–4): `marginEnd` chip ScreenFrame, nama mata uang id fallback ke en, tanpa subtitle bill share tanpa merchant (label TalkBack ganda)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-061"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-081",
   "title": "D-QA-C7B-01 (S3): di font scale tepat 1.3 label tab masih tampil (dugaan float 1.29999995 vs `>= 1.3` di `useLargeText`); tes batas untuk semua aturan",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-060"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F2 — Local-first core",
   "ready": true
  },
  {
   "id": "MO-031",
   "title": "Receipt review flow + hapus lampiran saja",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-030",
    "MO-015"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": true
  },
  {
   "id": "MO-017",
   "title": "Export CSV + JSON, share ringkasan bill",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-014",
    "MO-016"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "MO-037",
   "title": "Settings & lifecycle data lokal, exclude Auto Backup",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-013",
    "OPS-005"
   ],
   "status": "In progress",
   "evidence": "Exclusion backup/D2D selesai; alias Keystore 0 setelah wipe (emulator); UI hapus-semua & sisa WebView (MO-055) belum",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "OPS-005",
   "title": "Review privasi & trafik jaringan v1.0 → jawaban Data safety",
   "owner": "lt-devops-security",
   "depends": [
    "MO-010",
    "MO-030",
    "OPS-002"
   ],
   "status": "In progress",
   "evidence": "OPS-005-PLAN rev 2 (D1 emulator, `adb root` layer 0, local transport wajib, D2D residual, PCAPdroid resmi + checksum)",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "QA-004",
   "title": "Set struk uji sendiri + acceptance G3",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-031",
    "MO-017"
   ],
   "status": "In progress",
   "evidence": "Generator set OCR + dev set seed 1001 (deterministik, tidak di-commit), `score.py --selftest` PASS; pengukuran gate menunggu parser MO-031",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "BE-032",
   "title": "Spike sumber FX untuk v1.1",
   "owner": "lt-backend-engineer",
   "depends": [
    "BE-002"
   ],
   "status": "In progress",
   "evidence": "`BACKEND/decisions/BE-032-fx-spike-notes.md`: aturan R3-7 + batas tanggal masa depan; riset vendor belum",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "PM-005",
   "title": "Tetapkan ambang akurasi OCR X (sementara 80%) untuk ST-RCP-03",
   "owner": "lt-product-manager",
   "depends": [
    "MO-030",
    "QA-004"
   ],
   "status": "In progress",
   "evidence": "X = 85% (bersih ≥95%, buram ≥70%) provisional, diukur QA-004 di G3 dengan set sintetis seed baru",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "PM-006",
   "title": "Putuskan ulang `MAX_PARTICIPANTS` (kini 20) sebelum freeze skema server v1.3, pakai hitungan permintaan closed test & support",
   "owner": "lt-product-manager",
   "depends": [
    "AN-002"
   ],
   "status": "Todo",
   "evidence": "`DOCS/TEAM/product/DECISIONS-cycle7.md` P7-1",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "BE-034",
   "title": "Kontrak OpenAPI proxy FX `GET /v1/fx/daily`",
   "owner": "lt-backend-engineer",
   "depends": [
    "BE-002",
    "BE-032"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "QA-013",
   "title": "Kasus I11 tersisa (256 MP terima / +1 tolak, PNG 50 MP+1, HEIC API ≥28 & D5, AVIF, stream 64 MiB+1, multi-file share) + puncak memori OCR di D4 (O1)",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-030"
   ],
   "status": "Review",
   "evidence": "`QA/reports/2026-11-23-intake-corpus.md`: D4 25/25, D1 19/19, D5 22/26 (D-1, D-2); O1 D4 PASS (+116,3 MiB tanpa crash/LMK/ANR); SIZE-lie & foto 200 MP nyata Blocked",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "MO-047",
   "title": "Smoke test build rilis: OCR & intake jalan setelah R8",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-030",
    "MO-031"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "MO-056",
   "title": "Perbaiki D-1 (S2): crash PdfRenderer API 24 setelah PDF gagal dibuka",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-030"
   ],
   "status": "Done",
   "evidence": "**D-1 CLOSED** oleh QA (`QA/reports/2026-11-23-cycle6-verification.md` §1): API 24/25/37, 10 putaran × 8 PDF rusak, 0 crash, 0 tombstone baru; build kontrol crash di API 25",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "QA-016",
   "title": "PRV-21 cek 4 + O3 di build rilis",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-031"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "QA-018",
   "title": "Ulang D4 dengan `ro.config.low_ram=true` + skin 360dp untuk cabang O1",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-031"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "QA-019",
   "title": "Di D5 (API 24) saat host senggang: VC-09, NEG-01b, filter kategori ST-EXP-03, ST-ONB-02",
   "owner": "lt-qa-engineer",
   "depends": [],
   "status": "Blocked",
   "evidence": "Host tidak pernah idle (load 12–17); ST-EXP-04 AC5 sudah lulus di API 37 + Jest. Ulang di API 24 + TC-SET-16-01 saat host senggang",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "QA-021",
   "title": "Privasi logcat build rilis untuk data pembayaran (catatan, nama, nominal) sebelum G5",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-016"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": true
  },
  {
   "id": "MO-068",
   "title": "**F-R8-1 (S2, blocker G3):** keep rule R8 untuk ComponentRegistrar ML Kit; bukti OCR jalan di build rilis",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-031"
   ],
   "status": "Done",
   "evidence": "QA c7 §1: release `ComponentDiscovery=0 FATAL=0` API 37 + 24; releaseVerify `ocr PASS` 6/6. **F-R8-1 CLOSED**",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "MO-069",
   "title": "Pembersihan `files/receipts/` saat launch terhadap tabel lampiran (D-QA-C6-01, S3)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-031",
    "MO-037"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "MO-072",
   "title": "R1 PdfProbe: `acquireUnstableContentProviderClient`, DeadObjectException → null (sebelum RC G5)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-056"
   ],
   "status": "Done",
   "evidence": "ed37e96; QA c7b `QA/reports/2026-11-29-cycle7b-verification.md` §3: API 24, 4 pasang PDF terenkripsi/rusak → valid, pid 3318 tetap, PDF valid terbuka 2 halaman, 0 crash/tombstone",
   "section": "F3 — Bill & receipt",
   "ready": false
  },
  {
   "id": "UX-007",
   "title": "Review aksesibilitas + kesiapan RTL build v1.0",
   "owner": "lt-ux-designer",
   "depends": [
    "MO-031",
    "MO-017"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "MO-041",
   "title": "Verifikasi platform & UX di matriks QA",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-031",
    "MO-037"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "MO-042",
   "title": "Release review privasi/keamanan scope lokal",
   "owner": "lt-mobile-engineer",
   "depends": [
    "OPS-005",
    "MO-041"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "PM-004",
   "title": "Input copy listing en/id + negara",
   "owner": "lt-product-manager",
   "depends": [
    "HUM-005"
   ],
   "status": "Review",
   "evidence": "`DOCS/TEAM/product/LISTING_COPY_v1.0.md`: en/id judul (28/30), deskripsi singkat (75/76), lengkap (1.938/2.119), aturan klaim, semua negara Play; menunggu HUM-026 + REL-004",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "QA-005",
   "title": "Regression RC + pre-launch report → verdict G5",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-041",
    "MO-042",
    "UX-007"
   ],
   "status": "In progress",
   "evidence": "`QA/reports/G5-template.md` (tabel residual + D-3); `privacy-claims.md` rev; PRV-13 PASS, PRV-14 10/10 (atomisitas wipe belum terbukti)",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "QA-014",
   "title": "Logcat build rilis saat OCR (semua tag termasuk ML Kit): tanpa teks OCR, nama file, URI (O3)",
   "owner": "lt-qa-engineer",
   "depends": [
    "MO-031"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "MO-049",
   "title": "`fontsFor(locale)` ar/hi/zh + alpha bayangan light scheme",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-005"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F5 — Hardening",
   "ready": false
  },
  {
   "id": "REL-003",
   "title": "App content Play: Data safety, IARC, 13+, deklarasi fitur finansial, privacy URL",
   "owner": "lt-release-manager",
   "depends": [
    "OPS-005",
    "REL-002",
    "HUM-002"
   ],
   "status": "In progress",
   "evidence": "Draf `RELEASE/play/DATA_SAFETY.md`, `PERMISSIONS.md`, `CONTENT_RATING.md`; tak lagi menunggu HUM-002; jawaban Data safety menunggu OPS-005, audiens 13+/fitur finansial menunggu REL-007",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "REL-004",
   "title": "Store listing en/id: screenshot, feature graphic",
   "owner": "lt-release-manager",
   "depends": [
    "PM-004",
    "QA-005"
   ],
   "status": "In progress",
   "evidence": "`RELEASE/play/LISTING.md`: nama app en `Split Bill & Expense Tracker` (28) / id `Split Bill & Catat Pengeluaran` (30) = `app.name`; langkah rename owner (HUM-027); deskripsi menunggu PM-004, screenshot menunggu build QA-005",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "REL-005",
   "title": "Internal → closed → produksi, staged rollout, rollback",
   "owner": "lt-release-manager",
   "depends": [
    "OPS-004",
    "REL-003",
    "HUM-002"
   ],
   "status": "In progress",
   "evidence": "`RELEASE/ROLLBACK.md` baru; TRACKS.md rev 4 (S4 dicek ulang 2026-11-29: ≥12 tester × 14 hari berturut-turut). **v1.0.0 tidak bisa staged rollout** (Play Help 6346149): 100% negara peluncuran, staged mulai update pertama",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "MO-043",
   "title": "Release build siap store",
   "owner": "lt-mobile-engineer",
   "depends": [
    "QA-005",
    "OPS-004"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "AN-002",
   "title": "Monitoring peluncuran & support (vitals, email, FAQ)",
   "owner": "lt-analytics-support",
   "depends": [
    "AN-001",
    "REL-005"
   ],
   "status": "In progress",
   "evidence": "`SUPPORT/CLOSED_TEST_PLAYBOOK.md` rev 2 (D8 dipecah 2a/2b/2c, check-in C1–C4, aturan cakupan, balasan support §4), `SUPPORT/FAQ.md` rev 3, form script + RECRUITMENT_KIT H+8 diperbarui, `ANALYTICS/KPI.md` §1.2. Monitoring vitals menunggu build closed (REL-005)",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "AN-003",
   "title": "Review mingguan `ANALYTICS/reports/<date>.md` (mulai closed test)",
   "owner": "lt-analytics-support",
   "depends": [
    "REL-005"
   ],
   "status": "Blocked",
   "evidence": "Butuh build closed-track terbit (REL-005); template di KPI.md §4",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "AN-004",
   "title": "`SUPPORT/PLAYBOOK.md`, `REVIEW_REPLIES.md`, `INCIDENT_RUNBOOK.md`",
   "owner": "lt-analytics-support",
   "depends": [
    "AN-001"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F6 — Store release",
   "ready": true
  },
  {
   "id": "REL-007",
   "title": "TARGET_AUDIENCE.md (13+), jawaban Financial features, Ads/Advertising ID",
   "owner": "lt-release-manager",
   "depends": [
    "REL-003"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "OPS-008",
   "title": "Jalankan OPS-005-PLAN di D3, tulis `INFRA/security/OPS-005-RESULTS.md` (C1–C5)",
   "owner": "lt-devops-security",
   "depends": [
    "MO-030",
    "MO-037",
    "OPS-004"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "REL-009",
   "title": "Inventaris lisensi pihak ketiga + laporan lisensi transitif npm/Gradle sebelum G6",
   "owner": "lt-release-manager",
   "depends": [
    "MO-048"
   ],
   "status": "Blocked",
   "evidence": "`RELEASE/LICENSES.md` rev 2 (AAR OpenSSL sendiri, CLDR Unicode v3); menunggu layar lisensi MO-048",
   "section": "F6 — Store release",
   "ready": false
  },
  {
   "id": "BE-002",
   "title": "ADR stack backend free-tier (konsumen pertama: proxy FX v1.1)",
   "owner": "lt-backend-engineer",
   "depends": [
    "PM-001"
   ],
   "status": "Done",
   "evidence": "ADR-BE-001 **Accepted** (§10 syarat S1–S10, §11 kontrak FX & sesi); review DevOps + MO",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": false
  },
  {
   "id": "OPS-003",
   "title": "Bootstrap infra free-tier + COST.md (v1.1+)",
   "owner": "lt-devops-security",
   "depends": [
    "BE-002"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": true
  },
  {
   "id": "BE-003",
   "title": "Threat model delta v1.1/v1.3 (`BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`, digabung DevOps ke §7)",
   "owner": "lt-backend-engineer",
   "depends": [
    "OPS-002"
   ],
   "status": "In progress",
   "evidence": "",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": false
  },
  {
   "id": "MO-039",
   "title": "v1.1: void bill yang sudah ada pembayaran",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-038"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": false
  },
  {
   "id": "BE-035",
   "title": "Kontrak auth v1.3 (OpenAPI): enrollment, refresh rotasi, PoP, kode 401/403",
   "owner": "lt-backend-engineer",
   "depends": [
    "BE-002"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": true
  },
  {
   "id": "BE-036",
   "title": "Cek Rate Limiting binding di Free saat deploy staging pertama; fallback Durable Object",
   "owner": "lt-backend-engineer",
   "depends": [
    "BE-034",
    "HUM-015"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": false
  },
  {
   "id": "MO-053",
   "title": "Registrasi font iOS (v1.2)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-004"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Ditunda (bukan jalur v1.0)",
   "ready": false
  }
 ],
 "handoffs": [
  {
   "id": "HO-0001",
   "from": "lt-devops-security",
   "to": "owner",
   "type": "escalation",
   "re": "HUM-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Buat repo GitHub **privat** dan push: (1) `gh auth status` / `gh auth login`; (2) `gh repo create SplitBillExpenseTracker --private --source . --remote origin --push`; (3) Settings → Actions → Workflow permissions = read; (4) aktifkan Dependabot alerts, security updates, secret scanning; (5) branch rule `main` wajib check \"Secret scan (gitleaks)\" dan \"Mobile lint / typecheck / test\". Selesai bila run CI pertama hijau.",
   "response": ""
  },
  {
   "id": "HO-0002",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "CI butuh perbaikan `App.tsx` (TS2769) dan `jest.config.js` (ESM @react-navigation) di-commit; bereskan warning lint RootNavigator.",
   "response": "Perbaikan di-commit pada siklus 1 (diverifikasi: tsc OK, jest 1/1). Warning lint dilacak sebagai MO-002a."
  },
  {
   "id": "HO-0003",
   "from": "lt-devops-security",
   "to": "owner",
   "type": "request",
   "re": "OPS-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Opsional: `brew install gitleaks` lalu `gitleaks detect --source . --redact` sebelum push pertama.",
   "response": "gitleaks v8.30.1 dijalankan lokal oleh DevOps dengan perintah CI: \"no leaks found\"."
  },
  {
   "id": "HO-0004",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "CI wajib JDK 17 dan Node dari `MOBILE/.nvmrc` (22); `npm ci`, lint, tsc, jest; Android job opsional `./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a` (SDK 37, build-tools 37.0.0, NDK 27.1). Selesai bila CI hijau dengan versi ini.",
   "response": "`ci.yml` memakai `node-version-file: MOBILE/.nvmrc`, JDK 17, Android arm64-only. Konfirmasi akhir di run CI pertama."
  },
  {
   "id": "HO-0005",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "MO-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi tafsir dua tingkat DEC-PLAT-01: Supported = Android 16–17 (API 36–37) dengan QA penuh; Installable = API 24+; minSdk tetap 24.",
   "response": "Diterima lewat aturan R9 di RELEASE_PLAN §3 (kebijakan OS = matriks QA, bukan minSdk). Lihat DEC-T-006."
  },
  {
   "id": "HO-0006",
   "from": "lt-mobile-engineer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "REL-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Baseline: applicationId/namespace `com.splitbillexpensetracker`, versionCode 1 / versionName 1.0, release masih ditandatangani debug keystore (blocker upload). targetSdk 36 memenuhi syarat Play sejak 2026-08-31; antisipasi API 37 ~Agustus 2027.",
   "response": "Baseline dimasukkan; rename + signing env diminta lewat HO-0037; skema versi dari tag."
  },
  {
   "id": "HO-0007",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Matriks device: Supported Android 16 & 17 (API 36–37) + satu smoke run di emulator API 24.",
   "response": "Masuk TEST_STRATEGY §6: D1 API 37, D2 API 36 (Supported), D5 API 24 smoke."
  },
  {
   "id": "HO-0008",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "UX-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Implementasikan `DESIGN/specs/TOKENS.md` 1:1 sebagai theme RN (colors light/dark + money, typography per-weight family, space/radius/elevation/motion, useColorScheme + override, reduced-motion). Bundle 8 TTF OFL + lisensi. Selesai bila tanpa hex mentah, dua skema render, checklist §7 lulus, dan UX-005 diminta.",
   "response": "Diterima ke MO-004 (theme, `shadow(level)`, 8 TTF OFL sebagai aset); UX-005 diminta saat selesai."
  },
  {
   "id": "HO-0009",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "question",
   "re": "UX-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi (a) `boxShadow` new-arch RN 0.88 jalan di minSdk 24, atau pakai fallback elevation; (b) apakah `lineHeight` ikut fontScale; (c) ikon: subset font Material Symbols atau SVG.",
   "response": "(a) boxShadow outset hanya API 28+, inset 29+ → fallback `elevation` bila Platform.Version < 28, jangan pakai keduanya; (b) lineHeight sudah ikut fontScale — hapus catatan kali PixelRatio di TOKENS §2; (c) ikon: subset font Material Symbols via `<Icon>` berbasis Text."
  },
  {
   "id": "HO-0010",
   "from": "lt-ux-designer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "UX-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Apakah override tema Terang/Gelap/Sistem di dalam app masuk scope v1.0? Bila tidak, Mobile hanya mengikuti sistem.",
   "response": "v1.0 hanya mengikuti tema sistem; override dipindah ke v1.1. Mobile tetap membaca skema lewat theme provider."
  },
  {
   "id": "HO-0011",
   "from": "lt-product-manager",
   "to": "owner",
   "type": "escalation",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "PD-09 (semua scope sebelum 31 Des 2026) tidak realistis dari scaffold, ditambah closed test Play 14 hari untuk akun personal. Setujui release train di RELEASE_PLAN §1–§4 (HUM-005) atau tentukan scope v1.0 lain. G0 bergantung pada ini.",
   "response": "\"Setuju release plan\" — release train RELEASE_PLAN §1–§4 disetujui."
  },
  {
   "id": "HO-0012",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "review",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review kelayakan scope v1.0 (§4), aturan R1–R9 (§3), urutan cut-line, dan klaim SQLCipher + ML Kit + PdfRenderer + Photo Picker cocok di RN 0.88. Beri setuju/tidak per item + estimasi kasar per task MO v1.0.",
   "response": "`MOBILE/decisions/REVIEW-PM-001-feasibility.md`: setuju scope & cut-line; R3/R5 butuh klarifikasi (HO-0028); estimasi ~80 hari ideal (60–110) ≈ 22 minggu kalender; B1 kurs IDR (HO-0027)."
  },
  {
   "id": "HO-0013",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "review",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review privasi §6 dan R8: target Data safety \"no data collected\", apa yang ML Kit kirim ke Google, exclude Auto Backup untuk DB terenkripsi, proteksi lampiran at-rest, tanpa crash SDK di v1.0. Konfirmasi/koreksi per baris; veto bila perlu.",
   "response": "`INFRA/security/REVIEW-PM-001-privacy.md`: 6 konfirmasi, 9 koreksi, **veto** atas klaim \"no data collected\" (ML Kit mengirim diagnostik + ID instalasi ke Google) dan \"tidak ada data yang keluar dari perangkat\". Isi struk/OCR tidak dikirim."
  },
  {
   "id": "HO-0014",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-001, PM-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review testability `stories/v1.0_stories.md` dan konfirmasi matriks QA Android (dua major terbaru + device minSdk 24 + device RAM rendah).",
   "response": "`QA/reviews/PM-003-testability.md`: SPL, SET-03, DAT-01 belum Ready (B1–B8, HO-0032); matriks dikonfirmasi."
  },
  {
   "id": "HO-0015",
   "from": "lt-product-manager",
   "to": "lt-analytics-support",
   "type": "deliverable",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "v1.0 tanpa SDK analytics/crash. KPI dari Play Console (vitals, install, rating) + bukti test. Taksonomi event opt-in ditargetkan v1.3+.",
   "response": "`ANALYTICS/KPI.md`: KPI v1.0 hanya dari Play Console + feedback closed test + laporan QA; ambang vitals diverifikasi (crash 1,09%, ANR 0,47%); taksonomi opt-in v1.3+."
  },
  {
   "id": "HO-0016",
   "from": "lt-product-manager",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Batasi UX-002 ke stories v1.0 (ONB, EXP, SPL, SET, RCP, DAT) dan tambah microcopy (UX-006). Selesai bila tiap story v1.0 punya referensi flow/screen spec.",
   "response": "UX-002 dibatasi ke epic v1.0; 20/20 story punya referensi flow/screen; microcopy di UX-006."
  },
  {
   "id": "HO-0017",
   "from": "lt-product-manager",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-001, REL-002, HUM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Jenis akun Play menentukan wajib-tidaknya closed test 14 hari/12 tester; siapkan HUM-001 lebih awal. GitHub Pages untuk repo privat berbayar — usulkan hosting privacy policy gratis. Selesai bila REL-001 memuat track plan untuk kedua jenis akun.",
   "response": "TRACKS.md memuat jalur personal (utama) dan organisasi (migrasi); hosting privacy policy di PRIVACY_HOSTING.md."
  },
  {
   "id": "HO-0018",
   "from": "lt-product-manager",
   "to": "lt-backend-engineer",
   "type": "request",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Backend bukan jalur kritis v1.0. BE-002 tetap free-tier dan valid sampai v1.3; konsumen pertama proxy FX v1.1 (BE-032). Ko-author threat model lokal (OPS-002) dan ambil BE-006.",
   "response": "ADR-BE-001 (Proposed): Cloudflare Workers + D1 + R2; konsumen pertama proxy FX v1.1; upgrade Workers Paid USD 5/bln sebelum v1.3 GA (owner gate). BE-006 diambil."
  },
  {
   "id": "HO-0019",
   "from": "lt-product-manager",
   "to": "orchestrator",
   "type": "request",
   "re": "TASK_BOARD",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Pindahkan F4 ke setelah v1.0; jalur v1.0 F1→F2→F3→F5→F6; BE-002, OPS-003, HUM-004 keluar dari jalur kritis; G0 tidak lulus sebelum HUM-005.",
   "response": "Diterapkan di TASK_BOARD sebagai usulan yang menunggu HUM-005; task F4 dipindah ke bagian \"Ditunda\"."
  },
  {
   "id": "HO-0020",
   "from": "owner",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-001, HUM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Perubahan rencana besar: rilis dengan akun Play **personal** karena lordtetsu belum resmi. Jadikan jalur personal sebagai rencana utama: verifikasi syarat closed test, verifikasi identitas, data developer yang tampil publik, nama developer \"lordtetsu\", app transfer ke akun organisasi nanti; siapkan langkah HUM-002 dan HUM-007 beserta timeline realistis.",
   "response": "TRACKS.md ditulis ulang untuk akun personal (S1–S9 dicek 2026-11-20): closed test ≥12 tester/14 hari berturut-turut, nama developer \"lordtetsu\" boleh, nama legal + negara tampil publik, alamat hanya bila monetisasi; applicationId tidak butuh domain; timeline AAB closed → produksi ~4–5 minggu."
  },
  {
   "id": "HO-0021",
   "from": "orchestrator",
   "to": "lt-product-manager",
   "type": "request",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "DEC-T-020: akun personal → closed test ≥12 tester/14 hari wajib sebelum produksi. Sesuaikan RELEASE_PLAN (timeline, exit criteria F6, risiko perekrutan tester) dan pastikan copy/listing tidak menyiratkan perusahaan terdaftar.",
   "response": "RELEASE_PLAN rev 2: akun personal, exit F6 butuh closed test lulus (≥12 × 14 hari), risiko baru (rekrut tester, nama legal publik, kamera menyimpan ke galeri), aturan \"bukan company\"."
  },
  {
   "id": "HO-0022",
   "from": "lt-devops-security",
   "to": "lt-product-manager",
   "type": "review",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Terapkan koreksi REVIEW-PM-001: (1) §6 Data safety bukan \"no data collected\" selama ML Kit dipakai; (2) exit criterion 3 → \"tidak ada konten finansial/struk yang keluar dari perangkat; hanya diagnostik SDK yang dideklarasikan\"; (3) tukar ID OPS-004/OPS-005 di §4/§6/§9 sesuai board; (4) terima/tolak residual risk T1b, T2, T6, T12 (THREAT_MODEL §5) sebelum G5; (5) opsional: tetap ML Kit atau minta MO-030 cari OCR tanpa telemetri.",
   "response": "Semua 5 koreksi diterapkan: Data safety mendeklarasikan Diagnostics + Device IDs; exit criterion 3 diganti; ID OPS-004/005 dirapikan; T1b/T2/T6/T12 diterima; ML Kit tetap dengan disclosure."
  },
  {
   "id": "HO-0023",
   "from": "lt-devops-security",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-002, REL-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Data safety untuk ML Kit: Collected → App info & performance (Diagnostics), Device or other IDs; tujuan Analytics; tidak dibagikan; terenkripsi in transit; wajib. Privacy policy harus menyebut pemrosesan metrik ML Kit oleh Google.",
   "response": "`RELEASE/play/DATA_SAFETY.md`: Diagnostics + Device or other IDs, Analytics, tidak dibagikan, wajib, terenkripsi in transit; privacy policy §3 menyebut ML Kit."
  },
  {
   "id": "HO-0024",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-010, MO-030, MO-031, MO-017, MO-037",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Implementasikan THREAT_MODEL §4: `dataExtractionRules` exclude semua domain (cloud-backup + device-transfer), allowBackup=false; tangani \"DB ada, key hilang\"; share-in hanya content:// dengan nama file UUID; batas magic-byte/ukuran/halaman/piksel; netralisasi formula CSV; strip EXIF; ADR enkripsi lampiran (rekomendasi Tink AEAD + Keystore); setRecentsScreenshotEnabled(false) API 33+; strip console di release.",
   "response": "Diterima dan dipetakan: dataExtractionRules + DbKeyMissing → MO-010/MO-037; content://, UUID, batas file, EXIF, ADR enkripsi lampiran → MO-030/MO-031; CSV → MO-017; recents screenshot + strip console → MO-037."
  },
  {
   "id": "HO-0025",
   "from": "lt-devops-security",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Copy tidak boleh bilang app tidak pakai internet / tidak ada yang keluar dari perangkat. Pakai \"Tagihan, struk, dan nominal Anda tetap di ponsel ini.\" Tambah peringatan export tidak terenkripsi; disclosure R8 menyebut kunci layar ponsel melindungi data.",
   "response": "Disclosure \"Tagihan, struk, dan nominal Anda tetap di ponsel ini\" + baris kunci layar; peringatan export tidak terenkripsi; klaim terlarang di MICROCOPY §0; string mockup yang melanggar ditandai untuk dihapus."
  },
  {
   "id": "HO-0026",
   "from": "lt-devops-security",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "BE-003, OPS-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Ko-author THREAT_MODEL.md §7 (delta cloud v1.3) dan review §1–§3 untuk dampak sync.",
   "response": "`BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`: delta FX v1.1 (F1–F4) dan cloud (C1–C16); review §1–§3. DevOps yang menggabungkan."
  },
  {
   "id": "HO-0027",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "escalation",
   "re": "MO-012, DEC-CUR-01",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "**B1:** stories memakai exponent IDR 0, ISO 4217 = 2. Pilih (a) simpan exponent ISO 2 dan tampilkan 0 desimal, atau (b) override app ke 0. MO-012 tidak bisa mulai sebelum DEC-CUR-01 tercatat.",
   "response": "DEC-CUR-01 dua tingkat: simpan dengan exponent ISO (IDR 2), tampil/input/alokasi dengan `app_digits` (IDR → 0, quantum 100). MONEY_RULES B1."
  },
  {
   "id": "HO-0028",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "PM-001, PM-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Klarifikasi: (1) R3 — pembayaran settlement bukan income/expense; (2) R5 — peserta yang sudah bayar lalu dihapus di revisi baru tetap OVERPAID sebesar yang dibayar; (3) cut-line FR-011: crop/rotate hilang, retake tetap. Catatan: system camera intent bisa membuat v1.0 tanpa permission CAMERA (MO-030 konfirmasi).",
   "response": "R3: settlement bukan income/expense; R5 dikonfirmasi; cut-line FR-011: crop/rotate hilang, retake tetap; target system camera intent tanpa permission CAMERA (MO-030 konfirmasi)."
  },
  {
   "id": "HO-0029",
   "from": "lt-mobile-engineer",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "MO-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review ADR-MO-002 Decision 1, 3, 5: apakah \"tanpa state library + repository ports + UnitOfWork dengan outbox port\" fondasi yang baik untuk sync v1.3.",
   "response": "Agree-with-changes: C1 UUIDv4, C2 rev/schema_version/timestamp UTC, C3 sync rev terpisah dari revisi bill, C4 tombstone, C5 port ledger append-only, C6 remote apply lewat UnitOfWork, C7 `enqueue()` no-op di v1.0."
  },
  {
   "id": "HO-0030",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-010, OPS-005",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Supply-chain review: op-sqlite 19.0.5 dengan `sqlcipher: true` menarik OpenSSL repackaged pihak ketiga (`io.github.ronickg:openssl:3.6.2-3`) sebelum MO-010 mengadopsinya.",
   "response": "`INFRA/security/REVIEW-op-sqlite-openssl.md`: terima untuk dev, bersyarat untuk rilis (C1 OpenSSL ≥ 3.6.5 sebelum G2, C2 verifikasi Gradle, C3 cek libssl, C4 cek bulanan)."
  },
  {
   "id": "HO-0031",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-001, QA-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Pembagian test di ADR-MO-002 Decision 7; dev dependency property-based butuh ADR; golden vectors di `MOBILE/__tests__/invariants/`; snapshot tanpa data finansial.",
   "response": "Golden vectors ke `MOBILE/__tests__/invariants/` lewat QA-009 setelah MO-012; sumber kebenaran `QA/cases/money-split.md` rev 2 (`03366f5cdd61cfda`)."
  },
  {
   "id": "HO-0032",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "PM-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "8 item blocking Ready (menentukan angka expected): B1 exponent IDR, B2 kunci tie-break sisa pembulatan, B3 tahap pembulatan per item vs per peserta (GV-16 beda hasil), B4 basis pajak & pembulatan pajak persen, B5 presisi persen & normalisasi, B6 ke mana adjustment, B7 pencocokan orang lintas bill, B8 mata uang/batas/timezone filter. Plus rewrite A1–A30, M1–M7; A26 masih menyebut OPS-004 (seharusnya OPS-005). QA merekomendasikan pembulatan satu tahap per peserta.",
   "response": "B1–B8 + GV-15 diputuskan di MONEY_RULES.md; A1–A30, M1–M7 diterapkan; GV-16 → [1,1] lewat balanced tie-break per item (PRD §6.6 butuh share item integer)."
  },
  {
   "id": "HO-0033",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "QA-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi tafsir \"AC-001–009 lulus di device minSdk\": D5 (API 24) = suite P0 otomatis + 1 run OCR + 1 run export; kegagalan D5 maks S2 kecuali uang salah/data hilang (selalu S1).",
   "response": "Dikonfirmasi: D5 = suite P0 + 1 OCR + 1 export; maks S2 kecuali uang salah/data hilang (S1)."
  },
  {
   "id": "HO-0034",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "QA-002, MO-012",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "(1) ADR menambah `fast-check` 4.10.2 exact-pinned sebagai devDependency; (2) hooks TEST_STRATEGY §9: domain TS murni, `testID`, fault injection debug-only, pseudo-locale/forced-RTL; (3) spek pembulatan di MO-012 + aturan GV-15 (amount × weight bisa > 2^53: hitung eksak atau tolak).",
   "response": "ADR-MO-003 menyetujui fast-check 4.10.2 (belum dipasang); hooks §9 dipetakan ke MO-004/005/010/011/012/014/015; GV-15: perantara bigint eksak."
  },
  {
   "id": "HO-0035",
   "from": "lt-qa-engineer",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Buat workflow nightly per TEST_STRATEGY §3/§5 dengan budget menit CI; emulator hanya nightly bila repo privat.",
   "response": "`nightly.yml`: hari kerja + dispatch, idle skip, 10k property run dengan seed, Maestro API 36 (nonaktif sampai ada flow)."
  },
  {
   "id": "HO-0036",
   "from": "lt-qa-engineer",
   "to": "owner",
   "type": "request",
   "re": "HUM-012",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Butuh HP fisik referensi (Android 16/17 kelas menengah) untuk kamera OCR, TalkBack dan performa di G5, atau setujui Firebase Test Lab. Tanpa itu, pemeriksaan tsb Blocked di G5.",
   "response": ""
  },
  {
   "id": "HO-0037",
   "from": "lt-release-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "REL-001, MO-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Terapkan identitas & kontrak signing: (1) namespace/applicationId `com.lordtetsu.splitbill`, Kotlin pindah ke `com/lordtetsu/splitbill/`, grep `splitbillexpensetracker` kosong, nama modul RN tetap; (2) app_name \"Split Bill\" (values, values-in), displayName \"Split Bill\"; (3) versionCode/versionName dari -P / env `LT_VERSION_*` / default 1 & \"0.0.0-dev\"; (4) signingConfig release dari env `LT_UPLOAD_*`, gagal jelas bila kosong, tak pernah fallback ke debug key; (5) tanpa secret; (6) bukti: assembleDebug hijau, bundleRelease tanpa env gagal dengan pesan, app terpasang sebagai `com.lordtetsu.splitbill`. Review IDENTITY.md §1.",
   "response": "Butir 1–6 dikerjakan dengan applicationId owner `com.lord.expenseTracker`; bukti di MO-006."
  },
  {
   "id": "HO-0038",
   "from": "lt-release-manager",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-004",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Kontrak pipeline rilis: trigger tag `vX.Y.Z`/`-rc.N`; versi dari `RELEASE/scripts/version-from-tag.sh` → `LT_VERSION_*`; secret hanya di Environment `play-release` (reviewer = owner); keystore ke `$RUNNER_TEMP/upload.p12`; CI hanya upload ke internal track, upload pertama manual oleh owner. Selesai bila dry-run membangun AAB bertanda tangan dari tag rc.",
   "response": "`release.yml` dengan repository secrets (GitHub Free), tag-only + guard branch, verifikasi jarsigner, internal track saja; dry-run menunggu HUM-009."
  },
  {
   "id": "HO-0039",
   "from": "lt-release-manager",
   "to": "lt-product-manager",
   "type": "review",
   "re": "REL-001, PM-004",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review nama: launcher \"Split Bill\"; judul store sementara \"Split Bill & Expense Tracker\" / \"Split Bill & Catat Pengeluaran\"; developer \"lordtetsu\". Aturan baru: jangan sebut lordtetsu \"company\", \"PT\", \"Inc.\" sebelum berbadan hukum.",
   "response": "Nama launcher, judul store, developer \"lordtetsu\" dan aturan \"bukan company\" disetujui. Persetujuan PM atas `com.lordtetsu.splitbill` digantikan keputusan owner `com.lord.expenseTracker` (DEC-T-035)."
  },
  {
   "id": "HO-0040",
   "from": "lt-release-manager",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "RELEASE_PLAN §6–§7",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Akun personal: mulai closed test di build G2 pertama, bukan G5 (butuh ≥12 tester siap; target 20). Mulai di G5 menambah ~30 hari. Closed AAB → produksi ~4 minggu (TRACKS.md §5). Sesuaikan urutan release plan.",
   "response": "Closed test mulai di build G2 pertama; OPS-004 pindah ke F1–F2."
  },
  {
   "id": "HO-0041",
   "from": "lt-release-manager",
   "to": "owner",
   "type": "request",
   "re": "HUM-002, HUM-007, HUM-013",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Mulai HUM-002 minggu ini (verifikasi identitas ~1–2 minggu), langkah di TRACKS.md §2; buat Google Group tester sekarang (§3). Kirim ke tim hanya: akun disetujui (ya/tidak), app dibuat, email developer. Jangan pernah kirim password, dokumen identitas, atau data kartu.",
   "response": ""
  },
  {
   "id": "HO-0042",
   "from": "orchestrator",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Owner memutuskan applicationId `com.lord.expenseTracker` (DEC-T-035) dan sudah mendaftar Play Console personal (verifikasi identitas diproses, belum ada upload). Perbarui IDENTITY.md §1, SIGNING.md, TRACKS.md dan semua referensi `com.lordtetsu.splitbill`. Catat risiko/konsekuensi huruf besar bila ada (mis. nama path Kotlin, deep link, tooling yang case-sensitive).",
   "response": "Semua dokumen RELEASE memakai `com.lord.expenseTracker`; huruf besar diterima Android/Play; aturan string persis R1–R10."
  },
  {
   "id": "HO-0043",
   "from": "orchestrator",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-006, HO-0037",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Kriteria HO-0037 tetap berlaku, tetapi namespace/applicationId = `com.lord.expenseTracker` dan sumber Kotlin pindah ke `com/lord/expenseTracker/`. Bukti: app terpasang dan berjalan sebagai `com.lord.expenseTracker`.",
   "response": "App terpasang dan berjalan sebagai `com.lord.expenseTracker` di SM-S928B."
  },
  {
   "id": "HO-0044",
   "from": "lt-analytics-support",
   "to": "lt-product-manager",
   "type": "review",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi target KPI.md §1: crash ≤0,5%, ANR ≤0,3%, churn ratio ≤50%, retention proxy ≥35% di hari 90, rating ≥4,3, ≥8 tester per flow inti; north star \"bill split per pengguna aktif per minggu\" ditunda ke v1.3.",
   "response": "Target diterima; churn ≤50% sementara (set ulang setelah baseline 8 minggu); retention proxy jadi watch target bernama \"rasio basis terpasang\", bukan exit criterion."
  },
  {
   "id": "HO-0045",
   "from": "lt-analytics-support",
   "to": "lt-devops-security",
   "type": "review",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review aturan forbidden-fields & identitas di EVENT_TAXONOMY.md §1, dan kepatuhan FAQ.md (en/id) terhadap HO-0025/DEC-T-021 (internet, ML Kit, export tidak terenkripsi).",
   "response": "`REVIEW-copy-and-faq.md` §B–§C: taksonomi disetujui + 3 aturan; FAQ disetujui setelah 3 rewrite (HO-0083)."
  },
  {
   "id": "HO-0046",
   "from": "lt-analytics-support",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Selaraskan FAQ.md dengan microcopy UX-006 dan path menu sebenarnya (Settings → Export, Delete all data).",
   "response": "`DESIGN/specs/FAQ-alignment.md`: 16 penggantian persis untuk SUPPORT/FAQ.md (HO-0102)."
  },
  {
   "id": "HO-0047",
   "from": "lt-analytics-support",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "REL-005",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "CLOSED_TEST_PLAYBOOK §3 = checklist harian closed test; KPI.md §5 memetakan pertanyaan Apply for production ke bukti. Konfirmasi saat dipakai: lokasi feedback privat tester di Console, dan apakah Statistics memisahkan install closed track.",
   "response": "Diterima; lokasi feedback tester & pemisahan statistik closed track dikonfirmasi saat T2."
  },
  {
   "id": "HO-0048",
   "from": "lt-backend-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review ADR-BE-001 (one-way): tanpa RLS → authz di kode + suite authz-matrix (§6); secret via Workers secrets + GitHub environments; batas DoS akun Free; trigger upgrade (§7).",
   "response": "ADR-BE-001 diterima dengan syarat S1–S10 (`INFRA/security/REVIEW-ADR-BE-001.md`); S1–S3 blocker G4."
  },
  {
   "id": "HO-0049",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "review",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review ADR-BE-001 §5: endpoint FX mengembalikan seluruh tabel harian; v1.3 memakai sesi opaque terikat device dari Google ID token.",
   "response": "Agree-with-questions: FX sebagai tabel harian dengan kurs string desimal + scale, `as_of`, timezone, ETag, kode error \"belum terbit\"; pertanyaan sesi device-bound, subkode 401, rotasi."
  },
  {
   "id": "HO-0050",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-003, MO-010",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Adopsi REVIEW-ADR-MO-002 C1–C7 di skema MO-010 dan kontrak repository; catat di ADR-MO-002/003.",
   "response": "C1–C7 diadopsi sebagai ADR-MO-002 Decision 9, mengikat skema MO-010 dan port MO-011."
  },
  {
   "id": "HO-0051",
   "from": "lt-backend-engineer",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-002, BE-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Gabungkan THREAT_MODEL_v1.3_DELTAS.md Part A ke THREAT_MODEL §7 dan terapkan catatan Part B ke §1–§3.",
   "response": "Part A digabung ke THREAT_MODEL §7.0–7.4; Part B diterapkan ke §1–§3."
  },
  {
   "id": "HO-0052",
   "from": "lt-backend-engineer",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Data safety v1.1: request FX keluar dari perangkat (kode mata uang, tanggal, IP di platform). Mulai v1.3 cek panduan Play apakah data E2EE dihitung \"collected\" sebelum mengklaim pengecualian.",
   "response": "Dicatat di DATA_SAFETY.md §5 \"v1.1 deltas\"."
  },
  {
   "id": "HO-0053",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "review",
   "re": "MO-012, DEC-CUR-01",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review MONEY_RULES (one-way): exponent dua tingkat, kebijakan `LR-POS-BAL-1`, half-up persen, `MAX_AMOUNT_MINOR`=10^15−1, perhitungan eksak (BigInt di Hermes). MO-030 konfirmasi: manifest tanpa CAMERA dengan camera intent; apakah kamera OEM menyimpan salinan ke galeri; batas file 20 MB / 50 MP / 10 halaman. Selesai bila review tertulis dan MO-012 lulus GV/PF.",
   "response": "`REVIEW-MONEY_RULES.md`: setuju semua aturan; klarifikasi C-1..C-4 ke PM (HO-0077); BigInt layak; pertanyaan MO-030 dijawab sementara."
  },
  {
   "id": "HO-0054",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "PM-003, QA-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Cek ulang stories rev 2 dan tabel Criteria-Ready; hitung ulang vectors (QA-007). GV-16 → [1,1] lewat balanced tie-break per item, bukan pembulatan per peserta (MONEY_RULES B3).",
   "response": "Criteria-Ready untuk 6 epic; semua contoh PM cocok dengan perhitungan independen; gap G-1..G-7 tidak memblokir."
  },
  {
   "id": "HO-0055",
   "from": "lt-product-manager",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "BE-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Cek People list lokal B7 (ID orang stabil, Me tetap, rename di semua tempat, tidak bisa dihapus bila direferensikan) terhadap guest-merge v1.3 dan friend linking v1.4 sebelum MO-011 membekukan skema.",
   "response": "Setuju dengan 3 klarifikasi tanpa perubahan aturan/vector: K1 Me = flag, K2 merge = pointer, K3 participant memakai `person_id` (`BACKEND/decisions/REVIEW-MONEY_RULES-B7.md`)."
  },
  {
   "id": "HO-0056",
   "from": "lt-product-manager",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-002, UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "UI/string baru: `error.amount.tooLarge`; chip \"Bukan orang yang sama\" + \"Budi (2)\"; \"Sisa / Lebih x %\"; baris Adjustment + pemilih basis; toggle pajak nominal/% (\"sebelum diskon\", \"termasuk service\"); filter nominal wajib mata uang; peringatan export; copy R8; kamera tanpa prompt izin; \"hanya file pertama yang diimpor\". v1.0 mengikuti tema sistem.",
   "response": "Semua UI/string baru ditambahkan (B4–B8, `money.error.tooLarge`, kamera tanpa prompt, first-file-only); tema mengikuti sistem."
  },
  {
   "id": "HO-0057",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-002, OPS-004, OPS-005",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "T1b, T2, T6, T12 dan tanpa backup diterima untuk v1.0; app lock & opsi FLAG_SECURE ke v1.1; ML Kit tetap dengan disclosure; OPS-004 harus bisa menandatangani build closed test G2 (pindah ke F1–F2); exit criterion 3 memakai rumusan Anda.",
   "response": "Dicatat di THREAT_MODEL §5; OPS-004 siap menandatangani build closed test G2."
  },
  {
   "id": "HO-0058",
   "from": "lt-product-manager",
   "to": "owner",
   "type": "escalation",
   "re": "HUM-007, HUM-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Tester dibutuhkan sekitar akhir Maret 2027 (G2), slack ~4 minggu; hindari mulai di minggu Lebaran (~9–10 Mar 2027); rekrut 20 pengguna nyata. Opsional: \"Split Bill\" nama generik — brand khas bisa dipilih kapan saja sebelum produksi.",
   "response": ""
  },
  {
   "id": "HO-0059",
   "from": "lt-ux-designer",
   "to": "lt-product-manager",
   "type": "review",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Putuskan flag di flows/README §3: A11 (baris \"porsi Anda\" di daftar Transaksi?), A12 (2–20 orang, nama ≤40, nama duplikat?), A19 (tanggal bayar di masa depan), A24 (beberapa file), M7 (quantity integer), hapus bill di v1.0?, dan konfirmasi editor bill 4 langkah (Items → People → Split → Review).",
   "response": "A11 tampil; A12 2–20 orang, nama 1–40; A19 tanggal masa depan ditolak; A24 hanya file pertama; M7 qty 1–999; hapus bill di v1.0 hanya tanpa pembayaran; editor 4 langkah dikonfirmasi."
  },
  {
   "id": "HO-0060",
   "from": "lt-ux-designer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review baris LEGAL di MICROCOPY.md (§3 `onboarding.localOnly.*`, `privacy.mlkit.note`, `privacy.encrypted.records`, `permission.camera.body`, `export.warning.*`, `state.dbKeyMissing.*`) terhadap veto DEC-T-021.",
   "response": "Tidak ada pelanggaran veto; rewrite persis untuk `onboarding.localOnly.loss`, `privacy.mlkit.note`, `state.dbKeyMissing.body`, key baru `receipt.camera.galleryNote` (HO-0082)."
  },
  {
   "id": "HO-0061",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "review",
   "re": "UX-006, REL-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review baris LEGAL yang sama di MICROCOPY.md agar konsisten dengan privacy policy (REL-006) dan Data safety.",
   "response": "`RELEASE/reviews/MICROCOPY-legal.md`: 9 konsisten, 3 perubahan (1 blocking: `privacy.mlkit.note` harus menyebut detail perangkat/app + ID instalasi), 1 link privacy policy di Settings › About (HO-0075)."
  },
  {
   "id": "HO-0062",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "question",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "(1) Bisakah editor bill autosave draft lokal di DB SQLCipher, di luar laporan/settlement, satu draft terbuka? (2) Konfirmasi jalur system camera intent tanpa permission CAMERA. (3) Konfirmasi deteksi DbKeyMissing dan Delete all data menghapus key terakhir. (4) Helper `shadow(level)` sesuai TOKENS §4.1.",
   "response": "(1) Draft di tabel `bill_draft` terpisah, satu draft, autosave ~500 ms; (2) camera intent tanpa CAMERA asalkan tidak ada library yang menggabungkannya; (3) `DbKeyMissing`/`DbKeyInvalid` → layar reset eksplisit, alias Keystore dihapus terakhir; (4) `shadow(level)` di MO-004."
  },
  {
   "id": "HO-0063",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Cek testability state layar dan key microcopy; hook QA A1 = `onboarding.localOnly.body` dengan testID `onboarding-localOnly-body`.",
   "response": "State bisa diuji manual; belum siap otomasi (hanya 1 testID) → UX-010/HO-0069; 450 key microcopy stabil."
  },
  {
   "id": "HO-0064",
   "from": "orchestrator",
   "to": "lt-devops-security",
   "type": "review",
   "re": "OPS-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "CI pertama (run 44744779749, PR #1): job mobile lint/tsc/jest **lulus**; gitleaks gagal pada false positive `ios/Podfile.lock:2109` (SPEC CHECKSUMS). Orkestrator menambah `.gitleaksignore` dengan fingerprint itu saja. Review, pastikan container gitleaks membaca `.gitleaksignore`, dan perbarui actions ke versi yang tidak memakai Node 20 (peringatan deprecasi).",
   "response": "`.gitleaksignore` terbukti dibaca container; actions dinaikkan ke versi node24; setup-gradle tetap v5 (ToS v6 = owner gate)."
  },
  {
   "id": "HO-0065",
   "from": "owner",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "HUM-010, OPS-004",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Project Google Cloud/Firebase `expense-tracker-a4d87` sudah ada (HUM-004). Siapkan langkah HUM-010 spesifik untuk project ini (aktifkan Google Play Android Developer API, service account `play-uploader`, peran minimal, undang di Play Console setelah HUM-002 terverifikasi). Jangan minta owner mengirim file JSON key ke agent; simpan langsung sebagai secret GitHub.",
   "response": "Langkah HUM-010 di TRACKS.md §6: aktifkan API, SA `play-uploader` tanpa peran IAM, key JSON langsung ke secret, izin Play hanya testing track."
  },
  {
   "id": "HO-0066",
   "from": "owner",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "HUM-012, QA-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Project `expense-tracker-a4d87` (Spark) tersedia. Nilai apakah Firebase Test Lab tier gratis cukup sebagai pengganti/ pelengkap HP fisik (kuota harian, device Android 16/17, kamera/TalkBack yang tidak bisa diuji di sana) dan usulkan keputusan HUM-012.",
   "response": "`QA/reviews/HUM-012-device-options.md`: Spark 10 virtual + 5 fisik/hari, tanpa Maestro, kamera/TalkBack tidak teruji; Test Lab berhenti 30 Sep 2027 → dipakai hanya saat RC."
  },
  {
   "id": "HO-0067",
   "from": "owner",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-004, OPS-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Project `expense-tracker-a4d87` dipakai hanya untuk tooling (Play Developer API, Test Lab). Pastikan tidak ada `google-services.json`/SDK Firebase di app v1.0, kredensial hanya lewat GitHub Environment, dan catat project ini di `INFRA/ENVIRONMENTS.md`.",
   "response": "`INFRA/ENVIRONMENTS.md`: project GCP hanya tooling, tanpa SDK Firebase (dijaga .gitignore, guard CI, gitleaks)."
  },
  {
   "id": "HO-0068",
   "from": "owner",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "HUM-012, QA-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Perangkat fisik tersedia via adb: Samsung SM-S928B, Android 17 / API 37, arm64, 12 GB RAM (flagship). Petakan sebagai D1 di matriks; performa kelas menengah (NFR-001/002) tetap butuh emulator RAM rendah dan/atau Firebase Test Lab. Aturan: perangkat mungkin milik pribadi owner — jangan akses data app lain, tarik file, atau ubah setelan.",
   "response": "SM-S928B dipetakan sebagai D3 (kamera, TalkBack, share-in, privasi); performa kelas menengah via Test Lab saat RC."
  },
  {
   "id": "HO-0069",
   "from": "lt-qa-engineer",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-002, QA-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Terapkan F-1 (konvensi testID di flows/README §2 + baris \"Test hooks\" di 16 spec layar) dan F-3..F-7 dari `QA/reviews/UX-002-testability.md`. S2 untuk otomasi, memblokir QA-006.",
   "response": "Konvensi testID (proposal QA + amandemen A1–A3) dan Test hooks di 16 spec; F-2..F-7 diperbaiki; review QA di HO-0098."
  },
  {
   "id": "HO-0070",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "PM-003, QA-007",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Q-1 (unit sisa dari pecahan terbesar dihitung untuk \"fewest remainder units\"? QA asumsikan ya), Q-2 (basis proporsional PB1 dengan service), Q-3/G-5 (\"A owes 150\" di ST-SET-02 AC1), G-2 nama key error, G-3 prefix CSV `-`, G-7 timezone \"hari ini\". Tidak memblokir.",
   "response": "Q-1 ya (BT-02 [1,1,0]); Q-2 basis proporsional = komponen dalam basis persen (TX-09 baru); G-5 ditambahkan; G-2 `money.error.tooLarge`; G-3 total peserta negatif diblokir; G-7 tanggal lokal perangkat. Tidak ada vector beku yang dilanggar."
  },
  {
   "id": "HO-0071",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-012, QA-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Lulus semua baris `QA/cases/money-split.md` rev 2 dengan engine sendiri (referensi `QA/tools/money-ref.mjs`, tidak dikirim); tambah hook fault debug (latensi, read gagal, write gagal varian storage, key DB hilang).",
   "response": "Semua baris money-split rev 2 lulus dengan engine sendiri (referensi hanya pembanding); GV-22/23, VC-05/06/11 sebagai test.todo milik MO-014/011/016; fault hook persistence milik MO-010."
  },
  {
   "id": "HO-0072",
   "from": "lt-qa-engineer",
   "to": "owner",
   "type": "request",
   "re": "HUM-017",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Opsional ~2 menit: Firebase Console → Test Lab → Robo → Select dimensions; tempel daftar model fisik/virtual API 36/37 dan apakah ada HP fisik kelas menengah.",
   "response": ""
  },
  {
   "id": "HO-0073",
   "from": "lt-release-manager",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-005, REL-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi baris bukti DATA_SAFETY.md §4 di build rilis (endpoint/payload ML Kit, tanpa crash log/interaksi, tanpa Android ID/Advertising ID, tanpa cleartext, tanpa SDK Firebase/crash/analytics/ads) dan review draft privacy policy (one-way).",
   "response": "Bagian policy: PASS (`INFRA/security/REVIEW-privacy-policy.md`). Baris bukti Data safety tetap terbuka di OPS-005 sebagai syarat C1–C5."
  },
  {
   "id": "HO-0074",
   "from": "lt-release-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-006, MO-030, MO-037",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Authority FileProvider `${applicationId}.fileprovider` / `context.packageName`; hapus CAMERA & AD_ID hasil merge dengan `tools:node=\"remove\"`; nama DB/alias key tidak diturunkan dari package (MO sudah memakai literal); MO-037 exclude semua domain di cloud-backup & device-transfer. Bukti: dump merged manifest di MO-030.",
   "response": ""
  },
  {
   "id": "HO-0075",
   "from": "lt-release-manager",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Terapkan `RELEASE/reviews/MICROCOPY-legal.md`: baris 1 `privacy.mlkit.note` wajib menyebut detail perangkat/app + ID instalasi (blocking freeze); ubah baris 10 & 13; tambah link privacy policy di Settings › About.",
   "response": "Baris 1 (blocking), 10, 13 diterapkan; link privacy policy di Settings › About, sheet R8 dan sheet ML Kit."
  },
  {
   "id": "HO-0076",
   "from": "lt-release-manager",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-005, G5",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Tambahkan 4 pernyataan privacy policy ke regresi G5: backup & transfer perangkat mati, hapus semua & hapus satu berfungsi, tanpa panggilan jaringan selain ML Kit, tanpa permission berbahaya.",
   "response": "`QA/cases/privacy-claims.md` PRV-01..32 memetakan 4 klaim policy ke C1–C5, masuk G5."
  },
  {
   "id": "HO-0077",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "review",
   "re": "MO-012, HO-0053",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Masukkan klarifikasi C-1..C-4 dari `MOBILE/decisions/REVIEW-MONEY_RULES.md` ke MONEY_RULES (maks IDR dalam quanta utuh; tanda diskon; total bigint tak terbatas; case-fold `toLowerCase()`) dan putuskan foto galeri 200 MP: ditolak atau diperkecil untuk OCR di bawah batas 50 MP.",
   "response": "C-1..C-4 dimasukkan ke MONEY_RULES rev 2 tanpa perubahan vector; 200 MP: diperkecil ke salinan kerja ≤4096 px tanpa EXIF, tanpa menyimpan original; kenaikan batas 64 MB/256 MP menunggu DevOps (HO-0093)."
  },
  {
   "id": "HO-0078",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-002, MO-012",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "fast-check 4.10.2 disetujui (pasang bersama property test pertama); tambah vectors C-2 (tanda diskon), C-3 (total > 2^53), C-4 (case-fold \"İ\"). Jest jalan di V8 → MO-012 menambah self-check Hermes `__DEV__` di perangkat.",
   "response": "Vectors C-2, C-3, C-4 ditambahkan (rev 3); self-check Hermes diminta ke MO."
  },
  {
   "id": "HO-0079",
   "from": "lt-devops-security",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-001, HUM-010, REL-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Selaraskan SIGNING.md §4 dengan ENVIRONMENTS.md §3 (repository secrets, tanpa Environment); SA Play hanya testing track untuk app ini sebelum secret ditambahkan; variabel `PLAY_INTERNAL_STATUS` default `draft`; klausul ML Kit di privacy policy menyebut identifier; mulai v1.1 jangan klaim \"tidak menyimpan IP\".",
   "response": "SIGNING.md §4 & TRACKS.md §6 rev 3 memakai repository secrets tanpa Environment; SA Play hanya testing track; `PLAY_INTERNAL_STATUS` default draft; urutan HUM-010 D sebelum C."
  },
  {
   "id": "HO-0080",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-010",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Syarat OpenSSL: C1 libcrypto ≥ 3.6.5 sebelum G2; C2 verifikasi dependensi Gradle sha256 + PGP `983CAC94D6092442850E0C5C43E9CCE06DB753B8`; C3 cek dan exclude `libssl.so` bila tak dipakai. Putuskan R8 (`enableProguardInReleaseBuilds=false` bertentangan dengan THREAT_MODEL §4) sebelum G2.",
   "response": "C1 belum bisa ditutup (Maven hanya punya 3.6.2-3) → catatan reachability di ADR-MO-004 D5 + rencana MO-044; C2 selesai (verification-metadata sha256 + PGP, uji negatif gagal sesuai harapan); C3 selesai (libssl.so tidak dikemas + exclude defensif); R8 ON untuk release."
  },
  {
   "id": "HO-0081",
   "from": "lt-devops-security",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "OPS-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Setup property Jest membaca `FC_NUM_RUNS` dan `FC_SEED`; flow di `QA/e2e/maestro/*.yaml` bertag `P0`; minta varian e2e ber-bundle ke MO bila overlay dev bikin flaky.",
   "response": "Kontrak diterima; flow `QA/e2e/maestro/*.yaml` bertag P0; YAML belum di-commit sampai lulus 3× berturut-turut."
  },
  {
   "id": "HO-0082",
   "from": "lt-devops-security",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Terapkan rewrite persis di `INFRA/security/REVIEW-copy-and-faq.md` §A: `onboarding.localOnly.loss`, `privacy.mlkit.note`, `state.dbKeyMissing.body`, key baru `receipt.camera.galleryNote`.",
   "response": "Rewrite DevOps diterapkan persis; `privacy.mlkit.note` ditambah \"untuk instalasi aplikasi ini\" demi Release; konfirmasi ulang di HO-0100."
  },
  {
   "id": "HO-0083",
   "from": "lt-devops-security",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Tambahkan 3 aturan §B ke EVENT_TAXONOMY §1 dan terapkan 3 rewrite FAQ §C dari `INFRA/security/REVIEW-copy-and-faq.md`.",
   "response": "EVENT_TAXONOMY §1 aturan 7–9; 3 rewrite FAQ §C diterapkan en/id (2 penyesuaian kata dikonfirmasi ke DevOps)."
  },
  {
   "id": "HO-0084",
   "from": "lt-devops-security",
   "to": "lt-backend-engineer",
   "type": "deliverable",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "ADR-BE-001 diterima dengan syarat S1–S10 (S1–S3 blocker G4); jangan pakai KV sebagai counter rate-limit di Free; secret deploy backend memakai model repository secrets (ENVIRONMENTS §4). Rujuk review agar ADR bisa Accepted.",
   "response": "ADR-BE-001 Accepted dengan S1–S10 di §10; KV dihapus; secret deploy `CLOUDFLARE_API_TOKEN` (repository secret) + variabel `CLOUDFLARE_ACCOUNT_ID`."
  },
  {
   "id": "HO-0085",
   "from": "lt-devops-security",
   "to": "lt-product-manager",
   "type": "question",
   "re": "DEC-T-015",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi janji \"backup/import direncanakan\" di FAQ publik. (Catatan rasional DEC-T-015 sudah dianotasi orkestrator.)",
   "response": "FAQ publik hanya boleh \"backup dan pemulihan direncanakan untuk pembaruan mendatang\"; tanpa tanggal/versi/\"segera\"/janji import (aturan di RELEASE_PLAN Store claims)."
  },
  {
   "id": "HO-0086",
   "from": "owner",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "HUM-013, REL-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Data privacy policy dari owner: nama **\"LordTetsu\"**, negara **Indonesia**, email kontak **tetsulord@gmail.com**. Isi placeholder `{{DEVELOPER_LEGAL_NAME}}`, `{{COUNTRY}}`, `{{CONTACT_EMAIL}}`. Catatan: \"LordTetsu\" tampaknya nama developer/alias, bukan nama legal; Play tetap menampilkan nama legal terverifikasi untuk akun personal. Nilai apakah kebijakan User Data Play mewajibkan nama legal tertulis di policy; bila wajib, eskalasi ke owner — jangan memasukkan nama legal tanpa persetujuan owner. Ubah frasa placeholder menjadi \"developer name\" bila sesuai.",
   "response": "Policy en/id terisi; nama legal tidak wajib menurut kebijakan User Data Play (dicek 2026-11-20), jadi tidak ditambahkan; label diubah menjadi \"developer name\"."
  },
  {
   "id": "HO-0087",
   "from": "lt-release-manager",
   "to": "owner",
   "type": "request",
   "re": "HUM-018, REL-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Ubah nama developer di Play Console menjadi persis `LordTetsu` (saat daftar tercatat `lordtetsu`) agar sama dengan privacy policy, lalu konfirmasi.",
   "response": "Nama developer di Play Console sudah diubah menjadi `LordTetsu`."
  },
  {
   "id": "HO-0088",
   "from": "lt-release-manager",
   "to": "lt-devops-security",
   "type": "review",
   "re": "REL-001, HO-0079",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review SIGNING.md §4 rev 3 dan TRACKS.md §6 rev 3 terhadap ENVIRONMENTS.md §3; urutan HUM-010 kini D (batasi izin Play) sebelum C (buat key + secret). PASS atau daftar perbedaan.",
   "response": "PASS (`INFRA/security/REVIEW-signing-docs.md`), 9 poin cocok; 3 celah kata diperbaiki di ENVIRONMENTS."
  },
  {
   "id": "HO-0089",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "BE-034, MO-023",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Baca ADR-BE-001 §11: kurs FX string desimal + `scale`, `date_tz`, `as_of`, `fallback`, `revision`, ETag, `FX_NOT_YET_PUBLISHED`; sesi device-bound dengan key P-256 Keystore, access 15 menit, refresh sekali pakai berotasi (30 hari idle, 180 hari maks), grace 60 detik hanya dengan tanda tangan valid; tabel kode 401. Konfirmasi/keberatan sebelum OpenAPI BE-034.",
   "response": "Diterima; key sesi device memakai alias Keystore terpisah dari `lt_db_kek_v1` (MO-020). Review penuh sebelum BE-034."
  },
  {
   "id": "HO-0090",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-010, BE-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Terapkan K1 (Me = UUIDv4 acak dengan `is_self` + partial unique index, bukan ID konstan) dan K3 (participant memakai `person_id`, sufiks \"(2)\" tidak disimpan) di skema MO-010.",
   "response": "Migration 001: K1 Me = UUID acak + `is_self` + partial unique index + trigger SELF_IMMUTABLE; K3 `bill_participant.person_id` FK, UNIQUE per revisi, tanpa kolom nama."
  },
  {
   "id": "HO-0091",
   "from": "lt-backend-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "B7, BE-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "(1) Tambah kalimat B7: \"Me adalah satu orang per vault, ditandai flag, bukan ID tetap\"; (2) story v1.3 \"gabungkan dua orang\" (pointer, riwayat tidak ditulis ulang, ditolak bila berbagi revisi bill); (3) konfirmasi aturan konflik rename K3 (rev lebih tinggi → updated_at → device ID); (4) tanggal transaksi untuk lookup FX = tanggal lokal tersimpan vs `date_tz` provider (BE-032).",
   "response": "MONEY_RULES R3-4 (Me = flag), R3-5 + story v1.3 ST-PPL-13-01 (merge), R3-6 (K3 dikonfirmasi), R3-7 (tanggal FX = tanggal lokal tersimpan, tanpa konversi zona)."
  },
  {
   "id": "HO-0092",
   "from": "lt-backend-engineer",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "BE-002, OPS-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "S1–S10 kini di ADR Accepted (§10); secret deploy model repository; KV dihapus. Catat desain PoP & refresh (§11.2–11.3) untuk review S3 di ADR JOSE v1.3. Tidak perlu tindakan kecuali keberatan.",
   "response": "S1–S10 tanpa keberatan; PoP/refresh dicatat di THREAT_MODEL §7.5 dengan 6 poin untuk review S3/JOSE v1.3."
  },
  {
   "id": "HO-0093",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-030, THREAT_MODEL T4",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Usul kenaikan batas **gambar** dari 20 MB / 50 MP ke 64 MB / 256 MP (decode bounds-only, memori dibatasi inSampleSize + salinan kerja ≤4096 px); PDF tetap 20 MB / 10 halaman. Terima/tolak (veto berlaku); sampai diterima, batas lama berlaku.",
   "response": "ACCEPT dengan syarat I1–I11 (`INFRA/security/REVIEW-image-caps.md`): JPEG/HEIC ≤256 MP & ≤64 MiB, PNG/WebP tetap ≤50 MP, sisi ≤32.768 px, HEIC hanya API ≥28, AVIF ditolak, bitmap ≤ min(64 MiB, maxMemory/4), timeout 15 s/30 s."
  },
  {
   "id": "HO-0094",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "MO-012, MO-010, MO-011, MO-016, MO-017, MO-030",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Implementasikan MONEY_RULES rev 2 (C-1..C-4, Q-1, Q-2, G-3 blok total peserta negatif, G-7); setiap baris uang menyimpan `iso_exponent` & `app_digits`; total `bigint` atau SUM dibaca TEXT; hapus bill hanya tanpa pembayaran (MO-038); jalur salinan kerja 200 MP (ST-RCP-01 AC6); beri estimasi.",
   "response": "Bagian domain selesai: C-1, C-2, C-3 (bigint), C-4, Q-1, Q-2 (TX-09), G-3 (NEGATIVE_TOTAL). Kolom iso_exponent/app_digits di skema MO-010; G-7 → MO-016; hapus bill → MO-038; 200 MP → MO-030."
  },
  {
   "id": "HO-0095",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-002, QA-007, QA-010",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Tambah vectors C-3 (1.000 × MAX = 999.999.999.999.999.000 eksak), C-4 (\"İstanbul\" ≠ \"istanbul\", \"ISTANBUL\" = \"istanbul\"), TX-09 (pajak 44 → [12,32]), NEG-01 (total negatif diblokir); catat fingerprint suite baru di calc v1; test SPL-03 AC6, SPL-04 AC5, RCP-01 AC6.",
   "response": "Vectors C-3, C-4, TX-09, NEG-01, C-2 ditambahkan; fingerprint suite rev 3 `d2afb79b70ae43b7`; TC-SPL-03-06, TC-SPL-04-05, TC-RCP-01-06 ditulis."
  },
  {
   "id": "HO-0096",
   "from": "lt-product-manager",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-002, UX-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Rename `money.error.tooLarge`; string total negatif, dialog Hapus bill, alasan tombol nonaktif; hapus marker PENDING A11/A12/A19/A24/M7.",
   "response": "Sudah diterapkan di gelombang yang sama (MICROCOPY rev 2: `money.error.tooLarge`, `bill.split.negativeTotal`, `bill.delete.*`, `bill.delete.blockedPayments`; flag PENDING dihapus)."
  },
  {
   "id": "HO-0097",
   "from": "lt-product-manager",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "AN-001, HO-0085",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Ganti jawaban FAQ \"Bisakah memindahkan data ke HP baru?\" dengan teks persis en/id dari PM (belum di versi ini; backup & pemulihan direncanakan; ekspor rutin); hapus kata \"import\"; terapkan label KPI \"rasio basis terpasang\".",
   "response": "Jawaban FAQ \"pindah ke HP baru\" diganti dengan teks persis PM (diterapkan orkestrator dari laporan PM); \"import\" dihapus; label KPI diperbarui."
  },
  {
   "id": "HO-0098",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "UX-010, QA-006",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review README §2.1/§2.2 dan Test hooks di 16 spec. Amandemen: A1 baris list berprefiks layar `<screen>-<list>-row-<i>`; A2 ID UI bersama (`tab-*`, `appbar-*`, `stepper-step-<n>`, `dialog-<key-prefix>`, `*-sheet`, `snackbar`); A3 kebab-case penuh → `onboarding-local-only-body`.",
   "response": "QA-006 tidak terblokir; A1–A3 diterima; 5 celah kecil G-1..G-5 (HO-0106)."
  },
  {
   "id": "HO-0099",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-004, MO-005, MO-012",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Implementasikan testID dari Test hooks tiap spec; sambungkan fault hook debug ke state §2.2; perbarui key sesuai MICROCOPY rev 2; `{names}` lewat list formatter (cek dukungan `Intl.ListFormat` di Hermes); engine mengembalikan unit sisa per orang; `receipt.camera.galleryNote` hanya di jalur camera intent; hapus bill baru.",
   "response": ""
  },
  {
   "id": "HO-0100",
   "from": "lt-ux-designer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "UX-006, HO-0082",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi: `privacy.mlkit.note` = teks DevOps persis + \"untuk instalasi aplikasi ini\"; `permission.camera.body` rewrite Release (lebih sempit, hanya fallback).",
   "response": "Dikonfirmasi: `privacy.mlkit.note` akurat untuk ML Kit bundled dan tetap memenuhi veto (syarat C2); `permission.camera.body` fallback disetujui."
  },
  {
   "id": "HO-0101",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "UX-006, HO-0075",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Baris 1, 10, 13 diterapkan; link policy di Settings › About, sheet R8 dan ML Kit (`/privacy/`, `/privacy/id/`); `settings.developer` (\"Made by lordtetsu\") opsional ditambahkan — perlu disamakan ejaannya dengan `LordTetsu`.",
   "response": "`settings.developer` \"Made by LordTetsu\"/\"Dibuat oleh LordTetsu\" cocok dengan nama developer Play & policy §1/§13."
  },
  {
   "id": "HO-0102",
   "from": "lt-ux-designer",
   "to": "lt-analytics-support",
   "type": "deliverable",
   "re": "HO-0046, AN-001",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "`DESIGN/specs/FAQ-alignment.md`: 16 find/replace persis untuk SUPPORT/FAQ.md (path menu, label metode, istilah base currency, kalimat ML Kit).",
   "response": "16/16 penggantian cocok tepat sekali."
  },
  {
   "id": "HO-0103",
   "from": "lt-devops-security",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "REL-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review policy PASS. Jalankan 6 langkah pra-publikasi di REVIEW-privacy-policy.md §3.",
   "response": "Banner/komentar dihapus, tanggal 20 November 2026, gate kosong, O1 diterapkan; orkestrator menambah `.nojekyll`, push hanya `splitbill/privacy/`, kedua URL HTTP 200."
  },
  {
   "id": "HO-0104",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-030, MO-037",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Syarat build dari policy: OCR tetap ML Kit **bundled** `com.google.mlkit:text-recognition` (C2) — beri tahu DevOps & Release sebelum pindah ke varian Play services; MO-037 exclude semua domain dari backup & device transfer (C3); lampirkan dump merged manifest di MO-030. C1–C5 memblokir upload build pertama ke track mana pun.",
   "response": ""
  },
  {
   "id": "HO-0105",
   "from": "lt-release-manager",
   "to": "orchestrator",
   "type": "deliverable",
   "re": "REL-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Halaman siap; salin ke repo publik + `.nojekyll`, push lewat github-push, verifikasi HTTP 200.",
   "response": "Dipublikasikan di path kanonik `/splitbill/privacy/` (sesuai PRIVACY_HOSTING & spec Settings), bukan `/privacy/` di root; kedua URL HTTP 200."
  },
  {
   "id": "HO-0106",
   "from": "lt-qa-engineer",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-010",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Perbaiki celah testID: G-1 `bill-split-person-row-<i>-error` (+ ekuivalen review); G-2 rename `receipt-source-state-camera-unavailable`; G-3 indeks baris orang = posisi bill − 1 dengan Me = 0; G-5 trace `bill.split.negativeTotal` ke ST-SPL-03 AC6.",
   "response": "G-1, G-2, G-3, G-5 ditutup; G-4 milik QA."
  },
  {
   "id": "HO-0107",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-012, MO-037, MO-031",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "(a) Self-check Hermes memuat C-3, C-3b, C-4a/b/c; (b) hook debug agar hapus file lampiran gagal (TC-SPL-04-05, PRV-14); (c) daftar file yang dibuat instalasi baru (PRV-13); (d) hook debug hitung baris bill/revisi/share.",
   "response": "(a) self-check 15/15; (b) withDeleteFault; (c) hook `files` + allowlist (PASS, temuan F1 WebView); (d) hook `counts` 9 tabel."
  },
  {
   "id": "HO-0108",
   "from": "lt-qa-engineer",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-005",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Publikasikan allowlist hostname ML Kit/telemetri Google; PRV-22 menganggap host di luar daftar = FAIL.",
   "response": "`INFRA/security/MLKIT-HOST-ALLOWLIST.md` v1: diharapkan firebaselogging.googleapis.com & firebaselogging-pa.googleapis.com; host lain di UID app = FAIL."
  },
  {
   "id": "HO-0109",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "review",
   "re": "QA-010",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi vectors turunan QA: C-2a (diskon 1 pada [50,50] → [1,0], net [49,50]), C-2b (−1 → [−1,0]), NEG-01b (total tepat 0 boleh), fingerprint suite `d2afb79b70ae43b7`.",
   "response": "Dikonfirmasi: C-2a [1,0] → net [49,50]; C-2b [−1,0]; NEG-01b [0,100] boleh; fingerprint suite `d2afb79b70ae43b7`."
  },
  {
   "id": "HO-0110",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-030, MO-031, HO-0093",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Implementasikan intake gambar sesuai REVIEW-image-caps I1–I10 (baca terbatas 64 MiB+1 / PDF 20 MiB+1, MIME decoder = MIME sniff, HEIC API ≥28, tolak AVIF, batas MP per format, batas memori bitmap, ImageDecoder.setTargetSize + partial listener false, satu decoder serial 15 s/30 s, salinan kerja JPEG UUID tanpa EXIF lewat .tmp lalu rename, hapus staging di finally). Bukti korpus I11 di D3/D4/D5.",
   "response": "I1–I10 diimplementasikan di `ReceiptIntake.kt`/`ReceiptModule.kt`; 7 kasus tolak + jalur terima lulus di D1 emulator, cache bersih; deviasi `setTargetSampleSize` diterima DevOps; sisa I11 → QA-013."
  },
  {
   "id": "HO-0111",
   "from": "lt-devops-security",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-004",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Tambahkan korpus I11 (12 kasus) dari REVIEW-image-caps ke korpus fuzz; partial decode di API 24–27 = residual Low (catat, jangan blokir).",
   "response": "Korpus diperluas; kasus over-cap = 256.000.004 px (256.000.001 tak bisa dengan sisi ≤32.768); partial decode API 24 = residual Low."
  },
  {
   "id": "HO-0112",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "OPS-005, MO-010, MO-037",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "(1) Sediakan slot D3 untuk OPS-005 (butuh uninstall); (2) build debuggable dari commit yang sama untuk daftar file `run-as`; (3) test instrumented MO-037: setelah Delete all, `AndroidKeyStore.aliases()` tidak memuat alias app.",
   "response": "(3) harness `wipe` lalu `aliases` → 0 alias app (PASS); (1)(2) dijadwalkan dengan OPS-008."
  },
  {
   "id": "HO-0113",
   "from": "lt-devops-security",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "REL-001, REL-003",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review dokumen signing PASS. Opsional R1: header TRACKS §6 → \"Rev 3 (HO-0079, DEC-T-071)\". Daftar host ML Kit untuk DATA_SAFETY §4 datang dari hasil OPS-005. Track open testing tidak dipakai sampai G6.",
   "response": "Header TRACKS §6 \"Rev 3 (HO-0079, DEC-T-071)\"; track open testing tetap tidak dipakai."
  },
  {
   "id": "HO-0114",
   "from": "lt-devops-security",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "DEC-T-086, HO-0093",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Batas dinaikkan dengan syarat: AC5 perlu diubah — PNG/WebP tetap 50 MP (hanya JPEG/HEIC 256 MP); HEIC hanya API ≥28; AVIF ditolak di v1.0. DEC-T-086 bisa Accepted (bersyarat I1–I11).",
   "response": "ST-RCP-01 AC5 ditulis ulang sesuai DEC-T-103/104; berlaku hanya pada build yang memenuhi I1–I11."
  },
  {
   "id": "HO-0115",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "MO-012, QA-002",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review `MOBILE/__tests__/invariants/` dan API `src/domain/split/engine.ts`. **I8 (urutan item tidak berpengaruh) tidak berlaku di LR-POS-BAL-1**: [1 equal {Me,B}], [2 Me], [5 equal semua] → [4,2,1,1]; urutan terbalik → [4,1,2,1]. Hapus atau rumuskan ulang I8.",
   "response": "Contoh-balik MO direproduksi; I8 ditarik, diganti I8a/I8b."
  },
  {
   "id": "HO-0116",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "MO-012, B6",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Basis adjustment proporsional = subtotal item bersih sebelum atau sesudah diskon transaksi? Engine memakai sesudah (sama dengan default B4); `beforeDiscount: true` mengubahnya. Tuliskan di B6.",
   "response": "Basis adjustment proporsional = sesudah diskon transaksi (R3-1), tanpa switch UI."
  },
  {
   "id": "HO-0117",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "MO-012, GV-15",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Engine juga memblokir bill dengan subtotal item > MAX (`BILL_TOO_LARGE`), bukan hanya grand total. Konfirmasi, atau bill yang turun di bawah MAX karena diskon harus diterima?",
   "response": "Dikonfirmasi: subtotal item > MAX → BILL_TOO_LARGE walau total turun karena diskon (R3-2); QA menambah GV-15e."
  },
  {
   "id": "HO-0118",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "deliverable",
   "re": "HO-0099",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "`remainderMinor[i]` = net bertanda dalam minor unit; positif = tambahan biaya (untuk `roundingExtra`); unit ekstra dari diskon mengurangi. Konfirmasi marker hanya tampil bila > 0.",
   "response": "Marker pembulatan & nama di roundingNote hanya bila `remainderMinor[i] > 0`; kredit (< 0) tidak ditampilkan."
  },
  {
   "id": "HO-0119",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-010",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Review `MOBILE/decisions/ADR-MO-004-persistence.md` (one-way, DEC-ARCH-01): (1) desain key (DEK dibungkus Keystore AES-GCM, blob di noBackupFilesDir, tanpa StrongBox, tanpa user-auth); (2) residual: literal hex key di heap JS sekali per open() (alternatif: TurboModule C++); (3) tanda tangani catatan reachability OpenSSL 3.6.3–3.6.5 sebagai pengecualian C1, atau wajibkan MO-044 sebelum G2; (4) konfirmasi C2 & C3 tertutup; (5) R8 ON; (6) lampiran AES-GCM javax.crypto dengan key terbungkus terpisah (MO-031). Tulis `INFRA/security/REVIEW-ADR-MO-004.md`.",
   "response": "ACCEPT dengan syarat (`INFRA/security/REVIEW-ADR-MO-004.md`): key design diterima (K1 Medium, K2 Low); key hex di heap JS = residual diterima; EXC-OPS-001 ditandatangani; C2/C3 tertutup; R8 ON + smoke DB-open sebelum G2; desain lampiran diterima."
  },
  {
   "id": "HO-0120",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-010, MO-041",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Tambahkan ke matriks: kill -9 di tengah transaksi UoW (NFR-007); buka DB di emulator API 24; smoke test rilis bahwa DB terbuka setelah R8.",
   "response": "`QA/cases/persistence.md`: PER-01 10/10, PER-03 lulus; PER-02/04 Blocked → QA-017."
  },
  {
   "id": "HO-0121",
   "from": "lt-mobile-engineer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "MO-010, MO-030",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "R8 ON untuk release; build internal pertama wajib cek DB terbuka. Lisensi: op-sqlite MIT, SQLCipher Community BSD-style, OpenSSL Apache-2.0. Permission merged release: INTERNET + DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION saja.",
   "response": "R8 ON & lisensi di `RELEASE/LICENSES.md`; cek DB-open build internal pertama = CHECKLIST A3."
  },
  {
   "id": "HO-0122",
   "from": "lt-mobile-engineer",
   "to": "owner",
   "type": "request",
   "re": "MO-010, MO-012a",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "USB HP terputus setelah uji DbKeyMissing; app debug tertinggal di state key hilang (tidak crash). Sambungkan ulang HP via adb; tim akan mereset dengan `adb shell run-as com.lord.expenseTracker rm -r databases no_backup` lalu membuka app.",
   "response": "Pakai emulator saja untuk uji perangkat (DEC-T-107); HP tidak perlu disambung ulang."
  },
  {
   "id": "HO-0123",
   "from": "owner",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-001, HUM-012",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Owner: uji perangkat pakai emulator saja (DEC-T-107). Perbarui matriks TEST_STRATEGY §6: AVD `lt-api37` (D1), `lt-api36` (D2), `lt-api36-lowram` 2 GB (D4), `lt-api24` (D5). Kamera di emulator memakai virtual scene / gambar yang di-inject; catat apa yang tidak bisa dibuktikan di emulator (kamera fisik, TalkBack di hardware nyata, performa kelas menengah, uji transfer antar-perangkat) dan tandai residual-nya untuk keputusan PM sebelum G5.",
   "response": "TEST_STRATEGY §6 matriks emulator + §6.1 residual R-E1..R-E7."
  },
  {
   "id": "HO-0124",
   "from": "owner",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-012a, MO-030",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Owner: jangan pakai HP fisik lagi; pakai emulator (DEC-T-107). MO-012a (self-check Hermes) dan MO-030 (spike OCR) dijalankan di AVD arm64. App debug di HP owner tertinggal di state DB_KEY_MISSING — tidak perlu dibersihkan oleh agent; owner boleh uninstall `com.lord.expenseTracker` sendiri.",
   "response": "Hanya emulator-5554 dipakai; HP fisik tidak disentuh."
  },
  {
   "id": "HO-0125",
   "from": "lt-analytics-support",
   "to": "lt-devops-security",
   "type": "review",
   "re": "HO-0083",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Konfirmasi 2 penyesuaian: (1) kurung ML Kit di FAQ ditambah \"ID untuk instalasi aplikasi ini\" agar sama dengan `privacy.mlkit.note`; (2) id: \"di pembaruan berikutnya\" → \"untuk pembaruan mendatang\" (aturan Store claims).",
   "response": "Dua penyesuaian FAQ dikonfirmasi; perubahan glosarium HO-0146 pra-disetujui."
  },
  {
   "id": "HO-0126",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-005, MO-012, HO-0099",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "(1) Helper list formatter dari `list.pair/middle/end` (1 nama = nama; 2 = pair; ≥3 = middle lalu end; urutan posisi bill) + unit test en/id (\"Saya, Ana, dan Budi\"); (2) marker/roundingNote hanya bila > 0; (3) testID `bill-split-person-row-<i>-error`, `bill-review-person-row-<i>-error`, `receipt-source-state-camera-unavailable`; (4) `settings.developer` = \"Dibuat oleh LordTetsu\".",
   "response": "(1) formatList + tes; (4) \"Dibuat oleh LordTetsu\"; (2) marker = view-model MO-015; (3) testID baris orang di MO-015/MO-031."
  },
  {
   "id": "HO-0127",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "UX-010, HO-0106",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Jalankan ulang ekstraksi hook atas spec terbaru; tambahkan kasus C-2a: `remainderMinor` [−1,0] tanpa marker dan tanpa note.",
   "response": "Ekstraksi hook ulang: 16/16 spec, 432 token, 0 hilang; G-1..G-5 tertutup; TC-SPL-02-07 ditambahkan."
  },
  {
   "id": "HO-0128",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "HUM-018, HO-0101",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "`settings.developer` kini \"Made by LordTetsu\"/\"Dibuat oleh LordTetsu\"; perbarui ejaan di `RELEASE/reviews/MICROCOPY-legal.md:30`.",
   "response": "MICROCOPY-legal.md baris 30 kini \"LordTetsu\"; TRACKS §1/§2 juga."
  },
  {
   "id": "HO-0129",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-012, HO-0115",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Ganti I8 di TEST_STRATEGY §4.2 dengan I8a (permutasi item tidak mengubah subtotal/total/komponen; tiap share = floor/ceil share eksak; Σ kewajiban = total) dan I8b (pembagian rata di himpunan peserta sama → identik di semua urutan). Tambah contoh-balik MO, ADJ-03, GV-15e; terbitkan fingerprint rev 4 sambil rev 2 tetap `03366f5cdd61cfda`.",
   "response": "I8a/I8b persis R3-8; rev 4 `79edfd8d633cacc4`, 92/0."
  },
  {
   "id": "HO-0130",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "MO-012, MO-045",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "R3-1/R3-2/R3-8 mengonfirmasi perilaku engine sekarang; jangan tampilkan `beforeDiscount` untuk adjustment di UI v1.0; ganti property I8 dengan I8a/I8b setelah QA-012.",
   "response": "I8a/I8b kini di suite property; belum ada UI yang menampilkan beforeDiscount."
  },
  {
   "id": "HO-0131",
   "from": "lt-product-manager",
   "to": "lt-backend-engineer",
   "type": "deliverable",
   "re": "BE-006, BE-032",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "HO-0091 dijawab di MONEY_RULES R3-4..R3-7; tulis R3-7 (tanggal FX) ke spike BE-032 dan catatan ADR-BE-001 §11.1.",
   "response": "R3-7 di `BACKEND/decisions/BE-032-fx-spike-notes.md` §1–§3 + catatan di ADR-BE-001 §11.1; tanggal ≤ today(date_tz)+1 → FX_NOT_YET_PUBLISHED."
  },
  {
   "id": "HO-0132",
   "from": "lt-product-manager",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "ST-RCP-01 AC5, R3-2",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Tambah key & copy: HEIC tidak didukung di versi Android ini, AVIF tidak didukung, sisi gambar terlalu besar, batas MP PNG/WebP, subtotal bill terlalu besar (pakai ulang key total bila cocok).",
   "response": "9 key intake baru + `bill.error.totalTooLarge`; tabel kode→key RCP §1.1; butuh kode native baru (HO-0152)."
  },
  {
   "id": "HO-0133",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-010, MO-046, MO-031, MO-011",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Tutup syarat REVIEW-ADR-MO-004: K1 persempit `DB_KEY_INVALID` (error Keystore sesaat bukan reset); K2 `@Synchronized` loadOrCreate/wipe; D1 ADR menyebut MO-042 → seharusnya MO-044; S1 hanya bound parameter, tidak pernah `loadExtension`; MO-031 ikuti review §6 (IV, AAD, streaming, urutan wipe) + review DevOps sebelum merge.",
   "response": ""
  },
  {
   "id": "HO-0134",
   "from": "lt-devops-security",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "HO-0062, K1",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Layar `DB_KEY_INVALID` menawarkan \"Coba lagi\" sebelum \"Reset\"; perbarui spec.",
   "response": "DbOpenFailed (KEYSTORE_FAILED) hanya \"Coba lagi\"; DbKeyMissing 2 tahap, Reset setelah retry gagal; testID sesuai §2.1."
  },
  {
   "id": "HO-0135",
   "from": "lt-devops-security",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "PRV-21, PRV-22",
   "date": "2026-11-20",
   "status": "closed",
   "ask": "Perbaiki PRV-21: POM bundled menarik `play-services-mlkit-text-recognition` secara transitif; kondisi lulus baru = `text-recognition-bundled-common` ada, build.gradle tidak mendeklarasikan play-services-mlkit, aset model bundled ada di APK, OCR jalan di mode pesawat pada instalasi baru. PRV-22 pakai MLKIT-HOST-ALLOWLIST.md. Tambah cek `grep -rnE \"loadExtension|load_extension\" MOBILE/src` = 0.",
   "response": "PRV-21 pakai C2 4 bagian, PRV-22 ke allowlist, PRV-25 grep + cek .so native (temuan D-3)."
  },
  {
   "id": "HO-0136",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-030",
   "date": "2026-11-21",
   "status": "closed",
   "ask": "Review ADR-MO-005 (C2 transitif, deviasi I4, komponen merged, logging).",
   "response": "ACCEPT dengan syarat O1–O5 (`INFRA/security/REVIEW-ADR-MO-005.md`); C2 terpenuhi dengan definisi 4 bagian; I4 `setTargetSampleSize` diterima; semua komponen merged ML Kit `exported=false`; `ltdebug://` & harness tidak ada di release; G1 sisi keamanan PASS."
  },
  {
   "id": "HO-0137",
   "from": "lt-mobile-engineer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "MO-030, HO-0074",
   "date": "2026-11-21",
   "status": "closed",
   "ask": "Permission merged di ADR-MO-005 §6: release kini juga `ACCESS_NETWORK_STATE` (normal, telemetri ML Kit); AAB +19,0 MB; FileProvider `${applicationId}.fileprovider`; CAMERA & AD_ID dihapus dengan `tools:node=\"remove\"`.",
   "response": "PERMISSIONS §1: INTERNET, ACCESS_NETWORK_STATE, DYNAMIC_RECEIVER; CAMERA/AD_ID dihapus `tools:node=\"remove\"`."
  },
  {
   "id": "HO-0138",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-004, MO-030",
   "date": "2026-11-21",
   "status": "closed",
   "ask": "Generator fixture & harness siap; trigger `adb shell am start -d \"'ltdebug://receipt/<pick|camera|pdf|shared>?keep=1&ocr=0'\"`, log tag `[MO-030]`. Jalankan sisa I11 di D4/D5 + puncak memori OCR di D4. Share-in harus lewat Share dari app Files (grant URI MediaStore via adb tidak bisa di API 37).",
   "response": "D4 25/25, D5 22/26 (D-1, D-2); multi-share via Files: firstOnly OK."
  },
  {
   "id": "HO-0139",
   "from": "lt-mobile-engineer",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "PM-005, ST-RCP-03 AC1",
   "date": "2026-11-21",
   "status": "closed",
   "ask": "Baseline OCR sintetis: 6/6 token, 55–437 ms/halaman di emulator; ML Kit memisah kolom label & nominal → baris kini membawa bounding box untuk pairing; salah baca \"Jl.\" → \"JI.\"; X% riil butuh set struk QA-004.",
   "response": "X = 85% provisional, lantai bersih ≥95% / buram ≥70%, set gate sintetis seed baru ≥30 (target 40), ≥1/3 dua kolom."
  },
  {
   "id": "HO-0140",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "MO-030, MO-031",
   "date": "2026-11-21",
   "status": "open",
   "ask": "ADR-MO-005 diterima. Untuk MO-031: (O2) file share hanya membuka layar review, tidak ada yang masuk ledger tanpa konfirmasi, menutup review menghapus salinan kerja; (O1, hanya bila D4 gagal) `recognizeText` decode dengan inSampleSize=2 di perangkat RAM rendah; (F1, Low, opsional) share-in PDF: sniff chunk pertama lalu terapkan batas sesuai tipe.",
   "response": ""
  },
  {
   "id": "HO-0141",
   "from": "lt-devops-security",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-004, PRV-21",
   "date": "2026-11-21",
   "status": "closed",
   "ask": "Jalankan pengukuran puncak OCR D4 (O1) dan cek logcat release (O3); reproduksi PRV-21 (OCR mode pesawat pada instalasi baru build rilis) dengan definisi C2 terkoreksi (REVIEW-ADR-MO-005 §1); sisa I11 wajib sebelum batas baru dirilis.",
   "response": "O1 PASS di D4; PRV-21 cek 1–3 lulus di release, cek 4 lulus di debug; release Blocked → QA-016."
  },
  {
   "id": "HO-0142",
   "from": "lt-devops-security",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-008",
   "date": "2026-11-21",
   "status": "closed",
   "ask": "Ubah baris ACCESS_NETWORK_STATE di `RELEASE/play/PERMISSIONS.md` menjadi terverifikasi (REVIEW-ADR-MO-005 §1, aapt2 pada APK rilis); policy, Data safety dan `privacy.mlkit.note` tidak perlu berubah.",
   "response": "ACCESS_NETWORK_STATE terverifikasi (REVIEW-ADR-MO-005 §1); policy/Data safety tidak berubah."
  },
  {
   "id": "HO-0143",
   "from": "lt-ux-designer",
   "to": "owner",
   "type": "review",
   "re": "HUM-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Setujui 19 string id yang diubah (HUM-006-id-review §2), glosarium (§1), dan jawab Q1–Q5 (§6).",
   "response": "\"setuju semua + ikut rekomendasi\": Q1 Keterangan, Q2 Pelunasan tetap, Q3 cadangan, Q4 Belum dibayar tetap, Q5 \"Lunas ({amount})\" tetap. Diterapkan orkestrator (field note → Keterangan, `bill.revision.changes` → \"Perubahan utang piutang\")."
  },
  {
   "id": "HO-0144",
   "from": "lt-ux-designer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "HUM-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Konfirmasi ulang makna id baris LEGAL `onboarding.localOnly.loss` (kalimat terakhir), `onboarding.localOnly.screenLock` (tetap \"membantu\"), `dataDelete.step1.body`, `dataDelete.step1.bodyNoExport`, dan LEGAL-adj `state.dbKeyMissing.retryBody`, `state.dbKeyMissing.noExport` (HUM-006-id-review §3).",
   "response": "6 baris LEGAL id mempertahankan makna en; tanpa rewrite; 16/16 nilai i18n cocok MICROCOPY rev 5."
  },
  {
   "id": "HO-0145",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "review",
   "re": "HUM-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Cek 6 baris yang sama: `dataDelete.step1.*` id tetap selaras dengan privacy policy id §7, `onboarding.localOnly.loss` dengan §2.",
   "response": "6 baris LEGAL id disetujui terhadap policy §2/§7/§8 en+id; tanpa rewrite."
  },
  {
   "id": "HO-0146",
   "from": "lt-ux-designer",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "HUM-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Selaraskan FAQ id dengan glosarium: \"backup\" → \"cadangan\" (2 jawaban, owner Q3), \"teks yang dikenali\" → \"teks yang terbaca\".",
   "response": "FAQ id mengikuti glosarium owner (DEC-T-120): \"backup\" → \"cadangan\", \"teks yang dikenali\" → \"teks yang terbaca darinya\"; tidak ada sisa dari HUM-006."
  },
  {
   "id": "HO-0147",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "HUM-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Setelah id.json diregenerasi, cek `receipt.ocr.cancel` (\"Berhenti dan isi manual\", 23 karakter) di font 200% pada layar 360dp: harus wrap, tidak terpotong.",
   "response": "\"Berhenti dan isi manual\" muat satu baris di 360dp + font 2.0 (probe sementara); cek ulang saat layar OCR MO-031 ada."
  },
  {
   "id": "HO-0148",
   "from": "owner",
   "to": "lt-product-manager",
   "type": "request",
   "re": "HUM-019, C3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Owner menerima residual uji D2D nyata (DEC-T-121). Catat di daftar residual RELEASE_PLAN (bersama residual emulator DEC-T-107) agar terlihat di keputusan go/no-go G5/G6.",
   "response": "Register \"Test-coverage residuals for v1.0\" di RELEASE_PLAN §4 (R-E1..R-E7, DEC-T-107, DEC-T-121, D-2); wajib di ringkasan G5/G6."
  },
  {
   "id": "HO-0149",
   "from": "owner",
   "to": "lt-devops-security",
   "type": "request",
   "re": "HUM-019, C3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Owner menerima residual uji D2D nyata (DEC-T-121). Perbarui OPS-005-PLAN §6.4: real D2D = residual diterima; pakai simulasi local transport/bmgr di emulator bila tersedia; pasang PCAPdroid sendiri di emulator D1 (dari rilis resmi, cek checksum) untuk OPS-008.",
   "response": "OPS-005-PLAN rev 2: D1 emulator, PCAPdroid resmi + SHA-256, local transport wajib, D2D residual, `adb root` layer 0."
  },
  {
   "id": "HO-0150",
   "from": "owner",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "HUM-019, C3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Owner menerima residual uji D2D nyata (DEC-T-121). Tandai kasus PRV terkait D2D nyata sebagai residual diterima (bukan Blocked), sisakan cek konfigurasi + simulasi emulator.",
   "response": "R-E4/PRV-03 kini \"residual diterima (DEC-T-121)\"."
  },
  {
   "id": "HO-0151",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-046, HO-0133",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tutup K1, K2, D1, S1 (diff VaultModule, bukti emulator, guard `sqlSafety.test.ts`); residual: nama field `debugUnwrapFault` dorman tersisa di dex rilis (tak ada yang menulisnya).",
   "response": "K1, K2, D1, S1 ditutup; `debugUnwrapFault` Informational; temuan D2 (komentar keliru)."
  },
  {
   "id": "HO-0152",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-005, PRV-13, MO-037",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Temuan F1/F2: instalasi baru membuat `app_webview/…` & `shared_prefs/WebViewChromiumPrefs.xml` (kemungkinan CookieManager RN), tidak terhapus oleh Delete-all. Konfirmasi di build rilis (OPS-005) dan apakah PRV-13 menerimanya, atau hapus lewat MO-055.",
   "response": "File WebView hanya di debug (CookieManager malas via tooling dev); release fresh install bersih; klaim \"hapus semua\" tetap benar; MO-055 diskop ulang."
  },
  {
   "id": "HO-0153",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "HO-0107, HO-0071, HO-0112",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Hook debug: `adb shell am start -d \"'ltdebug://db/<open|roundtrip|counts|bench|wipe|fault?read=1&write=full|io&latency=<ms>&attach=1>'\"` (tag `[MO-011]`); broadcast `-n com.lord.expenseTracker/.vault.DebugHooksReceiver --es cmd <files|aliases|unwrap-fault-on|unwrap-fault-off>` (tag `LtDebug`). Jalankan TC-SPL-04-05, PRV-13, PRV-14, langkah alias.",
   "response": "PRV-13 PASS (release tanpa WebView), PRV-14 10/10 (atomisitas wipe belum), alias PASS, TC-SPL-04-05 Blocked (belum ada UI hapus bill), orphan S3 dikonfirmasi."
  },
  {
   "id": "HO-0154",
   "from": "lt-mobile-engineer",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "MO-004, MO-054",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Port siap di `src/application/ports/{repositories,persistence}.ts`; `UnitOfWork.subscribe` untuk `useLiveQuery`; `DB_OPEN_FAILED` retryable; rakit `fromOpSqlite(open(..))` → `makeSqlRepositories({db, ids, clock})` → `new SqlUnitOfWork(db)` di MO-054.",
   "response": "`src/app/container.ts` → SessionContext via `AppRoot.tsx`; `withDbFaults` hanya __DEV__."
  },
  {
   "id": "HO-0155",
   "from": "lt-mobile-engineer",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "BE-006, MO-011",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review migrasi 002: `bill_revision.{merchant,note,occurred_on,occurred_tz,allocation_input}`, `bill_participant.position` UNIQUE per revisi (backfill), tabel immutable `bill_item`, `bill_item_share` dengan kolom C1/C2; anak mewarisi mata uang/exponent/digits revisi; `enqueue` di setiap tulis. Beri OK per kolom atau daftar perubahan.",
   "response": "`REVIEW-MIGRATION-002.md`: agree-with-changes; F1 & F2 memblokir freeze (→ MO-059)."
  },
  {
   "id": "HO-0156",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "MO-004, UX-005",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review theme & component kit di `MOBILE/src/presentation/` terhadap TOKENS §7 dan COMPONENTS #4/#17/#33/#35–#38, dengan screenshot dua skema warna di emulator.",
   "response": "Lulus dengan perbaikan F1–F16 (`DESIGN/reviews/UX-005-design-review.md`); S2 teks besar L1–L4 + F6/F7 wajib."
  },
  {
   "id": "HO-0157",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-006",
   "date": "2026-11-23",
   "status": "open",
   "ask": "Hook yang sudah hidup: root testID 16 spec, aksi onboarding, `tab-*`, `appbar-back`, `appbar-local-only-chip`, `stepper-step-<i>`, `snackbar(-action)`, `dialog-<name>(-confirm|-cancel)`, `settings-developer/version`. Hook baris/nominal/field datang per fitur.",
   "response": ""
  },
  {
   "id": "HO-0158",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-030, HO-0132",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Implementasikan RCP §1.1: kode native baru (`UNSUPPORTED_AVIF`, `UNSUPPORTED_HEIC_OS`, `TOO_LARGE_SIDE`, `TOO_MANY_PIXELS(_PNG_WEBP)`), `limit?: number` di IntakeError, `NO_ACTIVITY` untuk picker hilang, error recognize → state `receipt.ocr.failed.*`, sumber dinonaktifkan saat proses, testID `dialog-receipt-error-<reason>`, `bill.error.totalTooLarge` pada BILL_TOO_LARGE.",
   "response": "Kode native + `limit` + NO_ACTIVITY + pemetaan key/testID selesai; wiring dialog & OCR-failed di MO-031."
  },
  {
   "id": "HO-0159",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-010, HO-0134, K1",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Implementasikan onboarding §4–5: DB_OPEN_FAILED → DbOpenFailed (retry saja); DB_KEY_* → DbKeyMissing tahap 1 tanpa reset, tahap 2 setelah retry gagal; Reset lewat alur DAT §3 dengan `dataDelete.step1.bodyNoExport`; retry tidak pernah wipe/regenerate key.",
   "response": "DbKeyMissing 2 tahap, reset via dialog 2 langkah bodyNoExport, retry tidak pernah wipe/regenerate key; bukti emulator."
  },
  {
   "id": "HO-0160",
   "from": "lt-ux-designer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "HO-0134, K1",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review copy `state.dbKeyMissing.retryBody`, `state.dbKeyMissing.noExport`, `state.dbOpenFailed.body`, `dataDelete.step1.bodyNoExport`; konfirmasi tahap 1 retry-only memenuhi K1.",
   "response": "4 baris copy OK; tahap 1 retry-only memenuhi K1."
  },
  {
   "id": "HO-0161",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "review",
   "re": "HO-0134",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Cek `dataDelete.step1.bodyNoExport` dan label `state.dbKeyMissing.reset` \"Reset data aplikasi\" sesuai privacy policy §7.",
   "response": "`bodyNoExport` & \"Reset data aplikasi\" disetujui; policy tayang tidak perlu diubah, dengan syarat cakupan reset = Hapus semua (QA)."
  },
  {
   "id": "HO-0162",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-004, ST-RCP-01 AC5",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Assert \"key sendiri\" AC5 via `dialog-receipt-error-<reason>`; hook state DB di onboarding.md & README §2.2; test gagal bila `db-key-missing-reset` muncul sebelum retry gagal atau hook reset muncul di `db-open-failed-screen`.",
   "response": "PER-07 dijalankan: reset tak pernah muncul sebelum retry gagal / di DbOpenFailed."
  },
  {
   "id": "HO-0163",
   "from": "lt-ux-designer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "R3-2",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "`BILL_TOO_LARGE` memakai key baru `bill.error.totalTooLarge` (bukan `money.error.tooLarge`) — satu key untuk subtotal & total, aturan R3-2 tetap. Konfirmasi atau minta revert.",
   "response": "Dikonfirmasi: `bill.error.totalTooLarge` satu key sesuai R3-2."
  },
  {
   "id": "HO-0164",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-030, QA-013, MO-056",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "**Bug D-1 (S2):** di API 24, setelah PDF terenkripsi/rusak ditolak, render PDF berikutnya SIGSEGV di `libpdfium.so CPDF_ColorSpace::GetStockCS+20` via `PdfRenderer.nativeRenderPage` (2/2, 1/1). Selesai bila D5 encrypted → 2 halaman → truncated → 2 halaman tanpa crash; opsi perbaikan di laporan §7.",
   "response": "Diperbaiki dengan probe process `:pdf` (API < 26); urutan D5 lulus, build kontrol crash; menunggu verifikasi QA."
  },
  {
   "id": "HO-0165",
   "from": "lt-qa-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "PRV-25, HO-0135",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "D-3 (S3): op-sqlite 19.0.5 `OPBridge.cpp:183` memanggil `sqlite3_enable_load_extension(db,1)` di setiap koneksi; `libop-sqlite.so` rilis memuat fungsi SQL `load_extension`. Putuskan apakah v1.0 harus mematikannya; review D-1 di bawah T4; perluas residual REVIEW-image-caps §2.3 ke PNG/WebP partial di API 24 (D-2).",
   "response": "D-3 = residual Low (DIRECTONLY, SQL konstan/bound); D-1 = bug ketersediaan, bukan exploit; D-2 diperluas ke JPEG/PNG/WebP API 24–27."
  },
  {
   "id": "HO-0166",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-012, QA-012",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Port I8-CX, I8-CX rev, ADJ-03, GV-15e dengan nilai persis; ganti I8 lama dengan I8a/I8b di `MOBILE/__tests__/invariants/`; fingerprint referensi rev 4 `79edfd8d633cacc4`.",
   "response": "I8-CX, I8-CX rev, ADJ-03, GV-15e + property I8a/I8b lulus (FC_NUM_RUNS=2000)."
  },
  {
   "id": "HO-0167",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-030 I1",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tambah test JVM `copyBounded` membaca cap+1 byte dari provider yang melaporkan SIZE=1024 (emulator tak bisa); konfirmasi pemetaan kode tolak → `dialog-receipt-error-<reason>`.",
   "response": "JVM `CopyBoundedTest` 4/4 (cap+1 dari SIZE=1024 → TOO_LARGE limit 64)."
  },
  {
   "id": "HO-0168",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "HO-0123, G5",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Putuskan residual R-E1..R-E7 (TEST_STRATEGY §6.1) sebelum G5, dan D-1: perbaiki sebelum G3 atau nonaktifkan intake PDF di API 24–25.",
   "response": "R-E1..R-E7 diterima dengan mitigasi (tidak ada blocker G5); copyBounded JVM & D4 low_ram wajib; D-1 diperbaiki sebelum G3, fallback PDF off API 24–25."
  },
  {
   "id": "HO-0169",
   "from": "lt-product-manager",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "AN-002, P5-1",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Pecah tugas closed test D8 menjadi 2a kamera, 2b share-in dari app lain, 2c cek total; 4 pertanyaan check-in en/id; aturan cakupan kamera ≥8, share-in ≥5; baris support R-E4 \"data tidak pindah ke HP baru, ekspor dulu\". Jangan minta foto/teks OCR/ekspor.",
   "response": "D8 dipecah 2a kamera/2b share-in/2c cek total; check-in C1–C4 en/id; aturan cakupan (kamera ≥8, share-in ≥5, median kecepatan ≥3, 0 S1/S2 terbuka & 0 crash/ANR terkait); balasan R-E4 di playbook §4. Tester tidak pernah diminta foto/teks struk/nominal."
  },
  {
   "id": "HO-0170",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-056, D-1",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Aturan lulus D-1 = ST-RCP-02 AC3: tidak ada PDF gagal yang membuat render berikutnya crash di API 24–25 (korpus QA + ≥3 PDF rusak, 10 putaran bergantian). Fallback: sembunyikan PDF di API 24–25.",
   "response": "Aturan lulus D-1 dicatat; QA memverifikasi → CLOSED."
  },
  {
   "id": "HO-0171",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-004, QA-005, G3/G5",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "(1) Set OCR QA-004 sesuai ST-RCP-03 AC1 (sintetis, generator di-commit, set gate seed baru ≥30, 40% bersih/60% buram, ≥1/3 dua kolom, skor total eksak); (2) uji ST-RCP-02 AC3; (3) salin tabel residual RELEASE_PLAN ke verdict G5 (copyBounded JVM & D4 low_ram wajib).",
   "response": "Generator set OCR + dev set deterministik; AC3; tabel residual di template G5; CopyBoundedTest hijau."
  },
  {
   "id": "HO-0172",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "question",
   "re": "I11, REVIEW-image-caps",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "I11 menyebut \"JPEG 200 MP nyata dari D3\" yang tidak ada lagi; apakah bukti 200 MP sintetis (D1/D4/D5, O1 PASS) menutup I11, atau perlu cek kamera owner (HUM-021)? Konfirmasi fallback D-1 (PDF off API 24–25) dapat diterima di T4.",
   "response": "Bukti 200 MP sintetis menutup I11 untuk T4; HUM-021 tetap opsional; bagian kamera fisik tetap residual R-E1; PDF-off API 24–25 akan dapat diterima (moot)."
  },
  {
   "id": "HO-0173",
   "from": "lt-product-manager",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "G6, REL-005",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Ringkasan go/no-go G6 wajib memuat tabel residual RELEASE_PLAN (R-E1..R-E7, DEC-T-107, DEC-T-121, D-2) dengan status; pre-launch report = bukti R-E2 (0 error aksesibilitas P0) & R-E3 (cold start perangkat nyata).",
   "response": "`RELEASE/G6-GO-NO-GO.md` (id) §0–§7 termasuk tabel residual, EXC-OPS-001, statistik closed test, baris keputusan HUM-008."
  },
  {
   "id": "HO-0174",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "BE-006, MO-059",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Sebelum freeze: F1 m004 `payment_event.occurred_on` (GLOB) + `occurred_tz` NOT NULL; F2 `allocation_input` bertipe `{items:{split}[], components}` (A1), quantum dari metadata tersimpan, guard simpan menjalankan `allocateBill` dan menolak bila beda (A3), tolak null (A4). Should: E1 enqueue append `bill_revision`, E2 `insertMany` enqueue hanya baris yang masuk.",
   "response": "m004 F1/F2 + E1/E2 diimplementasikan (`migration004.test.ts`); kembali ke BE untuk re-check (HO-0192)."
  },
  {
   "id": "HO-0175",
   "from": "lt-backend-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "BE-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Apakah `MAX_PARTICIPANTS = 20` permanen? CHECK `position BETWEEN 0 AND 19` permanen kecuali tabel dibangun ulang.",
   "response": "`MAX_PARTICIPANTS = 20` berlaku v1.0–v1.2 (CHECK lokal tetap), tidak permanen; diputuskan ulang sebelum freeze skema server v1.3 (PM-006). Tanpa konfigurasi sekarang."
  },
  {
   "id": "HO-0176",
   "from": "lt-backend-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "BE-006, I5",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tambah kasus: revisi yang `allocation_input`-nya tidak mereproduksi share tersimpan ditolak; pembayaran 23:30 Asia/Jakarta tetap tanggal lokal tersimpan saat dilihat di Asia/Tokyo (G-7).",
   "response": "PER-05/06 lulus di level Jest (`QA/tests/jest/ho0176.qa.test.ts` 3/3); langkah perangkat menunggu UI bill/payment."
  },
  {
   "id": "HO-0177",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-046 D2, MO-055",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "(1) D2: perbaiki komentar VaultModule (\"R8 folds it to null\" salah); opsional pindahkan seam ke `internal object` / guard `BuildConfig.DEBUG`. (2) MO-055: tandai 2 entri WebView di `FRESH_INSTALL_ALLOWLIST` debug-only; tambah clear hanya bila OPS-008 menemukannya di release.",
   "response": "D2: komentar diperbaiki + guard `BuildConfig.DEBUG`; MO-055: entri WebView debug-only."
  },
  {
   "id": "HO-0178",
   "from": "lt-devops-security",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "PRV-25, PRV-13, D-2, D-3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "PRV-25 = \"grep 0; kemampuan native = residual D-3\" (bukan Fail); PRV-13 menilai build rilis tanpa entri WebView; D-2 di REVIEW-image-caps §2.3; fix D-1 harus lulus encrypted→valid dan truncated→valid 3/3 di D5.",
   "response": "PRV-25 = grep 0 PASS + residual D-3; PRV-13 dinilai di release; D-2 di tabel G5; aturan 3/3 D-1 terpenuhi."
  },
  {
   "id": "HO-0179",
   "from": "lt-devops-security",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "FAQ, K1",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tambah jawaban FAQ \"Catatan Anda tidak bisa dibuka\" yang berulang: mulai ulang, perbarui ponsel, lalu hubungi support; jangan sarankan Clear storage tanpa menyebut itu menghapus semua permanen; review DevOps.",
   "response": "Entri FAQ en/id baru \"catatan tidak bisa dibuka\": Coba lagi → restart → selesaikan update sistem → email support sebelum reset; Reset/Clear storage menghapus permanen. Menunggu review DevOps (handoff baru)."
  },
  {
   "id": "HO-0180",
   "from": "lt-devops-security",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "HO-0168, THREAT_MODEL §5",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Catat D-3 sebagai residual keamanan Low (REVIEW-cycle5 §2.3, pemicu buka ulang); masukan keamanan untuk D-1 di §2.5 (ketersediaan Low; preferensi PDF off API 24–25).",
   "response": "D-3 diterima sebagai residual Low dengan syarat DevOps; D-1: proses `:pdf` terpisah (opsi 2) diterima, PDF tetap di API 24–25; trigger reopen → opsi 1 sebagai hotfix v1.0.x."
  },
  {
   "id": "HO-0181",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-054, QA-017",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Jalankan PER-02 (kill -9 di tengah UoW ×20) & PER-04 di matriks Anda terhadap composition root; hook `unwrap-fault-on` + `ltdebug://db/reload`, `DebugDeleteKekReceiver`.",
   "response": "PER-02 20/20 (API 24 & 37), PER-04 PASS (R8 API 25), PER-07 PASS."
  },
  {
   "id": "HO-0182",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-056",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Ulang D5 dengan fixture Anda (encrypted, corrupt, 2 halaman, beberapa siklus) di API 24 dan 25; konfirmasi API ≥26 tidak berubah.",
   "response": "**D-1 CLOSED**: API 24/25/37, 10 putaran, 0 crash, 0 tombstone baru."
  },
  {
   "id": "HO-0183",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-056, T4",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review `PdfProbeProvider` non-exported di process `:pdf` (API < 26): hanya path kanonik di `cache/lt-staging`, hanya kode, exit setelah gagal; MainApplication melewati sweep cache & RN di process itu. Juga baris log `[launch] db <code>` di release (kode saja).",
   "response": "ACCEPT `PdfProbeProvider` (`INFRA/security/REVIEW-pdf-probe.md`); R1 (unstable client) wajib sebelum RC G5; log `[launch] db <code>` diterima dengan syarat hanya `error.code`."
  },
  {
   "id": "HO-0184",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "MO-054, HO-0159",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review DbKeyMissing/DbOpenFailed terhadap onboarding §4–5 (deviasi: 2 ikon pengganti, banner inline, testID loading di wrapper, picker mata uang hanya kode, save-failed inline). Di 200% / 360dp: judul app bar patah di tengah kata dan label tab terpotong.",
   "response": "Deviasi diterima; aturan 200%: judul `app.shortName` 2 baris + ellipsis, tab ≤10 karakter & ikon saja ≥1.3; F11/F9/F10/F5 dicatat."
  },
  {
   "id": "HO-0185",
   "from": "orchestrator",
   "to": "lt-devops-security",
   "type": "review",
   "re": "OPS-001",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "CI gitleaks gagal di a9469ee dan 33e0840 karena false positive generic-api-key pada `hw.ramSize=2048` (laporan QA). Orkestrator menambah fingerprint tunggal ke `.gitleaksignore` (DEC-T-136). Review, dan pertimbangkan aturan allowlist sempit untuk pola konfigurasi emulator di `QA/reports/` agar tidak berulang.",
   "response": "ACCEPT kedua fingerprint; `.github/gitleaks.toml` allowlist sempit ditambahkan, canary 4/4 tertangkap."
  },
  {
   "id": "HO-0186",
   "from": "lt-release-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-048, REL-009",
   "date": "2026-11-23",
   "status": "open",
   "ask": "Layar lisensi OSS di balik `privacy.licenses.link` (belum ada target) dengan teks dari `RELEASE/LICENSES.md` + laporan lisensi npm/Gradle transitif; tanpa GPL/LGPL/AGPL/unknown atau ditandai ke Release. Memblokir G6, bukan closed test.",
   "response": ""
  },
  {
   "id": "HO-0187",
   "from": "lt-release-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-044, EXC-OPS-001",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "EXC-OPS-001 kedaluwarsa 2026-12-20, sebelum closed test (~akhir Mar 2027); MO-044 harus merge sebelum 2026-12-20 atau DevOps mencatat perpanjangan.",
   "response": "MO-044 selesai sebelum 2026-12-20: AAR OpenSSL 3.6.5 sendiri, runtime `cipher_provider_version` 3.6.5; EXC-OPS-001 tidak perlu diperpanjang bila ADR-MO-006 diterima."
  },
  {
   "id": "HO-0188",
   "from": "lt-release-manager",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-005, HO-0161",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tambah cek PRV: \"Reset data aplikasi\" dari DbKeyMissing menghapus cakupan yang sama dengan Settings → Hapus semua data (DB, file struk, pengaturan, alias Keystore).",
   "response": "PASS. Settings → Hapus semua dan DbKeyMissing → Reset memakai jalur wipe yang sama; listing file identik (DB, `files/`, `cache/`, kunci DB, alias Keystore terhapus). Laporan c7 §4."
  },
  {
   "id": "HO-0189",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-060, MO-061, UX-005",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Implementasikan UX-005 F1–F14 + COMPONENTS L1–L4, `layout.largeTextScale = 1.3`, bayangan light TOKENS §4.1; hapus komentar shortcut ikon di LaunchScreens. Selesai bila di 200%/360dp tak ada judul patah tengah kata, tak ada label tab ellipsis, baris Preferences bertumpuk, tombol dialog hapus terlihat dengan teks id, plus screenshot emulator.",
   "response": "F1–F14, L1–L4 diimplementasi (a5855a3); MO-060/061 Review, re-review UX lewat handoff baru."
  },
  {
   "id": "HO-0190",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-057, UX-011",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Implementasikan DbSchemaTooNew (onboarding §6): rute `DB_SCHEMA_TOO_NEW` ke layar ini, `packageName` dari runtime, hook debug menaikkan `user_version`, 13 key rev 6. Selesai bila hanya `db-schema-too-new-update` tampil, file DB tidak berubah, banner noStore muncul bila kedua intent ditolak.",
   "response": "Route `DB_SCHEMA_TOO_NEW`, `packageName` runtime, hook debug, key rev-6 terpasang; diverifikasi di emulator 5558 (6d4f9ae)."
  },
  {
   "id": "HO-0191",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "F6, F7, ST-ONB-02",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Baris Preferences 2–5 bisa ditekan atau tanpa chevron; picker mata uang nama + kode, `a11y.currency.option`, bagian saran, tinggi 56dp. S2 sebelum G5.",
   "response": "Baris preferensi 2–5 bisa ditekan; chevron dihapus dari baris tak-bisa-ditekan; picker nama+kode+simbol, bagian Disarankan, ≥56dp."
  },
  {
   "id": "HO-0192",
   "from": "lt-ux-designer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "UX-011",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review `state.dbTooNew.body` & `state.dbTooNew.keep` (MICROCOPY rev 6, kata kehilangan data); konfirmasi DbSchemaTooNew tidak pernah menawarkan reset/ekspor (selaras K1).",
   "response": "ACCEPT copy `state.dbTooNew.*`; K1 terjaga; catatan pragma WAL sebelum cek versi (MO-071)."
  },
  {
   "id": "HO-0193",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "review",
   "re": "UX-011, REL-004",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Konfirmasi deep link Play dari `packageName` runtime (IDENTITY R3/R6); `app.shortName` \"Split Bill\" sebagai judul in-app; review `state.dbTooNew.keep` terhadap policy §7.",
   "response": "Diterima: deep link Play memakai package runtime (IDENTITY R3/R6); `app.shortName` \"Split Bill\" OK; `state.dbTooNew.keep` konsisten dengan kebijakan privasi §7."
  },
  {
   "id": "HO-0194",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-006, UX-011",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Hook baru `db-schema-too-new-screen/-update/-state-error/-keep/-ref` (tanpa retry/reset/dialog-data-delete); label tab kini `nav.tab.*` — pilih tab hanya via testID; tambah cek panjang `nav.tab.*` ≤10 karakter.",
   "response": "PER-07 langkah 5 (hook wajib ada/tidak ada + hash DB & kunci) dan 5b (tab via testID); `nav-tab-length.mjs` PASS en/id."
  },
  {
   "id": "HO-0195",
   "from": "lt-ux-designer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "nav.tab.transactions",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Label tab en \"History\" (judul layar tetap \"Transactions\") dan \"Settle up\" agar tidak ellipsis di 360dp. Terima atau usulkan ≤10 karakter.",
   "response": "Label tab en: \"History\" dan \"Settle up\"; judul layar tetap \"Transactions\"/\"Settlements\"; id \"Transaksi\"/\"Pelunasan\"."
  },
  {
   "id": "HO-0196",
   "from": "lt-mobile-engineer",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "MO-059, BE-006",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Re-check m004 (trigger F1 + backfill UTC; `checkAllocation` F2; E1/E2) dan m005 one-way (`category`, `txn.category_id`/`note`, 4 kolom `preferences`). Tutup BE-006 atau daftar temuan baru.",
   "response": "m004 F1 + `checkAllocation` F2, E1, E2 selesai; m005 aman untuk sync. Catatan v1.3 N4 (merge kategori bawaan per `(kind, default_key)`) dan N5 (arti `schema_version`) di review."
  },
  {
   "id": "HO-0197",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "MO-014, MO-064",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tambah key MICROCOPY: kategori bawaan `category.default.<key>` (set expense & income), `prefs.language.device`, label tanggal Dari/Sampai untuk filter & periode kustom, label chip minggu/bulan, format persen baris kategori. Konfirmasi testID filter panel inline `filter-sheet`, pref picker `pref-picker-*`, `category-sheet(-cancel)`.",
   "response": "MICROCOPY rev 7: 13 kategori bawaan (`default_key` permanen), `prefs.language.device`, tanggal Dari/Sampai + error urutan, chip periode, persen kategori; testID dikonfirmasi."
  },
  {
   "id": "HO-0198",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-014, MO-013, MO-059",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Verifikasi di API 36 & 24 dengan testID: ST-EXP-01 AC1–AC4, ST-EXP-03 AC1–AC2, ST-EXP-04 AC1/AC4/AC5, ST-ONB-02 AC3–AC5. Celah: belum ada kategori bawaan; tanggal diketik `YYYY-MM-DD`.",
   "response": "Per-AC di laporan c7 §3: 11 Pass, 1 Partial (ST-EXP-01 AC2 → D-QA-C7-01/MO-076), 1 Blocked (ST-EXP-04 AC5); diff ekspor JSON Blocked. Sisa API 24 → QA-019."
  },
  {
   "id": "HO-0199",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "question",
   "re": "CI",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Mesin lokal default JVM 11 & jest butuh Node ≥22.13 (node:sqlite); konfirmasi CI mem-pin JDK 17 & Node 22.",
   "response": "CI: temurin 17 di ketiga workflow, Node dari `.nvmrc` = 22 (v22.23.5); tidak dipin patch agar update keamanan tetap masuk."
  },
  {
   "id": "HO-0200",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-068, G3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "**F-R8-1 (S2, blocker G3):** build R8 rilis 470212d (API 25) mencatat `ComponentDiscovery: Could not instantiate com.google.mlkit.common.internal.CommonComponentRegistrar` (+ VisionCommonRegistrar, TextRegistrar), `NoSuchMethodException: <init> []`. Tambah keep rule (mis. `-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }`), warning hilang, `recognize()` sukses di release.",
   "response": "Diperbaiki (8adb5b7): keep rule ComponentRegistrar; release tanpa warning registrar; `releaseVerify` `ocr PASS`; kontrol mereproduksi NPE."
  },
  {
   "id": "HO-0201",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-069",
   "date": "2026-11-23",
   "status": "open",
   "ask": "**D-QA-C6-01 (S3):** setelah hapus lampiran gagal (`ltdebug://db/fault?attach=1` + pick), `files/receipts/<uuid>.jpg` bertahan 2× relaunch (dan `install -r`); Delete all menghapusnya. Tambah pembersihan saat launch.",
   "response": ""
  },
  {
   "id": "HO-0202",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-070, PRV-14",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Hook `ltdebug://fault/uow-kill?after=<n>` untuk unit payment, delete-all, wipe; kill berbasis waktu tidak pernah mendarat di dalam unit tersebut.",
   "response": "Selesai (MO-070): `ltdebug://fault/uow-kill?after=<n>` untuk unit SQL dan wipe Hapus semua, debug saja."
  },
  {
   "id": "HO-0203",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "HO-0170, G3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "D-1 CLOSED di API 24/25/37 → fallback PDF off API 24–25 tidak diperlukan. F-R8-1 adalah blocker G3 baru.",
   "response": "D-1 tertutup (QA c6 §1), fallback 1a tidak dipakai; F-R8-1 juga tertutup, tidak lagi memblok G3."
  },
  {
   "id": "HO-0204",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "deliverable",
   "re": "MO-014, MO-064",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "MICROCOPY rev 7 siap: (a) seed 13 kategori bawaan sekali sesuai urutan tabel, \"other\" terakhir, `default_key` tak pernah berubah; (b) cek nama duplikat terhadap label tampilan bawaan; (c) chip periode `report.period.week/.month/.custom` + caption rentang; (d) `report.byCategory.percent`/`percentLessThanOne` + `a11y.report.categoryRow` menggantikan \"{pct} %\" hard-code; (e) `common.dateFrom/dateTo` + `common.dateRange.order`; (f) `prefs.language.device` pertama, disimpan NULL.",
   "response": "(a)–(f) selesai: 13 default di-seed saat Finish, cek duplikat pakai label tampil, chip periode, persen + a11y, Dari/Sampai, bahasa perangkat = NULL."
  },
  {
   "id": "HO-0205",
   "from": "lt-ux-designer",
   "to": "owner",
   "type": "request",
   "re": "HUM-023",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Setujui batch 2 (35 string id + kategori bawaan + 2 pertanyaan) di `DESIGN/specs/HUM-006-id-review.md` §7 sekaligus.",
   "response": "\"setuju batch 2 + ikut rekomendasi\" — semua 35 string id disetujui; chip \"Minggu\"; \"Kebutuhan dapur\" / \"Belanja\"."
  },
  {
   "id": "HO-0206",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-072, MO-056",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "R1: `ContentResolver.call` memegang referensi stabil — bila `:pdf` mati saat dipegang, app ikut dibunuh. Pakai `acquireUnstableContentProviderClient` + tutup di finally; opsional R2 `f.canonicalFile` ke `createRenderer`. Selesai bila cabang poisoned jalan dengan pid app tetap.",
   "response": "R1/R2 diimplementasi (ed37e96); cek perangkat API 24 diserahkan ke QA lewat handoff baru."
  },
  {
   "id": "HO-0207",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-071, MO-057",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Urutkan pragma: cek `user_version` sebelum `journal_mode`; naikkan `engines.node` ke `>=22.13.0 <23`; pakai JDK 17 di lokal.",
   "response": "`user_version` dicek sebelum `journal_mode`; `engines.node` `>=22.13.0 <23`; gate dengan JDK 17."
  },
  {
   "id": "HO-0208",
   "from": "lt-devops-security",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "PER-04",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Grep logcat rilis hanya boleh menampilkan `[launch] db <CODE>` tanpa field lain; pertahankan run D4 `ro.config.low_ram=true` per RC (cabang O1 belum pernah terlatih).",
   "response": "Logcat rilis hanya `[launch] db OK` (+ baris RN di API 24); 0 nominal/nama/catatan. Run D4 `low_ram=true` jadi baris wajib G5 (Blocked = FAIL)."
  },
  {
   "id": "HO-0209",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "MO-015",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Tambahkan testID & key ke spec: `receipt-source-state-draft/-draft-continue/-draft-discard`, `component-sheet-type-*`, `item-sheet(-cancel)`, `allocation-sheet(-cancel/-method-*/-assign-rest-<j>)`, `bill-items-item-row-<i>-delete`, `bill-items-component-row-<i>-delete`, `bill-split-component-row-<i>-basis-*`/`-person-<j>`, `bill-detail-state-save-failed`, `bill-detail-retry`; key baru `bill.item.error.nameRequired`, error bobot 0–100, error persen di luar rentang, label basis komponen \"satu orang\"; konfirmasi \"Dibagi ke Budi, Sari\" (koma biasa vs formatList).",
   "response": "Disetujui dengan perubahan (`DESIGN/reviews/C7B-design-review.md` §2): testID `other-fee`, key baru error item/shares, nama via formatList; S2 buang draf tanpa konfirmasi → MO-079."
  },
  {
   "id": "HO-0210",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "MO-015, MO-038",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review & verifikasi alur di perangkat (vector sintetis emulator → TC); cek dialog hapus tidak muncul lagi setelah ditutup dengan back/Esc (belum terkonfirmasi, bersamaan Fast Refresh); jalankan A17 ×20 kill-during-confirm (VC-09).",
   "response": "TC-SPL-15-01 lulus L1 + perangkat; VC-09 20/20; NEG-01 + hapus bill tanpa payment lulus; dialog hapus terbuka ulang 3/3. Celah MO-067: draft terbuka di langkah 0 tanpa banner."
  },
  {
   "id": "HO-0211",
   "from": "lt-mobile-engineer",
   "to": "lt-backend-engineer",
   "type": "deliverable",
   "re": "BE-006 F2",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Revisi baru dari editor menulis `allocation_input` bertipe (`items[k].split` per posisi + `components`); guard A3 jalan sebelum setiap tulis; share item nol tidak disimpan (guard membaca share hilang = 0). Tidak perlu tindakan selain re-check.",
   "response": "`allocation_input` bertipe, cek A3 sebelum setiap tulis, null ditolak; split yang throw menjadi penolakan, benar juga untuk payload remote."
  },
  {
   "id": "HO-0212",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-044",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Review ADR-MO-006 (`MOBILE/decisions/ADR-MO-006-own-openssl-aar.md`), skrip & key di `MOBILE/scripts/openssl/`, blok repo/substitusi di `android/build.gradle`, `verification-metadata.xml`: pin PGP baru `B146647E…`, fallback PGPy (tanpa cek self-sig/revokasi), AAR 9,3 MB di git. Selesai bila ADR Accepted dan EXC-OPS-001 dicatat tertutup (C1) sebelum 2026-12-20.",
   "response": "ADR-MO-006 ACCEPT dengan syarat M1–M3; EXC-OPS-001 CLOSED (`INFRA/security/REVIEW-ADR-MO-006.md`)."
  },
  {
   "id": "HO-0213",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "MO-068, G3",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Verifikasi ulang F-R8-1 pada build rilis ce5a57a: 0 baris `ComponentDiscovery` di logcat launch; `am broadcast -n com.lord.expenseTracker/.verify.OcrVerifyReceiver` (build `releaseVerify`) → `ocr PASS`; OCR end-to-end rilis menunggu MO-031.",
   "response": "**F-R8-1 CLOSED** di c2d3a6f: 0 baris ComponentDiscovery di API 37/24; releaseVerify `ocr PASS` 6/6."
  },
  {
   "id": "HO-0214",
   "from": "lt-mobile-engineer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "MO-044, HO-0187",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Build type `releaseVerify` tidak pernah diupload — hanya `bundleRelease`; layar lisensi mencantumkan OpenSSL 3.6.5 Apache-2.0.",
   "response": "Sebagian: releaseVerify tidak pernah terunggah (A9 cek manifest); B6 PASS; M1 OpenSSL 3.5 LTS jadi B8 & G6 §3 (AAB produksi dengan 3.6.x = NO-GO). Layar lisensi belum ada → B4 terbuka di MO-048."
  },
  {
   "id": "HO-0215",
   "from": "owner",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "HUM-015, OPS-003",
   "date": "2026-11-23",
   "status": "closed",
   "ask": "Akun Cloudflare (Free) dibuat owner, MFA aktif, recovery codes offline. Account ID `cd5cc2729d2080558c853cc7b4fb266f` (bukan rahasia) — catat di `INFRA/ENVIRONMENTS.md` §4 sebagai nilai variabel `CLOUDFLARE_ACCOUNT_ID`. Token API belum dibuat; buat panduan owner tepat saat workflow deploy v1.1 siap.",
   "response": "Account ID dicatat sebagai nilai non-rahasia `CLOUDFLARE_ACCOUNT_ID` (ENVIRONMENTS §4); panduan token §4.1 (custom token, Workers Scripts Edit + D1 Edit, akun ini saja, 12 bulan, environment secret). Tidak ada yang dibuat di Cloudflare."
  },
  {
   "id": "HO-0216",
   "from": "lt-mobile-engineer",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "MO-016, m006",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Review migrasi m006 (catatan payment, tautan koreksi, unique index satu reversal per payment) terhadap kontrak sync BE-006: kolom, index, dan aturan reversal aman untuk outbox v1.1?",
   "response": "m006 aman dengan syarat: `note` OK, unique index satu-reversal benar; `corrects_event_id` belum dibatasi → R1/MO-077. Wajib v1.3: op satu simpan disync sebagai satu unit (S6); remote apply jalankan validasi sama kecuali tanggal-depan & overpay (S9)."
  },
  {
   "id": "HO-0217",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "MO-016",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Review string dan testID layar Catat pembayaran / Penyelesaian / progres bill detail (MO-016, 6620fc8); konfirmasi key baru masuk MICROCOPY.",
   "response": "Change required (`DESIGN/reviews/C7B-design-review.md` §1): 3 key salah pakai diganti key baru (`payment.error.fromRequired`, `bill.paidBy`, `bill.delete.failed`); 7 testID tambahan diterima → MO-078."
  },
  {
   "id": "HO-0218",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-016",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Verifikasi MO-016 di emulator: payment penuh/sebagian, overpay (konfirmasi, tanpa kredit), koreksi = reversal + payment baru, status per orang. Perbaiki juga field yang berubah di `QA/tests/jest/ho0176.qa.test.ts`.",
   "response": "MO-016 lulus aturan uang di L1 + emulator API 37 (`QA/reports/2026-11-29-cycle7b-verification.md`); D-QA-C7B-02/03 terbuka; `ho0176.qa.test.ts` diperbaiki (field m006)."
  },
  {
   "id": "HO-0219",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-075, ADR-MO-006 M1/M2",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "M1: pindah ke OpenSSL 3.5.x LTS (VERSION 3.5.9, sha256 tarball terpublikasi; resep sama sudah terbukti build 4 ABI) + `--remove-section=.comment` di llvm-strip; bukti `cipher_provider_version` + PER-04; `openssl-aar.yml` hijau. M2: ukuran AAR di teks ADR. Paling lambat 2027-01-31.",
   "response": "Selesai (MO-075): 3.5.9 LTS, `.comment` dibuang, pin + ADR diperbarui, bukti runtime + PER-04; run CI menyusul."
  },
  {
   "id": "HO-0220",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-072",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Di `lt-api24` (5560): PDF terenkripsi/rusak lalu PDF valid. Selesai bila pid app tidak berubah di kedua kasus dan PDF valid terbuka.",
   "response": "PASS: pid app tetap di 4 pasang PDF terenkripsi/rusak → valid di API 24; tiap PDF valid terbuka 2 halaman."
  },
  {
   "id": "HO-0221",
   "from": "lt-mobile-engineer",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "MO-060, MO-061",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Re-review UX-005 F1–F14 di build terbaru. Perlu sign-off: (1) banner noStore di dalam sticky bar di atas tombol; (2) caption F14 memakai `dataDelete.step2.title`; (3) chip lokal hampir menyentuh tepi di 360dp/1.0; (4) nama mata uang CLDR (en title case, id fallback ke kode).",
   "response": "PASS: F1–F14, F16 beres (F15 terbuka, S3). Sign-off: banner noStore di sticky bar OK; caption F14 OK; chip 360dp perlu `marginEnd` (S4); nama CLDR en OK, fallback id ke en bukan kode (S4) → MO-080."
  },
  {
   "id": "HO-0222",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-057",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "LtVault punya `packageName()` sync baru (tanpa sentuh kunci/nama file). `gen-currency-names.js` menghasilkan `currencyNames.json` (~10 KB) dari data CLDR (Unicode License v3) — data, bukan dependensi. Konfirmasi perlu masuk daftar lisensi.",
   "response": "Diterima: `packageName()` hanya applicationId publik; data CLDR masuk daftar lisensi (sudah di LICENSES.md §1), layar lisensi wajib memuat notice Unicode."
  },
  {
   "id": "HO-0223",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-076, ST-EXP-01 AC2",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "D-QA-C7-01 (S3): Home → quick add → simpan kosong: simpan diblokir dan error tampil, tapi tidak ada field yang fokus (`TransactionFormScreen.save()` hanya announce). Selesai bila field invalid pertama dapat fokus input + aksesibilitas, dengan tes.",
   "response": "Diperbaiki (MO-076): fokus input + pembaca layar ke field invalid pertama, dengan tes; cek TalkBack diserahkan ke QA."
  },
  {
   "id": "HO-0224",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "question",
   "re": "MO-054",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Harness debug `ltdebug://db/open` kadang `DB_OPEN_FAILED` bila bersamaan dengan open saat launch (2× siklus ini, Retry pulih, data utuh). Apakah koneksi kedua didukung? Bila tidak, harness pakai koneksi app. Debug saja.",
   "response": "Koneksi kedua saat launch tidak didukung (race WAL/migrasi); `ltdebug://db/open` kini menunggu dan memakai koneksi app; 5/5 cold launch OK."
  },
  {
   "id": "HO-0225",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-031",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "Wipe hanya membersihkan lokasi tetap (DB, `files/`, `cache/`, kunci, alias). Simpan lampiran di bawah `files/` dan kabari QA bila ada kode baru yang menulis data user di tempat lain (inventaris PRV-13).",
   "response": "Data user tetap di lokasi tetap (`databases/ledger.db*`, `files/receipts/`, `cache/`, `no_backup/lt_db_dek_v1.bin`, alias Keystore); tidak ada lokasi baru."
  },
  {
   "id": "HO-0226",
   "from": "lt-qa-engineer",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "UX-007",
   "date": "2026-11-28",
   "status": "closed",
   "ask": "S4: label TalkBack baris bagian bill berulang (\"Your share of a bill, Your share of a bill, …\") di Home dan Transaksi.",
   "response": "Penyebab: bill share tanpa merchant memakai `txn.type.billShare` sebagai judul & subjudul; perbaikan satu baris di `expense/common.tsx` → MO-080."
  },
  {
   "id": "HO-0227",
   "from": "orchestrator",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-012, OPS-013, release.yml",
   "date": "2026-11-29",
   "status": "closed",
   "ask": "Repo sekarang publik (lordtetsu/SplitBillExpenseTracker). (1) `release.yml`: pakai `environment: play-release` untuk job yang memakai secret upload; pindahkan rencana secret `ANDROID_UPLOAD_*` ke environment secret. (2) Perbarui `INFRA/ENVIRONMENTS.md` §3 (model Free+privat tidak berlaku lagi). (3) M3: catat URL run hijau `openssl-aar.yml` di repo baru ke `REVIEW-ADR-MO-006.md`. (4) Cek pengaturan: secret scanning + push protection, proteksi `main`, Environment `play-release` (reviewer owner, tag `v*`).",
   "response": "`release.yml` → `environment: play-release`; 5 secret direncanakan sebagai environment secret (perintah di ENVIRONMENTS §3.3); §3 ditulis ulang untuk repo publik dan diverifikasi; M3 ditutup dengan run 46168263587."
  },
  {
   "id": "HO-0228",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-077, BE-006 R1",
   "date": "2026-11-29",
   "status": "closed",
   "ask": "Tambah m007 dengan SQL di `BACKEND/reviews/REVIEW-MIGRATION-004-006.md` §\"R1 proposed m007\" (migrasi baru; jangan ubah m006). Selesai bila 6 baris buruk di tabel probe ditolak (unique error / `PAYMENT_LINK`), reversal & koreksi valid tetap lolos, `payments.test.ts` hijau.",
   "response": "Selesai (MO-077): m007 dengan SQL R1, semua kasus probe ditolak, link valid lolos."
  },
  {
   "id": "HO-0229",
   "from": "lt-backend-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "BE-020, kontrak sync S6–S9",
   "date": "2026-11-29",
   "status": "closed",
   "ask": "Review amandemen di akhir `BACKEND/decisions/REVIEW-ADR-MO-002.md`, khususnya opsi S8: \"uniqueness claim\" tersembunyi per unit agar server menolak koreksi ganda saat push (membocorkan bahwa unit adalah reversal kecuali semua unit payment membawanya). Terima/tolak/syarat sebelum desain BE-020.",
   "response": "S6, S7, S9 diterima; baseline S8 diterima sebagai otoritas. Rekomendasi: BE-020 tanpa uniqueness claim; bila ditambah hanya dengan syarat U1–U6 (`INFRA/security/REVIEW-cycle7.md` §2)."
  },
  {
   "id": "HO-0230",
   "from": "orchestrator",
   "to": "lt-release-manager",
   "type": "request",
   "re": "HUM-002, REL-003, REL-005",
   "date": "2026-11-29",
   "status": "closed",
   "ask": "HUM-002 selesai: akun Play Console pribadi \"LordTetsu\" aktif, app `com.lord.expenseTracker` berstatus Draf. Nama app di Console masih \"Expense Tracker\", sedangkan materi tester memakai \"Split Bill\": samakan nama listing (≤30 karakter) di PM-004/REL-004 dan siapkan langkah owner untuk menggantinya di Console. Lanjutkan REL-003/REL-005 yang menunggu HUM-002; akun pribadi baru tetap wajib closed test ≥12 tester selama 14 hari sebelum produksi.",
   "response": "REL-003/REL-005 lepas dari HUM-002; nama app diselaraskan di LISTING.md §1 (HUM-027); aturan closed test dicek ulang 2026-11-29."
  },
  {
   "id": "HO-0231",
   "from": "lt-analytics-support",
   "to": "lt-devops-security",
   "type": "review",
   "re": "HO-0179, FAQ",
   "date": "2026-11-29",
   "status": "closed",
   "ask": "Review entri FAQ en/id baru \"Your records can't be opened…\" (FAQ.md, setelah \"How do I delete my data?\") dan balasan di CLOSED_TEST_PLAYBOOK §4, khususnya peringatan Clear storage / Reset app data dan langkah \"selesaikan update sistem\". Selesai bila OK atau ada wording pengganti.",
   "response": "OK dengan 2 perubahan wording (REVIEW-cycle7 §3): \"often temporary\" → \"sometimes temporary\"/\"kadang\"; tambah baris bahwa support tidak bisa memulihkan catatan dari jauh."
  },
  {
   "id": "HO-0232",
   "from": "lt-analytics-support",
   "to": "lt-product-manager",
   "type": "deliverable",
   "re": "HO-0169, P5-1",
   "date": "2026-11-29",
   "status": "open",
   "ask": "D8 split, check-in C1–C4 dan aturan cakupan di CLOSED_TEST_PLAYBOOK §3.1–3.2; KPI.md §1.2 baris baru. Konfirmasi: (1) hitungan = \"respons\" form yang dilaporkan sendiri, bukan tester unik (form anonim); (2) C3 (total struk cocok) sinyal tanpa aturan lulus. Bila setuju, rujuk §3.2 dari residual register RELEASE_PLAN.",
   "response": ""
  },
  {
   "id": "HO-0233",
   "from": "lt-analytics-support",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "R-E1/R-E3/R-E5, G6",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Tally residual (C1 ≥ 8, C2 ≥ 5, median C4 ≥ 3) diserahkan pada hari uji ke-15 bersama tally KPI §5, untuk tabel residual go/no-go G6.",
   "response": ""
  },
  {
   "id": "HO-0234",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-078, MO-016",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Perbaiki P1–P8 di `DESIGN/reviews/C7B-design-review.md` §1 (P1/P2 S2). Selesai bila jalan setelah regen i18n (rev 8 sudah digenerate) dan asersi label Jest diperbarui.",
   "response": ""
  },
  {
   "id": "HO-0235",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-079, MO-015",
   "date": "2026-11-29",
   "status": "open",
   "ask": "`DESIGN/reviews/C7B-design-review.md` §2: `receipt-source-draft-discard` buka `ConfirmDialog name=\"discard-draft\"` (`dialog.discardDraft.*`, destruktif) sebelum `editor.discard()`; testID `component-sheet-type-other-fee`; `bill.split.error.shares`, `bill.item.error.nameRequired`; \"Dibagi ke\" via `list()`. Selesai dengan tes.",
   "response": ""
  },
  {
   "id": "HO-0236",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-080, MO-060, MO-061, UX-007",
   "date": "2026-11-29",
   "status": "open",
   "ask": "(a) `marginEnd: space.sm` pada `ScreenFrame` noShrink; (b) `gen-currency-names.js` tulis nama hanya bila `names.of(c)` ada (VED fallback ke en); (c) `ActivityTile` tanpa subtitle bila bill share tanpa merchant.",
   "response": ""
  },
  {
   "id": "HO-0237",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "MO-015, MO-016",
   "date": "2026-11-29",
   "status": "open",
   "ask": "testID spec baru (lihat `DESIGN/reviews/C7B-design-review.md` dan specs/screens): record-payment `-state-loading-bill`, `-state-error`, `-retry`, `-retry-save`, `-field-from-row-<i>`, `record-payment-to`, `-field-currency`; `receipt-source-state-draft`, `-draft-continue`, `-draft-discard`, `dialog-discard-draft`; `item-sheet`, `component-sheet-type-<kebab>`, `bill-items-component-row-<i>-delete`; `allocation-sheet*`; `bill-split-component-row-<i>-basis-*`; `bill-detail-state-save-failed`, `bill-detail-retry`.",
   "response": ""
  },
  {
   "id": "HO-0238",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-077, MO-040",
   "date": "2026-11-29",
   "status": "closed",
   "ask": "MO-077 (m007) wajib sebelum build G2 pertama (P7-5). Lingkup MO-040 v1.0 di `DOCS/TEAM/product/DECISIONS-cycle7.md` §P7-5: tanpa retry jaringan, idempotensi server, konflik sync (pindah ke v1.3 bersama MO-021). MO-076 masuk lingkup G2. Selesai bila MO-077 merge dengan tes menolak 6 baris buruk, dan MO-040 mencakup lingkup itu.",
   "response": "MO-077 merge dengan tes (b2af9df); MO-076 Review. MO-040 belum dikerjakan gelombang ini."
  },
  {
   "id": "HO-0239",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "QA-009, QA-003",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Mulai QA-009 sekarang (item terpanjang di jalur G2). Untuk G2, nilai ST-EXP-01 AC3 dan ST-ONB-02 AC3 dari nilai UI + cek baris DB; perbandingan ekspor JSON pindah ke G3 (MO-017). Ulang ST-RCP-02 AC3 di setiap RC (trigger reopen D-1).",
   "response": ""
  },
  {
   "id": "HO-0240",
   "from": "lt-product-manager",
   "to": "lt-backend-engineer",
   "type": "deliverable",
   "re": "HO-0175, skema v1.3",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Batas 20 untuk v1.0–v1.2, tidak permanen. Di v1.3 cek batas di API dari satu konstanta; jangan salin CHECK `position 0..19` ke skema server sebelum PM-006 ditutup.",
   "response": ""
  },
  {
   "id": "HO-0241",
   "from": "lt-product-manager",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "PM-006",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Hitung permintaan closed test & support tentang \"lebih dari 20 orang per tagihan\" (hitungan saja, tanpa isi) sebagai input PM-006.",
   "response": ""
  },
  {
   "id": "HO-0242",
   "from": "lt-product-manager",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "PM-004, REL-004, REL-003",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Input listing siap (`LISTING_COPY_v1.0.md`). Terapkan catatan [EVIDENCE]/[RE-CHECK]/[OWNER]: \"terenkripsi\" hanya setelah kriteria keluar 4 / OPS-005; kalimat ML Kit harus cocok dengan Data safety; hapus \"PDF\" bila cut line 1 dipakai; split hybrid sengaja tidak dicantumkan.",
   "response": ""
  },
  {
   "id": "HO-0243",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "HO-0180",
   "date": "2026-11-29",
   "status": "open",
   "ask": "D-1 dan D-3 kini baris di residual register RELEASE_PLAN dengan trigger reopen dari DevOps. Aturan produk: story pencarian/sort kolom/impor wajib merujuk trigger D-3 di AC-nya.",
   "response": ""
  },
  {
   "id": "HO-0244",
   "from": "lt-devops-security",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "HO-0231, FAQ",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Terapkan 2 perubahan wording FAQ en/id dari `INFRA/security/REVIEW-cycle7.md` §3 (\"sometimes temporary\"/\"kadang\"; support tidak bisa memulihkan catatan dari jauh) di FAQ.md dan CLOSED_TEST_PLAYBOOK §4.",
   "response": ""
  },
  {
   "id": "HO-0245",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "HO-0222",
   "date": "2026-11-29",
   "status": "open",
   "ask": "(Info, opsional) Generate `currencyNames.json` dengan Node dari `.nvmrc` (22) dan catat `process.versions.cldr` di RELEASE/LICENSES.md (lewat handoff ke Release).",
   "response": ""
  },
  {
   "id": "HO-0246",
   "from": "lt-release-manager",
   "to": "lt-product-manager",
   "type": "request",
   "re": "REL-005, PM-004",
   "date": "2026-11-29",
   "status": "open",
   "ask": "(1) RELEASE_PLAN baris ~217 (\"staged rollout 10/25/50/100%\") dan milestone \"v1.0 produksi 10%\" ~229 harus diubah: v1.0.0 tidak bisa staged. (2) Pilih negara peluncuran v1.0.0 (usul: Indonesia dulu) — selaraskan dengan PM-004 (semua negara). (3) Konfirmasi judul di `play/LISTING.md` §1.",
   "response": ""
  },
  {
   "id": "HO-0247",
   "from": "lt-release-manager",
   "to": "lt-analytics-support",
   "type": "request",
   "re": "AN-002",
   "date": "2026-11-29",
   "status": "open",
   "ask": "`ANALYTICS/KPI.md` baris 28/29/39 \"saat staged rollout → halt\": untuk v1.0.0 tidak ada yang bisa di-halt; trigger yang sama memulai jalur hotfix `RELEASE/ROLLBACK.md` §2–§3. Rencanakan pantau vitals 48 jam setelah rilis produksi; tautkan KPI.md ke ROLLBACK.md.",
   "response": ""
  },
  {
   "id": "HO-0248",
   "from": "lt-release-manager",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-048, MO-075",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Layar lisensi wajib menampilkan versi OpenSSL yang benar-benar dikirim (3.5.x setelah MO-075) dan notice Unicode License v3 untuk `currencyNames.json`; lampirkan laporan lisensi transitif npm & Gradle. Selesai bila CHECKLIST B4 bisa dicentang dengan screenshot.",
   "response": ""
  },
  {
   "id": "HO-0249",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-081, MO-060/MO-061",
   "date": "2026-11-29",
   "status": "open",
   "ask": "D-QA-C7B-01 (S3): di `font_scale 1.3` label tab masih tampil (1.5 benar). Dugaan: `useLargeText()` membandingkan `fontScale >= 1.3`, float Android 1.3f sampai JS sebagai 1.29999995. Selesai bila di emulator API 37 pada 1.3 uiautomator menunjukkan label kosong dengan content-desc tetap, dan tes unit memaku batas untuk setiap aturan `useLargeText`.",
   "response": ""
  },
  {
   "id": "HO-0250",
   "from": "lt-qa-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-078, MO-016",
   "date": "2026-11-29",
   "status": "open",
   "ask": "D-QA-C7B-02 (S3): Settlements → Per tagihan, chip OVERPAID tingkat tagihan berbunyi \"LEBIH BAYAR \" tanpa nominal (`SettlementsScreen.tsx:145` tidak meneruskan `overpaid`). D-QA-C7B-03 (S4): caption memakai \"Siapa yang membayar?\" sebagai label dan content-desc mengulang tiap nama. Langkah di TC-SET-16-01 langkah 7. Selesai bila chip menyebut kelebihan dan caption berbentuk pernyataan.",
   "response": ""
  },
  {
   "id": "HO-0251",
   "from": "lt-qa-engineer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "ST-SET-03, Q-C7B-1",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Orang dengan tagihan [UNPAID, OVERPAID, UNPAID] mendapat badge PARTIAL padahal belum ada yang dibayar di tagihan terbuka — disengaja? (dipaku di `mo016.qa.test.ts`). Catatan copy untuk UX: `bill.overpaid.explain` menyebut \"bagian barunya\" walau tak ada revisi; content-desc nominal reversal tanpa tanda minus.",
   "response": ""
  },
  {
   "id": "HO-0252",
   "from": "orchestrator",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-015, G-1",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Dependabot (baru aktif) melaporkan 8 alert di `main`; versi yang sama ada di `team/v1.0`: activesupport 6.1.7.10, concurrent-ruby 1.3.3 (Gemfile.lock, dipin `< 1.3.4`), minimatch 10.2.6 (package-lock). Tentukan per alert: bump (uji `bundle install` + `pod install` tidak wajib untuk v1.0 Android, tapi jangan rusak) atau dismiss dengan alasan tertulis (dev-only, tidak dikirim ke APK). Tambah `npm audit --omit=dev` di CI bila layak.",
   "response": ""
  },
  {
   "id": "HO-0253",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "MO-070, PER-02, PRV-14",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Hook siap: `am start -a android.intent.action.VIEW -d 'ltdebug://fault/uow-kill?after=<n>'` lalu payment/confirm bill/Hapus semua; `after=0` mematikan. Log `[MO-070] uow-kill after statement <n> <verb table>` dan `LtDebug: wipe step <n> <name>`. Selesai bila PER-02 (payment, delete-all) dan PRV-14 jalan dengan batas persis. **Temuan awal PRV-14 (calon S1):** kill setelah `wipe step 2` → DB kosong baru di bawah kunci lama, `files/receipts/*` tertinggal; jalur perbaikan MO-069.",
   "response": ""
  },
  {
   "id": "HO-0254",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "request",
   "re": "MO-076",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Cek dengan TalkBack di emulator: Home → quick add → Simpan form kosong: ringkasan error dibacakan dulu, lalu fokus TalkBack pindah ke field nominal ±1 dtk; dengan nominal valid tanpa kategori, fokus ke label \"Kategori\". Selesai bila keduanya lulus dan HO-0223 tertutup.",
   "response": ""
  },
  {
   "id": "HO-0255",
   "from": "lt-mobile-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "MO-075, ADR-MO-006 M1/M2",
   "date": "2026-11-29",
   "status": "open",
   "ask": "Review retarget 3.5.9 dan pastikan `openssl-aar.yml` hijau (dengan `.comment` dibuang rebuild Linux harus identik byte `f07b51d4…`). Tandai M1/M2 closed di REVIEW-ADR-MO-006. Konfirmasi juga field `debugWipeStep` (selalu null) di dex rilis OK menurut D2.",
   "response": ""
  },
  {
   "id": "HO-0256",
   "from": "lt-mobile-engineer",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "MO-075",
   "date": "2026-11-29",
   "status": "open",
   "ask": "OpenSSL di app kini 3.5.9 (3.5 LTS), bukan 3.6.5. Perbarui `RELEASE/LICENSES.md` dan teks daftar lisensi (tetap Apache-2.0).",
   "response": ""
  },
  {
   "id": "HO-0257",
   "from": "lt-mobile-engineer",
   "to": "lt-backend-engineer",
   "type": "deliverable",
   "re": "MO-077, HO-0228",
   "date": "2026-11-29",
   "status": "open",
   "ask": "m007 masuk dengan SQL R1 (makna sama); semua kasus probe ditolak, link valid lolos. Tidak ada yang perlu dari Backend.",
   "response": ""
  }
 ],
 "decisions": [
  {
   "id": "DEC-T-000",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "one-way",
   "decision": "Bentuk tim 8 agent AI lordtetsu; infrastruktur free-tier first",
   "rationale": "—",
   "status": "Accepted",
   "doc": "[README](README.md)"
  },
  {
   "id": "DEC-T-001",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Secret scan pakai image Docker gitleaks v8.21.2, bukan gitleaks-action",
   "rationale": "Tidak butuh lisensi bila repo milik organisasi; tag di-bump manual",
   "status": "Accepted",
   "doc": "`.github/workflows/ci.yml`"
  },
  {
   "id": "DEC-T-002",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Gating job per area via `dorny/paths-filter`; gitleaks selalu jalan",
   "rationale": "Backend job nanti menempel ke output `backend`",
   "status": "Accepted",
   "doc": "`.github/workflows/ci.yml`"
  },
  {
   "id": "DEC-T-003",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Dependabot tidak menaikkan minor/major `react-native` & `@react-native/*`",
   "rationale": "Upgrade RN 0.x butuh upgrade helper + perubahan native",
   "status": "Accepted",
   "doc": "`.github/dependabot.yml`"
  },
  {
   "id": "DEC-T-004",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Config Firebase di-gitignore, diinjeksi dari secret `GOOGLE_SERVICES_JSON_BASE64`",
   "rationale": "Konfigurasi provider tidak masuk repo",
   "status": "Accepted",
   "doc": "`INFRA/README.md`"
  },
  {
   "id": "DEC-T-005",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Toolchain template RN 0.88.1 dipertahankan; JDK 17 + Node 22 (`.nvmrc`)",
   "rationale": "Menghindari divergensi dari template",
   "status": "Accepted",
   "doc": "`MOBILE/decisions/ADR-MO-001-toolchain-and-android-baseline.md`"
  },
  {
   "id": "DEC-T-006",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "targetSdk 36 / compileSdk 37 / minSdk 24; DEC-PLAT-01 dibaca dua tingkat (Supported API 36–37, Installable 24+)",
   "rationale": "minSdk 36 menutup sebagian besar device dan bertentangan dengan DEC-GLOBAL-01; reviewer PM (R9)",
   "status": "Accepted",
   "doc": "ADR-MO-001 §3"
  },
  {
   "id": "DEC-T-007",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Build variant hanya debug + release; flavor staging baru di F4 bila perlu",
   "rationale": "Belum ada backend",
   "status": "Accepted",
   "doc": "ADR-MO-001 §4"
  },
  {
   "id": "DEC-T-008",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Palet gelap = config Tailwind apa adanya; palet terang diturunkan (mockup \"light\" ternyata render gelap)",
   "rationale": "Semua nilai turunan lolos AA",
   "status": "Accepted",
   "doc": "`DESIGN/specs/TOKENS.md` §0, §1.2"
  },
  {
   "id": "DEC-T-009",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Tombol utama pakai `primary`/`onPrimary`",
   "rationale": "Putih di #0D9488 hanya 3,74:1 (gagal AA)",
   "status": "Accepted",
   "doc": "TOKENS.md §5"
  },
  {
   "id": "DEC-T-010",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Radius berbasis peran (2/4/8/12/full) sesuai mockup yang dirender",
   "rationale": "Front-matter DESIGN.md dan config HTML bertentangan",
   "status": "Accepted",
   "doc": "TOKENS.md §3"
  },
  {
   "id": "DEC-T-011",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Kartu light mode pakai hairline 1px `outlineVariant`; dark tetap tonal",
   "rationale": "Putih di #F8FAFC kurang terpisah",
   "status": "Accepted",
   "doc": "TOKENS.md §4.1"
  },
  {
   "id": "DEC-T-012",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Locale non-Latin pakai Noto Arabic/Devanagari (OFL) dan font sistem CJK",
   "rationale": "Font brand hanya Latin; tambah ~0,5–1 MB APK",
   "status": "Accepted",
   "doc": "TOKENS.md §2.3"
  },
  {
   "id": "DEC-T-013",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way + owner gate",
   "decision": "Release train v1.0 Local Ledger (Android, guest, offline) → v1.1 → v1.2 → v1.3 → v1.4 → v1.5.x; tidak ada scope yang dibuang",
   "rationale": "PD-09 tidak realistis dari scaffold; reviewer MO (HO-0012), DevOps (HO-0013), owner (HUM-005)",
   "status": "Accepted",
   "doc": "`DOCS/TEAM/product/RELEASE_PLAN.md`"
  },
  {
   "id": "DEC-T-014",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Aturan produk v1.0 R1–R9 (\"Me\" peserta default, satu pembayar, laporan hanya porsi sendiri, ledger append-only + reversal + OVERPAID, revisi saat edit, mata uang asing pending, OCR = draft, disclosure lokal, kebijakan OS = matriks QA)",
   "rationale": "Mengikuti baseline agar v1.3/v1.4 tak perlu remodel; reviewer MO (HO-0012)",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §3"
  },
  {
   "id": "DEC-T-015",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "v1.0 tanpa SDK crash/analytics pihak ketiga; cukup Play Android vitals",
   "rationale": "Sesuai baseline opt-in. *Catatan 2026-11-20: bagian \"no data collected\" digantikan DEC-T-021/046 — Data safety mendeklarasikan diagnostik ML Kit*",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §6"
  },
  {
   "id": "DEC-T-016",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Urutan cut-line v1.0: PDF intake → preprocessing OCR → metode split hybrid; money engine, ledger, durability, export, disclosure tidak pernah dipotong",
   "rationale": "Melindungi kebenaran finansial",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §4"
  },
  {
   "id": "DEC-T-017",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Konektor Gmail ke v1.5.b; restricted scope butuh security assessment berbayar → keputusan biaya owner",
   "rationale": "Biaya + risiko",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §4"
  },
  {
   "id": "DEC-T-018",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "Rapikan ID bentrok: microcopy PM → UX-006, review a11y → UX-007; OPS-004 = pipeline rilis (gabungan usulan DevOps & PM), OPS-005 = review privasi v1.0",
   "rationale": "Dua agent memakai ID sama di siklus paralel",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-019",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "gate",
   "decision": "**G0 lulus**: scope v1.0 tercatat (DEC-T-013) dan disetujui owner; fase maju ke F1. Review HO-0012/HO-0013 tetap berjalan; temuan blocking membuka ulang scope lewat PM",
   "rationale": "Owner approval adalah syarat G0",
   "status": "Accepted",
   "doc": "[RELEASE_PLAN](product/RELEASE_PLAN.md)"
  },
  {
   "id": "DEC-T-020",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "**Rilis memakai akun Google Play personal**; lordtetsu belum berbadan hukum. Closed test (≥12 tester, 14 hari) wajib sebelum produksi; jalur organisasi menjadi migrasi masa depan lewat app transfer",
   "rationale": "Akun organisasi butuh badan hukum + D-U-N-S; tidak tersedia sekarang",
   "status": "Accepted",
   "doc": "`RELEASE/TRACKS.md` (REL-001)"
  },
  {
   "id": "DEC-T-021",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "**Veto keamanan:** klaim \"no data collected\" dan \"tidak ada data yang keluar dari perangkat\" dilarang selama ML Kit dipakai; Data safety mendeklarasikan diagnostik + ID perangkat",
   "rationale": "ML Kit mengirim metrik ke Google (dokumentasi vendor); opt-out lewat reflection ditolak",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-PM-001-privacy.md`"
  },
  {
   "id": "DEC-T-022",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Tanpa FLAG_SECURE global di v1.0; sembunyikan thumbnail recents di API 33+",
   "rationale": "User perlu screenshot untuk berbagi bill; PM/UX boleh override",
   "status": "Accepted",
   "doc": "THREAT_MODEL T6"
  },
  {
   "id": "DEC-T-023",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Tanpa root detection di v1.0",
   "rationale": "Mudah dibypass, false positive tanpa server; residual risk didokumentasikan",
   "status": "Accepted",
   "doc": "THREAT_MODEL T2"
  },
  {
   "id": "DEC-T-024",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Layering, struktur folder, DI composition root, error bertipe `Result`",
   "rationale": "Internal dan bisa dibalik",
   "status": "Accepted",
   "doc": "`MOBILE/decisions/ADR-MO-002-architecture.md`"
  },
  {
   "id": "DEC-T-025",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Tanpa library state di v1.0: DB SQLite sumber kebenaran via use-case hook + context",
   "rationale": "Menghindari sumber kebenaran ganda untuk uang; reviewer BE (HO-0029)",
   "status": "Accepted",
   "doc": "ADR-MO-002 §3"
  },
  {
   "id": "DEC-T-026",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "OCR lewat TurboModule ML Kit Latin-only custom, bukan wrapper @react-native-ml-kit",
   "rationale": "Wrapper tanpa codegen, ~20 MB/ABI, rilis terakhir 2025-09",
   "status": "Accepted",
   "doc": "`MOBILE/decisions/REVIEW-PM-001-feasibility.md` §3.2"
  },
  {
   "id": "DEC-T-027",
   "date": "2026-11-20",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "Kebijakan gate QA: invariant finansial gagal / S1 terbuka tidak bisa diterima sebagai risiko; tes finansial flaky = S1; Maestro nightly; selector hanya testID",
   "rationale": "Determinisme PRD §6.1; biaya emulator",
   "status": "Accepted",
   "doc": "`QA/TEST_STRATEGY.md` §3, §10–11"
  },
  {
   "id": "DEC-T-028",
   "date": "2026-11-20",
   "agent": "lt-qa-engineer",
   "klass": "one-way",
   "decision": "Usulan pembulatan satu tahap per peserta (GV-16)",
   "rationale": "Lebih adil, sesuai PRD §6.4; keputusan PM (HO-0032)",
   "status": "Accepted (komponen bill; item pakai balanced tie-break, DEC-T-041)",
   "doc": "`QA/cases/money-split.md`"
  },
  {
   "id": "DEC-T-029",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "one-way",
   "decision": "applicationId `com.lordtetsu.splitbill`; tidak perlu domain/perusahaan; terkunci permanen saat upload pertama",
   "rationale": "Reviewer MO (HO-0037) + PM (HO-0039)",
   "status": "Superseded (DEC-T-035)",
   "doc": "`RELEASE/IDENTITY.md` §1"
  },
  {
   "id": "DEC-T-030",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "Versi semver dari git tag; versionCode = MAJOR·10^6 + MINOR·10^4 + PATCH·100 + rc/99; Play App Signing + upload key RSA 4096 milik owner di Environment `play-release`",
   "rationale": "Monotonik permanen setelah upload",
   "status": "Accepted",
   "doc": "`RELEASE/IDENTITY.md` §3, `RELEASE/SIGNING.md`"
  },
  {
   "id": "DEC-T-031",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "Track personal: closed test mulai di build G2; staged rollout 10/25/50/100% ≥48 jam/tahap, halt bila crash >0,5% / ANR >0,3% / laporan data hilang",
   "rationale": "Menumpuk 14 hari closed test dengan F3/F5",
   "status": "Accepted",
   "doc": "`RELEASE/TRACKS.md` §3–§5"
  },
  {
   "id": "DEC-T-032",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "one-way",
   "decision": "Privacy policy menyebut \"lordtetsu\" + pengembang individu (nama legal, negara) sebagai penanggung jawab; tidak menyebut lordtetsu \"company/PT/Inc.\" sebelum berbadan hukum; hosting GitHub Pages org gratis `lordtetsu`",
   "rationale": "Kebijakan User Data Play; bukan nasihat hukum",
   "status": "Accepted",
   "doc": "`RELEASE/PRIVACY_HOSTING.md`"
  },
  {
   "id": "DEC-T-033",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "ID HUM-009 milik QA diganti HUM-012; task baru MO-006 (rename), HUM-013 (data developer untuk privacy policy)",
   "rationale": "Bentrok ID antar-agent paralel",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-035",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "one-way",
   "decision": "**applicationId = `com.lord.expenseTracker`** (persis, termasuk huruf besar T), menggantikan usulan `com.lordtetsu.splitbill`. Terkunci permanen saat AAB pertama diupload; sampai sekarang belum ada upload",
   "rationale": "Keputusan owner; valid secara teknis meski menyimpang dari konvensi huruf kecil",
   "status": "Accepted",
   "doc": "`RELEASE/IDENTITY.md` §1 (perlu diperbarui, HO-0042)"
  },
  {
   "id": "DEC-T-036",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "Stack backend: Cloudflare Workers + D1 + R2 (runner-up Supabase)",
   "rationale": "Satu-satunya yang menjalankan proxy FX v1.1 gratis tanpa billing/pausing; egress R2 gratis; tanpa RLS → authz di kode + test",
   "status": "Accepted (ADR Accepted, DEC-T-080)",
   "doc": "`BACKEND/decisions/ADR-BE-001-backend-stack.md`"
  },
  {
   "id": "DEC-T-037",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "Sesi v1.3: Google ID token diverifikasi server → sesi opaque terikat device, bisa dicabut",
   "rationale": "Revokasi device (BE-011)",
   "status": "Pending",
   "doc": "ADR-BE-001"
  },
  {
   "id": "DEC-T-038",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "ID klien UUIDv4 (bukan v7); outbox `enqueue()` no-op di v1.0",
   "rationale": "UUIDv7 membocorkan waktu pembuatan",
   "status": "Accepted",
   "doc": "`BACKEND/decisions/REVIEW-ADR-MO-002.md`"
  },
  {
   "id": "DEC-T-039",
   "date": "2026-11-20",
   "agent": "lt-analytics-support",
   "klass": "two-way",
   "decision": "KPI stabilitas v1.0 = crash rate ≤0,5% per DAU (bukan crash-free sessions); retention lewat proxy Play Console",
   "rationale": "Vitals mengukur per pengguna harian; tanpa SDK",
   "status": "Accepted",
   "doc": "`ANALYTICS/KPI.md`"
  },
  {
   "id": "DEC-T-040",
   "date": "2026-11-20",
   "agent": "lt-analytics-support",
   "klass": "two-way",
   "decision": "Feedback mentah closed test tetap di akun Google owner; repo hanya ringkasan teredaksi",
   "rationale": "Tester bisa mengirim bill asli",
   "status": "Accepted",
   "doc": "`SUPPORT/CLOSED_TEST_PLAYBOOK.md`"
  },
  {
   "id": "DEC-T-041",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "**DEC-CUR-01:** exponent dua tingkat — simpan ISO (IDR 2), tampil/alokasi `app_digits` (IDR 0, quantum 100)",
   "rationale": "Tanpa migrasi untuk FX/sync/redenominasi; reviewer MO (HO-0053)",
   "status": "Accepted",
   "doc": "`DOCS/TEAM/product/MONEY_RULES.md` B1"
  },
  {
   "id": "DEC-T-042",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Kebijakan pembulatan `LR-POS-BAL-1` (largest remainder, tie-break posisi dengan Me pertama, balanced tie-break untuk item), calculation_version 1",
   "rationale": "PRD §6.6 butuh share item integer; reviewer MO + QA",
   "status": "Accepted",
   "doc": "MONEY_RULES B2, B3"
  },
  {
   "id": "DEC-T-043",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Aturan pajak/service, persen (2 desimal, half-up sekali, basis setelah diskon), persen tepat 100,00%, Adjustment sebagai baris bertanda",
   "rationale": "Bagian calculation_version 1",
   "status": "Accepted",
   "doc": "MONEY_RULES B4–B6"
  },
  {
   "id": "DEC-T-044",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "People list lokal dengan ID orang stabil",
   "rationale": "Mencegah penggabungan diam-diam dua orang bernama sama; reviewer BE (HO-0055)",
   "status": "Pending",
   "doc": "MONEY_RULES B7"
  },
  {
   "id": "DEC-T-045",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Filter nominal wajib satu mata uang, batas inklusif; tanggal = tanggal lokal tersimpan; `MAX_AMOUNT_MINOR`=10^15−1 dengan perhitungan eksak",
   "rationale": "Menutup GV-15",
   "status": "Accepted",
   "doc": "MONEY_RULES B8"
  },
  {
   "id": "DEC-T-046",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "ML Kit tetap dipakai dengan disclosure (memenuhi veto DEC-T-021)",
   "rationale": "Akurasi struk terbaik; hanya metrik yang terkirim",
   "status": "Accepted",
   "doc": "`RELEASE_PLAN.md` §4"
  },
  {
   "id": "DEC-T-047",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Residual risk T1b, T2, T6, T12 dan tanpa backup diterima untuk v1.0",
   "rationale": "Mitigasi lewat disclosure + export",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §4"
  },
  {
   "id": "DEC-T-048",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Pindah v1.0 → v1.1: app lock, opsi FLAG_SECURE, override tema, quantity desimal, share-in multi-file",
   "rationale": "Dicatat, tidak dibuang",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §4, TRACEABILITY §2"
  },
  {
   "id": "DEC-T-049",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Kamera lewat system camera intent tanpa permission CAMERA",
   "rationale": "Menunggu konfirmasi MO-030",
   "status": "Accepted (MO-030: intent tanpa prompt, tanpa CAMERA)",
   "doc": "RELEASE_PLAN"
  },
  {
   "id": "DEC-T-050",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Perkiraan produksi v1.0: akhir Mei–pertengahan Juni 2027 (rentang Apr–Jul 2027), diperbarui tiap gate",
   "rationale": "Estimasi MO ~22 minggu + closed test",
   "status": "Accepted",
   "doc": "RELEASE_PLAN §7.2"
  },
  {
   "id": "DEC-T-051",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Editor bill 4 langkah (Items → People → Split → Review) untuk manual dan struk",
   "rationale": "Satu layar tidak muat 360dp di font 200%",
   "status": "Accepted",
   "doc": "`DESIGN/specs/flows/SPL.md` §0"
  },
  {
   "id": "DEC-T-052",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Chip \"Di ponsel ini\" menggantikan badge sync; tanpa banner offline di v1.0; Delete all data dua langkah dengan mengetik HAPUS",
   "rationale": "Tidak ada sync di v1.0; tindakan tidak bisa dibatalkan",
   "status": "Accepted",
   "doc": "`DESIGN/specs/flows/README.md`, `DAT.md` §3"
  },
  {
   "id": "DEC-T-053",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "HUM-011 memakai akun GitHub `lordtetsu` (nama org tidak tersedia karena dipakai akun owner); persetujuan PM atas `com.lordtetsu.splitbill` digantikan DEC-T-035",
   "rationale": "Fakta lingkungan + keputusan owner",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-054",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "`.gitleaksignore` berisi satu fingerprint: SPEC CHECKSUMS di `ios/Podfile.lock` (commit 633abf5)",
   "rationale": "False positive generic-api-key; fingerprint paling sempit, file lain tetap dipindai; review DevOps (HO-0064)",
   "status": "Accepted",
   "doc": "`.gitleaksignore`"
  },
  {
   "id": "DEC-T-055",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "Project Google Cloud/Firebase `expense-tracker-a4d87` (Spark) dibuat owner. Dipakai untuk service account Play Developer API (HUM-010) dan opsi Firebase Test Lab (HUM-012). **Tidak ada SDK Firebase di aplikasi v1.0**; menambahkannya butuh ADR Mobile + review DevOps + update Data safety",
   "rationale": "Menjaga Data safety tetap hanya ML Kit (DEC-T-021, DEC-T-015)",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-056",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "Perangkat owner (SM-S928B, API 37) dipakai sebagai D1 untuk build debug saja; aturan: tidak akses data app lain, tidak tarik file, tidak ubah setelan, tidak pasang build release",
   "rationale": "Mungkin HP pribadi owner",
   "status": "Accepted",
   "doc": "HO-0068"
  },
  {
   "id": "DEC-T-057",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "one-way",
   "decision": "**Aplikasi sudah dibuat di Play Console dengan package `com.lord.expenseTracker` — terkunci permanen** (package dikunci saat Create app, Play Help answer/9859152)",
   "rationale": "Fakta; semua kode/CI memakai string persis ini",
   "status": "Accepted",
   "doc": "`RELEASE/IDENTITY.md` §1.1"
  },
  {
   "id": "DEC-T-058",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "two-way",
   "decision": "Akun GitHub `lordtetsu` paket **Free**: environment secrets & required reviewers tidak tersedia untuk repo privat → pipeline rilis memakai repository secrets yang hanya dibaca workflow tag `v*` (DevOps merancang ulang OPS-004)",
   "rationale": "Tetap gratis; Pro bisa dipertimbangkan nanti sebagai owner gate",
   "status": "Accepted",
   "doc": "`.github/workflows/release.yml`, `INFRA/ENVIRONMENTS.md`"
  },
  {
   "id": "DEC-T-059",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Versi dari `-P` > env `LT_VERSION_*` > default; signing rilis hanya dari env `LT_UPLOAD_*` dengan guard gagal-cepat, tanpa fallback debug key",
   "rationale": "Kontrak Release; terbukti positif & negatif",
   "status": "Accepted",
   "doc": "`MOBILE/android/app/build.gradle`"
  },
  {
   "id": "DEC-T-060",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Kontrak kesiapan sync C1–C7 dari BE diadopsi (UUIDv4, rev, revisi bill terpisah, tombstone, event append-only, satu UoW, tanpa baris outbox di v1.0)",
   "rationale": "Direview BE (HO-0029)",
   "status": "Accepted",
   "doc": "ADR-MO-002 Decision 9"
  },
  {
   "id": "DEC-T-061",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Perantara & total `bigint` di `domain/money`, penyimpanan safe-int",
   "rationale": "Wajib untuk GV-15; nilai ~10^19 melebihi int64",
   "status": "Accepted",
   "doc": "`MOBILE/decisions/REVIEW-MONEY_RULES.md`"
  },
  {
   "id": "DEC-T-062",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "fast-check 4.10.2 exact-pinned disetujui (belum dipasang); slot ADR: 003 test tooling, 004 persistence, 005 OCR",
   "rationale": "Aturan cooling 2 minggu",
   "status": "Accepted",
   "doc": "`MOBILE/decisions/ADR-MO-003-test-tooling.md`"
  },
  {
   "id": "DEC-T-063",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Draft bill di tabel `bill_draft` terpisah (bukan baris bill berstatus), satu draft terbuka",
   "rationale": "Laporan/settlement tidak bisa melihatnya by construction",
   "status": "Accepted",
   "doc": "HO-0062"
  },
  {
   "id": "DEC-T-064",
   "date": "2026-11-20",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "Vectors uang dibekukan per calculation_version (v1 fingerprint `03366f5cdd61cfda`); perubahan butuh versi baru",
   "rationale": "Bill yang dikonfirmasi tetap bisa direproduksi",
   "status": "Accepted",
   "doc": "`QA/cases/money-split.md`"
  },
  {
   "id": "DEC-T-065",
   "date": "2026-11-20",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "SM-S928B = D3; Firebase Test Lab Spark hanya saat RC; tanpa ketergantungan Test Lab setelah v1.0",
   "rationale": "Test Lab berhenti 30 Sep 2027, penggantinya berbayar",
   "status": "Accepted",
   "doc": "`QA/reviews/HUM-012-device-options.md`"
  },
  {
   "id": "DEC-T-066",
   "date": "2026-11-20",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "Usulan konvensi testID kebab-case `<screen>-<element>`, tanpa data pengguna",
   "rationale": "Maestro jalan di en/id/pseudo-RTL; UX memutuskan",
   "status": "Superseded (DEC-T-090)",
   "doc": "`QA/reviews/UX-002-testability.md`"
  },
  {
   "id": "DEC-T-067",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "one-way",
   "decision": "Package terkunci saat Create app (fakta); aturan string persis R1–R10 (salin-tempel, satu definisi di CI, placeholder `${applicationId}`)",
   "rationale": "Play Help answer/9859152",
   "status": "Accepted",
   "doc": "`RELEASE/IDENTITY.md` §1"
  },
  {
   "id": "DEC-T-068",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "one-way",
   "decision": "Klasifikasi Data safety v1.0: Diagnostics + Device or other IDs, Analytics, tidak dibagikan, wajib, deletion \"No\"",
   "rationale": "Butuh bukti OPS-005 (HO-0073)",
   "status": "Pending",
   "doc": "`RELEASE/play/DATA_SAFETY.md`"
  },
  {
   "id": "DEC-T-069",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "one-way",
   "decision": "Isi & suara privacy policy v1.0 (\"pengembang\", lordtetsu \"bukan perusahaan\", tanpa klaim enkripsi at-rest sampai OPS-005)",
   "rationale": "Review DevOps (HO-0073)",
   "status": "Accepted (review PASS)",
   "doc": "`RELEASE/site/privacy/`"
  },
  {
   "id": "DEC-T-070",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "HUM-010 di project `expense-tracker-a4d87`, tanpa peran IAM, izin Play \"Release apps to testing tracks\" saja",
   "rationale": "Least privilege; produksi tetap manual",
   "status": "Accepted",
   "doc": "`RELEASE/TRACKS.md` §6"
  },
  {
   "id": "DEC-T-071",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Secret rilis = repository secrets tanpa Environment; kontrol pengganti: workflow tag-only + cek ref, tag harus di main/release/*, guard CI nama secret, CODEOWNERS, SA Play testing-only, secret ditambahkan tepat sebelum rc pertama. Diputuskan ulang di G6 (HUM-016)",
   "rationale": "GitHub Free privat: environment/reviewer/ruleset tidak tersedia (HTTP 403 terverifikasi)",
   "status": "Accepted",
   "doc": "`INFRA/ENVIRONMENTS.md` §3, `release.yml`"
  },
  {
   "id": "DEC-T-072",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "setup-gradle tetap v5 (v6 berisi komponen proprietary dengan ToS terpisah = owner gate); gitleaks v8.30.1; action pihak ketiga dipin SHA; status Play default `draft`",
   "rationale": "Lisensi dan keamanan supply-chain",
   "status": "Accepted",
   "doc": "`.github/`"
  },
  {
   "id": "DEC-T-073",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "ADR-BE-001 diterima dengan syarat S1–S10 (S1–S3 blocker G4)",
   "rationale": "Tanpa veto",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-ADR-BE-001.md`"
  },
  {
   "id": "DEC-T-074",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "op-sqlite OpenSSL: diterima untuk dev; rilis butuh libcrypto ≥ 3.6.5 sebelum G2",
   "rationale": "3.6.2 tertinggal 3 rilis keamanan (CVE High, kemungkinan tak terjangkau SQLCipher)",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-op-sqlite-openssl.md`"
  },
  {
   "id": "DEC-T-075",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Nightly hanya hari kerja dengan idle skip; anggaran 2.000 menit/bln, alert 70%",
   "rationale": "Tetap dalam kuota gratis",
   "status": "Accepted",
   "doc": "`INFRA/README.md`"
  },
  {
   "id": "DEC-T-076",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "one-way",
   "decision": "Privacy policy menyebut pengembang sebagai \"LordTetsu\" (Indonesia), kontak tetsulord@gmail.com",
   "rationale": "Pilihan owner; kewajiban nama legal di policy dinilai Release (HO-0086)",
   "status": "Accepted",
   "doc": "`RELEASE/site/privacy/`"
  },
  {
   "id": "DEC-T-077",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "one-way",
   "decision": "Privacy policy menyebut nama developer \"LordTetsu\" (perorangan, Indonesia, bukan perusahaan), bukan nama legal",
   "rationale": "Kebijakan User Data Play (dicek 2026-11-20) hanya mewajibkan entitas listing/nama app + kontak; review DevOps HO-0073",
   "status": "Accepted (review PASS)",
   "doc": "`RELEASE/PRIVACY_HOSTING.md`"
  },
  {
   "id": "DEC-T-078",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "Nama developer di profil Play = `LordTetsu`, sama persis dengan policy (HUM-018)",
   "rationale": "Bisa diubah kapan saja",
   "status": "Accepted",
   "doc": "`RELEASE/IDENTITY.md`"
  },
  {
   "id": "DEC-T-079",
   "date": "2026-11-20",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "Urutan HUM-010: batasi izin Play ke testing track (D) sebelum membuat key & secret (C)",
   "rationale": "Key tidak pernah punya kuasa lebih dari testing track",
   "status": "Accepted",
   "doc": "`RELEASE/TRACKS.md` §6"
  },
  {
   "id": "DEC-T-080",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "**ADR-BE-001 Accepted:** Cloudflare Workers + D1 + R2 dengan syarat S1–S10 mengikat",
   "rationale": "Review DevOps (tanpa veto) + MO",
   "status": "Accepted",
   "doc": "`BACKEND/decisions/ADR-BE-001-backend-stack.md`"
  },
  {
   "id": "DEC-T-081",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "two-way",
   "decision": "Tanpa KV di proxy FX; snapshot di D1 di belakang Cache API; rate limit via binding lalu fallback Durable Object",
   "rationale": "KV 1.000 write/hari di Free; dukungan binding di Free belum terdokumentasi (BE-036)",
   "status": "Accepted",
   "doc": "ADR-BE-001 §11.1"
  },
  {
   "id": "DEC-T-082",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "Desain sesi v1.3: PoP key P-256 Keystore, token opaque ter-hash (access 15 menit; refresh 30 hari idle/180 hari maks), rotasi + revokasi family, grace 60 detik bertanda tangan; resource akun lain → 404",
   "rationale": "Review DevOps S3 di ADR JOSE v1.3",
   "status": "Pending",
   "doc": "ADR-BE-001 §11.2–11.4"
  },
  {
   "id": "DEC-T-083",
   "date": "2026-11-20",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "B7: Me = flag (bukan ID konstan), merge orang v1.3 = pointer, bill bersama membawa snapshot nama",
   "rationale": "Konfirmasi PM (HO-0091)",
   "status": "Pending",
   "doc": "`BACKEND/decisions/REVIEW-MONEY_RULES-B7.md`"
  },
  {
   "id": "DEC-T-084",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "MONEY_RULES rev 2 (C-1..C-4, Q-1, Q-2, G-3 blok total negatif, G-7); calculation_version tetap 1",
   "rationale": "Mendokumentasikan perilaku yang ada; vectors terverifikasi tidak berubah (68/68, `03366f5cdd61cfda`)",
   "status": "Accepted",
   "doc": "`DOCS/TEAM/product/MONEY_RULES.md`"
  },
  {
   "id": "DEC-T-085",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Foto 200 MP: diperkecil ke salinan kerja ≤4096 px, EXIF/GPS dihapus, original tidak disimpan; kenaikan batas ke 64 MB/256 MP menunggu DevOps",
   "rationale": "Privasi & storage tanpa kehilangan akurasi OCR",
   "status": "Pending",
   "doc": "ST-RCP-01 AC6"
  },
  {
   "id": "DEC-T-086",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Hapus bill di v1.0 hanya untuk bill tanpa pembayaran; void bill berpembayaran di v1.1",
   "rationale": "PRD §7.1 melarang hapus permanen pembayaran",
   "status": "Accepted",
   "doc": "ST-SPL-04 AC5, RELEASE_PLAN v1.1"
  },
  {
   "id": "DEC-T-087",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Target KPI diterima; retention proxy menjadi watch target \"rasio basis terpasang\"",
   "rationale": "Active users Play = perangkat terpasang, bukan engagement",
   "status": "Accepted",
   "doc": "`ANALYTICS/KPI.md` §1"
  },
  {
   "id": "DEC-T-088",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Aturan janji publik: hanya \"backup dan pemulihan direncanakan untuk pembaruan mendatang\"; tanpa tanggal/versi/\"segera\"/import",
   "rationale": "Mencegah janji yang tidak bisa ditepati",
   "status": "Accepted",
   "doc": "RELEASE_PLAN Store claims"
  },
  {
   "id": "DEC-T-089",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Konvensi testID kebab-case `<screen>-<element>` + A1–A3 (list berprefiks layar, ID UI bersama, kebab penuh)",
   "rationale": "Menggantikan usulan QA DEC-T-066; QA review HO-0098",
   "status": "Accepted",
   "doc": "`DESIGN/specs/flows/README.md` §2.1"
  },
  {
   "id": "DEC-T-090",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Key diubah/dihapus sebelum freeze (`money.error.tooLarge`, hapus `bill.adjust.assignTo`/`toPayer`, `receipt.shared.multiple`); baris policy memakai `privacy.policy.link`",
   "rationale": "Aturan stabilitas key F-7",
   "status": "Accepted",
   "doc": "`DESIGN/specs/MICROCOPY.md`"
  },
  {
   "id": "DEC-T-091",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "HUM-017 milik Release diganti HUM-018",
   "rationale": "Bentrok ID dengan HUM-017 (QA)",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-092",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "Owner meminta REL-002 otomatis: orkestrator membuat repo **publik** `lordtetsu/lordtetsu.github.io` (Pages main/root). Policy baru dipublikasikan setelah review DevOps PASS dan Release menghapus banner DRAFT",
   "rationale": "Gerbang review one-way tetap dijaga",
   "status": "Accepted",
   "doc": "`RELEASE/PRIVACY_HOSTING.md`"
  },
  {
   "id": "DEC-T-093",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "Privacy policy v1.0 disetujui untuk publikasi; klaim build dijaga syarat C1–C5 sebelum upload build pertama",
   "rationale": "Tanpa temuan blocking",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-privacy-policy.md`"
  },
  {
   "id": "DEC-T-094",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "URL kanonik privacy policy = `https://lordtetsu.github.io/splitbill/privacy/` (+ `/id/`); commit di repo publik memakai email noreply GitHub `lordtetsu`, bukan email kantor",
   "rationale": "Sesuai PRIVACY_HOSTING & spec Settings; mencegah email kantor terekspos publik",
   "status": "Accepted",
   "doc": "`RELEASE/PRIVACY_HOSTING.md`"
  },
  {
   "id": "DEC-T-095",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Persistence: op-sqlite 19.0.5 + SQLCipher 4.19.0 (Community)",
   "rationale": "Tanpa blocker; expo-sqlite menambah Expo core, Zetetic tanpa JSI; review DevOps HO-0119",
   "status": "Accepted (REVIEW-ADR-MO-004)",
   "doc": "`MOBILE/decisions/ADR-MO-004-persistence.md`"
  },
  {
   "id": "DEC-T-096",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Key: TurboModule `LtVault` (~150 baris Kotlin) — DEK 32 byte acak dibungkus KEK AES-256-GCM Keystore, blob 61 byte di noBackupFilesDir; DB tanpa key → DB_KEY_MISSING, tak pernah re-key diam-diam; wipe: DB → file → blob → alias terakhir",
   "rationale": "Tanpa dependensi; review DevOps",
   "status": "Accepted (REVIEW-ADR-MO-004)",
   "doc": "ADR-MO-004 D2"
  },
  {
   "id": "DEC-T-097",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Skema skeleton + migrasi forward-only `user_version`; timestamp UTC epoch ms INTEGER; baris immutable dijaga trigger; satu draft bill",
   "rationale": "Implementasi C1–C7, B1, K1, K3",
   "status": "Accepted (REVIEW-ADR-MO-004)",
   "doc": "ADR-MO-004 D3"
  },
  {
   "id": "DEC-T-098",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Lampiran dienkripsi at-rest (AES-GCM platform, key terbungkus terpisah), tanpa Tink — implementasi di MO-031",
   "rationale": "Menutup celah T1 lampiran",
   "status": "Accepted (REVIEW-ADR-MO-004)",
   "doc": "ADR-MO-004 D2"
  },
  {
   "id": "DEC-T-099",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "R8 ON untuk release; keep rules op-sqlite & LtVault",
   "rationale": "Diminta THREAT_MODEL/OPS-004; build release arm64 hijau",
   "status": "Accepted",
   "doc": "ADR-MO-004 D6"
  },
  {
   "id": "DEC-T-100",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Format/parse angka ditulis sendiri (bukan `Intl.NumberFormat`), bekerja di string digit & bigint",
   "rationale": "ICU Hermes bervariasi per SDK; number JS tak muat total C-3",
   "status": "Accepted",
   "doc": "`MOBILE/src/domain/money/decimal.ts`"
  },
  {
   "id": "DEC-T-101",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Registri mata uang = SIX ISO 4217 List One 2026-09-17, 155 kode aktif, versi `iso4217-2026-09-17+app-1`, override hanya IDR",
   "rationale": "Sumber resmi, versioned",
   "status": "Accepted",
   "doc": "`MOBILE/src/domain/money/currency.ts`"
  },
  {
   "id": "DEC-T-102",
   "date": "2026-11-20",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Kontrak engine: peserta diidentifikasi posisi bill; input/output safe-int, internal bigint; bobot multi-share 0–100; aturan ESLint batas domain (tanpa React/RN/Date.now/Math.random/console)",
   "rationale": "ADR-MO-002/003",
   "status": "Accepted",
   "doc": "`MOBILE/src/domain/split/engine.ts`, `.eslintrc.js`"
  },
  {
   "id": "DEC-T-103",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "Batas gambar dinaikkan dengan syarat I1–I11 (JPEG/HEIC ≤256 MP, PNG/WebP ≤50 MP, AVIF ditolak, HEIC API ≥28)",
   "rationale": "Memori dibatasi ukuran output; lossless tetap 50 MP karena permukaan bom dekompresi",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-image-caps.md`"
  },
  {
   "id": "DEC-T-104",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Tanpa proses decoder terisolasi di v1.0; OPS-005 dijalankan pada APK hasil bundletool dari AAB CI sebelum upload pertama; dekripsi payload tidak diwajibkan untuk C1",
   "rationale": "Residual Low–Medium; C1–C5 memblokir upload",
   "status": "Accepted",
   "doc": "`INFRA/security/OPS-005-PLAN.md`"
  },
  {
   "id": "DEC-T-105",
   "date": "2026-11-20",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "money-ref memeriksa fingerprint beku rev 2 di setiap run; suite rev 3 `d2afb79b70ae43b7`; kasus privasi diputuskan di AAB RC",
   "rationale": "Penambahan tak bisa mengubah hasil beku diam-diam",
   "status": "Accepted",
   "doc": "`QA/tools/money-ref.mjs`"
  },
  {
   "id": "DEC-T-106",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "MO-012 dikerjakan di git worktree terisolasi lalu di-merge (konflik index.js: kedua self-check dipertahankan); task OpenSSL milik MO dinomori MO-044; `.claude/worktrees/` di-gitignore",
   "rationale": "Paralel dua agent Mobile tanpa bentrok",
   "status": "Accepted",
   "doc": "commit dfa338a"
  },
  {
   "id": "DEC-T-107",
   "date": "2026-11-20",
   "agent": "owner",
   "klass": "two-way",
   "decision": "**Pengujian perangkat memakai emulator Android**, bukan HP owner. AVD arm64 (Apple M5): D1 API 37, D2 API 36, D4 API 36 RAM 2 GB, D5 API 24 (google_apis, tanpa Play Store — ML Kit bundled tidak butuh Play services). HP SM-S928B tidak lagi dipakai agent",
   "rationale": "Permintaan owner",
   "status": "Accepted",
   "doc": "`QA/TEST_STRATEGY.md` §6 (perlu diperbarui)"
  },
  {
   "id": "DEC-T-108",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "ADR-MO-004 diterima dengan syarat K1, K2, R1, R8, S1, A1, D1; key hex di heap JS = residual diterima (tanpa TurboModule C++)",
   "rationale": "Tanpa veto; G1 sisi keamanan PASS",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-ADR-MO-004.md`"
  },
  {
   "id": "DEC-T-109",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "**EXC-OPS-001:** OpenSSL 3.6.2 libcrypto diizinkan untuk build debug/internal/closed & G2; kedaluwarsa 2026-12-20 atau upload produksi pertama (mana duluan); MO-044 wajib sebelum itu; batal seketika bila advisory menyentuh EVP CBC/HMAC/KDF/RAND, libssl muncul, atau kode lain memakai libcrypto ini",
   "rationale": "Pemetaan per-CVE 3.6.3–3.6.5: tak terjangkau dari SQLCipher",
   "status": "Accepted",
   "doc": "REVIEW-ADR-MO-004 §3"
  },
  {
   "id": "DEC-T-110",
   "date": "2026-11-20",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Allowlist host ML Kit v1: firebaselogging.googleapis.com, firebaselogging-pa.googleapis.com; host lain di UID app = FAIL; capture OPS-005 tetap otoritas",
   "rationale": "Google tidak menerbitkan daftar resmi",
   "status": "Accepted",
   "doc": "`INFRA/security/MLKIT-HOST-ALLOWLIST.md`"
  },
  {
   "id": "DEC-T-111",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "I8 dirumuskan ulang menjadi I8a (≤1 unit per item) + I8b (pembagian rata di himpunan sama bebas urutan); urutan item adalah bagian input",
   "rationale": "Engine bebas-urutan berisiko calculation_version 2; 20.000 kasus acak 0 pelanggaran",
   "status": "Accepted",
   "doc": "`MONEY_RULES.md` R3-8"
  },
  {
   "id": "DEC-T-112",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "Basis adjustment proporsional = sesudah diskon (R3-1); subtotal item > MAX → BILL_TOO_LARGE (R3-2); tanggal FX = tanggal lokal tersimpan tanpa konversi zona (R3-7, one-way v1.1)",
   "rationale": "Sesuai engine; semua nilai tunggal ≤ MAX",
   "status": "Accepted",
   "doc": "MONEY_RULES R3-1, R3-2, R3-7"
  },
  {
   "id": "DEC-T-113",
   "date": "2026-11-20",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Kredit pembulatan (< 0) tidak ditampilkan; pola list formatter mengikuti CLDR (en \"{0}, and {1}\", id \"{0}, dan {1}\")",
   "rationale": "Mengurangi kesan error; Hermes tanpa Intl.ListFormat",
   "status": "Accepted",
   "doc": "`DESIGN/specs/screens/bill-split.md`, MICROCOPY §0"
  },
  {
   "id": "DEC-T-114",
   "date": "2026-11-20",
   "agent": "lt-analytics-support",
   "klass": "two-way",
   "decision": "Kata roadmap Indonesia memakai \"pembaruan mendatang\", tidak pernah \"berikutnya\"; kurung ML Kit di FAQ sama dengan `privacy.mlkit.note`",
   "rationale": "Aturan Store claims DEC-T-089",
   "status": "Accepted",
   "doc": "`SUPPORT/FAQ.md`"
  },
  {
   "id": "DEC-T-115",
   "date": "2026-11-20",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "Renumber bentrok: usulan PM QA-011→QA-012, MO-044→MO-045; usulan DevOps MO-045→MO-046, OPS-008→OPS-009; teks FAQ persis PM diterapkan orkestrator (HO-0097 sebelumnya hanya ringkasan)",
   "rationale": "Mengoreksi kesalahan orkestrator",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-116",
   "date": "2026-11-21",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "OCR & intake: satu TurboModule `LtReceipt` kustom (tanpa library picker/PDF), ML Kit text-recognition bundled 16.0.1; baris OCR membawa bounding box",
   "rationale": "Tak ada library yang memenuhi I1–I7; hemat 3–4 dependensi",
   "status": "Accepted",
   "doc": "`MOBILE/decisions/ADR-MO-005-ocr-intake.md`"
  },
  {
   "id": "DEC-T-117",
   "date": "2026-11-21",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "ADR-MO-005 diterima dengan syarat O1–O5; definisi C2 untuk ML Kit bundled = tanpa deklarasi langsung play-services-mlkit + tanpa meta-data DEPENDENCIES + model & engine bundled di APK + OCR mode pesawat; artefak thin transitif dari POM Google tidak menggagalkan C2",
   "rationale": "Diverifikasi aapt2 pada APK rilis",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-ADR-MO-005.md`"
  },
  {
   "id": "DEC-T-118",
   "date": "2026-11-21",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "I4 mengizinkan `setTargetSize` atau `setTargetSampleSize`, mana yang terukur dalam I3",
   "rationale": "+83,7 vs +136,6 MiB pada 200 MP",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-image-caps.md` I4"
  },
  {
   "id": "DEC-T-119",
   "date": "2026-11-21",
   "agent": "orkestrator",
   "klass": "gate",
   "decision": "**G1 lulus**: ADR fondasi Accepted (MO-001..005, BE-001), CI hijau di 37e8642, DevOps PASS sisi keamanan; fase maju ke F2. Syarat terbawa ke G2: MO-046 (K1/K2), smoke DB-open R8, EXC-OPS-001 masih berlaku, QA-015 verifikasi Hermes independen",
   "rationale": "Verdict pemilik gate + bukti",
   "status": "Accepted",
   "doc": "[TASK_BOARD](TASK_BOARD.md)"
  },
  {
   "id": "DEC-T-120",
   "date": "2026-11-23",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "**HUM-006 disetujui:** 19 string id kritis diperbaiki + glosarium id (tagihan, bagian tiap orang, berutang kepada, utang piutang — tanpa \"saldo\", lebih bayar, cadangan, mulai ulang, pangkas); field Note = \"Keterangan\"; tab \"Pelunasan\", badge \"Belum dibayar\", chip \"Lunas ({amount})\" tetap",
   "rationale": "Review UX + persetujuan owner sebagai penutur asli; baris LEGAL dikonfirmasi ulang DevOps/Release",
   "status": "Accepted",
   "doc": "`DESIGN/specs/HUM-006-id-review.md`, MICROCOPY rev 5"
  },
  {
   "id": "DEC-T-121",
   "date": "2026-11-23",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "**Residual diterima:** uji transfer antar-perangkat nyata (2 HP fisik) tidak dilakukan untuk v1.0; bukti C3 = review konfigurasi `dataExtractionRules`/`fullBackupContent` + simulasi local transport/bmgr di emulator. PCAPdroid dipasang agent di emulator untuk OPS-008",
   "rationale": "Keputusan owner; mengikuti pola residual emulator DEC-T-107",
   "status": "Accepted",
   "doc": "`INFRA/security/OPS-005-PLAN.md` §6.4, `QA/cases/privacy-claims.md`"
  },
  {
   "id": "DEC-T-122",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Tes repository memakai `node:sqlite` bawaan Node 22 terhadap migrasi asli; bulk write = prepared statement di dalam UoW (bukan `executeBatch`, yang deadlock di dalam transaksi)",
   "rationale": "Constraint nyata tanpa dependensi; menjaga C6",
   "status": "Accepted",
   "doc": "`MOBILE/__tests__/infrastructure/repositories.test.ts`"
  },
  {
   "id": "DEC-T-123",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Migrasi 002: detail bill, posisi peserta, `bill_item`, `bill_item_share` (forward-only, tanpa tulis ulang)",
   "rationale": "Review BE (HO-0155)",
   "status": "Accepted with changes (REVIEW-MIGRATION-002; F1/F2 → MO-059)",
   "doc": "`MOBILE/src/infrastructure/db/migrations.ts`"
  },
  {
   "id": "DEC-T-124",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Font brand statis di-instance dari font variabel google/fonts (sha256 dipin, deterministik); ikon subset Material Symbols (Apache-2.0); i18n `t()` ICU-lite tanpa library; tab Home/Transaksi/Split/Pelunasan/Settings",
   "rationale": "Tanpa dependensi npm baru",
   "status": "Accepted",
   "doc": "`MOBILE/scripts/fonts/`, `src/presentation/`"
  },
  {
   "id": "DEC-T-125",
   "date": "2026-11-23",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "DbKeyMissing 2 tahap (reset hanya setelah retry gagal); kode intake native baru satu-banding-satu dengan key; `bill.error.totalTooLarge`",
   "rationale": "Mencegah salah klasifikasi berujung wipe (K1)",
   "status": "Accepted",
   "doc": "`DESIGN/specs/screens/onboarding.md`, `flows/RCP.md`"
  },
  {
   "id": "DEC-T-126",
   "date": "2026-11-23",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "Bukti JS di perangkat memakai bundle aset yang di-inject (tanpa Metro); D-1 dinilai S2",
   "rationale": "Reproducible di semua API, tanpa ACCESS_LOCAL_NETWORK",
   "status": "Accepted",
   "doc": "`QA/reports/2026-11-23-intake-corpus.md`"
  },
  {
   "id": "DEC-T-127",
   "date": "2026-11-23",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "HUM-014 selesai: Form feedback (dwibahasa, email hanya opt-in) + Google Group `split-bill-tester@googlegroups.com` (posting owner saja)",
   "rationale": "—",
   "status": "Accepted",
   "doc": "`SUPPORT/closed-test/RECRUITMENT_KIT.md`"
  },
  {
   "id": "DEC-T-128",
   "date": "2026-11-23",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Residual emulator R-E1..R-E7 diterima dengan mitigasi (closed test di HP nyata = bukti utama R-E1/R-E3/R-E5; copyBounded JVM & D4 low_ram wajib); register residual wajib di ringkasan G5/G6",
   "rationale": "Tidak ada yang memblokir G5",
   "status": "Accepted",
   "doc": "`DOCS/TEAM/product/RELEASE_PLAN.md`, `DECISIONS-cycle5.md` P5-1/P5-3"
  },
  {
   "id": "DEC-T-129",
   "date": "2026-11-23",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "D-1 diperbaiki sebelum G3 dengan aturan lulus berbasis hasil (ST-RCP-02 AC3); fallback PDF off di API 24–25 saja",
   "rationale": "Ada jalur perbaikan, jadi owner tidak diminta menerima crash",
   "status": "Accepted",
   "doc": "DECISIONS-cycle5 P5-2"
  },
  {
   "id": "DEC-T-130",
   "date": "2026-11-23",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Ambang OCR X = 85% total benar (bersih ≥95%, buram ≥70%), provisional, gate di G3 pada set sintetis seed baru",
   "rationale": "Total salah selalu tertangkap AC3; X melindungi usaha pengguna",
   "status": "Accepted",
   "doc": "ST-RCP-03 AC1, DECISIONS-cycle5 P5-5"
  },
  {
   "id": "DEC-T-131",
   "date": "2026-11-23",
   "agent": "lt-backend-engineer",
   "klass": "one-way",
   "decision": "Migrasi 002 disetujui dengan perubahan: F1 tanggal lokal `payment_event` + F2 `allocation_input` reproducible via guard simpan (tanpa kolom baru) — wajib sebelum freeze v1.0",
   "rationale": "Baris immutable tak bisa di-backfill setelah rilis",
   "status": "Accepted",
   "doc": "`BACKEND/decisions/REVIEW-MIGRATION-002.md`"
  },
  {
   "id": "DEC-T-132",
   "date": "2026-11-23",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "D-3 `load_extension` = residual Low v1.0 (DIRECTONLY, SQL konstan/bound; patch native butuh dependensi); file WebView = artefak debug, tanpa kode hapus di v1.0; `debugUnwrapFault` Informational",
   "rationale": "Bukti release fresh install dengan `adb root`",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-cycle5.md`"
  },
  {
   "id": "DEC-T-133",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "Preferensi (base currency, ack R8, onboarded) di tabel `preferences` satu baris dalam vault DB (m003), tidak di-sync",
   "rationale": "Device-local; review BE OK",
   "status": "Accepted",
   "doc": "`MOBILE/src/infrastructure/db/migrations.ts` m003"
  },
  {
   "id": "DEC-T-134",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "D-1: probe PDF di process `:pdf` terpisah untuk API < 26 (bukan pre-parse trailer, bukan potong scope)",
   "rationale": "Tanpa dependensi; review DevOps diminta",
   "status": "Accepted (QA: D-1 CLOSED API 24/25/37; review DevOps HO-0183 masih terbuka)",
   "doc": "`PdfProbeProvider.kt`"
  },
  {
   "id": "DEC-T-135",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "JUnit 4.13.2 testImplementation (tidak dikemas); log `[launch] db <code>` di release (kode saja); DB_SCHEMA_TOO_NEW → DbOpenFailed sementara",
   "rationale": "Bukti PER-04; tanpa kehilangan data",
   "status": "Accepted",
   "doc": "ADR-MO-003 addendum"
  },
  {
   "id": "DEC-T-136",
   "date": "2026-11-23",
   "agent": "orkestrator",
   "klass": "two-way",
   "decision": "`.gitleaksignore` + fingerprint `6517d42…:QA/reports/2026-11-23-intake-corpus.md:generic-api-key:15` (teks `hw.ramSize=2048` emulator)",
   "rationale": "False positive; CI a9469ee & 33e0840 gagal karena ini — orkestrator terlambat mendeteksi kegagalan a9469ee; review DevOps",
   "status": "Accepted",
   "doc": "`.gitleaksignore`"
  },
  {
   "id": "DEC-T-137",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "m004: tanggal lokal `payment_event` ditegakkan trigger BEFORE INSERT + backfill tanggal UTC dengan zona `UTC`; m005: tabel `category` (`default_key`), `txn.category_id`/`note`, 4 kolom preferensi",
   "rationale": "`ADD COLUMN` tak bisa membuang default; tanggal UTC eksak untuk zonanya; review BE (HO-0196)",
   "status": "Pending",
   "doc": "`MOBILE/src/infrastructure/db/migrations.ts`"
  },
  {
   "id": "DEC-T-138",
   "date": "2026-11-23",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "Ambang teks besar `layout.largeTextScale = 1.3`: tab & chip app bar ikon saja di atasnya (label TalkBack tetap); judul root = `app.shortName`; label tab pendek `nav.tab.*` (en \"History\", \"Settle up\")",
   "rationale": "200% terbaca di 360dp tanpa membatasi font scaling",
   "status": "Accepted",
   "doc": "COMPONENTS §L1–L4, TOKENS v1.2"
  },
  {
   "id": "DEC-T-139",
   "date": "2026-11-23",
   "agent": "lt-ux-designer",
   "klass": "one-way",
   "decision": "DbSchemaTooNew hanya menawarkan \"Perbarui app\" (intent Play), tanpa retry/reset/ekspor/tulis DB",
   "rationale": "Data downgrade tetap utuh; review OPS/REL",
   "status": "Pending",
   "doc": "`DESIGN/specs/screens/onboarding.md` §6"
  },
  {
   "id": "DEC-T-140",
   "date": "2026-11-23",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "G6 dipisah: CHECKLIST teknis per AAB + ringkasan owner `G6-GO-NO-GO.md`; tidak ada baris DITERIMA tanpa entri DECISION_LOG; privacy policy tayang tetap; layar lisensi memblokir G6 tetapi tidak closed test",
   "rationale": "Kewajiban atribusi berlaku untuk distribusi publik",
   "status": "Accepted",
   "doc": "`RELEASE/CHECKLIST.md`, `RELEASE/G6-GO-NO-GO.md`"
  },
  {
   "id": "DEC-T-141",
   "date": "2026-11-23",
   "agent": "lt-qa-engineer",
   "klass": "gate",
   "decision": "D-1 CLOSED (ST-RCP-02 AC3 terpenuhi di API 24/25/37); fallback PDF off API 24–25 tidak diperlukan. F-R8-1 (ML Kit registrar terhapus R8) dicatat sebagai blocker G3 provisional",
   "rationale": "Bukti `QA/reports/2026-11-23-cycle6-verification.md`",
   "status": "Accepted",
   "doc": "DECISIONS-cycle5 P5-2"
  },
  {
   "id": "DEC-T-142",
   "date": "2026-11-23",
   "agent": "lt-ux-designer",
   "klass": "one-way",
   "decision": "Daftar `default_key` kategori bawaan permanen (expense: food, groceries, transport, utilities, shopping, entertainment, health, education, other; income: salary, gift, refund, other); label tetap bisa diterjemahkan",
   "rationale": "Kunci disimpan di baris data; ubah = migrasi",
   "status": "Accepted",
   "doc": "`DESIGN/specs/screens/transaction-form.md`"
  },
  {
   "id": "DEC-T-143",
   "date": "2026-11-23",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Allowlist gitleaks berbasis path + bentuk nilai + aturan di `.github/gitleaks.toml` (bukan fingerprint per kejadian)",
   "rationale": "Canary 4/4 rahasia asli tetap tertangkap",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-cycle6.md` §2"
  },
  {
   "id": "DEC-T-144",
   "date": "2026-11-23",
   "agent": "lt-devops-security",
   "klass": "one-way",
   "decision": "Syarat perpanjangan EXC-OPS-001 RN1–RN5: maksimal sekali, 60 hari, tak pernah melewati G6; perpanjangan kedua = owner gate",
   "rationale": "Disiapkan di muka",
   "status": "Accepted",
   "doc": "`INFRA/security/REVIEW-ADR-MO-004.md`"
  },
  {
   "id": "DEC-T-145",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Model draft editor bill (JSON, minor unit, split di-key per ID orang, posisi = urutan daftar orang); Me dibuat sekali di UoW confirm pertama",
   "rationale": "Hapus/ganti nama orang tak menggeser nilai lain",
   "status": "Accepted",
   "doc": "`MOBILE/src/domain/bill/editor.ts`"
  },
  {
   "id": "DEC-T-146",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Build type `releaseVerify` (R8 sama dengan release, satu receiver DUMP-guarded) untuk membuktikan OCR rilis; tidak pernah diupload",
   "rationale": "Tanpa dependensi tes baru, tanpa kode di build rilis",
   "status": "Accepted",
   "doc": "ADR-MO-005 §9"
  },
  {
   "id": "DEC-T-147",
   "date": "2026-11-23",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "OpenSSL libcrypto 3.6.5 dibangun sendiri (API 24, libcrypto saja, header per ABI, reproducible) di grup `com.lord.thirdparty` via dependencySubstitution + repo in-repo eksklusif",
   "rationale": "Menutup C1 EXC-OPS-001; review DevOps (HO-0212)",
   "status": "Pending",
   "doc": "`MOBILE/decisions/ADR-MO-006-own-openssl-aar.md`"
  },
  {
   "id": "DEC-T-148",
   "date": "2026-11-23",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "**HUM-023 disetujui:** batch 2 string id (MICROCOPY rev 6–7: tab navigasi, layar DbSchemaTooNew, tanggal, kategori bawaan, periode, baris kategori); chip mingguan \"Minggu\"; \"Kebutuhan dapur\" vs \"Belanja\"",
   "rationale": "Persetujuan owner sebagai penutur asli; baris LEGAL-adj juga di-review DevOps/Release",
   "status": "Accepted",
   "doc": "`DESIGN/specs/HUM-006-id-review.md` §7"
  },
  {
   "id": "DEC-T-149",
   "date": "2026-11-23",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "HUM-009: upload key (PKCS12 RSA 4096, alias `lordtetsu-splitbill-upload`) dibuat owner di luar repo dan di-backup 2 tempat offline; agent tidak pernah melihat password/keystore; secret GitHub dipasang tepat sebelum tag rc pertama",
   "rationale": "DEC-T-071 (secret sesingkat mungkin di repo Free)",
   "status": "Accepted",
   "doc": "`RELEASE/SIGNING.md` §2, §5"
  },
  {
   "id": "DEC-T-150",
   "date": "2026-11-23",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "**HUM-016: repo dibuat publik sekarang.** Sebelumnya author 37 commit ditulis ulang dari nama legal + email kantor ke `LordTetsu <85603143+lordtetsu@users.noreply.github.com>`; repo privat lama diarsipkan (tetap privat) dan repo publik baru dibuat dari riwayat bersih agar SHA lama tak terjangkau; **tanpa lisensi** (all rights reserved). Setelah publik: Environment `play-release` dengan required reviewer owner, branch protection, secret scanning + push protection",
   "rationale": "Melindungi identitas legal owner (selaras DEC-T-076) dan memulihkan kontrol environment yang tak tersedia di Free privat (DEC-T-071)",
   "status": "Accepted",
   "doc": "OPS-012"
  },
  {
   "id": "DEC-T-151",
   "date": "2026-11-28",
   "agent": "lt-devops-security",
   "klass": "security",
   "decision": "ADR-MO-006 **Accepted** dengan syarat M1–M3; EXC-OPS-001 **CLOSED**. Rebuild Linux cocok dengan AAR commit (beda hanya `.comment`).",
   "rationale": "tarball sha256 + gpg asli; rebuild macOS identik byte",
   "status": "accepted",
   "doc": "`INFRA/security/REVIEW-ADR-MO-006.md`"
  },
  {
   "id": "DEC-T-152",
   "date": "2026-11-28",
   "agent": "lt-devops-security",
   "klass": "security",
   "decision": "OpenSSL 3.6 EOL (2026-11-01): pindah ke **3.5 LTS** sebelum G6 / paling lambat 2027-01-31 (MO-075); jadi blocker segera bila ada advisory yang menyentuh libcrypto SQLCipher.",
   "rationale": "3.5 LTS didukung sampai 2030, API/ABI 3.x sama; 4.x belum dicek dengan SQLCipher",
   "status": "accepted",
   "doc": "`INFRA/security/REVIEW-ADR-MO-006.md`"
  },
  {
   "id": "DEC-T-153",
   "date": "2026-11-28",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Kategori bawaan di-seed di unit Finish (bukan migrasi), idempoten per kind + `default_key`; \"other\" terakhir lewat ORDER BY repository.",
   "rationale": "spec \"seed sekali saat Finish\"; satu urutan untuk semua picker",
   "status": "accepted",
   "doc": "`MOBILE/src/application/transactions.ts`"
  },
  {
   "id": "DEC-T-154",
   "date": "2026-11-28",
   "agent": "lt-mobile-engineer",
   "klass": "two-way",
   "decision": "Nama mata uang dikirim sebagai data CLDR hasil generate (`currencyNames.json`), tanpa dependensi runtime.",
   "rationale": "Hermes tidak punya `Intl.DisplayNames`",
   "status": "accepted",
   "doc": "`MOBILE/scripts/i18n/gen-currency-names.js`"
  },
  {
   "id": "DEC-T-155",
   "date": "2026-11-28",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "Aturan lulus VC-09 = KEPT atau COMPLETE, dinilai dari jumlah baris tabel lewat hook debug.",
   "rationale": "tidak ada hook ID per bill; hitungan cukup membuktikan all-or-nothing",
   "status": "accepted",
   "doc": "`QA/tools/persistence/vc09-kill-confirm.sh`"
  },
  {
   "id": "DEC-T-156",
   "date": "2026-11-28",
   "agent": "orchestrator",
   "klass": "two-way",
   "decision": "Perbaikan CI langsung oleh orkestrator: pin-check OpenSSL membaca salinan AAR commit (d992da3); timer fokus F13 dibersihkan saat unmount (379d60d).",
   "rationale": "rebuild menimpa file; timer melewati teardown Jest di CI",
   "status": "accepted",
   "doc": "`.github/workflows/openssl-aar.yml`"
  },
  {
   "id": "DEC-T-157",
   "date": "2026-11-29",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "**OPS-012 dieksekusi atas konfirmasi akhir owner:** riwayat ditulis ulang (author LordTetsu), repo lama diarsipkan privat, repo publik baru tanpa lisensi; secret scanning, push protection, proteksi `main`, Environment `play-release` aktif. Hapus repo arsip menunggu konfirmasi terpisah.",
   "rationale": "DEC-T-150; fitur keamanan GitHub gratis untuk repo publik",
   "status": "accepted",
   "doc": "`INFRA/ENVIRONMENTS.md`"
  },
  {
   "id": "DEC-T-158",
   "date": "2026-11-29",
   "agent": "lt-backend-engineer",
   "klass": "two-way",
   "decision": "Kontrak sync S6–S9: op satu simpan berbagi `unit_id` dan di-push/simpan/pull/apply all-or-nothing (gagal → `sync_conflict`); urutan commit dipertahankan; koreksi ganda dari dua perangkat: unit pertama menang, yang lain jadi konflik untuk user (bukan last-write-wins); remote apply validasi struktur tanpa cek relatif-perangkat.",
   "rationale": "tanpa unit atomik, dua koreksi offline menghitung payment dua kali",
   "status": "accepted",
   "doc": "`BACKEND/decisions/REVIEW-ADR-MO-002.md`"
  },
  {
   "id": "DEC-T-159",
   "date": "2026-11-29",
   "agent": "lt-backend-engineer",
   "klass": "two-way",
   "decision": "Bentuk reversal/koreksi dijaga constraint DB (m007), bukan hanya use case.",
   "rationale": "baris immutable dan perhitungan saldo mempercayai nominal reversal",
   "status": "accepted",
   "doc": "`BACKEND/reviews/REVIEW-MIGRATION-004-006.md`"
  },
  {
   "id": "DEC-T-160",
   "date": "2026-11-29",
   "agent": "owner",
   "klass": "owner gate",
   "decision": "HUM-002 Done: akun Play Console pribadi LordTetsu terverifikasi dan aktif; app Draf `com.lord.expenseTracker`.",
   "rationale": "screenshot dashboard owner, tanpa banner verifikasi",
   "status": "accepted",
   "doc": "`RELEASE/TRACKS.md`"
  },
  {
   "id": "DEC-T-161",
   "date": "2026-11-29",
   "agent": "lt-analytics-support",
   "klass": "two-way",
   "decision": "Check-in C1–C4 masuk form feedback yang ada sebagai Q8a–8d opsional; hitungan dilaporkan sebagai \"respons\", bukan tester unik; owner mengedit form live secara manual.",
   "rationale": "satu link untuk tester & Play Console; form anonim; menjalankan ulang script mengganti URL",
   "status": "accepted",
   "doc": "`SUPPORT/CLOSED_TEST_PLAYBOOK.md`"
  },
  {
   "id": "DEC-T-162",
   "date": "2026-11-29",
   "agent": "lt-ux-designer",
   "klass": "two-way",
   "decision": "MICROCOPY rev 8 hanya menambah 8 key (tanpa rename/hapus); buang draf wajib konfirmasi `dialog.discardDraft.*`; nama mata uang id yang kosong fallback ke en.",
   "rationale": "aturan stabilitas key §0; cegah kehilangan input sekali ketuk",
   "status": "accepted",
   "doc": "`DESIGN/specs/MICROCOPY.md`"
  },
  {
   "id": "DEC-T-163",
   "date": "2026-11-29",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "P7-1: batas peserta 20 untuk v1.0–v1.2, diputuskan ulang sebelum freeze skema v1.3 (PM-006). P7-2: PDF tetap di API 24–25 (proses `:pdf` terpisah). P7-3: D-3 residual Low diterima.",
   "rationale": "belum ada data ukuran tagihan; kunci di skema server jauh lebih mahal; aturan lulus PDF ditetapkan sebelum hasil dan lulus",
   "status": "accepted",
   "doc": "`DOCS/TEAM/product/DECISIONS-cycle7.md`"
  },
  {
   "id": "DEC-T-164",
   "date": "2026-11-29",
   "agent": "lt-product-manager",
   "klass": "two-way",
   "decision": "P7-4: label tab en \"History\"/\"Settle up\". P7-5: urutan G2 = QA-009 → (QA verifikasi MO-016 ‖ MO-077) → MO-076 → tutup MO-014 → MO-040 → QA-003; MO-076 & MO-077 masuk lingkup G2 (MO-077 one-way); perbandingan ekspor JSON pindah ke G3. Listing: semua negara Play, en-US + id-ID, kategori Finance.",
   "rationale": "baris payment immutable: link buruk sebelum m007 di HP tester bisa memblok index selamanya",
   "status": "accepted",
   "doc": "`DOCS/TEAM/product/DECISIONS-cycle7.md`"
  },
  {
   "id": "DEC-T-165",
   "date": "2026-11-29",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "Rilis produksi pertama v1.0.0 tidak staged: 100% negara peluncuran; eksposur dibatasi closed test, AAB yang sama, dan daftar negara; staged 10/25/50/100% mulai update pertama (merevisi sebagian DEC-T-031).",
   "rationale": "Play Help answer/6346149: staged rollout hanya untuk update",
   "status": "accepted",
   "doc": "`RELEASE/ROLLBACK.md`"
  },
  {
   "id": "DEC-T-166",
   "date": "2026-11-29",
   "agent": "lt-devops-security",
   "klass": "two-way",
   "decision": "Secret rilis (4 `ANDROID_UPLOAD_*` + `PLAY_SERVICE_ACCOUNT_JSON`) hanya environment secret `play-release` (menggantikan DEC-T-071); token Cloudflare juga environment secret; uniqueness claim S8 opsional.",
   "rationale": "repo publik punya environment secret, reviewer & aturan tag",
   "status": "accepted",
   "doc": "`INFRA/ENVIRONMENTS.md`"
  },
  {
   "id": "DEC-T-167",
   "date": "2026-11-29",
   "agent": "orchestrator",
   "klass": "two-way",
   "decision": "G-1..G-4 diterapkan langsung oleh orkestrator di bawah persetujuan OPS-012 langkah 5 (pengaturan keamanan), bukan owner gate baru: Dependabot alerts + security updates, admin bypass `play-release` off, approval fork untuk semua kontributor eksternal, private vulnerability reporting.",
   "rationale": "pengetatan keamanan, mudah dibalik, terverifikasi gh api",
   "status": "accepted",
   "doc": "`INFRA/ENVIRONMENTS.md`"
  },
  {
   "id": "DEC-T-168",
   "date": "2026-11-29",
   "agent": "lt-release-manager",
   "klass": "two-way",
   "decision": "Judul Play en/id = `app.name`: `Split Bill & Expense Tracker` / `Split Bill & Catat Pengeluaran`; URL kebijakan privasi tetap di repo user-site.",
   "rationale": "≤30 karakter, kebijakan Metadata; cocok dengan materi tester",
   "status": "accepted",
   "doc": "`RELEASE/play/LISTING.md`"
  },
  {
   "id": "DEC-T-169",
   "date": "2026-11-29",
   "agent": "lt-qa-engineer",
   "klass": "two-way",
   "decision": "Hook PER-07 langkah 5 dikoreksi sesuai spec: `db-schema-too-new-state-error` hanya muncul setelah kedua intent store gagal.",
   "rationale": "mengikuti `DESIGN/specs/screens/onboarding.md`",
   "status": "accepted",
   "doc": "`QA/cases/persistence.md`"
  },
  {
   "id": "DEC-T-170",
   "date": "2026-11-29",
   "agent": "orchestrator",
   "klass": "two-way",
   "decision": "MO-016 Done secara fungsional (aturan uang terverifikasi QA); cacat tampilan UX/QA dikumpulkan di MO-078 dan dijadikan syarat G2 karena memuat temuan S2.",
   "rationale": "memisahkan verifikasi uang dari perbaikan tampilan tanpa melonggarkan gate",
   "status": "accepted",
   "doc": "`DOCS/TEAM/TASK_BOARD.md`"
  },
  {
   "id": "DEC-T-171",
   "date": "2026-11-29",
   "agent": "lt-mobile-engineer",
   "klass": "one-way",
   "decision": "OpenSSL pindah ke 3.5 LTS (3.5.9) dengan `.comment` dibuang; m007 migrasi forward-only (m006 tidak diubah); hook kill debug lewat modul native yang hanya ada di `src/debug` (R8 membuangnya dari rilis); harness memakai koneksi DB app.",
   "rationale": "REVIEW-ADR-MO-006 M1; REVIEW-MIGRATION-004-006 R1; hindari race dua open saat launch",
   "status": "accepted",
   "doc": "`MOBILE/decisions/ADR-MO-006-own-openssl-aar.md`"
  }
 ],
 "worklog": [
  {
   "title": "2026-11-20 · Setup",
   "items": [
    "Dibuat: 8 agent (`.claude/agents/lt-*.md`), orkestrator `/lordtetsu-team`, manual tim, ledger, visualisasi alur kerja ([WORKFLOW.html](WORKFLOW.html)).",
    "Board di-seed dengan task F0–F1 dan owner gates HUM-001..004.",
    "Berikutnya: jalankan `/lordtetsu-team` untuk siklus pertama (PM-001, UX-001, OPS-001, MO-002 siap dikerjakan paralel)."
   ]
  },
  {
   "title": "2026-11-20 · Siklus 1",
   "items": [
    "**Agent:** lt-product-manager, lt-ux-designer, lt-devops-security, lt-mobile-engineer (paralel).",
    "**Done:** MO-002 (build debug OK; lint/tsc/jest diverifikasi ulang orkestrator: 0 error, tsc OK, 1/1 test), UX-001.",
    "**Review:** PM-001 (menunggu HUM-005 + review MO/DevOps), PM-003 (22 stories), UX-003 (31 komponen), OPS-001 (CI belum pernah jalan → HUM-003).",
    "**Task baru:** 36 dari PM (jalur v1.0 F1–F6) + MO-002a, UX-004, UX-005, OPS-004. ID bentrok dirapikan (DEC-T-018).",
    "**Keputusan:** DEC-T-001..018; DEC-T-013/014 (release train, aturan R1–R9) Pending.",
    "**Gate:** G0 belum lulus — butuh HUM-005.",
    "**Temuan penting:** PD-09 tidak realistis → v1.0 \"Local Ledger\" offline Android; mockup \"light\" ternyata gelap; Node/JDK default mesin owner terlalu lama (pakai nvm 22 + JDK 17); GitHub Pages repo privat berbayar.",
    "**Owner gates terbuka:** HUM-003 (siap), HUM-005 (siap), HUM-001 menunggu REL-001.",
    "**Siklus 2 (siap):** review HO-0012 (MO), HO-0013 (DevOps), QA-001 + HO-0014, REL-001 + HO-0017; setelah HUM-005: MO-003, OPS-002, UX-002, AN-001."
   ]
  },
  {
   "title": "2026-11-20 · Siklus 2",
   "items": [
    "**Owner:** HUM-005 disetujui → **G0 lulus** (DEC-T-019); fase maju ke F1.",
    "**Gelombang A (paralel):** lt-mobile-engineer (HO-0012, MO-003, HO-0009), lt-devops-security (HO-0013, OPS-002, HO-0004), lt-qa-engineer (QA-001, HO-0014, HO-0007), lt-release-manager (REL-001, HO-0017, HO-0006).",
    "**Gelombang B (setelah A):** lt-product-manager (PM-002, HO-0010), lt-ux-designer (UX-002, HO-0016), lt-analytics-support (AN-001, HO-0015), lt-backend-engineer (BE-002, HO-0018).",
    "**Perubahan rencana (owner):** rilis lewat akun Play personal (DEC-T-020). HUM-001 Done; HO-0020 dikirim ke Release yang sedang berjalan; HO-0021 ke PM untuk gelombang B.",
    "**Gelombang A selesai:** MO-003, OPS-002, QA-001, REL-001 → Review; QA-002, REL-002 In progress; review HO-0012 dan HO-0013 ditutup.",
    "**Temuan utama:** veto DevOps atas klaim \"no data collected\" (ML Kit); estimasi mobile ~80 hari ideal ≈ 22 minggu kalender (v1.0 realistis ~Apr–Mei 2027); B1–B8 aturan perhitungan belum terdefinisi (SPL belum Ready); risiko overflow GV-15; closed test personal mulai di G2.",
    "**Owner gates baru:** HUM-009..013. HUM-002 kini siap.",
    "**Keputusan:** DEC-T-021..033. Handoff baru HO-0022..0041.",
    "**Gelombang B berjalan:** lt-product-manager (B1–B8 → MONEY_RULES.md, koreksi release plan, timeline, stories), lt-ux-designer (UX-002, UX-006, update TOKENS), lt-analytics-support (AN-001, playbook closed test, FAQ), lt-backend-engineer (BE-002, review ADR-MO-002, delta threat model v1.3).",
    "**Owner:** HUM-002 akun Play personal terdaftar (verifikasi identitas diproses). applicationId diputuskan `com.lord.expenseTracker` (DEC-T-035, menggantikan DEC-T-029); HO-0042 ke Release, HO-0043 ke Mobile.",
    "**Gelombang B selesai:** PM-001 Done (rev 2); PM-002, PM-003, UX-002, UX-006, AN-001, BE-002 → Review; UX-001 v1.1; BE-006, BE-003, AN-002 In progress.",
    "**Keputusan kunci:** MONEY_RULES B1–B8 (DEC-T-041..045, sebagian menunggu review MO/QA/BE); stack backend Cloudflare (Pending review); v1.0 diperkirakan akhir Mei–pertengahan Juni 2027; ML Kit tetap dengan disclosure.",
    "**Owner:** HUM-003 Done (repo privat, `team/v1.0` di-push, draft PR #1, CI pertama berjalan). HUM-014, HUM-015 baru.",
    "**Handoff:** HO-0044..0063 baru; 16 handoff ditutup.",
    "**CI pertama:** mobile lint/tsc/jest lulus di GitHub; gitleaks false positive (Podfile.lock SPEC CHECKSUMS) → `.gitleaksignore` (DEC-T-054, HO-0064).",
    "**OPS-001 Done:** CI hijau di run 44745317751 (commit 0753157). Siklus 2 ditutup.",
    "**Owner:** HUM-004 Done — project `expense-tracker-a4d87` (DEC-T-055); HO-0065..0067 ke Release, QA, DevOps."
   ]
  },
  {
   "title": "2026-11-20 · Siklus 3",
   "items": [
    "**Owner:** HUM-012 Done — Samsung SM-S928B, Android 17/API 37 via adb (DEC-T-056, HO-0068).",
    "**Gelombang A:** lt-mobile-engineer (MO-006 rename + signing, review MONEY_RULES, ADR fast-check), lt-devops-security (release.yml, nightly.yml, review supply-chain/ADR-BE-001/copy, ENVIRONMENTS.md), lt-qa-engineer (QA-007 vectors, review stories rev 2 & UX, opsi Test Lab), lt-release-manager (update ke `com.lord.expenseTracker`, HUM-010, draft Data safety & privacy policy).",
    "**Owner:** app sudah dibuat di Play Console dengan `com.lord.expenseTracker` (terkunci, DEC-T-057); GitHub paket Free → pipeline rilis pakai repository secrets (DEC-T-058), diteruskan ke DevOps yang sedang berjalan.",
    "**Gelombang A selesai:** MO-006, MO-003, QA-007, QA-001, REL-001, OPS-002 → Done (MO-006 & QA-007 diverifikasi ulang orkestrator); OPS-001/004/006 Review; REL-002 Blocked (HUM-011, HUM-013).",
    "**Penting:** package terkunci di Play; release.yml memakai repository secrets (GitHub Free); ADR-BE-001 diterima bersyarat; OpenSSL ≥ 3.6.5 wajib sebelum G2; MONEY_RULES disetujui MO → DEC-T-041..043 Accepted.",
    "**Owner gates baru:** HUM-016 (sebelum G6), HUM-017 (opsional). Handoff baru HO-0069..0085; 30 ditutup. Keputusan DEC-T-059..075.",
    "**Gate G1:** belum — menunggu ADR persistence (MO-010) dan OCR (MO-030).",
    "**Owner:** HUM-013 Done — \"LordTetsu\", Indonesia, tetsulord@gmail.com (DEC-T-076, HO-0086).",
    "**OPS-001 Done:** CI run 44748349800 hijau, 0 peringatan Node 20. Gelombang B berjalan: PM, UX, Release, Backend.",
    "**Gelombang B selesai:** BE-002, PM-003, UX-008 → Done; UX-002/006/010, REL-006 → Review; REL-002 Blocked (HUM-011, HO-0073).",
    "**Penting:** ADR backend Accepted; MONEY_RULES rev 2 tanpa perubahan vector (diverifikasi); 200 MP → salinan kerja tanpa EXIF; hapus bill tanpa pembayaran masuk v1.0; testID 16 layar siap; privacy policy terisi tanpa nama legal.",
    "**Owner gate baru:** HUM-018 (nama developer `LordTetsu`). Handoff HO-0087..0102; 16 ditutup. Keputusan s.d. DEC-T-091.",
    "**Gate G1:** belum — butuh spike MO-010 (persistence) dan MO-030 (OCR). Siklus 3 ditutup."
   ]
  },
  {
   "title": "2026-11-20 · Siklus 3 (lanjutan) — REL-002",
   "items": [
    "Owner: \"REL-002 buatkan otomatis\". HUM-011 Done (repo publik + Pages). Review policy DevOps (HO-0073) berjalan; setelah PASS → Release finalisasi → publikasi.",
    "Owner: HUM-018 Done — nama developer Play = `LordTetsu` (HO-0087 ditutup).",
    "**REL-002 Done:** policy tayang di https://lordtetsu.github.io/splitbill/privacy/ (+ /id/), HTTP 200; REL-006 Done; DEC-T-093/094. Isi kolom Privacy policy di Play Console dengan URL ini."
   ]
  },
  {
   "title": "2026-11-20 · Siklus 4",
   "items": [
    "**Gelombang A (paralel):** lt-mobile-engineer ×2 — MO-012 engine uang (worktree terisolasi) dan MO-010 spike SQLCipher + Keystore di perangkat D3; lt-qa-engineer (QA-010 vectors baru, review testID, kasus G5 privasi); lt-devops-security (review batas gambar T4, dokumen signing, rencana OPS-005).",
    "**Gelombang B (rencana):** MO-030 spike OCR (setelah MO-010 melepas perangkat), PM (HO-0091), Release (HO-0101), Analytics (FAQ HO-0083/0097/0102).",
    "**Gelombang A selesai:** MO-012 (merge dfa338a, 105 test lulus setelah merge), MO-010 spike (ADR-MO-004 Proposed), QA-010, review batas gambar & signing (DevOps) → Review/Done sesuai board. OpenSSL C1 belum tertutup (MO-044).",
    "**Perangkat:** USB terputus; app debug di state DB_KEY_MISSING — perlu disambung ulang (HO-0122).",
    "**Handoff:** HO-0106..0122; 13 ditutup. Keputusan s.d. DEC-T-106. Owner gates baru HUM-019, HUM-020.",
    "**Owner:** uji perangkat pindah ke emulator (DEC-T-107); SDK emulator 37.3.10 + image arm64 API 37/36/24 sedang dipasang; HO-0122 ditutup; HO-0123, HO-0124 baru.",
    "**Owner:** \"Setujui rollout produksi v1.0\" dicatat sebagai niat; HUM-008 tetap Todo sampai G6 + ringkasan go/no-go (belum ada build, gate G2–G6, closed test).",
    "**Gelombang B (sebagian) selesai:** PM (MONEY_RULES rev 3, I8a/I8b), UX (testID G-1..G-5, list formatter, LordTetsu), Analytics (FAQ rev 2), DevOps (**ADR-MO-004 Accepted**, EXC-OPS-001, allowlist host ML Kit). MO-010 Done.",
    "**Gate G1:** sisi keamanan PASS; menunggu ADR-MO-005 (spike OCR, berjalan di emulator).",
    "**Handoff:** HO-0125..0135; 12 ditutup. Keputusan s.d. DEC-T-115.",
    "**MO-030 Done** (ADR-MO-005 Accepted bersyarat), **MO-012/MO-012a Done** (Hermes 15/15 menurut laporan agent; re-capture orkestrator gagal → QA-015).",
    "**G1 LULUS** (2026-11-21, DEC-T-119); fase F2 Local-first core. CI 37e8642 hijau.",
    "Handoff HO-0136..0142. Siklus 4 ditutup."
   ]
  },
  {
   "title": "2026-11-23 · Siklus 5 (fase F2)",
   "items": [
    "**Gelombang A (paralel):** lt-mobile-engineer #1 (MO-046 K1/K2/S1, MO-011 domain & repository, hook debug QA — tree utama), lt-mobile-engineer #2 (MO-004 theme/komponen/navigasi + testID, MO-005/005a i18n en/id + list formatter, MO-002a — worktree), lt-qa-engineer (QA-015 Hermes independen, QA-012 I8a/I8b, QA-013 korpus I11 D1/D4/D5 + O1 + PRV-21, kasus kill -9/API 24/R8), lt-ux-designer (string batas gambar, state key Keystore).",
    "**Perangkat:** emulator saja; port 5554 QA, 5556 Mobile #1, 5558/5560 QA (D4/D5).",
    "**Owner:** minta HUM-014 (Google Form + Group). Tanpa akses Forms/Groups API; diserahkan skrip Apps Script pembuat Form (10 pertanyaan dwibahasa, email hanya bila opt-in) + langkah pengaturan Group.",
    "**Owner:** HUM-006 Done (DEC-T-120); MICROCOPY rev 5, i18n diregenerasi. Handoff HO-0143..0147.",
    "**Owner:** HUM-019 Done — residual uji D2D nyata diterima (DEC-T-121); handoff ke PM, DevOps, QA.",
    "**Owner:** HUM-007 dimulai; kit rekrutmen dibuat (`SUPPORT/closed-test/RECRUITMENT_KIT.md`).",
    "**Owner:** Form feedback closed test dibuat & live (https://docs.google.com/forms/d/e/1FAIpQLSfm-W6rmSw7AA5cwHk36E67by-trXolkKuuVkTDK3NDHB6Txw/viewform); skrip diperbaiki (Q5 tanpa \"saldo\"); menunggu alamat Group untuk menutup HUM-014.",
    "**Owner:** Form dibuat ulang dengan skrip terkoreksi (tanpa \"saldo\"); link lama diganti di repo.",
    "**Gelombang A siklus 5 selesai:** MO-046, MO-011, MO-004, MO-005 → Review; MO-005a, MO-002a, QA-015 (Hermes 15/15 terverifikasi independen), QA-012 → Done; QA-013 Review; bug **D-1 (S2)** PdfRenderer API 24; temuan D-3 (load_extension) & F2 (sisa WebView).",
    "**HUM-014 Done** (Form + Group `split-bill-tester@googlegroups.com`); link dimasukkan ke kit rekrutmen.",
    "Handoff HO-0151..0168; 16 ditutup. Keputusan s.d. DEC-T-127 (6 baris sempat bernomor 108–113 karena bug penomoran, dikoreksi).",
    "**Gelombang B siklus 5:** DevOps (tutup K1/K2, D-3 load_extension, F2 WebView, copy legal, OPS-005 §6.4), Mobile (MO-054 composition root + routing state key + smoke DB-open R8, MO-056 D-1, kode intake native, port I8a/I8b, test JVM copyBounded), BE (review migrasi 002, catatan FX R3-7), PM (residual emulator, keputusan D-1, OCR baseline).",
    "**Gelombang B siklus 5 selesai:** MO-046 Done (K1/K2 ditutup DevOps); MO-054 (composition root + **smoke R8: DB terbuka di build rilis**), MO-056 (fix D-1 via process `:pdf`), BE-006 Review; residual emulator diputuskan PM; D-3 & F2 WebView dinyatakan residual/debug-only. Verifikasi orkestrator: lint 0 warning, tsc OK, jest 208, JVM 4/4, i18n tanpa drift.",
    "**Blocker freeze baru:** F1/F2 migrasi (→ MO-059, sebelum rilis v1.0).",
    "Handoff HO-0169..0184; 21 ditutup. Keputusan s.d. DEC-T-135. Owner gate opsional baru: HUM-021, HUM-022.",
    "**CI:** gitleaks false positive (`hw.ramSize=2048`) membuat CI a9469ee/33e0840 gagal; fingerprint ditambahkan (DEC-T-136, HO-0185)."
   ]
  },
  {
   "title": "2026-11-23 · Siklus 6 (menuju G2)",
   "items": [
    "**Gelombang A:** lt-mobile-engineer (MO-059 migrasi 004 F1/F2, MO-014 expense/income slice, sisa MO-013, D2/MO-055), lt-qa-engineer (verifikasi D-1 API 24/25/37, PER-02/04, TC-SPL-04-05/PRV-13/14, kasus BE, generator set OCR G3, template G5), lt-ux-designer (UX-005 design review di emulator, review layar key DB + perbaikan 200%, UX-011 DB_SCHEMA_TOO_NEW), lt-release-manager (9 handoff dokumen, template go/no-go G6, lisensi).",
    "**Emulator:** Mobile 5556 (lt-api36), QA 5554 + 5560 (+5562 API 25 bila bisa), UX 5558 (lt-api36-lowram).",
    "**QA terhenti** (API ENOTFOUND, bukan kegagalan tes) di tengah gelombang A; pekerjaan parsial disimpan (lt-api25, generator PDF rusak, set OCR, tool persistence). QA dijalankan ulang dengan cakupan sempit untuk menyelesaikan verdict D-1, PER-02/04, PRV & laporan.",
    "**Gelombang A siklus 6 selesai:** MO-059/MO-014/MO-013 Review (fitur pengeluaran & pemasukan berjalan di emulator); **D-1 CLOSED**; PER-02 20/20 ×2, PER-04 PASS (R8), PRV-13 PASS; UX-005 & UX-011 Done; template go/no-go G6. Blocker G3 baru: **F-R8-1** (ML Kit di R8). Temuan S3: file struk yatim (MO-069).",
    "Handoff HO-0186..0203; 22 ditutup. Keputusan s.d. DEC-T-141. Dev set OCR di-gitignore (dibuat ulang dari seed).",
    "**Gelombang B siklus 6:** Mobile #1 (MO-015 split bill manual, tree utama, emulator 5556), Mobile #2 (MO-068 keep rule ML Kit R8 + MO-044 OpenSSL 3.6.5 AAR, worktree, emulator 5560), UX (key kategori/tanggal, batch 2 string id untuk owner), DevOps (review probe PDF, gitleaks allowlist, I11, copy DbSchemaTooNew, pin CI, kondisi perpanjangan EXC-OPS-001).",
    "**Gelombang B siklus 6 selesai:** **MO-015 split bill manual** (emulator cocok hitungan tangan), MO-038, **MO-044 OpenSSL 3.6.5 sendiri**, **MO-068 keep rule ML Kit** (tanpa rule OCR rilis gagal total) → Review; OPS-001 Done (allowlist gitleaks); MICROCOPY rev 7. CI hijau ce5a57a.",
    "**Kesalahan orkestrator:** commit MICROCOPY rev 7 tanpa regenerasi i18n + review DevOps mengutip literal false positive → CI cbbb596 gagal; diperbaiki di 3e600a1.",
    "Handoff HO-0204..0214; 8 ditutup. Keputusan s.d. DEC-T-147. Owner gate baru HUM-023 (batch 2 string id). Siklus 6 ditutup.",
    "**Owner:** HUM-023 Done — batch 2 string id disetujui (DEC-T-148); MO-064 siap."
   ]
  },
  {
   "title": "2026-11-23 · Siklus 7 (target G2)",
   "items": [
    "**Gelombang A:** Mobile #1 (MO-016 ledger pembayaran, tree utama, 5556), Mobile #2 (MO-064 kategori, MO-060/061 UX S2/S3, MO-057/071 DbSchemaTooNew, MO-072 R1 — worktree, 5558), QA (F-R8-1 verifikasi ulang, MO-015 di perangkat + VC-09 ×20, AC EXP/ONB, cakupan reset — 5554/5560), DevOps (review ADR-MO-006 → tutup EXC-OPS-001, CI rebuild AAR gpg, cek advisory C4).",
    "**Owner:** HUM-009 upload key dibuat; menunggu fingerprint + konfirmasi backup; secret GitHub ditunda sampai sebelum rc pertama.",
    "**Owner:** HUM-009 Done (DEC-T-149); fingerprint akan dicocokkan saat upload pertama.",
    "**Owner:** HUM-015 sebagian — akun Cloudflare + MFA + Account ID; token ditunda ke v1.1 (HO-0215).",
    "**Owner:** HUM-016 — repo publik sekarang, author ditulis ulang ke LordTetsu, tanpa lisensi (DEC-T-150); eksekusi OPS-012 setelah gelombang A selesai.",
    "**Owner:** minta semua jejak identitas/email kantor lama dihapus — config git lokal repo diset ke LordTetsu noreply (global tidak diubah); file 0 rujukan; history ditulis ulang di OPS-012.",
    "**Gelombang A selesai (2026-11-28):** Mobile #1 MO-016 → Review (6620fc8). Mobile #2 di-merge (89fd7eb): MO-064/057/071 Done, MO-060/061/072 Review. DevOps: ADR-MO-006 Accepted, EXC-OPS-001 CLOSED, OPS-010/011 Done (43f8967). QA: F-R8-1 CLOSED, MO-015 Done (66.000 di perangkat, VC-09 20/20), HO-0188 PASS, 1 defect S3 D-QA-C7-01 → MO-076.",
    "**CI:** OpenSSL AAR rebuild gagal di 43f8967 (pin-check membaca rebuild Linux) → diperbaiki d992da3, hijau di 89fd7eb. CI 89fd7eb gagal karena timer F13 melewati teardown Jest → diperbaiki 379d60d.",
    "**Task baru:** MO-074 (CLDR region→mata uang), MO-075 (OpenSSL 3.5 LTS, M1), MO-076 (D-QA-C7-01), OPS-013 (M3, run pertama), QA-019 (sisa API 24). Handoff baru HO-0216…HO-0226; 13 handoff ditutup.",
    "**Berikutnya:** OPS-012 publikasi repo (butuh konfirmasi owner), lalu gelombang B menuju G2: MO-040, QA verifikasi MO-016/MO-072, review BE m006, sign-off UX.",
    "**OPS-012 (2026-11-29):** repo publik https://github.com/lordtetsu/SplitBillExpenseTracker (riwayat bersih, PR #1 baru), repo lama → `-private-archive`. CI + OpenSSL hijau. Sisa: hapus arsip (owner), `release.yml` + ENVIRONMENTS.md (HO-0227).",
    "**Siklus 7 gelombang B/C (2026-11-29):** B = Mobile, QA, Backend, UX; C = DevOps, PM, Release, Analytics (8 agent paralel, area tulis terpisah). Backend selesai: BE-006 Done, MO-077 baru (m007), kontrak sync S6–S9; HO-0228, HO-0229.",
    "**Owner (2026-11-29):** HUM-002 Done (DEC-T-160); REL-003/REL-005 tidak lagi menunggu verifikasi akun; nama app Console \"Expense Tracker\" vs \"Split Bill\" → HO-0230.",
    "Analytics selesai: AN-001 Done, AN-002 maju (playbook rev 2, FAQ rev 3), AN-003 Blocked (REL-005); owner gate baru HUM-024 (tambah C1–C4 ke form live); HO-0231, HO-0232, HO-0233.",
    "UX selesai: MO-060/061 Done (re-review PASS dari kode), MO-016 butuh perubahan → MO-078, MO-015 → MO-079, kecil → MO-080; MICROCOPY rev 8 (+8 key, i18n diregen 538 key); owner gate baru HUM-025 (8 string id batch 3); HO-0234, HO-0235, HO-0236, HO-0237. Catatan: screenshot scratchpad s01–s07 sudah hilang, review berbasis kode.",
    "PM selesai: 4 handoff dijawab, PM-004 Review (draf listing en/id), PM-006 baru, owner gate HUM-026 (listing: review id, email publik, \"Tanpa iklan\"); urutan G2 ditetapkan (QA-009 jalur kritis); MO-077 wajib sebelum build G2; HO-0238, HO-0239, HO-0240, HO-0241, HO-0242, HO-0243.",
    "DevOps selesai: OPS-013/OPS-007 Done, OPS-009 Blocked (main belum di-merge), OPS-014 baru; release.yml → environment `play-release`; G-1..G-4 diterapkan orkestrator. Release selesai: v1.0.0 tidak bisa staged rollout (100% negara peluncuran), nama Play en/id ditetapkan, ROLLBACK.md, REL-008/009 Blocked; owner gate HUM-027 (ganti nama app di Console); HO-0244, HO-0245, HO-0246, HO-0247, HO-0248. HO silang DevOps↔Release soal secret repository sudah saling terpenuhi (tidak dibuat).",
    "QA gelombang B selesai: MO-016 Done (uang lulus L1 + API 37, property 300 langkah), MO-072 Done (PDF API 24), PER-07 langkah 5 PASS; cacat baru D-QA-C7B-01 → MO-081, D-QA-C7B-02/03 → MO-078 (wajib G2); QA-019 Blocked (host sibuk); QA-021 baru; HO-0249, HO-0250, HO-0251.",
    "Dependabot aktif → 8 alert (2 high) di tooling Ruby/iOS + minimatch; → OPS-015, HO-0252.",
    "Mobile gelombang B selesai (b2af9df): MO-076/070/075/077 Review dengan bukti; OpenSSL runtime 3.5.9; temuan calon S1 PRV-14 (kill di tengah wipe → lampiran tertinggal) → MO-069 + QA; HO-0253, HO-0254, HO-0255, HO-0256, HO-0257. Gate ulang orkestrator: lint/tsc/jest 294/i18n/gradle (JDK 17) lulus.",
    "**Siklus 7 ditutup (2026-11-29):** CI + OpenSSL AAR rebuild hijau di bcc373e (3.5.9 cocok di Linux). Gate G2 belum: sisa jalur PM = QA-009, MO-078 (S2 UX), verifikasi MO-076/077, MO-040, QA-003. Owner gates terbuka: HUM-007, HUM-024..027, hapus repo arsip. Keputusan owner tertunda: merge `team/v1.0` → `main` (saran: setelah G2)."
   ]
  }
 ]
};
