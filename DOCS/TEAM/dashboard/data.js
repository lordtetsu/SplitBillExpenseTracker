window.LT_DATA = {
 "generatedAt": "2026-11-20T13:32:58.865Z",
 "meta": {
  "phase": "F1 Foundation",
  "nextGate": "G1 (DevOps + BE + MO)",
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
   "status": "In progress",
   "evidence": "Owner 2026-11-20: akun personal terdaftar, verifikasi identitas masih diproses; belum ada upload AAB",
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
   "title": "Project Google Cloud/Firebase — tidak dibutuhkan v1.0, ditunda ke v1.3",
   "owner": "owner",
   "depends": [
    "OPS-003"
   ],
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-010",
   "title": "Service account `play-uploader` (hanya rilis ke testing track) → secret `PLAY_SERVICE_ACCOUNT_JSON`",
   "owner": "owner",
   "depends": [
    "HUM-002"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-011",
   "title": "Buat repo publik `lordtetsu.github.io` di akun GitHub `lordtetsu` (nama org sudah dipakai akun Anda) dan aktifkan Pages",
   "owner": "owner",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-012",
   "title": "Sediakan HP fisik Android 16/17 kelas menengah, atau setujui Firebase Test Lab (Spark)",
   "owner": "owner",
   "depends": [
    "QA-001"
   ],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-013",
   "title": "Berikan nama legal, negara, dan email developer untuk privacy policy",
   "owner": "owner",
   "depends": [],
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
  },
  {
   "id": "HUM-014",
   "title": "Buat Google Form feedback closed test + atur Google Group hanya owner yang bisa posting (`SUPPORT/CLOSED_TEST_PLAYBOOK.md` §1.1)",
   "owner": "owner",
   "depends": [
    "HUM-002",
    "HUM-007"
   ],
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Review",
   "evidence": "`stories/v1.0_stories.md` rev 2 + `MONEY_RULES.md` (B1–B8); A1–A30, M1–M7 diterapkan; QA cek ulang (HO-0060)",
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
   "status": "Review",
   "evidence": "`QA/TEST_STRATEGY.md`; menunggu PM konfirmasi D5 (HO-0033) + MO hooks §9 (HO-0034)",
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
   "status": "Review",
   "evidence": "`ANALYTICS/KPI.md` (sumber V1–V8), `EVENT_TAXONOMY.md` (draft v1.3+); PM konfirmasi target (HO-0044)",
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
   "evidence": "`DESIGN/specs/flows/` (6 epic) + `screens/` (16 layar); 20/20 story terpetakan",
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
   "evidence": "`DESIGN/specs/MICROCOPY.md` en/id; baris LEGAL menunggu DevOps + Release (HO-0062, HO-0063)",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-001",
   "title": "`.gitignore`, CI PR, Dependabot",
   "owner": "lt-devops-security",
   "depends": [],
   "status": "Review",
   "evidence": "CI run pertama 2026-11-20 (PR #1): mobile lint/tsc/jest lulus; gitleaks false positive Podfile.lock → `.gitleaksignore` (HO-0064); Android build hanya di push ke main",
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
   "status": "Review",
   "evidence": "`INFRA/security/THREAT_MODEL.md` (T1–T13); menunggu §7 BE (HO-0026) + PM terima residual risk",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Review",
   "evidence": "`MOBILE/decisions/ADR-MO-002-architecture.md`; keputusan state-architecture menunggu review BE (HO-0029)",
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
   "status": "Todo",
   "evidence": "",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-030",
   "title": "Spike receipt/OCR (ML Kit, Photo Picker, PdfRenderer, share-in)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-003"
   ],
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "evidence": "`QA/cases/money-split.md` — 24 golden vectors, GV-01..16 diverifikasi skrip BigInt independen",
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
   "status": "Review",
   "evidence": "`RELEASE/IDENTITY.md`, `SIGNING.md`, `TRACKS.md` (S1–S9 dicek 2026-11-20), `scripts/version-from-tag.sh` self-test OK; Done setelah MO-006",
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
   "status": "In progress",
   "evidence": "`RELEASE/PRIVACY_HOSTING.md` — GitHub Pages di org gratis `lordtetsu` (HUM-011)",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "MO-011",
   "title": "Domain model & repositories (ID siap-sync, revisi, tombstone)",
   "owner": "lt-mobile-engineer",
   "depends": [
    "MO-010"
   ],
   "status": "Todo",
   "evidence": "",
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
   "status": "In progress",
   "evidence": "`BACKEND/decisions/REVIEW-ADR-MO-002.md` syarat C1–C7; cek kolom menunggu skema MO-010/011",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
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
   "status": "Todo",
   "evidence": "",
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
   "ready": false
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
   "section": "F5 — Hardening",
   "ready": true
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "evidence": "`SUPPORT/CLOSED_TEST_PLAYBOOK.md`, `SUPPORT/FAQ.md` (draft)",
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
   "status": "Todo",
   "evidence": "",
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
   "ready": false
  },
  {
   "id": "BE-002",
   "title": "ADR stack backend free-tier (konsumen pertama: proxy FX v1.1)",
   "owner": "lt-backend-engineer",
   "depends": [
    "PM-001"
   ],
   "status": "Review",
   "evidence": "`BACKEND/decisions/ADR-BE-001-backend-stack.md` (Proposed: Cloudflare Workers + D1 + R2); review DevOps (HO-0048) + MO (HO-0049)",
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
   "ready": false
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
   "status": "open",
   "ask": "Opsional: `brew install gitleaks` lalu `gitleaks detect --source . --redact` sebelum push pertama.",
   "response": ""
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
   "status": "open",
   "ask": "Implementasikan `DESIGN/specs/TOKENS.md` 1:1 sebagai theme RN (colors light/dark + money, typography per-weight family, space/radius/elevation/motion, useColorScheme + override, reduced-motion). Bundle 8 TTF OFL + lisensi. Selesai bila tanpa hex mentah, dua skema render, checklist §7 lulus, dan UX-005 diminta.",
   "response": ""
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
   "status": "open",
   "ask": "Data safety untuk ML Kit: Collected → App info & performance (Diagnostics), Device or other IDs; tujuan Analytics; tidak dibagikan; terenkripsi in transit; wajib. Privacy policy harus menyebut pemrosesan metrik ML Kit oleh Google.",
   "response": ""
  },
  {
   "id": "HO-0024",
   "from": "lt-devops-security",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-010, MO-030, MO-031, MO-017, MO-037",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Implementasikan THREAT_MODEL §4: `dataExtractionRules` exclude semua domain (cloud-backup + device-transfer), allowBackup=false; tangani \"DB ada, key hilang\"; share-in hanya content:// dengan nama file UUID; batas magic-byte/ukuran/halaman/piksel; netralisasi formula CSV; strip EXIF; ADR enkripsi lampiran (rekomendasi Tink AEAD + Keystore); setRecentsScreenshotEnabled(false) API 33+; strip console di release.",
   "response": ""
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
   "status": "open",
   "ask": "Supply-chain review: op-sqlite 19.0.5 dengan `sqlcipher: true` menarik OpenSSL repackaged pihak ketiga (`io.github.ronickg:openssl:3.6.2-3`) sebelum MO-010 mengadopsinya.",
   "response": ""
  },
  {
   "id": "HO-0031",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-001, QA-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Pembagian test di ADR-MO-002 Decision 7; dev dependency property-based butuh ADR; golden vectors di `MOBILE/__tests__/invariants/`; snapshot tanpa data finansial.",
   "response": ""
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
   "status": "open",
   "ask": "(1) ADR menambah `fast-check` 4.10.2 exact-pinned sebagai devDependency; (2) hooks TEST_STRATEGY §9: domain TS murni, `testID`, fault injection debug-only, pseudo-locale/forced-RTL; (3) spek pembulatan di MO-012 + aturan GV-15 (amount × weight bisa > 2^53: hitung eksak atau tolak).",
   "response": ""
  },
  {
   "id": "HO-0035",
   "from": "lt-qa-engineer",
   "to": "lt-devops-security",
   "type": "request",
   "re": "OPS-006",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Buat workflow nightly per TEST_STRATEGY §3/§5 dengan budget menit CI; emulator hanya nightly bila repo privat.",
   "response": ""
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
   "status": "open",
   "ask": "Terapkan identitas & kontrak signing: (1) namespace/applicationId `com.lordtetsu.splitbill`, Kotlin pindah ke `com/lordtetsu/splitbill/`, grep `splitbillexpensetracker` kosong, nama modul RN tetap; (2) app_name \"Split Bill\" (values, values-in), displayName \"Split Bill\"; (3) versionCode/versionName dari -P / env `LT_VERSION_*` / default 1 & \"0.0.0-dev\"; (4) signingConfig release dari env `LT_UPLOAD_*`, gagal jelas bila kosong, tak pernah fallback ke debug key; (5) tanpa secret; (6) bukti: assembleDebug hijau, bundleRelease tanpa env gagal dengan pesan, app terpasang sebagai `com.lordtetsu.splitbill`. Review IDENTITY.md §1.",
   "response": ""
  },
  {
   "id": "HO-0038",
   "from": "lt-release-manager",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-004",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Kontrak pipeline rilis: trigger tag `vX.Y.Z`/`-rc.N`; versi dari `RELEASE/scripts/version-from-tag.sh` → `LT_VERSION_*`; secret hanya di Environment `play-release` (reviewer = owner); keystore ke `$RUNNER_TEMP/upload.p12`; CI hanya upload ke internal track, upload pertama manual oleh owner. Selesai bila dry-run membangun AAB bertanda tangan dari tag rc.",
   "response": ""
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
   "status": "open",
   "ask": "Owner memutuskan applicationId `com.lord.expenseTracker` (DEC-T-035) dan sudah mendaftar Play Console personal (verifikasi identitas diproses, belum ada upload). Perbarui IDENTITY.md §1, SIGNING.md, TRACKS.md dan semua referensi `com.lordtetsu.splitbill`. Catat risiko/konsekuensi huruf besar bila ada (mis. nama path Kotlin, deep link, tooling yang case-sensitive).",
   "response": ""
  },
  {
   "id": "HO-0043",
   "from": "orchestrator",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-006, HO-0037",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Kriteria HO-0037 tetap berlaku, tetapi namespace/applicationId = `com.lord.expenseTracker` dan sumber Kotlin pindah ke `com/lord/expenseTracker/`. Bukti: app terpasang dan berjalan sebagai `com.lord.expenseTracker`.",
   "response": ""
  },
  {
   "id": "HO-0044",
   "from": "lt-analytics-support",
   "to": "lt-product-manager",
   "type": "review",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Konfirmasi target KPI.md §1: crash ≤0,5%, ANR ≤0,3%, churn ratio ≤50%, retention proxy ≥35% di hari 90, rating ≥4,3, ≥8 tester per flow inti; north star \"bill split per pengguna aktif per minggu\" ditunda ke v1.3.",
   "response": ""
  },
  {
   "id": "HO-0045",
   "from": "lt-analytics-support",
   "to": "lt-devops-security",
   "type": "review",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review aturan forbidden-fields & identitas di EVENT_TAXONOMY.md §1, dan kepatuhan FAQ.md (en/id) terhadap HO-0025/DEC-T-021 (internet, ML Kit, export tidak terenkripsi).",
   "response": ""
  },
  {
   "id": "HO-0046",
   "from": "lt-analytics-support",
   "to": "lt-ux-designer",
   "type": "review",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Selaraskan FAQ.md dengan microcopy UX-006 dan path menu sebenarnya (Settings → Export, Delete all data).",
   "response": ""
  },
  {
   "id": "HO-0047",
   "from": "lt-analytics-support",
   "to": "lt-release-manager",
   "type": "deliverable",
   "re": "REL-005",
   "date": "2026-11-20",
   "status": "open",
   "ask": "CLOSED_TEST_PLAYBOOK §3 = checklist harian closed test; KPI.md §5 memetakan pertanyaan Apply for production ke bukti. Konfirmasi saat dipakai: lokasi feedback privat tester di Console, dan apakah Statistics memisahkan install closed track.",
   "response": ""
  },
  {
   "id": "HO-0048",
   "from": "lt-backend-engineer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review ADR-BE-001 (one-way): tanpa RLS → authz di kode + suite authz-matrix (§6); secret via Workers secrets + GitHub environments; batas DoS akun Free; trigger upgrade (§7).",
   "response": ""
  },
  {
   "id": "HO-0049",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "review",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review ADR-BE-001 §5: endpoint FX mengembalikan seluruh tabel harian; v1.3 memakai sesi opaque terikat device dari Google ID token.",
   "response": ""
  },
  {
   "id": "HO-0050",
   "from": "lt-backend-engineer",
   "to": "lt-mobile-engineer",
   "type": "request",
   "re": "MO-003, MO-010",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Adopsi REVIEW-ADR-MO-002 C1–C7 di skema MO-010 dan kontrak repository; catat di ADR-MO-002/003.",
   "response": ""
  },
  {
   "id": "HO-0051",
   "from": "lt-backend-engineer",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-002, BE-003",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Gabungkan THREAT_MODEL_v1.3_DELTAS.md Part A ke THREAT_MODEL §7 dan terapkan catatan Part B ke §1–§3.",
   "response": ""
  },
  {
   "id": "HO-0052",
   "from": "lt-backend-engineer",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-003",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Data safety v1.1: request FX keluar dari perangkat (kode mata uang, tanggal, IP di platform). Mulai v1.3 cek panduan Play apakah data E2EE dihitung \"collected\" sebelum mengklaim pengecualian.",
   "response": ""
  },
  {
   "id": "HO-0053",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "review",
   "re": "MO-012, DEC-CUR-01",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review MONEY_RULES (one-way): exponent dua tingkat, kebijakan `LR-POS-BAL-1`, half-up persen, `MAX_AMOUNT_MINOR`=10^15−1, perhitungan eksak (BigInt di Hermes). MO-030 konfirmasi: manifest tanpa CAMERA dengan camera intent; apakah kamera OEM menyimpan salinan ke galeri; batas file 20 MB / 50 MP / 10 halaman. Selesai bila review tertulis dan MO-012 lulus GV/PF.",
   "response": ""
  },
  {
   "id": "HO-0054",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "PM-003, QA-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Cek ulang stories rev 2 dan tabel Criteria-Ready; hitung ulang vectors (QA-007). GV-16 → [1,1] lewat balanced tie-break per item, bukan pembulatan per peserta (MONEY_RULES B3).",
   "response": ""
  },
  {
   "id": "HO-0055",
   "from": "lt-product-manager",
   "to": "lt-backend-engineer",
   "type": "review",
   "re": "BE-006",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Cek People list lokal B7 (ID orang stabil, Me tetap, rename di semua tempat, tidak bisa dihapus bila direferensikan) terhadap guest-merge v1.3 dan friend linking v1.4 sebelum MO-011 membekukan skema.",
   "response": ""
  },
  {
   "id": "HO-0056",
   "from": "lt-product-manager",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-002, UX-006",
   "date": "2026-11-20",
   "status": "open",
   "ask": "UI/string baru: `error.amount.tooLarge`; chip \"Bukan orang yang sama\" + \"Budi (2)\"; \"Sisa / Lebih x %\"; baris Adjustment + pemilih basis; toggle pajak nominal/% (\"sebelum diskon\", \"termasuk service\"); filter nominal wajib mata uang; peringatan export; copy R8; kamera tanpa prompt izin; \"hanya file pertama yang diimpor\". v1.0 mengikuti tema sistem.",
   "response": ""
  },
  {
   "id": "HO-0057",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "deliverable",
   "re": "OPS-002, OPS-004, OPS-005",
   "date": "2026-11-20",
   "status": "open",
   "ask": "T1b, T2, T6, T12 dan tanpa backup diterima untuk v1.0; app lock & opsi FLAG_SECURE ke v1.1; ML Kit tetap dengan disclosure; OPS-004 harus bisa menandatangani build closed test G2 (pindah ke F1–F2); exit criterion 3 memakai rumusan Anda.",
   "response": ""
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
   "status": "open",
   "ask": "Putuskan flag di flows/README §3: A11 (baris \"porsi Anda\" di daftar Transaksi?), A12 (2–20 orang, nama ≤40, nama duplikat?), A19 (tanggal bayar di masa depan), A24 (beberapa file), M7 (quantity integer), hapus bill di v1.0?, dan konfirmasi editor bill 4 langkah (Items → People → Split → Review).",
   "response": ""
  },
  {
   "id": "HO-0060",
   "from": "lt-ux-designer",
   "to": "lt-devops-security",
   "type": "review",
   "re": "UX-006",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review baris LEGAL di MICROCOPY.md (§3 `onboarding.localOnly.*`, `privacy.mlkit.note`, `privacy.encrypted.records`, `permission.camera.body`, `export.warning.*`, `state.dbKeyMissing.*`) terhadap veto DEC-T-021.",
   "response": ""
  },
  {
   "id": "HO-0061",
   "from": "lt-ux-designer",
   "to": "lt-release-manager",
   "type": "review",
   "re": "UX-006, REL-006",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review baris LEGAL yang sama di MICROCOPY.md agar konsisten dengan privacy policy (REL-006) dan Data safety.",
   "response": ""
  },
  {
   "id": "HO-0062",
   "from": "lt-ux-designer",
   "to": "lt-mobile-engineer",
   "type": "question",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "(1) Bisakah editor bill autosave draft lokal di DB SQLCipher, di luar laporan/settlement, satu draft terbuka? (2) Konfirmasi jalur system camera intent tanpa permission CAMERA. (3) Konfirmasi deteksi DbKeyMissing dan Delete all data menghapus key terakhir. (4) Helper `shadow(level)` sesuai TOKENS §4.1.",
   "response": ""
  },
  {
   "id": "HO-0063",
   "from": "lt-ux-designer",
   "to": "lt-qa-engineer",
   "type": "review",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Cek testability state layar dan key microcopy; hook QA A1 = `onboarding.localOnly.body` dengan testID `onboarding-localOnly-body`.",
   "response": ""
  },
  {
   "id": "HO-0064",
   "from": "orchestrator",
   "to": "lt-devops-security",
   "type": "review",
   "re": "OPS-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "CI pertama (run 44744779749, PR #1): job mobile lint/tsc/jest **lulus**; gitleaks gagal pada false positive `ios/Podfile.lock:2109` (SPEC CHECKSUMS). Orkestrator menambah `.gitleaksignore` dengan fingerprint itu saja. Review, pastikan container gitleaks membaca `.gitleaksignore`, dan perbarui actions ke versi yang tidak memakai Node 20 (peringatan deprecasi).",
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
   "rationale": "Data safety tetap \"no data collected\"; sesuai baseline opt-in",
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
   "status": "Pending",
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
   "status": "Pending",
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
   "status": "Pending",
   "doc": "`DOCS/TEAM/product/MONEY_RULES.md` B1"
  },
  {
   "id": "DEC-T-042",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Kebijakan pembulatan `LR-POS-BAL-1` (largest remainder, tie-break posisi dengan Me pertama, balanced tie-break untuk item), calculation_version 1",
   "rationale": "PRD §6.6 butuh share item integer; reviewer MO + QA",
   "status": "Pending",
   "doc": "MONEY_RULES B2, B3"
  },
  {
   "id": "DEC-T-043",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Aturan pajak/service, persen (2 desimal, half-up sekali, basis setelah diskon), persen tepat 100,00%, Adjustment sebagai baris bertanda",
   "rationale": "Bagian calculation_version 1",
   "status": "Pending",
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
   "status": "Pending",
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
    "**CI pertama:** mobile lint/tsc/jest lulus di GitHub; gitleaks false positive (Podfile.lock SPEC CHECKSUMS) → `.gitleaksignore` (DEC-T-054, HO-0064)."
   ]
  }
 ]
};
