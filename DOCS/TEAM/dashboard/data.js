window.LT_DATA = {
 "generatedAt": "2026-11-20T13:06:28.930Z",
 "meta": {
  "phase": "F0 Align",
  "nextGate": "G0 (PM) — menunggu HUM-005",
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
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": false
  },
  {
   "id": "HUM-002",
   "title": "Daftar Google Play Console + bayar USD 25 sekali",
   "owner": "owner",
   "depends": [
    "HUM-001"
   ],
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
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
   "status": "Todo",
   "evidence": "",
   "section": "Owner gates",
   "ready": true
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
   "title": "Rekrut ≥12 closed tester selama 14 hari (bila akun personal)",
   "owner": "owner",
   "depends": [
    "REL-005"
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
   "id": "PM-001",
   "title": "Release train + scope MVP v1.0",
   "owner": "lt-product-manager",
   "depends": [],
   "status": "Review",
   "evidence": "`DOCS/TEAM/product/RELEASE_PLAN.md`; menunggu HUM-005, review MO (HO-0012) & DevOps (HO-0013)",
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
   "status": "Todo",
   "evidence": "",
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
   "evidence": "`DOCS/TEAM/product/stories/v1.0_stories.md` (22 stories, 6 epic); review QA (HO-0014)",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
   "section": "F0 — Align",
   "ready": false
  },
  {
   "id": "UX-001",
   "title": "Design tokens RN dari Ledger Flow",
   "owner": "lt-ux-designer",
   "depends": [],
   "status": "Done",
   "evidence": "`DESIGN/specs/TOKENS.md` (kontras WCAG dihitung)",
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
   "status": "Todo",
   "evidence": "",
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
   "evidence": "`DESIGN/specs/COMPONENTS.md` v0.1 (31 komponen)",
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
   "status": "Todo",
   "evidence": "",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "OPS-001",
   "title": "`.gitignore`, CI PR, Dependabot",
   "owner": "lt-devops-security",
   "depends": [],
   "status": "Review",
   "evidence": "`.github/workflows/ci.yml`, `.github/dependabot.yml`; YAML valid; CI belum jalan (HUM-003)",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
   "section": "F1 — Foundation & spikes",
   "ready": false
  },
  {
   "id": "REL-001",
   "title": "Package `com.lordtetsu.*`, versioning, signing, track plan",
   "owner": "lt-release-manager",
   "depends": [
    "PM-001"
   ],
   "status": "Todo",
   "evidence": "",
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
   "status": "Todo",
   "evidence": "",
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
   "id": "OPS-004",
   "title": "Pipeline rilis: AAB bertanda tangan, versionCode, upload ke Play internal",
   "owner": "lt-devops-security",
   "depends": [
    "OPS-001",
    "REL-001",
    "HUM-003"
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
   "status": "Todo",
   "evidence": "",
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
   "status": "open",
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
   "status": "open",
   "ask": "CI wajib JDK 17 dan Node dari `MOBILE/.nvmrc` (22); `npm ci`, lint, tsc, jest; Android job opsional `./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a` (SDK 37, build-tools 37.0.0, NDK 27.1). Selesai bila CI hijau dengan versi ini.",
   "response": ""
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
   "status": "open",
   "ask": "Baseline: applicationId/namespace `com.splitbillexpensetracker`, versionCode 1 / versionName 1.0, release masih ditandatangani debug keystore (blocker upload). targetSdk 36 memenuhi syarat Play sejak 2026-08-31; antisipasi API 37 ~Agustus 2027.",
   "response": ""
  },
  {
   "id": "HO-0007",
   "from": "lt-mobile-engineer",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Matriks device: Supported Android 16 & 17 (API 36–37) + satu smoke run di emulator API 24.",
   "response": ""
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
   "status": "open",
   "ask": "Konfirmasi (a) `boxShadow` new-arch RN 0.88 jalan di minSdk 24, atau pakai fallback elevation; (b) apakah `lineHeight` ikut fontScale; (c) ikon: subset font Material Symbols atau SVG.",
   "response": ""
  },
  {
   "id": "HO-0010",
   "from": "lt-ux-designer",
   "to": "lt-product-manager",
   "type": "question",
   "re": "UX-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Apakah override tema Terang/Gelap/Sistem di dalam app masuk scope v1.0? Bila tidak, Mobile hanya mengikuti sistem.",
   "response": ""
  },
  {
   "id": "HO-0011",
   "from": "lt-product-manager",
   "to": "owner",
   "type": "escalation",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "PD-09 (semua scope sebelum 31 Des 2026) tidak realistis dari scaffold, ditambah closed test Play 14 hari untuk akun personal. Setujui release train di RELEASE_PLAN §1–§4 (HUM-005) atau tentukan scope v1.0 lain. G0 bergantung pada ini.",
   "response": ""
  },
  {
   "id": "HO-0012",
   "from": "lt-product-manager",
   "to": "lt-mobile-engineer",
   "type": "review",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review kelayakan scope v1.0 (§4), aturan R1–R9 (§3), urutan cut-line, dan klaim SQLCipher + ML Kit + PdfRenderer + Photo Picker cocok di RN 0.88. Beri setuju/tidak per item + estimasi kasar per task MO v1.0.",
   "response": ""
  },
  {
   "id": "HO-0013",
   "from": "lt-product-manager",
   "to": "lt-devops-security",
   "type": "review",
   "re": "PM-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review privasi §6 dan R8: target Data safety \"no data collected\", apa yang ML Kit kirim ke Google, exclude Auto Backup untuk DB terenkripsi, proteksi lampiran at-rest, tanpa crash SDK di v1.0. Konfirmasi/koreksi per baris; veto bila perlu.",
   "response": ""
  },
  {
   "id": "HO-0014",
   "from": "lt-product-manager",
   "to": "lt-qa-engineer",
   "type": "deliverable",
   "re": "QA-001, PM-003",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Review testability `stories/v1.0_stories.md` dan konfirmasi matriks QA Android (dua major terbaru + device minSdk 24 + device RAM rendah).",
   "response": ""
  },
  {
   "id": "HO-0015",
   "from": "lt-product-manager",
   "to": "lt-analytics-support",
   "type": "deliverable",
   "re": "AN-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "v1.0 tanpa SDK analytics/crash. KPI dari Play Console (vitals, install, rating) + bukti test. Taksonomi event opt-in ditargetkan v1.3+.",
   "response": ""
  },
  {
   "id": "HO-0016",
   "from": "lt-product-manager",
   "to": "lt-ux-designer",
   "type": "request",
   "re": "UX-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Batasi UX-002 ke stories v1.0 (ONB, EXP, SPL, SET, RCP, DAT) dan tambah microcopy (UX-006). Selesai bila tiap story v1.0 punya referensi flow/screen spec.",
   "response": ""
  },
  {
   "id": "HO-0017",
   "from": "lt-product-manager",
   "to": "lt-release-manager",
   "type": "request",
   "re": "REL-001, REL-002, HUM-001",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Jenis akun Play menentukan wajib-tidaknya closed test 14 hari/12 tester; siapkan HUM-001 lebih awal. GitHub Pages untuk repo privat berbayar — usulkan hosting privacy policy gratis. Selesai bila REL-001 memuat track plan untuk kedua jenis akun.",
   "response": ""
  },
  {
   "id": "HO-0018",
   "from": "lt-product-manager",
   "to": "lt-backend-engineer",
   "type": "request",
   "re": "BE-002",
   "date": "2026-11-20",
   "status": "open",
   "ask": "Backend bukan jalur kritis v1.0. BE-002 tetap free-tier dan valid sampai v1.3; konsumen pertama proxy FX v1.1 (BE-032). Ko-author threat model lokal (OPS-002) dan ambil BE-006.",
   "response": ""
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
   "status": "Pending",
   "doc": "`DOCS/TEAM/product/RELEASE_PLAN.md`"
  },
  {
   "id": "DEC-T-014",
   "date": "2026-11-20",
   "agent": "lt-product-manager",
   "klass": "one-way",
   "decision": "Aturan produk v1.0 R1–R9 (\"Me\" peserta default, satu pembayar, laporan hanya porsi sendiri, ledger append-only + reversal + OVERPAID, revisi saat edit, mata uang asing pending, OCR = draft, disclosure lokal, kebijakan OS = matriks QA)",
   "rationale": "Mengikuti baseline agar v1.3/v1.4 tak perlu remodel; reviewer MO (HO-0012)",
   "status": "Pending",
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
  }
 ]
};
