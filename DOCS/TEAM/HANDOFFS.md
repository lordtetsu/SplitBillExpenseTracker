# Handoffs (append-only)

Log interaksi antar-agent. Writer: orkestrator. Format entri (dibaca oleh `dashboard/build.mjs`):

```markdown
### HO-0001 · <from> → <to> · <type> · re: <task ID> · <YYYY-MM-DD> · open|closed
<permintaan + kriteria selesai>
**Response (<agent>, <date>):** <jawaban / hasil / link bukti>
```

---

### HO-0001 · lt-devops-security → owner · escalation · re: HUM-003 · 2026-11-20 · open
Buat repo GitHub **privat** dan push: (1) `gh auth status` / `gh auth login`; (2) `gh repo create SplitBillExpenseTracker --private --source . --remote origin --push`; (3) Settings → Actions → Workflow permissions = read; (4) aktifkan Dependabot alerts, security updates, secret scanning; (5) branch rule `main` wajib check "Secret scan (gitleaks)" dan "Mobile lint / typecheck / test". Selesai bila run CI pertama hijau.

### HO-0002 · lt-devops-security → lt-mobile-engineer · request · re: MO-002 · 2026-11-20 · closed
CI butuh perbaikan `App.tsx` (TS2769) dan `jest.config.js` (ESM @react-navigation) di-commit; bereskan warning lint RootNavigator.
**Response (orkestrator, 2026-11-20):** Perbaikan di-commit pada siklus 1 (diverifikasi: tsc OK, jest 1/1). Warning lint dilacak sebagai MO-002a.

### HO-0003 · lt-devops-security → owner · request · re: OPS-001 · 2026-11-20 · open
Opsional: `brew install gitleaks` lalu `gitleaks detect --source . --redact` sebelum push pertama.

### HO-0004 · lt-mobile-engineer → lt-devops-security · request · re: OPS-001 · 2026-11-20 · open
CI wajib JDK 17 dan Node dari `MOBILE/.nvmrc` (22); `npm ci`, lint, tsc, jest; Android job opsional `./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a` (SDK 37, build-tools 37.0.0, NDK 27.1). Selesai bila CI hijau dengan versi ini.

### HO-0005 · lt-mobile-engineer → lt-product-manager · question · re: MO-002 · 2026-11-20 · closed
Konfirmasi tafsir dua tingkat DEC-PLAT-01: Supported = Android 16–17 (API 36–37) dengan QA penuh; Installable = API 24+; minSdk tetap 24.
**Response (lt-product-manager, 2026-11-20):** Diterima lewat aturan R9 di RELEASE_PLAN §3 (kebijakan OS = matriks QA, bukan minSdk). Lihat DEC-T-006.

### HO-0006 · lt-mobile-engineer → lt-release-manager · deliverable · re: REL-001 · 2026-11-20 · open
Baseline: applicationId/namespace `com.splitbillexpensetracker`, versionCode 1 / versionName 1.0, release masih ditandatangani debug keystore (blocker upload). targetSdk 36 memenuhi syarat Play sejak 2026-08-31; antisipasi API 37 ~Agustus 2027.

### HO-0007 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: QA-001 · 2026-11-20 · open
Matriks device: Supported Android 16 & 17 (API 36–37) + satu smoke run di emulator API 24.

### HO-0008 · lt-ux-designer → lt-mobile-engineer · deliverable · re: UX-001 · 2026-11-20 · open
Implementasikan `DESIGN/specs/TOKENS.md` 1:1 sebagai theme RN (colors light/dark + money, typography per-weight family, space/radius/elevation/motion, useColorScheme + override, reduced-motion). Bundle 8 TTF OFL + lisensi. Selesai bila tanpa hex mentah, dua skema render, checklist §7 lulus, dan UX-005 diminta.

### HO-0009 · lt-ux-designer → lt-mobile-engineer · question · re: UX-001 · 2026-11-20 · open
Konfirmasi (a) `boxShadow` new-arch RN 0.88 jalan di minSdk 24, atau pakai fallback elevation; (b) apakah `lineHeight` ikut fontScale; (c) ikon: subset font Material Symbols atau SVG.

### HO-0010 · lt-ux-designer → lt-product-manager · question · re: UX-001 · 2026-11-20 · open
Apakah override tema Terang/Gelap/Sistem di dalam app masuk scope v1.0? Bila tidak, Mobile hanya mengikuti sistem.

### HO-0011 · lt-product-manager → owner · escalation · re: PM-001 · 2026-11-20 · open
PD-09 (semua scope sebelum 31 Des 2026) tidak realistis dari scaffold, ditambah closed test Play 14 hari untuk akun personal. Setujui release train di RELEASE_PLAN §1–§4 (HUM-005) atau tentukan scope v1.0 lain. G0 bergantung pada ini.

### HO-0012 · lt-product-manager → lt-mobile-engineer · review · re: PM-001 · 2026-11-20 · open
Review kelayakan scope v1.0 (§4), aturan R1–R9 (§3), urutan cut-line, dan klaim SQLCipher + ML Kit + PdfRenderer + Photo Picker cocok di RN 0.88. Beri setuju/tidak per item + estimasi kasar per task MO v1.0.

### HO-0013 · lt-product-manager → lt-devops-security · review · re: PM-001 · 2026-11-20 · open
Review privasi §6 dan R8: target Data safety "no data collected", apa yang ML Kit kirim ke Google, exclude Auto Backup untuk DB terenkripsi, proteksi lampiran at-rest, tanpa crash SDK di v1.0. Konfirmasi/koreksi per baris; veto bila perlu.

### HO-0014 · lt-product-manager → lt-qa-engineer · deliverable · re: QA-001, PM-003 · 2026-11-20 · open
Review testability `stories/v1.0_stories.md` dan konfirmasi matriks QA Android (dua major terbaru + device minSdk 24 + device RAM rendah).

### HO-0015 · lt-product-manager → lt-analytics-support · deliverable · re: AN-001 · 2026-11-20 · open
v1.0 tanpa SDK analytics/crash. KPI dari Play Console (vitals, install, rating) + bukti test. Taksonomi event opt-in ditargetkan v1.3+.

### HO-0016 · lt-product-manager → lt-ux-designer · request · re: UX-002 · 2026-11-20 · open
Batasi UX-002 ke stories v1.0 (ONB, EXP, SPL, SET, RCP, DAT) dan tambah microcopy (UX-006). Selesai bila tiap story v1.0 punya referensi flow/screen spec.

### HO-0017 · lt-product-manager → lt-release-manager · request · re: REL-001, REL-002, HUM-001 · 2026-11-20 · open
Jenis akun Play menentukan wajib-tidaknya closed test 14 hari/12 tester; siapkan HUM-001 lebih awal. GitHub Pages untuk repo privat berbayar — usulkan hosting privacy policy gratis. Selesai bila REL-001 memuat track plan untuk kedua jenis akun.

### HO-0018 · lt-product-manager → lt-backend-engineer · request · re: BE-002 · 2026-11-20 · open
Backend bukan jalur kritis v1.0. BE-002 tetap free-tier dan valid sampai v1.3; konsumen pertama proxy FX v1.1 (BE-032). Ko-author threat model lokal (OPS-002) dan ambil BE-006.

### HO-0019 · lt-product-manager → orchestrator · request · re: TASK_BOARD · 2026-11-20 · closed
Pindahkan F4 ke setelah v1.0; jalur v1.0 F1→F2→F3→F5→F6; BE-002, OPS-003, HUM-004 keluar dari jalur kritis; G0 tidak lulus sebelum HUM-005.
**Response (orkestrator, 2026-11-20):** Diterapkan di TASK_BOARD sebagai usulan yang menunggu HUM-005; task F4 dipindah ke bagian "Ditunda".
