# Team Decision Log (append-only)

Keputusan yang diambil tim agent. Register keputusan produk lama (`DEC-*`) ada di [DELIVERY_ROADMAP_AND_DECISIONS.md](../DELIVERY_ROADMAP_AND_DECISIONS.md) dan tetap berlaku.
Status: `Accepted` · `Pending` (menunggu review/owner).

| ID | Tanggal | Agent | Kelas | Keputusan | Alternatif & alasan | Status | ADR / dokumen |
|---|---|---|---|---|---|---|---|
| DEC-T-000 | 2026-11-20 | owner | one-way | Bentuk tim 8 agent AI lordtetsu; infrastruktur free-tier first | — | Accepted | [README](README.md) |
| DEC-T-001 | 2026-11-20 | lt-devops-security | two-way | Secret scan pakai image Docker gitleaks v8.21.2, bukan gitleaks-action | Tidak butuh lisensi bila repo milik organisasi; tag di-bump manual | Accepted | `.github/workflows/ci.yml` |
| DEC-T-002 | 2026-11-20 | lt-devops-security | two-way | Gating job per area via `dorny/paths-filter`; gitleaks selalu jalan | Backend job nanti menempel ke output `backend` | Accepted | `.github/workflows/ci.yml` |
| DEC-T-003 | 2026-11-20 | lt-devops-security | two-way | Dependabot tidak menaikkan minor/major `react-native` & `@react-native/*` | Upgrade RN 0.x butuh upgrade helper + perubahan native | Accepted | `.github/dependabot.yml` |
| DEC-T-004 | 2026-11-20 | lt-devops-security | two-way | Config Firebase di-gitignore, diinjeksi dari secret `GOOGLE_SERVICES_JSON_BASE64` | Konfigurasi provider tidak masuk repo | Accepted | `INFRA/README.md` |
| DEC-T-005 | 2026-11-20 | lt-mobile-engineer | two-way | Toolchain template RN 0.88.1 dipertahankan; JDK 17 + Node 22 (`.nvmrc`) | Menghindari divergensi dari template | Accepted | `MOBILE/decisions/ADR-MO-001-toolchain-and-android-baseline.md` |
| DEC-T-006 | 2026-11-20 | lt-mobile-engineer | one-way | targetSdk 36 / compileSdk 37 / minSdk 24; DEC-PLAT-01 dibaca dua tingkat (Supported API 36–37, Installable 24+) | minSdk 36 menutup sebagian besar device dan bertentangan dengan DEC-GLOBAL-01; reviewer PM (R9) | Accepted | ADR-MO-001 §3 |
| DEC-T-007 | 2026-11-20 | lt-mobile-engineer | two-way | Build variant hanya debug + release; flavor staging baru di F4 bila perlu | Belum ada backend | Accepted | ADR-MO-001 §4 |
| DEC-T-008 | 2026-11-20 | lt-ux-designer | two-way | Palet gelap = config Tailwind apa adanya; palet terang diturunkan (mockup "light" ternyata render gelap) | Semua nilai turunan lolos AA | Accepted | `DESIGN/specs/TOKENS.md` §0, §1.2 |
| DEC-T-009 | 2026-11-20 | lt-ux-designer | two-way | Tombol utama pakai `primary`/`onPrimary` | Putih di #0D9488 hanya 3,74:1 (gagal AA) | Accepted | TOKENS.md §5 |
| DEC-T-010 | 2026-11-20 | lt-ux-designer | two-way | Radius berbasis peran (2/4/8/12/full) sesuai mockup yang dirender | Front-matter DESIGN.md dan config HTML bertentangan | Accepted | TOKENS.md §3 |
| DEC-T-011 | 2026-11-20 | lt-ux-designer | two-way | Kartu light mode pakai hairline 1px `outlineVariant`; dark tetap tonal | Putih di #F8FAFC kurang terpisah | Accepted | TOKENS.md §4.1 |
| DEC-T-012 | 2026-11-20 | lt-ux-designer | two-way | Locale non-Latin pakai Noto Arabic/Devanagari (OFL) dan font sistem CJK | Font brand hanya Latin; tambah ~0,5–1 MB APK | Accepted | TOKENS.md §2.3 |
| DEC-T-013 | 2026-11-20 | lt-product-manager | one-way + owner gate | Release train v1.0 Local Ledger (Android, guest, offline) → v1.1 → v1.2 → v1.3 → v1.4 → v1.5.x; tidak ada scope yang dibuang | PD-09 tidak realistis dari scaffold; reviewer MO (HO-0012), DevOps (HO-0013), owner (HUM-005) | Pending | `DOCS/TEAM/product/RELEASE_PLAN.md` |
| DEC-T-014 | 2026-11-20 | lt-product-manager | one-way | Aturan produk v1.0 R1–R9 ("Me" peserta default, satu pembayar, laporan hanya porsi sendiri, ledger append-only + reversal + OVERPAID, revisi saat edit, mata uang asing pending, OCR = draft, disclosure lokal, kebijakan OS = matriks QA) | Mengikuti baseline agar v1.3/v1.4 tak perlu remodel; reviewer MO (HO-0012) | Pending | RELEASE_PLAN §3 |
| DEC-T-015 | 2026-11-20 | lt-product-manager | two-way | v1.0 tanpa SDK crash/analytics pihak ketiga; cukup Play Android vitals | Data safety tetap "no data collected"; sesuai baseline opt-in | Accepted | RELEASE_PLAN §6 |
| DEC-T-016 | 2026-11-20 | lt-product-manager | two-way | Urutan cut-line v1.0: PDF intake → preprocessing OCR → metode split hybrid; money engine, ledger, durability, export, disclosure tidak pernah dipotong | Melindungi kebenaran finansial | Accepted | RELEASE_PLAN §4 |
| DEC-T-017 | 2026-11-20 | lt-product-manager | two-way | Konektor Gmail ke v1.5.b; restricted scope butuh security assessment berbayar → keputusan biaya owner | Biaya + risiko | Accepted | RELEASE_PLAN §4 |
| DEC-T-018 | 2026-11-20 | orkestrator | two-way | Rapikan ID bentrok: microcopy PM → UX-006, review a11y → UX-007; OPS-004 = pipeline rilis (gabungan usulan DevOps & PM), OPS-005 = review privasi v1.0 | Dua agent memakai ID sama di siklus paralel | Accepted | [TASK_BOARD](TASK_BOARD.md) |
