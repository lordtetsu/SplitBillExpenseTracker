# Task Board

**Fase aktif:** F0 Align · **Gate berikutnya:** G0 (PM) — menunggu HUM-005
**Jalur v1.0 (usulan PM, menunggu HUM-005):** F0 → F1 → F2 → F3 → F5 → F6 → F7. F4 Cloud & social dipindah ke v1.3/v1.4 (lihat [RELEASE_PLAN](product/RELEASE_PLAN.md)).
**Writer:** orkestrator `/lordtetsu-team` saja. Status: `Todo` · `In progress` · `Blocked` · `Review` · `Done`.
Format kolom tetap (dibaca oleh `dashboard/build.mjs`): `| ID | Task | Owner | Depends | Status | Evidence |`.

## Owner gates

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| HUM-001 | Pilih akun Play Console: organisasi lordtetsu (D-U-N-S) atau personal (closed test 12 tester / 14 hari) | owner | REL-001 | Todo | |
| HUM-002 | Daftar Google Play Console + bayar USD 25 sekali | owner | HUM-001 | Todo | |
| HUM-003 | Buat repo GitHub privat dan push (langkah di HO-0001) | owner | OPS-001 | Todo | |
| HUM-004 | Project Google Cloud/Firebase — tidak dibutuhkan v1.0, ditunda ke v1.3 | owner | OPS-003 | Todo | |
| HUM-005 | Setujui release train & perubahan PD-09 (RELEASE_PLAN §1–§4) | owner | PM-001 | Todo | |
| HUM-006 | Review native string kritis Bahasa Indonesia | owner | UX-006, MO-005 | Todo | |
| HUM-007 | Rekrut ≥12 closed tester selama 14 hari (bila akun personal) | owner | REL-005 | Todo | |
| HUM-008 | Setujui rollout produksi v1.0 | owner | REL-005, QA-005 | Todo | |

## F0 — Align

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| PM-001 | Release train + scope MVP v1.0 | lt-product-manager | — | Review | `DOCS/TEAM/product/RELEASE_PLAN.md`; menunggu HUM-005, review MO (HO-0012) & DevOps (HO-0013) |
| PM-002 | Traceability matrix PRD → task → acceptance | lt-product-manager | PM-001 | Todo | |
| PM-003 | User stories v1.0 Given/When/Then | lt-product-manager | PM-001 | Review | `DOCS/TEAM/product/stories/v1.0_stories.md` (22 stories, 6 epic); review QA (HO-0014) |
| QA-001 | Test strategy + device/locale matrix | lt-qa-engineer | PM-001 | Todo | |
| AN-001 | KPI v1.0 dari Play Console (tanpa SDK analytics) | lt-analytics-support | PM-001 | Todo | |

## F1 — Foundation & spikes

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| UX-001 | Design tokens RN dari Ledger Flow | lt-ux-designer | — | Done | `DESIGN/specs/TOKENS.md` (kontras WCAG dihitung) |
| UX-002 | Flow + screen spec v1.0 (epic ONB, EXP, SPL, SET, RCP, DAT) | lt-ux-designer | PM-003 | Todo | |
| UX-003 | Inventaris komponen | lt-ux-designer | UX-001 | Review | `DESIGN/specs/COMPONENTS.md` v0.1 (31 komponen) |
| UX-006 | Microcopy v1.0 en/id (disclosure lokal, OCR draft, empty/error) | lt-ux-designer | UX-002 | Todo | |
| OPS-001 | `.gitignore`, CI PR, Dependabot | lt-devops-security | — | Review | `.github/workflows/ci.yml`, `.github/dependabot.yml`; YAML valid; CI belum jalan (HUM-003) |
| OPS-002 | Threat model scope lokal (bersama BE) | lt-devops-security | PM-001 | Todo | |
| MO-002 | Toolchain baseline, API level, build variants | lt-mobile-engineer | — | Done | `MOBILE/decisions/ADR-MO-001-…`, `MOBILE/DEVELOPMENT.md`; lint 0 error, tsc OK, jest 1/1, assembleDebug OK (diverifikasi ulang orkestrator) |
| MO-002a | Bereskan warning lint `no-unstable-nested-components` | lt-mobile-engineer | MO-004 | Todo | |
| MO-003 | ADR arsitektur mobile | lt-mobile-engineer | PM-001 | Todo | |
| MO-010 | Spike persistence terenkripsi (SQLCipher + Keystore) | lt-mobile-engineer | MO-003 | Todo | |
| MO-030 | Spike receipt/OCR (ML Kit, Photo Picker, PdfRenderer, share-in) | lt-mobile-engineer | MO-003 | Todo | |
| MO-012 | Money & currency domain | lt-mobile-engineer | MO-003, PM-003 | Todo | |
| QA-002 | Golden vectors + property-based invariant suite | lt-qa-engineer | PM-003, MO-012 | Todo | |
| REL-001 | Package `com.lordtetsu.*`, versioning, signing, track plan | lt-release-manager | PM-001 | Todo | |
| REL-002 | Privacy policy + hosting gratis (Pages privat berbayar) | lt-release-manager | OPS-001 | Todo | |

## F2 — Local-first core

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| MO-011 | Domain model & repositories (ID siap-sync, revisi, tombstone) | lt-mobile-engineer | MO-010 | Todo | |
| BE-006 | Review model data lokal untuk kompatibilitas sync v1.3 | lt-backend-engineer | MO-011 | Todo | |
| MO-004 | Design system & navigasi layar v1.0 | lt-mobile-engineer | UX-001, UX-002 | Todo | |
| UX-004 | Mockup light mode 5 layar v1.0 | lt-ux-designer | UX-001 | Todo | |
| UX-005 | Design review implementasi tema | lt-ux-designer | MO-004 | Todo | |
| MO-005 | i18n/a11y foundation en + id, pseudo-RTL | lt-mobile-engineer | MO-004 | Todo | |
| MO-013 | Guest onboarding & preferences | lt-mobile-engineer | MO-005, MO-010 | Todo | |
| MO-014 | Expense/income + dashboard + laporan | lt-mobile-engineer | MO-011, MO-012, MO-013 | Todo | |
| MO-015 | Bill split manual (semua metode FR-023) | lt-mobile-engineer | MO-012, MO-014 | Todo | |
| MO-016 | Settlement ledger (reversal, OVERPAID) | lt-mobile-engineer | MO-015 | Todo | |
| MO-040 | Verifikasi domain & persistence | lt-mobile-engineer | MO-014, MO-015, MO-016, QA-002 | Todo | |
| QA-003 | Acceptance G2 (offline, force-close) | lt-qa-engineer | MO-040 | Todo | |

## F3 — Bill & receipt

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| MO-031 | Receipt review flow + hapus lampiran saja | lt-mobile-engineer | MO-030, MO-015 | Todo | |
| MO-017 | Export CSV + JSON, share ringkasan bill | lt-mobile-engineer | MO-014, MO-016 | Todo | |
| MO-037 | Settings & lifecycle data lokal, exclude Auto Backup | lt-mobile-engineer | MO-013, OPS-005 | Todo | |
| OPS-005 | Review privasi & trafik jaringan v1.0 → jawaban Data safety | lt-devops-security | MO-010, MO-030, OPS-002 | Todo | |
| QA-004 | Set struk uji sendiri + acceptance G3 | lt-qa-engineer | MO-031, MO-017 | Todo | |
| BE-032 | Spike sumber FX untuk v1.1 | lt-backend-engineer | BE-002 | Todo | |

## F5 — Hardening

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| UX-007 | Review aksesibilitas + kesiapan RTL build v1.0 | lt-ux-designer | MO-031, MO-017 | Todo | |
| MO-041 | Verifikasi platform & UX di matriks QA | lt-mobile-engineer | MO-031, MO-037 | Todo | |
| MO-042 | Release review privasi/keamanan scope lokal | lt-mobile-engineer | OPS-005, MO-041 | Todo | |
| OPS-004 | Pipeline rilis: AAB bertanda tangan, versionCode, upload ke Play internal | lt-devops-security | OPS-001, REL-001, HUM-003 | Todo | |
| PM-004 | Input copy listing en/id + negara | lt-product-manager | HUM-005 | Todo | |
| QA-005 | Regression RC + pre-launch report → verdict G5 | lt-qa-engineer | MO-041, MO-042, UX-007 | Todo | |

## F6 — Store release

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| REL-003 | App content Play: Data safety, IARC, 13+, deklarasi fitur finansial, privacy URL | lt-release-manager | OPS-005, REL-002, HUM-002 | Todo | |
| REL-004 | Store listing en/id: screenshot, feature graphic | lt-release-manager | PM-004, QA-005 | Todo | |
| REL-005 | Internal → closed → produksi, staged rollout, rollback | lt-release-manager | OPS-004, REL-003, HUM-002 | Todo | |
| MO-043 | Release build siap store | lt-mobile-engineer | QA-005, OPS-004 | Todo | |
| AN-002 | Monitoring peluncuran & support (vitals, email, FAQ) | lt-analytics-support | AN-001, REL-005 | Todo | |

## Ditunda (bukan jalur v1.0)

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| BE-002 | ADR stack backend free-tier (konsumen pertama: proxy FX v1.1) | lt-backend-engineer | PM-001 | Todo | |
| OPS-003 | Bootstrap infra free-tier + COST.md (v1.1+) | lt-devops-security | BE-002 | Todo | |
