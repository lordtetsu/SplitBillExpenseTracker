# Task Board

**Fase aktif:** F1 Foundation · **Gate berikutnya:** G1 (DevOps + BE + MO)
**Jalur v1.0 (disetujui owner, HUM-005):** F0 → F1 → F2 → F3 → F5 → F6 → F7. F4 Cloud & social dipindah ke v1.3/v1.4 (lihat [RELEASE_PLAN](product/RELEASE_PLAN.md)).
**Writer:** orkestrator `/lordtetsu-team` saja. Status: `Todo` · `In progress` · `Blocked` · `Review` · `Done`.
Format kolom tetap (dibaca oleh `dashboard/build.mjs`): `| ID | Task | Owner | Depends | Status | Evidence |`.

## Owner gates

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| HUM-001 | Pilih akun Play Console: organisasi lordtetsu (D-U-N-S) atau personal (closed test 12 tester / 14 hari) | owner | REL-001 | Done | Owner 2026-11-20: **akun personal** (lordtetsu belum berbadan hukum) — DEC-T-020 |
| HUM-002 | Daftar Google Play Console **personal** + verifikasi identitas + bayar USD 25 sekali — mulai minggu ini (verifikasi ~1–2 minggu), langkah di `RELEASE/TRACKS.md` §2 | owner | HUM-001 | In progress | Owner 2026-11-20: akun personal terdaftar, verifikasi identitas masih diproses; belum ada upload AAB |
| HUM-003 | Buat repo GitHub privat dan push (langkah di HO-0001) | owner | OPS-001 | Done | Repo privat `lordtetsu/SplitBillExpenseTracker`; `team/v1.0` di-push; draft PR #1 memicu CI pertama |
| HUM-004 | Project Google Cloud/Firebase — tidak dibutuhkan v1.0, ditunda ke v1.3 | owner | OPS-003 | Todo | |
| HUM-005 | Setujui release train & perubahan PD-09 (RELEASE_PLAN §1–§4) | owner | PM-001 | Done | Disetujui owner di chat 2026-11-20 |
| HUM-006 | Review native string kritis Bahasa Indonesia | owner | UX-006, MO-005 | Todo | |
| HUM-007 | Rekrut ≥12 (target 20) closed tester di Google Group, siap saat build G2 (`RELEASE/TRACKS.md` §3) | owner | HUM-002 | Todo |  |
| HUM-008 | Setujui rollout produksi v1.0 | owner | REL-005, QA-005 | Todo | |
| HUM-009 | Buat upload key dengan `RELEASE/scripts/gen-upload-key.sh`, set 4 secret `ANDROID_UPLOAD_*`, 2 backup offline | owner | HUM-003, MO-006 | Todo | |
| HUM-010 | Service account `play-uploader` (hanya rilis ke testing track) → secret `PLAY_SERVICE_ACCOUNT_JSON` | owner | HUM-002 | Todo | |
| HUM-011 | Buat repo publik `lordtetsu.github.io` di akun GitHub `lordtetsu` (nama org sudah dipakai akun Anda) dan aktifkan Pages | owner | — | Todo |  |
| HUM-012 | Sediakan HP fisik Android 16/17 kelas menengah, atau setujui Firebase Test Lab (Spark) | owner | QA-001 | Todo | |
| HUM-013 | Berikan nama legal, negara, dan email developer untuk privacy policy | owner | — | Todo | |
| HUM-014 | Buat Google Form feedback closed test + atur Google Group hanya owner yang bisa posting (`SUPPORT/CLOSED_TEST_PLAYBOOK.md` §1.1) | owner | HUM-002, HUM-007 | Todo | |
| HUM-015 | Akun Cloudflare gratis + MFA + API token terbatas (baru saat kerja FX v1.1) | owner | BE-002 | Todo | |

## F0 — Align

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| PM-001 | Release train + scope MVP v1.0 | lt-product-manager | — | Done | `RELEASE_PLAN.md` rev 2: akun personal, koreksi REVIEW-PM-001, ML Kit + disclosure, residual risk diterima, tanggal Mei–Jun 2027 |
| PM-002 | Traceability matrix PRD → task → acceptance | lt-product-manager | PM-001 | Review | `DOCS/TEAM/product/TRACEABILITY.md` |
| PM-003 | User stories v1.0 Given/When/Then | lt-product-manager | PM-001 | Review | `stories/v1.0_stories.md` rev 2 + `MONEY_RULES.md` (B1–B8); A1–A30, M1–M7 diterapkan; QA cek ulang (HO-0060) |
| QA-001 | Test strategy + device/locale matrix | lt-qa-engineer | PM-001 | Review | `QA/TEST_STRATEGY.md`; menunggu PM konfirmasi D5 (HO-0033) + MO hooks §9 (HO-0034) |
| AN-001 | KPI v1.0 dari Play Console (tanpa SDK analytics) | lt-analytics-support | PM-001 | Review | `ANALYTICS/KPI.md` (sumber V1–V8), `EVENT_TAXONOMY.md` (draft v1.3+); PM konfirmasi target (HO-0044) |

## F1 — Foundation & spikes

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| UX-001 | Design tokens RN dari Ledger Flow | lt-ux-designer | — | Done | `DESIGN/specs/TOKENS.md` v1.1 (aturan shadow, lineHeight, ikon dari HO-0009) |
| UX-002 | Flow + screen spec v1.0 (epic ONB, EXP, SPL, SET, RCP, DAT) | lt-ux-designer | PM-003 | Review | `DESIGN/specs/flows/` (6 epic) + `screens/` (16 layar); 20/20 story terpetakan |
| UX-003 | Inventaris komponen | lt-ux-designer | UX-001 | Review | `DESIGN/specs/COMPONENTS.md` v0.2 (38 komponen) |
| UX-006 | Microcopy v1.0 en/id (disclosure lokal, OCR draft, empty/error) | lt-ux-designer | UX-002 | Review | `DESIGN/specs/MICROCOPY.md` en/id; baris LEGAL menunggu DevOps + Release (HO-0062, HO-0063) |
| OPS-001 | `.gitignore`, CI PR, Dependabot | lt-devops-security | — | Review | CI run pertama 2026-11-20 (PR #1): mobile lint/tsc/jest lulus; gitleaks false positive Podfile.lock → `.gitleaksignore` (HO-0064); Android build hanya di push ke main |
| OPS-002 | Threat model scope lokal (bersama BE) | lt-devops-security | PM-001 | Review | `INFRA/security/THREAT_MODEL.md` (T1–T13); menunggu §7 BE (HO-0026) + PM terima residual risk |
| MO-002 | Toolchain baseline, API level, build variants | lt-mobile-engineer | — | Done | `MOBILE/decisions/ADR-MO-001-…`, `MOBILE/DEVELOPMENT.md`; lint 0 error, tsc OK, jest 1/1, assembleDebug OK (diverifikasi ulang orkestrator) |
| MO-002a | Bereskan warning lint `no-unstable-nested-components` | lt-mobile-engineer | MO-004 | Todo | |
| MO-003 | ADR arsitektur mobile | lt-mobile-engineer | PM-001 | Review | `MOBILE/decisions/ADR-MO-002-architecture.md`; keputusan state-architecture menunggu review BE (HO-0029) |
| MO-010 | Spike persistence terenkripsi (SQLCipher + Keystore) | lt-mobile-engineer | MO-003 | Todo | |
| MO-030 | Spike receipt/OCR (ML Kit, Photo Picker, PdfRenderer, share-in) | lt-mobile-engineer | MO-003 | Todo | |
| MO-012 | Money & currency domain | lt-mobile-engineer | MO-003, PM-003 | Todo | |
| QA-002 | Golden vectors + property-based invariant suite | lt-qa-engineer | PM-003, MO-012 | In progress | `QA/cases/money-split.md` — 24 golden vectors, GV-01..16 diverifikasi skrip BigInt independen |
| REL-001 | Package `com.lord.expenseTracker` (owner), versioning, signing, track plan | lt-release-manager | PM-001 | Review | `RELEASE/IDENTITY.md`, `SIGNING.md`, `TRACKS.md` (S1–S9 dicek 2026-11-20), `scripts/version-from-tag.sh` self-test OK; Done setelah MO-006 |
| REL-002 | Privacy policy + hosting gratis (Pages privat berbayar) | lt-release-manager | OPS-001 | In progress | `RELEASE/PRIVACY_HOSTING.md` — GitHub Pages di org gratis `lordtetsu` (HUM-011) |
| MO-006 | Rename applicationId/namespace ke `com.lord.expenseTracker` (keputusan owner, DEC-T-035), label "Split Bill", versi & signing release dari env (HO-0037, HO-0043) | lt-mobile-engineer | REL-001 | Todo | |
| OPS-006 | Workflow nightly: Jest 10k property runs + emulator Maestro (HO-0035) | lt-devops-security | OPS-001, QA-001 | Todo | |
| REL-006 | Privacy policy en/id di `RELEASE/site/` (deklarasi ML Kit, nama developer) | lt-release-manager | HUM-011, HUM-013 | Todo | |
| OPS-004 | Pipeline rilis: AAB bertanda tangan, versionCode, upload ke Play internal — harus siap untuk build closed test G2 (dipindah ke F1–F2) | lt-devops-security | OPS-001, REL-001, HUM-003 | Todo |  |
| QA-007 | Hitung ulang vectors sesuai MONEY_RULES (PF-01, GV-15/15b, tie-break, hybrid, adjustment, pajak) | lt-qa-engineer | PM-003 | Todo | |

## F2 — Local-first core

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| MO-011 | Domain model & repositories (ID siap-sync, revisi, tombstone) | lt-mobile-engineer | MO-010 | Todo | |
| BE-006 | Review model data lokal untuk kompatibilitas sync v1.3 | lt-backend-engineer | MO-011 | In progress | `BACKEND/decisions/REVIEW-ADR-MO-002.md` syarat C1–C7; cek kolom menunggu skema MO-010/011 |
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
| MO-003a | ESLint `no-restricted-imports` untuk aturan layer | lt-mobile-engineer | MO-011 | Todo | |
| QA-006 | Maestro P0 flow J1–J5 + dry run emulator API 36 & 24 | lt-qa-engineer | MO-004, MO-013, OPS-006 | Todo | |
| UX-008 | Hapus flag PENDING di spec UX-002 sesuai MONEY_RULES & keputusan PM | lt-ux-designer | PM-003 | Todo | |
| UX-009 | Design review onboarding & layar R8 hasil implementasi | lt-ux-designer | MO-013 | Todo | |

## F3 — Bill & receipt

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| MO-031 | Receipt review flow + hapus lampiran saja | lt-mobile-engineer | MO-030, MO-015 | Todo | |
| MO-017 | Export CSV + JSON, share ringkasan bill | lt-mobile-engineer | MO-014, MO-016 | Todo | |
| MO-037 | Settings & lifecycle data lokal, exclude Auto Backup | lt-mobile-engineer | MO-013, OPS-005 | Todo | |
| OPS-005 | Review privasi & trafik jaringan v1.0 → jawaban Data safety | lt-devops-security | MO-010, MO-030, OPS-002 | Todo | |
| QA-004 | Set struk uji sendiri + acceptance G3 | lt-qa-engineer | MO-031, MO-017 | Todo | |
| BE-032 | Spike sumber FX untuk v1.1 | lt-backend-engineer | BE-002 | Todo | |
| PM-005 | Tetapkan ambang akurasi OCR X (sementara 80%) untuk ST-RCP-03 | lt-product-manager | MO-030, QA-004 | Todo | |
| BE-034 | Kontrak OpenAPI proxy FX `GET /v1/fx/daily` | lt-backend-engineer | BE-002, BE-032 | Todo | |

## F5 — Hardening

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| UX-007 | Review aksesibilitas + kesiapan RTL build v1.0 | lt-ux-designer | MO-031, MO-017 | Todo | |
| MO-041 | Verifikasi platform & UX di matriks QA | lt-mobile-engineer | MO-031, MO-037 | Todo | |
| MO-042 | Release review privasi/keamanan scope lokal | lt-mobile-engineer | OPS-005, MO-041 | Todo | |
| PM-004 | Input copy listing en/id + negara | lt-product-manager | HUM-005 | Todo | |
| QA-005 | Regression RC + pre-launch report → verdict G5 | lt-qa-engineer | MO-041, MO-042, UX-007 | Todo | |

## F6 — Store release

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| REL-003 | App content Play: Data safety, IARC, 13+, deklarasi fitur finansial, privacy URL | lt-release-manager | OPS-005, REL-002, HUM-002 | Todo | |
| REL-004 | Store listing en/id: screenshot, feature graphic | lt-release-manager | PM-004, QA-005 | Todo | |
| REL-005 | Internal → closed → produksi, staged rollout, rollback | lt-release-manager | OPS-004, REL-003, HUM-002 | Todo | |
| MO-043 | Release build siap store | lt-mobile-engineer | QA-005, OPS-004 | Todo | |
| AN-002 | Monitoring peluncuran & support (vitals, email, FAQ) | lt-analytics-support | AN-001, REL-005 | In progress | `SUPPORT/CLOSED_TEST_PLAYBOOK.md`, `SUPPORT/FAQ.md` (draft) |
| AN-003 | Review mingguan `ANALYTICS/reports/<date>.md` (mulai closed test) | lt-analytics-support | REL-005 | Todo | |
| AN-004 | `SUPPORT/PLAYBOOK.md`, `REVIEW_REPLIES.md`, `INCIDENT_RUNBOOK.md` | lt-analytics-support | AN-001 | Todo | |

## Ditunda (bukan jalur v1.0)

| ID | Task | Owner | Depends | Status | Evidence |
|---|---|---|---|---|---|
| BE-002 | ADR stack backend free-tier (konsumen pertama: proxy FX v1.1) | lt-backend-engineer | PM-001 | Review | `BACKEND/decisions/ADR-BE-001-backend-stack.md` (Proposed: Cloudflare Workers + D1 + R2); review DevOps (HO-0048) + MO (HO-0049) |
| OPS-003 | Bootstrap infra free-tier + COST.md (v1.1+) | lt-devops-security | BE-002 | Todo | |
| BE-003 | Threat model delta v1.1/v1.3 (`BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`, digabung DevOps ke §7) | lt-backend-engineer | OPS-002 | In progress | |
