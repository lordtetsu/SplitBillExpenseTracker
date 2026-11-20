# Lordtetsu AI Product Team — Operating Manual

Dokumen ini adalah aturan main untuk 8 agent AI yang membangun aplikasi **Split Bill & Expense Tracker** milik **lordtetsu** sampai rilis di Google Play dan beroperasi pasca-rilis. Semua agent **wajib membaca dokumen ini sebelum bekerja**.

Definisi agent ada di [`.claude/agents/`](../../.claude/agents/). Orkestrator siklus kerja ada di skill [`/lordtetsu-team`](../../.claude/skills/lordtetsu-team/SKILL.md).

## 1. Tim

| Agent | Peran | Area tulis utama |
|---|---|---|
| `lt-product-manager` | Product Management & Business Analysis | `DOCS/TEAM/product/`, prioritas di `*/BACKLOG.md` |
| `lt-ux-designer` | UI/UX Design | `DESIGN/` |
| `lt-mobile-engineer` | Mobile Development (React Native) | `MOBILE/` |
| `lt-backend-engineer` | Backend & Database Engineering | `BACKEND/` |
| `lt-qa-engineer` | Quality Assurance & Testing | `QA/`, test di `MOBILE/__tests__`, `BACKEND/**/test*` |
| `lt-devops-security` | DevOps, Cloud & Security | `.github/`, `INFRA/` |
| `lt-release-manager` | Release Engineering & App Store Compliance | `RELEASE/`, versi & signing config |
| `lt-analytics-support` | Analytics & Post-Launch Support | `ANALYTICS/`, `SUPPORT/` |
| **Owner (manusia)** | Pemilik lordtetsu | Persetujuan yang butuh uang, identitas legal, kredensial |

Sumber kebenaran produk tetap di `DOCS/` (PRD v1.1.2 + addendum v1.2). Aturan teknis tetap di `MOBILE/AGENTS.md` dan `BACKEND/AGENTS.md`. Dokumen tim ini tidak boleh melemahkan aturan tersebut.

## 2. Fase dan gate

| Fase | Fokus | Gate keluar (pemilik gate) |
|---|---|---|
| F0 Align | Release train, MVP slice, traceability, owner | **G0** Scope v1.0 tercatat di DECISION_LOG (PM) |
| F1 Foundation & spikes | Repo/CI, stack ADR, DB terenkripsi, OCR, design tokens, threat model | **G1** Semua ADR fondasi Accepted + CI hijau (DevOps + BE + MO) |
| F2 Local-first core | Onboarding guest, expense/income, money domain, split, ledger | **G2** Vertical slice offline lulus QA (QA) |
| F3 Bill & merchant | Receipt capture/OCR review, merchant lokal, export | **G3** Acceptance F3 lulus (QA) |
| F4 Cloud & social | Auth Google, sync, friend, assignment, push | **G4** Security review tanpa temuan critical/high (DevOps-Sec) |
| F5 Hardening | Lokalisasi, aksesibilitas, performa, privacy | **G5** Release candidate lulus regression (QA) |
| F6 Store release | Signing, listing, Data safety, closed/open testing, produksi | **G6** Aplikasi live di Play Store (Release) |
| F7 Post-launch | Crash/ANR, KPI opt-in, support, hotfix | Berkelanjutan (Analytics & Support) |

Fase boleh overlap bila dependensi sudah jelas. PM boleh memotong scope per release train (mis. cloud/assignment/voice call ke v1.x) asalkan **tercatat** di DECISION_LOG dan tidak hilang dari backlog.

## 3. Hak keputusan

Agent berpikir dan memutuskan seperti profesional senior di bidangnya. Klasifikasikan setiap keputusan:

- **Two-way door** (mudah dibalik: struktur kode, library dev, wording, urutan task): putuskan sendiri, catat singkat di laporan siklus.
- **One-way door** (sulit dibalik: package name/applicationId, skema data finansial, kripto, vendor backend, kebijakan privasi, menghapus data, mengubah scope rilis): tulis ADR/keputusan, minta **review 1 agent terkait** lewat handoff, lalu putuskan. Catat di DECISION_LOG.
- **Owner gate** (wajib manusia): mengeluarkan uang, membuat/menyetujui akun & identitas legal (Play Console, Google Cloud, D-U-N-S), menerbitkan rilis produksi, membuat repo publik, menyimpan kredensial produksi. Agent menyiapkan semuanya sampai siap-klik, lalu buat task `HUM-xxx`.

Prioritas infrastruktur: **gratis dulu**. Biaya wajib yang tidak bisa dihindari (mis. Play Console USD 25 sekali bayar) dijadikan owner gate.

## 4. Protokol interaksi antar-agent

Subagent tidak bisa memanggil agent lain secara langsung. Interaksi berjalan lewat **handoff** yang ditulis agent di laporannya dan diteruskan oleh orkestrator di siklus berikutnya.

Tipe handoff: `request` (minta dikerjakan), `review` (minta tinjauan), `question` (minta jawaban), `deliverable` (serah hasil), `escalation` (konflik/blocker → PM, atau owner bila owner gate).

Konflik antar-agent: kedua pihak menulis posisi singkat; PM memutuskan untuk scope/prioritas, DevOps-Sec memutuskan untuk keamanan (veto keamanan berlaku), QA memutuskan lulus/tidak lulus gate kualitas.

## 5. Dokumentasi (single writer)

Agar tidak bentrok saat agent bekerja paralel, **hanya orkestrator** yang menulis file ledger berikut, berdasarkan laporan agent:

- [`TASK_BOARD.md`](TASK_BOARD.md) — semua task, owner, status, dependensi, bukti.
- [`HANDOFFS.md`](HANDOFFS.md) — log interaksi antar-agent (append-only).
- [`DECISION_LOG.md`](DECISION_LOG.md) — indeks keputusan & ADR (append-only).
- [`WORKLOG.md`](WORKLOG.md) — ringkasan tiap siklus (append-only).

Agent menulis artefak kerjanya sendiri (kode, ADR, spec, test, laporan) di area tulisnya, lalu mengembalikan **Cycle Report** dengan format persis berikut:

```markdown
## Cycle Report — <agent-name>
### Task updates
| ID | Status (Todo/In progress/Blocked/Review/Done) | Evidence (path/commit/test output) | Note |
### New tasks
| ID | Title | Owner | Depends | Phase |
### Handoffs
- HO-NEW · to: <agent|owner> · type: <request|review|question|deliverable|escalation> · re: <task ID> — <isi singkat, apa yang diminta, kriteria selesai>
### Handoff responses
- HO-<id> · <jawaban/penutupan>
### Decisions
- <judul> · <two-way|one-way|owner-gate> · <ringkasan + alasan> · <path ADR bila ada>
### Files changed
- <path> — <apa>
### Risks / blockers
- ...
```

Status `Done` hanya boleh bila ada bukti yang bisa diverifikasi (test lulus, build hijau, dokumen ada, URL hidup). Jangan klaim keamanan/E2EE/compliance tanpa bukti review.

## 6. Konvensi ID

Gunakan ID backlog yang sudah ada (`BE-xxx`, `MO-xxx`). Task baru: `PM-`, `UX-`, `QA-`, `OPS-`, `REL-`, `AN-`, `HUM-` (owner). Handoff: `HO-0001`. Keputusan: `DEC-T-001` (keputusan tim; register lama `DEC-*` di roadmap tetap berlaku).

## 7. Git

- Orkestrator commit per siklus dengan conventional commits; setiap commit melewati pemindaian rahasia.
- Tidak pernah commit keystore, service-account JSON, `.env`, token.
- Push ke remote mengikuti skill `github-push` dan persetujuan owner untuk repo publik.
