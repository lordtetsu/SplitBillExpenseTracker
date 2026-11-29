# Handoffs (append-only)

Log interaksi antar-agent. Writer: orkestrator. Format entri (dibaca oleh `dashboard/build.mjs`):

```markdown
### HO-0001 · <from> → <to> · <type> · re: <task ID> · <YYYY-MM-DD> · closed|closed
<permintaan + kriteria selesai>
**Response (<agent>, <date>):** <jawaban / hasil / link bukti>
```

---
**Response (orchestrator, 2026-11-20):** Repo `lordtetsu/SplitBillExpenseTracker` sudah ada dan privat; `team/v1.0` di-push; draft PR #1 memicu CI pertama. Pengaturan branch rule/security di Settings masih untuk owner.

### HO-0001 · lt-devops-security → owner · escalation · re: HUM-003 · 2026-11-20 · closed
Buat repo GitHub **privat** dan push: (1) `gh auth status` / `gh auth login`; (2) `gh repo create SplitBillExpenseTracker --private --source . --remote origin --push`; (3) Settings → Actions → Workflow permissions = read; (4) aktifkan Dependabot alerts, security updates, secret scanning; (5) branch rule `main` wajib check "Secret scan (gitleaks)" dan "Mobile lint / typecheck / test". Selesai bila run CI pertama hijau.

### HO-0002 · lt-devops-security → lt-mobile-engineer · request · re: MO-002 · 2026-11-20 · closed
CI butuh perbaikan `App.tsx` (TS2769) dan `jest.config.js` (ESM @react-navigation) di-commit; bereskan warning lint RootNavigator.
**Response (orkestrator, 2026-11-20):** Perbaikan di-commit pada siklus 1 (diverifikasi: tsc OK, jest 1/1). Warning lint dilacak sebagai MO-002a.

### HO-0003 · lt-devops-security → owner · request · re: OPS-001 · 2026-11-20 · closed
Opsional: `brew install gitleaks` lalu `gitleaks detect --source . --redact` sebelum push pertama.
**Response (lt-devops-security, 2026-11-20):** gitleaks v8.30.1 dijalankan lokal oleh DevOps dengan perintah CI: "no leaks found".

### HO-0004 · lt-mobile-engineer → lt-devops-security · request · re: OPS-001 · 2026-11-20 · closed
CI wajib JDK 17 dan Node dari `MOBILE/.nvmrc` (22); `npm ci`, lint, tsc, jest; Android job opsional `./gradlew assembleDebug -PreactNativeArchitectures=arm64-v8a` (SDK 37, build-tools 37.0.0, NDK 27.1). Selesai bila CI hijau dengan versi ini.
**Response (lt-devops-security, 2026-11-20):** `ci.yml` memakai `node-version-file: MOBILE/.nvmrc`, JDK 17, Android arm64-only. Konfirmasi akhir di run CI pertama.

### HO-0005 · lt-mobile-engineer → lt-product-manager · question · re: MO-002 · 2026-11-20 · closed
Konfirmasi tafsir dua tingkat DEC-PLAT-01: Supported = Android 16–17 (API 36–37) dengan QA penuh; Installable = API 24+; minSdk tetap 24.
**Response (lt-product-manager, 2026-11-20):** Diterima lewat aturan R9 di RELEASE_PLAN §3 (kebijakan OS = matriks QA, bukan minSdk). Lihat DEC-T-006.

### HO-0006 · lt-mobile-engineer → lt-release-manager · deliverable · re: REL-001 · 2026-11-20 · closed
Baseline: applicationId/namespace `com.splitbillexpensetracker`, versionCode 1 / versionName 1.0, release masih ditandatangani debug keystore (blocker upload). targetSdk 36 memenuhi syarat Play sejak 2026-08-31; antisipasi API 37 ~Agustus 2027.
**Response (lt-release-manager, 2026-11-20):** Baseline dimasukkan; rename + signing env diminta lewat HO-0037; skema versi dari tag.

### HO-0007 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: QA-001 · 2026-11-20 · closed
Matriks device: Supported Android 16 & 17 (API 36–37) + satu smoke run di emulator API 24.
**Response (lt-qa-engineer, 2026-11-20):** Masuk TEST_STRATEGY §6: D1 API 37, D2 API 36 (Supported), D5 API 24 smoke.

### HO-0008 · lt-ux-designer → lt-mobile-engineer · deliverable · re: UX-001 · 2026-11-20 · closed
Implementasikan `DESIGN/specs/TOKENS.md` 1:1 sebagai theme RN (colors light/dark + money, typography per-weight family, space/radius/elevation/motion, useColorScheme + override, reduced-motion). Bundle 8 TTF OFL + lisensi. Selesai bila tanpa hex mentah, dua skema render, checklist §7 lulus, dan UX-005 diminta.
**Response (lt-mobile-engineer, 2026-11-20):** Diterima ke MO-004 (theme, `shadow(level)`, 8 TTF OFL sebagai aset); UX-005 diminta saat selesai.
**Response (lt-mobile-engineer, 2026-11-23):** TOKENS diimplementasikan 1:1 (MO-004, f8e8185); 8 TTF OFL + ikon subset dibundel tanpa dependensi; UX-005 diminta.

### HO-0009 · lt-ux-designer → lt-mobile-engineer · question · re: UX-001 · 2026-11-20 · closed
Konfirmasi (a) `boxShadow` new-arch RN 0.88 jalan di minSdk 24, atau pakai fallback elevation; (b) apakah `lineHeight` ikut fontScale; (c) ikon: subset font Material Symbols atau SVG.
**Response (lt-mobile-engineer, 2026-11-20):** (a) boxShadow outset hanya API 28+, inset 29+ → fallback `elevation` bila Platform.Version < 28, jangan pakai keduanya; (b) lineHeight sudah ikut fontScale — hapus catatan kali PixelRatio di TOKENS §2; (c) ikon: subset font Material Symbols via `<Icon>` berbasis Text.

### HO-0010 · lt-ux-designer → lt-product-manager · question · re: UX-001 · 2026-11-20 · closed
Apakah override tema Terang/Gelap/Sistem di dalam app masuk scope v1.0? Bila tidak, Mobile hanya mengikuti sistem.
**Response (lt-product-manager, 2026-11-20):** v1.0 hanya mengikuti tema sistem; override dipindah ke v1.1. Mobile tetap membaca skema lewat theme provider.

### HO-0011 · lt-product-manager → owner · escalation · re: PM-001 · 2026-11-20 · closed
PD-09 (semua scope sebelum 31 Des 2026) tidak realistis dari scaffold, ditambah closed test Play 14 hari untuk akun personal. Setujui release train di RELEASE_PLAN §1–§4 (HUM-005) atau tentukan scope v1.0 lain. G0 bergantung pada ini.
**Response (owner, 2026-11-20):** "Setuju release plan" — release train RELEASE_PLAN §1–§4 disetujui.

### HO-0012 · lt-product-manager → lt-mobile-engineer · review · re: PM-001 · 2026-11-20 · closed
Review kelayakan scope v1.0 (§4), aturan R1–R9 (§3), urutan cut-line, dan klaim SQLCipher + ML Kit + PdfRenderer + Photo Picker cocok di RN 0.88. Beri setuju/tidak per item + estimasi kasar per task MO v1.0.
**Response (lt-mobile-engineer, 2026-11-20):** `MOBILE/decisions/REVIEW-PM-001-feasibility.md`: setuju scope & cut-line; R3/R5 butuh klarifikasi (HO-0028); estimasi ~80 hari ideal (60–110) ≈ 22 minggu kalender; B1 kurs IDR (HO-0027).

### HO-0013 · lt-product-manager → lt-devops-security · review · re: PM-001 · 2026-11-20 · closed
Review privasi §6 dan R8: target Data safety "no data collected", apa yang ML Kit kirim ke Google, exclude Auto Backup untuk DB terenkripsi, proteksi lampiran at-rest, tanpa crash SDK di v1.0. Konfirmasi/koreksi per baris; veto bila perlu.
**Response (lt-devops-security, 2026-11-20):** `INFRA/security/REVIEW-PM-001-privacy.md`: 6 konfirmasi, 9 koreksi, **veto** atas klaim "no data collected" (ML Kit mengirim diagnostik + ID instalasi ke Google) dan "tidak ada data yang keluar dari perangkat". Isi struk/OCR tidak dikirim.

### HO-0014 · lt-product-manager → lt-qa-engineer · deliverable · re: QA-001, PM-003 · 2026-11-20 · closed
Review testability `stories/v1.0_stories.md` dan konfirmasi matriks QA Android (dua major terbaru + device minSdk 24 + device RAM rendah).
**Response (lt-qa-engineer, 2026-11-20):** `QA/reviews/PM-003-testability.md`: SPL, SET-03, DAT-01 belum Ready (B1–B8, HO-0032); matriks dikonfirmasi.

### HO-0015 · lt-product-manager → lt-analytics-support · deliverable · re: AN-001 · 2026-11-20 · closed
v1.0 tanpa SDK analytics/crash. KPI dari Play Console (vitals, install, rating) + bukti test. Taksonomi event opt-in ditargetkan v1.3+.
**Response (lt-analytics-support, 2026-11-20):** `ANALYTICS/KPI.md`: KPI v1.0 hanya dari Play Console + feedback closed test + laporan QA; ambang vitals diverifikasi (crash 1,09%, ANR 0,47%); taksonomi opt-in v1.3+.

### HO-0016 · lt-product-manager → lt-ux-designer · request · re: UX-002 · 2026-11-20 · closed
Batasi UX-002 ke stories v1.0 (ONB, EXP, SPL, SET, RCP, DAT) dan tambah microcopy (UX-006). Selesai bila tiap story v1.0 punya referensi flow/screen spec.
**Response (lt-ux-designer, 2026-11-20):** UX-002 dibatasi ke epic v1.0; 20/20 story punya referensi flow/screen; microcopy di UX-006.

### HO-0017 · lt-product-manager → lt-release-manager · request · re: REL-001, REL-002, HUM-001 · 2026-11-20 · closed
Jenis akun Play menentukan wajib-tidaknya closed test 14 hari/12 tester; siapkan HUM-001 lebih awal. GitHub Pages untuk repo privat berbayar — usulkan hosting privacy policy gratis. Selesai bila REL-001 memuat track plan untuk kedua jenis akun.
**Response (lt-release-manager, 2026-11-20):** TRACKS.md memuat jalur personal (utama) dan organisasi (migrasi); hosting privacy policy di PRIVACY_HOSTING.md.

### HO-0018 · lt-product-manager → lt-backend-engineer · request · re: BE-002 · 2026-11-20 · closed
Backend bukan jalur kritis v1.0. BE-002 tetap free-tier dan valid sampai v1.3; konsumen pertama proxy FX v1.1 (BE-032). Ko-author threat model lokal (OPS-002) dan ambil BE-006.
**Response (lt-backend-engineer, 2026-11-20):** ADR-BE-001 (Proposed): Cloudflare Workers + D1 + R2; konsumen pertama proxy FX v1.1; upgrade Workers Paid USD 5/bln sebelum v1.3 GA (owner gate). BE-006 diambil.

### HO-0019 · lt-product-manager → orchestrator · request · re: TASK_BOARD · 2026-11-20 · closed
Pindahkan F4 ke setelah v1.0; jalur v1.0 F1→F2→F3→F5→F6; BE-002, OPS-003, HUM-004 keluar dari jalur kritis; G0 tidak lulus sebelum HUM-005.
**Response (orkestrator, 2026-11-20):** Diterapkan di TASK_BOARD sebagai usulan yang menunggu HUM-005; task F4 dipindah ke bagian "Ditunda".

### HO-0020 · owner → lt-release-manager · request · re: REL-001, HUM-001 · 2026-11-20 · closed
Perubahan rencana besar: rilis dengan akun Play **personal** karena lordtetsu belum resmi. Jadikan jalur personal sebagai rencana utama: verifikasi syarat closed test, verifikasi identitas, data developer yang tampil publik, nama developer "lordtetsu", app transfer ke akun organisasi nanti; siapkan langkah HUM-002 dan HUM-007 beserta timeline realistis.
**Response (lt-release-manager, 2026-11-20):** TRACKS.md ditulis ulang untuk akun personal (S1–S9 dicek 2026-11-20): closed test ≥12 tester/14 hari berturut-turut, nama developer "lordtetsu" boleh, nama legal + negara tampil publik, alamat hanya bila monetisasi; applicationId tidak butuh domain; timeline AAB closed → produksi ~4–5 minggu.

### HO-0021 · orchestrator → lt-product-manager · request · re: PM-001 · 2026-11-20 · closed
DEC-T-020: akun personal → closed test ≥12 tester/14 hari wajib sebelum produksi. Sesuaikan RELEASE_PLAN (timeline, exit criteria F6, risiko perekrutan tester) dan pastikan copy/listing tidak menyiratkan perusahaan terdaftar.
**Response (lt-product-manager, 2026-11-20):** RELEASE_PLAN rev 2: akun personal, exit F6 butuh closed test lulus (≥12 × 14 hari), risiko baru (rekrut tester, nama legal publik, kamera menyimpan ke galeri), aturan "bukan company".

### HO-0022 · lt-devops-security → lt-product-manager · review · re: PM-001 · 2026-11-20 · closed
Terapkan koreksi REVIEW-PM-001: (1) §6 Data safety bukan "no data collected" selama ML Kit dipakai; (2) exit criterion 3 → "tidak ada konten finansial/struk yang keluar dari perangkat; hanya diagnostik SDK yang dideklarasikan"; (3) tukar ID OPS-004/OPS-005 di §4/§6/§9 sesuai board; (4) terima/tolak residual risk T1b, T2, T6, T12 (THREAT_MODEL §5) sebelum G5; (5) opsional: tetap ML Kit atau minta MO-030 cari OCR tanpa telemetri.
**Response (lt-product-manager, 2026-11-20):** Semua 5 koreksi diterapkan: Data safety mendeklarasikan Diagnostics + Device IDs; exit criterion 3 diganti; ID OPS-004/005 dirapikan; T1b/T2/T6/T12 diterima; ML Kit tetap dengan disclosure.

### HO-0023 · lt-devops-security → lt-release-manager · request · re: REL-002, REL-003 · 2026-11-20 · closed
Data safety untuk ML Kit: Collected → App info & performance (Diagnostics), Device or other IDs; tujuan Analytics; tidak dibagikan; terenkripsi in transit; wajib. Privacy policy harus menyebut pemrosesan metrik ML Kit oleh Google.
**Response (lt-release-manager, 2026-11-20):** `RELEASE/play/DATA_SAFETY.md`: Diagnostics + Device or other IDs, Analytics, tidak dibagikan, wajib, terenkripsi in transit; privacy policy §3 menyebut ML Kit.

### HO-0024 · lt-devops-security → lt-mobile-engineer · request · re: MO-010, MO-030, MO-031, MO-017, MO-037 · 2026-11-20 · closed
Implementasikan THREAT_MODEL §4: `dataExtractionRules` exclude semua domain (cloud-backup + device-transfer), allowBackup=false; tangani "DB ada, key hilang"; share-in hanya content:// dengan nama file UUID; batas magic-byte/ukuran/halaman/piksel; netralisasi formula CSV; strip EXIF; ADR enkripsi lampiran (rekomendasi Tink AEAD + Keystore); setRecentsScreenshotEnabled(false) API 33+; strip console di release.
**Response (lt-mobile-engineer, 2026-11-20):** Diterima dan dipetakan: dataExtractionRules + DbKeyMissing → MO-010/MO-037; content://, UUID, batas file, EXIF, ADR enkripsi lampiran → MO-030/MO-031; CSV → MO-017; recents screenshot + strip console → MO-037.

### HO-0025 · lt-devops-security → lt-ux-designer · request · re: UX-006 · 2026-11-20 · closed
Copy tidak boleh bilang app tidak pakai internet / tidak ada yang keluar dari perangkat. Pakai "Tagihan, struk, dan nominal Anda tetap di ponsel ini." Tambah peringatan export tidak terenkripsi; disclosure R8 menyebut kunci layar ponsel melindungi data.
**Response (lt-ux-designer, 2026-11-20):** Disclosure "Tagihan, struk, dan nominal Anda tetap di ponsel ini" + baris kunci layar; peringatan export tidak terenkripsi; klaim terlarang di MICROCOPY §0; string mockup yang melanggar ditandai untuk dihapus.

### HO-0026 · lt-devops-security → lt-backend-engineer · review · re: BE-003, OPS-002 · 2026-11-20 · closed
Ko-author THREAT_MODEL.md §7 (delta cloud v1.3) dan review §1–§3 untuk dampak sync.
**Response (lt-backend-engineer, 2026-11-20):** `BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`: delta FX v1.1 (F1–F4) dan cloud (C1–C16); review §1–§3. DevOps yang menggabungkan.

### HO-0027 · lt-mobile-engineer → lt-product-manager · escalation · re: MO-012, DEC-CUR-01 · 2026-11-20 · closed
**B1:** stories memakai exponent IDR 0, ISO 4217 = 2. Pilih (a) simpan exponent ISO 2 dan tampilkan 0 desimal, atau (b) override app ke 0. MO-012 tidak bisa mulai sebelum DEC-CUR-01 tercatat.
**Response (lt-product-manager, 2026-11-20):** DEC-CUR-01 dua tingkat: simpan dengan exponent ISO (IDR 2), tampil/input/alokasi dengan `app_digits` (IDR → 0, quantum 100). MONEY_RULES B1.

### HO-0028 · lt-mobile-engineer → lt-product-manager · question · re: PM-001, PM-003 · 2026-11-20 · closed
Klarifikasi: (1) R3 — pembayaran settlement bukan income/expense; (2) R5 — peserta yang sudah bayar lalu dihapus di revisi baru tetap OVERPAID sebesar yang dibayar; (3) cut-line FR-011: crop/rotate hilang, retake tetap. Catatan: system camera intent bisa membuat v1.0 tanpa permission CAMERA (MO-030 konfirmasi).
**Response (lt-product-manager, 2026-11-20):** R3: settlement bukan income/expense; R5 dikonfirmasi; cut-line FR-011: crop/rotate hilang, retake tetap; target system camera intent tanpa permission CAMERA (MO-030 konfirmasi).

### HO-0029 · lt-mobile-engineer → lt-backend-engineer · review · re: MO-003 · 2026-11-20 · closed
Review ADR-MO-002 Decision 1, 3, 5: apakah "tanpa state library + repository ports + UnitOfWork dengan outbox port" fondasi yang baik untuk sync v1.3.
**Response (lt-backend-engineer, 2026-11-20):** Agree-with-changes: C1 UUIDv4, C2 rev/schema_version/timestamp UTC, C3 sync rev terpisah dari revisi bill, C4 tombstone, C5 port ledger append-only, C6 remote apply lewat UnitOfWork, C7 `enqueue()` no-op di v1.0.

### HO-0030 · lt-mobile-engineer → lt-devops-security · review · re: MO-010, OPS-005 · 2026-11-20 · closed
Supply-chain review: op-sqlite 19.0.5 dengan `sqlcipher: true` menarik OpenSSL repackaged pihak ketiga (`io.github.ronickg:openssl:3.6.2-3`) sebelum MO-010 mengadopsinya.
**Response (lt-devops-security, 2026-11-20):** `INFRA/security/REVIEW-op-sqlite-openssl.md`: terima untuk dev, bersyarat untuk rilis (C1 OpenSSL ≥ 3.6.5 sebelum G2, C2 verifikasi Gradle, C3 cek libssl, C4 cek bulanan).

### HO-0031 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: QA-001, QA-002 · 2026-11-20 · closed
Pembagian test di ADR-MO-002 Decision 7; dev dependency property-based butuh ADR; golden vectors di `MOBILE/__tests__/invariants/`; snapshot tanpa data finansial.
**Response (lt-qa-engineer, 2026-11-20):** Golden vectors ke `MOBILE/__tests__/invariants/` lewat QA-009 setelah MO-012; sumber kebenaran `QA/cases/money-split.md` rev 2 (`03366f5cdd61cfda`).

### HO-0032 · lt-qa-engineer → lt-product-manager · deliverable · re: PM-003 · 2026-11-20 · closed
8 item blocking Ready (menentukan angka expected): B1 exponent IDR, B2 kunci tie-break sisa pembulatan, B3 tahap pembulatan per item vs per peserta (GV-16 beda hasil), B4 basis pajak & pembulatan pajak persen, B5 presisi persen & normalisasi, B6 ke mana adjustment, B7 pencocokan orang lintas bill, B8 mata uang/batas/timezone filter. Plus rewrite A1–A30, M1–M7; A26 masih menyebut OPS-004 (seharusnya OPS-005). QA merekomendasikan pembulatan satu tahap per peserta.
**Response (lt-product-manager, 2026-11-20):** B1–B8 + GV-15 diputuskan di MONEY_RULES.md; A1–A30, M1–M7 diterapkan; GV-16 → [1,1] lewat balanced tie-break per item (PRD §6.6 butuh share item integer).

### HO-0033 · lt-qa-engineer → lt-product-manager · question · re: QA-001 · 2026-11-20 · closed
Konfirmasi tafsir "AC-001–009 lulus di device minSdk": D5 (API 24) = suite P0 otomatis + 1 run OCR + 1 run export; kegagalan D5 maks S2 kecuali uang salah/data hilang (selalu S1).
**Response (lt-product-manager, 2026-11-20):** Dikonfirmasi: D5 = suite P0 + 1 OCR + 1 export; maks S2 kecuali uang salah/data hilang (S1).

### HO-0034 · lt-qa-engineer → lt-mobile-engineer · request · re: QA-002, MO-012 · 2026-11-20 · closed
(1) ADR menambah `fast-check` 4.10.2 exact-pinned sebagai devDependency; (2) hooks TEST_STRATEGY §9: domain TS murni, `testID`, fault injection debug-only, pseudo-locale/forced-RTL; (3) spek pembulatan di MO-012 + aturan GV-15 (amount × weight bisa > 2^53: hitung eksak atau tolak).
**Response (lt-mobile-engineer, 2026-11-20):** ADR-MO-003 menyetujui fast-check 4.10.2 (belum dipasang); hooks §9 dipetakan ke MO-004/005/010/011/012/014/015; GV-15: perantara bigint eksak.

### HO-0035 · lt-qa-engineer → lt-devops-security · request · re: OPS-006 · 2026-11-20 · closed
Buat workflow nightly per TEST_STRATEGY §3/§5 dengan budget menit CI; emulator hanya nightly bila repo privat.
**Response (lt-devops-security, 2026-11-20):** `nightly.yml`: hari kerja + dispatch, idle skip, 10k property run dengan seed, Maestro API 36 (nonaktif sampai ada flow).

### HO-0036 · lt-qa-engineer → owner · request · re: HUM-012 · 2026-11-20 · open
Butuh HP fisik referensi (Android 16/17 kelas menengah) untuk kamera OCR, TalkBack dan performa di G5, atau setujui Firebase Test Lab. Tanpa itu, pemeriksaan tsb Blocked di G5.

### HO-0037 · lt-release-manager → lt-mobile-engineer · request · re: REL-001, MO-006 · 2026-11-20 · closed
Terapkan identitas & kontrak signing: (1) namespace/applicationId `com.lordtetsu.splitbill`, Kotlin pindah ke `com/lordtetsu/splitbill/`, grep `splitbillexpensetracker` kosong, nama modul RN tetap; (2) app_name "Split Bill" (values, values-in), displayName "Split Bill"; (3) versionCode/versionName dari -P / env `LT_VERSION_*` / default 1 & "0.0.0-dev"; (4) signingConfig release dari env `LT_UPLOAD_*`, gagal jelas bila kosong, tak pernah fallback ke debug key; (5) tanpa secret; (6) bukti: assembleDebug hijau, bundleRelease tanpa env gagal dengan pesan, app terpasang sebagai `com.lordtetsu.splitbill`. Review IDENTITY.md §1.
**Response (lt-mobile-engineer, 2026-11-20):** Butir 1–6 dikerjakan dengan applicationId owner `com.lord.expenseTracker`; bukti di MO-006.

### HO-0038 · lt-release-manager → lt-devops-security · deliverable · re: OPS-004 · 2026-11-20 · closed
Kontrak pipeline rilis: trigger tag `vX.Y.Z`/`-rc.N`; versi dari `RELEASE/scripts/version-from-tag.sh` → `LT_VERSION_*`; secret hanya di Environment `play-release` (reviewer = owner); keystore ke `$RUNNER_TEMP/upload.p12`; CI hanya upload ke internal track, upload pertama manual oleh owner. Selesai bila dry-run membangun AAB bertanda tangan dari tag rc.
**Response (lt-devops-security, 2026-11-20):** `release.yml` dengan repository secrets (GitHub Free), tag-only + guard branch, verifikasi jarsigner, internal track saja; dry-run menunggu HUM-009.

### HO-0039 · lt-release-manager → lt-product-manager · review · re: REL-001, PM-004 · 2026-11-20 · closed
Review nama: launcher "Split Bill"; judul store sementara "Split Bill & Expense Tracker" / "Split Bill & Catat Pengeluaran"; developer "lordtetsu". Aturan baru: jangan sebut lordtetsu "company", "PT", "Inc." sebelum berbadan hukum.
**Response (lt-product-manager, 2026-11-20):** Nama launcher, judul store, developer "lordtetsu" dan aturan "bukan company" disetujui. Persetujuan PM atas `com.lordtetsu.splitbill` digantikan keputusan owner `com.lord.expenseTracker` (DEC-T-035).

### HO-0040 · lt-release-manager → lt-product-manager · deliverable · re: RELEASE_PLAN §6–§7 · 2026-11-20 · closed
Akun personal: mulai closed test di build G2 pertama, bukan G5 (butuh ≥12 tester siap; target 20). Mulai di G5 menambah ~30 hari. Closed AAB → produksi ~4 minggu (TRACKS.md §5). Sesuaikan urutan release plan.
**Response (lt-product-manager, 2026-11-20):** Closed test mulai di build G2 pertama; OPS-004 pindah ke F1–F2.

### HO-0041 · lt-release-manager → owner · request · re: HUM-002, HUM-007, HUM-013 · 2026-11-20 · open
Mulai HUM-002 minggu ini (verifikasi identitas ~1–2 minggu), langkah di TRACKS.md §2; buat Google Group tester sekarang (§3). Kirim ke tim hanya: akun disetujui (ya/tidak), app dibuat, email developer. Jangan pernah kirim password, dokumen identitas, atau data kartu.

### HO-0042 · orchestrator → lt-release-manager · request · re: REL-001 · 2026-11-20 · closed
Owner memutuskan applicationId `com.lord.expenseTracker` (DEC-T-035) dan sudah mendaftar Play Console personal (verifikasi identitas diproses, belum ada upload). Perbarui IDENTITY.md §1, SIGNING.md, TRACKS.md dan semua referensi `com.lordtetsu.splitbill`. Catat risiko/konsekuensi huruf besar bila ada (mis. nama path Kotlin, deep link, tooling yang case-sensitive).
**Response (lt-release-manager, 2026-11-20):** Semua dokumen RELEASE memakai `com.lord.expenseTracker`; huruf besar diterima Android/Play; aturan string persis R1–R10.

### HO-0043 · orchestrator → lt-mobile-engineer · request · re: MO-006, HO-0037 · 2026-11-20 · closed
Kriteria HO-0037 tetap berlaku, tetapi namespace/applicationId = `com.lord.expenseTracker` dan sumber Kotlin pindah ke `com/lord/expenseTracker/`. Bukti: app terpasang dan berjalan sebagai `com.lord.expenseTracker`.
**Response (lt-mobile-engineer, 2026-11-20):** App terpasang dan berjalan sebagai `com.lord.expenseTracker` di SM-S928B.

### HO-0044 · lt-analytics-support → lt-product-manager · review · re: AN-001 · 2026-11-20 · closed
Konfirmasi target KPI.md §1: crash ≤0,5%, ANR ≤0,3%, churn ratio ≤50%, retention proxy ≥35% di hari 90, rating ≥4,3, ≥8 tester per flow inti; north star "bill split per pengguna aktif per minggu" ditunda ke v1.3.
**Response (lt-product-manager, 2026-11-20):** Target diterima; churn ≤50% sementara (set ulang setelah baseline 8 minggu); retention proxy jadi watch target bernama "rasio basis terpasang", bukan exit criterion.

### HO-0045 · lt-analytics-support → lt-devops-security · review · re: AN-001 · 2026-11-20 · closed
Review aturan forbidden-fields & identitas di EVENT_TAXONOMY.md §1, dan kepatuhan FAQ.md (en/id) terhadap HO-0025/DEC-T-021 (internet, ML Kit, export tidak terenkripsi).
**Response (lt-devops-security, 2026-11-20):** `REVIEW-copy-and-faq.md` §B–§C: taksonomi disetujui + 3 aturan; FAQ disetujui setelah 3 rewrite (HO-0083).

### HO-0046 · lt-analytics-support → lt-ux-designer · review · re: UX-006 · 2026-11-20 · closed
Selaraskan FAQ.md dengan microcopy UX-006 dan path menu sebenarnya (Settings → Export, Delete all data).
**Response (lt-ux-designer, 2026-11-20):** `DESIGN/specs/FAQ-alignment.md`: 16 penggantian persis untuk SUPPORT/FAQ.md (HO-0102).

### HO-0047 · lt-analytics-support → lt-release-manager · deliverable · re: REL-005 · 2026-11-20 · closed
CLOSED_TEST_PLAYBOOK §3 = checklist harian closed test; KPI.md §5 memetakan pertanyaan Apply for production ke bukti. Konfirmasi saat dipakai: lokasi feedback privat tester di Console, dan apakah Statistics memisahkan install closed track.
**Response (lt-release-manager, 2026-11-20):** Diterima; lokasi feedback tester & pemisahan statistik closed track dikonfirmasi saat T2.

### HO-0048 · lt-backend-engineer → lt-devops-security · review · re: BE-002 · 2026-11-20 · closed
Review ADR-BE-001 (one-way): tanpa RLS → authz di kode + suite authz-matrix (§6); secret via Workers secrets + GitHub environments; batas DoS akun Free; trigger upgrade (§7).
**Response (lt-devops-security, 2026-11-20):** ADR-BE-001 diterima dengan syarat S1–S10 (`INFRA/security/REVIEW-ADR-BE-001.md`); S1–S3 blocker G4.

### HO-0049 · lt-backend-engineer → lt-mobile-engineer · review · re: BE-002 · 2026-11-20 · closed
Review ADR-BE-001 §5: endpoint FX mengembalikan seluruh tabel harian; v1.3 memakai sesi opaque terikat device dari Google ID token.
**Response (lt-mobile-engineer, 2026-11-20):** Agree-with-questions: FX sebagai tabel harian dengan kurs string desimal + scale, `as_of`, timezone, ETag, kode error "belum terbit"; pertanyaan sesi device-bound, subkode 401, rotasi.

### HO-0050 · lt-backend-engineer → lt-mobile-engineer · request · re: MO-003, MO-010 · 2026-11-20 · closed
Adopsi REVIEW-ADR-MO-002 C1–C7 di skema MO-010 dan kontrak repository; catat di ADR-MO-002/003.
**Response (lt-mobile-engineer, 2026-11-20):** C1–C7 diadopsi sebagai ADR-MO-002 Decision 9, mengikat skema MO-010 dan port MO-011.

### HO-0051 · lt-backend-engineer → lt-devops-security · deliverable · re: OPS-002, BE-003 · 2026-11-20 · closed
Gabungkan THREAT_MODEL_v1.3_DELTAS.md Part A ke THREAT_MODEL §7 dan terapkan catatan Part B ke §1–§3.
**Response (lt-devops-security, 2026-11-20):** Part A digabung ke THREAT_MODEL §7.0–7.4; Part B diterapkan ke §1–§3.

### HO-0052 · lt-backend-engineer → lt-release-manager · request · re: REL-003 · 2026-11-20 · closed
Data safety v1.1: request FX keluar dari perangkat (kode mata uang, tanggal, IP di platform). Mulai v1.3 cek panduan Play apakah data E2EE dihitung "collected" sebelum mengklaim pengecualian.
**Response (lt-release-manager, 2026-11-20):** Dicatat di DATA_SAFETY.md §5 "v1.1 deltas".

### HO-0053 · lt-product-manager → lt-mobile-engineer · review · re: MO-012, DEC-CUR-01 · 2026-11-20 · closed
Review MONEY_RULES (one-way): exponent dua tingkat, kebijakan `LR-POS-BAL-1`, half-up persen, `MAX_AMOUNT_MINOR`=10^15−1, perhitungan eksak (BigInt di Hermes). MO-030 konfirmasi: manifest tanpa CAMERA dengan camera intent; apakah kamera OEM menyimpan salinan ke galeri; batas file 20 MB / 50 MP / 10 halaman. Selesai bila review tertulis dan MO-012 lulus GV/PF.
**Response (lt-mobile-engineer, 2026-11-20):** `REVIEW-MONEY_RULES.md`: setuju semua aturan; klarifikasi C-1..C-4 ke PM (HO-0077); BigInt layak; pertanyaan MO-030 dijawab sementara.

### HO-0054 · lt-product-manager → lt-qa-engineer · review · re: PM-003, QA-002 · 2026-11-20 · closed
Cek ulang stories rev 2 dan tabel Criteria-Ready; hitung ulang vectors (QA-007). GV-16 → [1,1] lewat balanced tie-break per item, bukan pembulatan per peserta (MONEY_RULES B3).
**Response (lt-qa-engineer, 2026-11-20):** Criteria-Ready untuk 6 epic; semua contoh PM cocok dengan perhitungan independen; gap G-1..G-7 tidak memblokir.

### HO-0055 · lt-product-manager → lt-backend-engineer · review · re: BE-006 · 2026-11-20 · closed
Cek People list lokal B7 (ID orang stabil, Me tetap, rename di semua tempat, tidak bisa dihapus bila direferensikan) terhadap guest-merge v1.3 dan friend linking v1.4 sebelum MO-011 membekukan skema.
**Response (lt-backend-engineer, 2026-11-20):** Setuju dengan 3 klarifikasi tanpa perubahan aturan/vector: K1 Me = flag, K2 merge = pointer, K3 participant memakai `person_id` (`BACKEND/decisions/REVIEW-MONEY_RULES-B7.md`).

### HO-0056 · lt-product-manager → lt-ux-designer · request · re: UX-002, UX-006 · 2026-11-20 · closed
UI/string baru: `error.amount.tooLarge`; chip "Bukan orang yang sama" + "Budi (2)"; "Sisa / Lebih x %"; baris Adjustment + pemilih basis; toggle pajak nominal/% ("sebelum diskon", "termasuk service"); filter nominal wajib mata uang; peringatan export; copy R8; kamera tanpa prompt izin; "hanya file pertama yang diimpor". v1.0 mengikuti tema sistem.
**Response (lt-ux-designer, 2026-11-20):** Semua UI/string baru ditambahkan (B4–B8, `money.error.tooLarge`, kamera tanpa prompt, first-file-only); tema mengikuti sistem.

### HO-0057 · lt-product-manager → lt-devops-security · deliverable · re: OPS-002, OPS-004, OPS-005 · 2026-11-20 · closed
T1b, T2, T6, T12 dan tanpa backup diterima untuk v1.0; app lock & opsi FLAG_SECURE ke v1.1; ML Kit tetap dengan disclosure; OPS-004 harus bisa menandatangani build closed test G2 (pindah ke F1–F2); exit criterion 3 memakai rumusan Anda.
**Response (lt-devops-security, 2026-11-20):** Dicatat di THREAT_MODEL §5; OPS-004 siap menandatangani build closed test G2.

### HO-0058 · lt-product-manager → owner · escalation · re: HUM-007, HUM-002 · 2026-11-20 · open
Tester dibutuhkan sekitar akhir Maret 2027 (G2), slack ~4 minggu; hindari mulai di minggu Lebaran (~9–10 Mar 2027); rekrut 20 pengguna nyata. Opsional: "Split Bill" nama generik — brand khas bisa dipilih kapan saja sebelum produksi.

### HO-0059 · lt-ux-designer → lt-product-manager · review · re: UX-002 · 2026-11-20 · closed
Putuskan flag di flows/README §3: A11 (baris "porsi Anda" di daftar Transaksi?), A12 (2–20 orang, nama ≤40, nama duplikat?), A19 (tanggal bayar di masa depan), A24 (beberapa file), M7 (quantity integer), hapus bill di v1.0?, dan konfirmasi editor bill 4 langkah (Items → People → Split → Review).
**Response (lt-product-manager, 2026-11-20):** A11 tampil; A12 2–20 orang, nama 1–40; A19 tanggal masa depan ditolak; A24 hanya file pertama; M7 qty 1–999; hapus bill di v1.0 hanya tanpa pembayaran; editor 4 langkah dikonfirmasi.

### HO-0060 · lt-ux-designer → lt-devops-security · review · re: UX-006 · 2026-11-20 · closed
Review baris LEGAL di MICROCOPY.md (§3 `onboarding.localOnly.*`, `privacy.mlkit.note`, `privacy.encrypted.records`, `permission.camera.body`, `export.warning.*`, `state.dbKeyMissing.*`) terhadap veto DEC-T-021.
**Response (lt-devops-security, 2026-11-20):** Tidak ada pelanggaran veto; rewrite persis untuk `onboarding.localOnly.loss`, `privacy.mlkit.note`, `state.dbKeyMissing.body`, key baru `receipt.camera.galleryNote` (HO-0082).

### HO-0061 · lt-ux-designer → lt-release-manager · review · re: UX-006, REL-006 · 2026-11-20 · closed
Review baris LEGAL yang sama di MICROCOPY.md agar konsisten dengan privacy policy (REL-006) dan Data safety.
**Response (lt-release-manager, 2026-11-20):** `RELEASE/reviews/MICROCOPY-legal.md`: 9 konsisten, 3 perubahan (1 blocking: `privacy.mlkit.note` harus menyebut detail perangkat/app + ID instalasi), 1 link privacy policy di Settings › About (HO-0075).

### HO-0062 · lt-ux-designer → lt-mobile-engineer · question · re: UX-002 · 2026-11-20 · closed
(1) Bisakah editor bill autosave draft lokal di DB SQLCipher, di luar laporan/settlement, satu draft terbuka? (2) Konfirmasi jalur system camera intent tanpa permission CAMERA. (3) Konfirmasi deteksi DbKeyMissing dan Delete all data menghapus key terakhir. (4) Helper `shadow(level)` sesuai TOKENS §4.1.
**Response (lt-mobile-engineer, 2026-11-20):** (1) Draft di tabel `bill_draft` terpisah, satu draft, autosave ~500 ms; (2) camera intent tanpa CAMERA asalkan tidak ada library yang menggabungkannya; (3) `DbKeyMissing`/`DbKeyInvalid` → layar reset eksplisit, alias Keystore dihapus terakhir; (4) `shadow(level)` di MO-004.

### HO-0063 · lt-ux-designer → lt-qa-engineer · review · re: UX-002 · 2026-11-20 · closed
Cek testability state layar dan key microcopy; hook QA A1 = `onboarding.localOnly.body` dengan testID `onboarding-localOnly-body`.
**Response (lt-qa-engineer, 2026-11-20):** State bisa diuji manual; belum siap otomasi (hanya 1 testID) → UX-010/HO-0069; 450 key microcopy stabil.

### HO-0064 · orchestrator → lt-devops-security · review · re: OPS-001 · 2026-11-20 · closed
CI pertama (run 44744779749, PR #1): job mobile lint/tsc/jest **lulus**; gitleaks gagal pada false positive `ios/Podfile.lock:2109` (SPEC CHECKSUMS). Orkestrator menambah `.gitleaksignore` dengan fingerprint itu saja. Review, pastikan container gitleaks membaca `.gitleaksignore`, dan perbarui actions ke versi yang tidak memakai Node 20 (peringatan deprecasi).
**Response (lt-devops-security, 2026-11-20):** `.gitleaksignore` terbukti dibaca container; actions dinaikkan ke versi node24; setup-gradle tetap v5 (ToS v6 = owner gate).

### HO-0065 · owner → lt-release-manager · deliverable · re: HUM-010, OPS-004 · 2026-11-20 · closed
Project Google Cloud/Firebase `expense-tracker-a4d87` sudah ada (HUM-004). Siapkan langkah HUM-010 spesifik untuk project ini (aktifkan Google Play Android Developer API, service account `play-uploader`, peran minimal, undang di Play Console setelah HUM-002 terverifikasi). Jangan minta owner mengirim file JSON key ke agent; simpan langsung sebagai secret GitHub.
**Response (lt-release-manager, 2026-11-20):** Langkah HUM-010 di TRACKS.md §6: aktifkan API, SA `play-uploader` tanpa peran IAM, key JSON langsung ke secret, izin Play hanya testing track.

### HO-0066 · owner → lt-qa-engineer · deliverable · re: HUM-012, QA-001 · 2026-11-20 · closed
Project `expense-tracker-a4d87` (Spark) tersedia. Nilai apakah Firebase Test Lab tier gratis cukup sebagai pengganti/ pelengkap HP fisik (kuota harian, device Android 16/17, kamera/TalkBack yang tidak bisa diuji di sana) dan usulkan keputusan HUM-012.
**Response (lt-qa-engineer, 2026-11-20):** `QA/reviews/HUM-012-device-options.md`: Spark 10 virtual + 5 fisik/hari, tanpa Maestro, kamera/TalkBack tidak teruji; Test Lab berhenti 30 Sep 2027 → dipakai hanya saat RC.

### HO-0067 · owner → lt-devops-security · deliverable · re: OPS-004, OPS-006 · 2026-11-20 · closed
Project `expense-tracker-a4d87` dipakai hanya untuk tooling (Play Developer API, Test Lab). Pastikan tidak ada `google-services.json`/SDK Firebase di app v1.0, kredensial hanya lewat GitHub Environment, dan catat project ini di `INFRA/ENVIRONMENTS.md`.
**Response (lt-devops-security, 2026-11-20):** `INFRA/ENVIRONMENTS.md`: project GCP hanya tooling, tanpa SDK Firebase (dijaga .gitignore, guard CI, gitleaks).

### HO-0068 · owner → lt-qa-engineer · deliverable · re: HUM-012, QA-001 · 2026-11-20 · closed
Perangkat fisik tersedia via adb: Samsung SM-S928B, Android 17 / API 37, arm64, 12 GB RAM (flagship). Petakan sebagai D1 di matriks; performa kelas menengah (NFR-001/002) tetap butuh emulator RAM rendah dan/atau Firebase Test Lab. Aturan: perangkat mungkin milik pribadi owner — jangan akses data app lain, tarik file, atau ubah setelan.
**Response (lt-qa-engineer, 2026-11-20):** SM-S928B dipetakan sebagai D3 (kamera, TalkBack, share-in, privasi); performa kelas menengah via Test Lab saat RC.

### HO-0069 · lt-qa-engineer → lt-ux-designer · request · re: UX-002, QA-006 · 2026-11-20 · closed
Terapkan F-1 (konvensi testID di flows/README §2 + baris "Test hooks" di 16 spec layar) dan F-3..F-7 dari `QA/reviews/UX-002-testability.md`. S2 untuk otomasi, memblokir QA-006.
**Response (lt-ux-designer, 2026-11-20):** Konvensi testID (proposal QA + amandemen A1–A3) dan Test hooks di 16 spec; F-2..F-7 diperbaiki; review QA di HO-0098.

### HO-0070 · lt-qa-engineer → lt-product-manager · question · re: PM-003, QA-007 · 2026-11-20 · closed
Q-1 (unit sisa dari pecahan terbesar dihitung untuk "fewest remainder units"? QA asumsikan ya), Q-2 (basis proporsional PB1 dengan service), Q-3/G-5 ("A owes 150" di ST-SET-02 AC1), G-2 nama key error, G-3 prefix CSV `-`, G-7 timezone "hari ini". Tidak memblokir.
**Response (lt-product-manager, 2026-11-20):** Q-1 ya (BT-02 [1,1,0]); Q-2 basis proporsional = komponen dalam basis persen (TX-09 baru); G-5 ditambahkan; G-2 `money.error.tooLarge`; G-3 total peserta negatif diblokir; G-7 tanggal lokal perangkat. Tidak ada vector beku yang dilanggar.

### HO-0071 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-012, QA-002 · 2026-11-20 · closed
Lulus semua baris `QA/cases/money-split.md` rev 2 dengan engine sendiri (referensi `QA/tools/money-ref.mjs`, tidak dikirim); tambah hook fault debug (latensi, read gagal, write gagal varian storage, key DB hilang).
**Response (lt-mobile-engineer, 2026-11-20):** Semua baris money-split rev 2 lulus dengan engine sendiri (referensi hanya pembanding); GV-22/23, VC-05/06/11 sebagai test.todo milik MO-014/011/016; fault hook persistence milik MO-010.
**Response (lt-mobile-engineer, 2026-11-23):** Fault hook lengkap: latensi, read gagal, write gagal (full=13, io=10), hapus lampiran gagal; key hilang via DebugDeleteKekReceiver.

### HO-0072 · lt-qa-engineer → owner · request · re: HUM-017 · 2026-11-20 · open
Opsional ~2 menit: Firebase Console → Test Lab → Robo → Select dimensions; tempel daftar model fisik/virtual API 36/37 dan apakah ada HP fisik kelas menengah.

### HO-0073 · lt-release-manager → lt-devops-security · request · re: OPS-005, REL-003 · 2026-11-20 · closed
Konfirmasi baris bukti DATA_SAFETY.md §4 di build rilis (endpoint/payload ML Kit, tanpa crash log/interaksi, tanpa Android ID/Advertising ID, tanpa cleartext, tanpa SDK Firebase/crash/analytics/ads) dan review draft privacy policy (one-way).
**Response (lt-devops-security, 2026-11-20):** Bagian policy: PASS (`INFRA/security/REVIEW-privacy-policy.md`). Baris bukti Data safety tetap terbuka di OPS-005 sebagai syarat C1–C5.

### HO-0074 · lt-release-manager → lt-mobile-engineer · request · re: MO-006, MO-030, MO-037 · 2026-11-20 · open
Authority FileProvider `${applicationId}.fileprovider` / `context.packageName`; hapus CAMERA & AD_ID hasil merge dengan `tools:node="remove"`; nama DB/alias key tidak diturunkan dari package (MO sudah memakai literal); MO-037 exclude semua domain di cloud-backup & device-transfer. Bukti: dump merged manifest di MO-030.

### HO-0075 · lt-release-manager → lt-ux-designer · review · re: UX-006 · 2026-11-20 · closed
Terapkan `RELEASE/reviews/MICROCOPY-legal.md`: baris 1 `privacy.mlkit.note` wajib menyebut detail perangkat/app + ID instalasi (blocking freeze); ubah baris 10 & 13; tambah link privacy policy di Settings › About.
**Response (lt-ux-designer, 2026-11-20):** Baris 1 (blocking), 10, 13 diterapkan; link privacy policy di Settings › About, sheet R8 dan sheet ML Kit.

### HO-0076 · lt-release-manager → lt-qa-engineer · request · re: QA-005, G5 · 2026-11-20 · closed
Tambahkan 4 pernyataan privacy policy ke regresi G5: backup & transfer perangkat mati, hapus semua & hapus satu berfungsi, tanpa panggilan jaringan selain ML Kit, tanpa permission berbahaya.
**Response (lt-qa-engineer, 2026-11-20):** `QA/cases/privacy-claims.md` PRV-01..32 memetakan 4 klaim policy ke C1–C5, masuk G5.

### HO-0077 · lt-mobile-engineer → lt-product-manager · review · re: MO-012, HO-0053 · 2026-11-20 · closed
Masukkan klarifikasi C-1..C-4 dari `MOBILE/decisions/REVIEW-MONEY_RULES.md` ke MONEY_RULES (maks IDR dalam quanta utuh; tanda diskon; total bigint tak terbatas; case-fold `toLowerCase()`) dan putuskan foto galeri 200 MP: ditolak atau diperkecil untuk OCR di bawah batas 50 MP.
**Response (lt-product-manager, 2026-11-20):** C-1..C-4 dimasukkan ke MONEY_RULES rev 2 tanpa perubahan vector; 200 MP: diperkecil ke salinan kerja ≤4096 px tanpa EXIF, tanpa menyimpan original; kenaikan batas 64 MB/256 MP menunggu DevOps (HO-0093).

### HO-0078 · lt-mobile-engineer → lt-qa-engineer · request · re: QA-002, MO-012 · 2026-11-20 · closed
fast-check 4.10.2 disetujui (pasang bersama property test pertama); tambah vectors C-2 (tanda diskon), C-3 (total > 2^53), C-4 (case-fold "İ"). Jest jalan di V8 → MO-012 menambah self-check Hermes `__DEV__` di perangkat.
**Response (lt-qa-engineer, 2026-11-20):** Vectors C-2, C-3, C-4 ditambahkan (rev 3); self-check Hermes diminta ke MO.

### HO-0079 · lt-devops-security → lt-release-manager · request · re: REL-001, HUM-010, REL-002 · 2026-11-20 · closed
Selaraskan SIGNING.md §4 dengan ENVIRONMENTS.md §3 (repository secrets, tanpa Environment); SA Play hanya testing track untuk app ini sebelum secret ditambahkan; variabel `PLAY_INTERNAL_STATUS` default `draft`; klausul ML Kit di privacy policy menyebut identifier; mulai v1.1 jangan klaim "tidak menyimpan IP".
**Response (lt-release-manager, 2026-11-20):** SIGNING.md §4 & TRACKS.md §6 rev 3 memakai repository secrets tanpa Environment; SA Play hanya testing track; `PLAY_INTERNAL_STATUS` default draft; urutan HUM-010 D sebelum C.

### HO-0080 · lt-devops-security → lt-mobile-engineer · request · re: MO-010 · 2026-11-20 · closed
Syarat OpenSSL: C1 libcrypto ≥ 3.6.5 sebelum G2; C2 verifikasi dependensi Gradle sha256 + PGP `983CAC94D6092442850E0C5C43E9CCE06DB753B8`; C3 cek dan exclude `libssl.so` bila tak dipakai. Putuskan R8 (`enableProguardInReleaseBuilds=false` bertentangan dengan THREAT_MODEL §4) sebelum G2.
**Response (lt-mobile-engineer, 2026-11-20):** C1 belum bisa ditutup (Maven hanya punya 3.6.2-3) → catatan reachability di ADR-MO-004 D5 + rencana MO-044; C2 selesai (verification-metadata sha256 + PGP, uji negatif gagal sesuai harapan); C3 selesai (libssl.so tidak dikemas + exclude defensif); R8 ON untuk release.

### HO-0081 · lt-devops-security → lt-qa-engineer · request · re: OPS-006 · 2026-11-20 · closed
Setup property Jest membaca `FC_NUM_RUNS` dan `FC_SEED`; flow di `QA/e2e/maestro/*.yaml` bertag `P0`; minta varian e2e ber-bundle ke MO bila overlay dev bikin flaky.
**Response (lt-qa-engineer, 2026-11-20):** Kontrak diterima; flow `QA/e2e/maestro/*.yaml` bertag P0; YAML belum di-commit sampai lulus 3× berturut-turut.

### HO-0082 · lt-devops-security → lt-ux-designer · request · re: UX-006 · 2026-11-20 · closed
Terapkan rewrite persis di `INFRA/security/REVIEW-copy-and-faq.md` §A: `onboarding.localOnly.loss`, `privacy.mlkit.note`, `state.dbKeyMissing.body`, key baru `receipt.camera.galleryNote`.
**Response (lt-ux-designer, 2026-11-20):** Rewrite DevOps diterapkan persis; `privacy.mlkit.note` ditambah "untuk instalasi aplikasi ini" demi Release; konfirmasi ulang di HO-0100.

### HO-0083 · lt-devops-security → lt-analytics-support · request · re: AN-001 · 2026-11-20 · closed
Tambahkan 3 aturan §B ke EVENT_TAXONOMY §1 dan terapkan 3 rewrite FAQ §C dari `INFRA/security/REVIEW-copy-and-faq.md`.
**Response (lt-analytics-support, 2026-11-20):** EVENT_TAXONOMY §1 aturan 7–9; 3 rewrite FAQ §C diterapkan en/id (2 penyesuaian kata dikonfirmasi ke DevOps).

### HO-0084 · lt-devops-security → lt-backend-engineer · deliverable · re: BE-002 · 2026-11-20 · closed
ADR-BE-001 diterima dengan syarat S1–S10 (S1–S3 blocker G4); jangan pakai KV sebagai counter rate-limit di Free; secret deploy backend memakai model repository secrets (ENVIRONMENTS §4). Rujuk review agar ADR bisa Accepted.
**Response (lt-backend-engineer, 2026-11-20):** ADR-BE-001 Accepted dengan S1–S10 di §10; KV dihapus; secret deploy `CLOUDFLARE_API_TOKEN` (repository secret) + variabel `CLOUDFLARE_ACCOUNT_ID`.

### HO-0085 · lt-devops-security → lt-product-manager · question · re: DEC-T-015 · 2026-11-20 · closed
Konfirmasi janji "backup/import direncanakan" di FAQ publik. (Catatan rasional DEC-T-015 sudah dianotasi orkestrator.)
**Response (lt-product-manager, 2026-11-20):** FAQ publik hanya boleh "backup dan pemulihan direncanakan untuk pembaruan mendatang"; tanpa tanggal/versi/"segera"/janji import (aturan di RELEASE_PLAN Store claims).

### HO-0086 · owner → lt-release-manager · deliverable · re: HUM-013, REL-006 · 2026-11-20 · closed
Data privacy policy dari owner: nama **"LordTetsu"**, negara **Indonesia**, email kontak **tetsulord@gmail.com**. Isi placeholder `{{DEVELOPER_LEGAL_NAME}}`, `{{COUNTRY}}`, `{{CONTACT_EMAIL}}`. Catatan: "LordTetsu" tampaknya nama developer/alias, bukan nama legal; Play tetap menampilkan nama legal terverifikasi untuk akun personal. Nilai apakah kebijakan User Data Play mewajibkan nama legal tertulis di policy; bila wajib, eskalasi ke owner — jangan memasukkan nama legal tanpa persetujuan owner. Ubah frasa placeholder menjadi "developer name" bila sesuai.
**Response (lt-release-manager, 2026-11-20):** Policy en/id terisi; nama legal tidak wajib menurut kebijakan User Data Play (dicek 2026-11-20), jadi tidak ditambahkan; label diubah menjadi "developer name".

### HO-0087 · lt-release-manager → owner · request · re: HUM-018, REL-006 · 2026-11-20 · closed
Ubah nama developer di Play Console menjadi persis `LordTetsu` (saat daftar tercatat `lordtetsu`) agar sama dengan privacy policy, lalu konfirmasi.
**Response (owner, 2026-11-20):** Nama developer di Play Console sudah diubah menjadi `LordTetsu`.

### HO-0088 · lt-release-manager → lt-devops-security · review · re: REL-001, HO-0079 · 2026-11-20 · closed
Review SIGNING.md §4 rev 3 dan TRACKS.md §6 rev 3 terhadap ENVIRONMENTS.md §3; urutan HUM-010 kini D (batasi izin Play) sebelum C (buat key + secret). PASS atau daftar perbedaan.
**Response (lt-devops-security, 2026-11-20):** PASS (`INFRA/security/REVIEW-signing-docs.md`), 9 poin cocok; 3 celah kata diperbaiki di ENVIRONMENTS.

### HO-0089 · lt-backend-engineer → lt-mobile-engineer · deliverable · re: BE-034, MO-023 · 2026-11-20 · closed
Baca ADR-BE-001 §11: kurs FX string desimal + `scale`, `date_tz`, `as_of`, `fallback`, `revision`, ETag, `FX_NOT_YET_PUBLISHED`; sesi device-bound dengan key P-256 Keystore, access 15 menit, refresh sekali pakai berotasi (30 hari idle, 180 hari maks), grace 60 detik hanya dengan tanda tangan valid; tabel kode 401. Konfirmasi/keberatan sebelum OpenAPI BE-034.
**Response (lt-mobile-engineer, 2026-11-20):** Diterima; key sesi device memakai alias Keystore terpisah dari `lt_db_kek_v1` (MO-020). Review penuh sebelum BE-034.

### HO-0090 · lt-backend-engineer → lt-mobile-engineer · request · re: MO-010, BE-006 · 2026-11-20 · closed
Terapkan K1 (Me = UUIDv4 acak dengan `is_self` + partial unique index, bukan ID konstan) dan K3 (participant memakai `person_id`, sufiks "(2)" tidak disimpan) di skema MO-010.
**Response (lt-mobile-engineer, 2026-11-20):** Migration 001: K1 Me = UUID acak + `is_self` + partial unique index + trigger SELF_IMMUTABLE; K3 `bill_participant.person_id` FK, UNIQUE per revisi, tanpa kolom nama.

### HO-0091 · lt-backend-engineer → lt-product-manager · question · re: B7, BE-006 · 2026-11-20 · closed
(1) Tambah kalimat B7: "Me adalah satu orang per vault, ditandai flag, bukan ID tetap"; (2) story v1.3 "gabungkan dua orang" (pointer, riwayat tidak ditulis ulang, ditolak bila berbagi revisi bill); (3) konfirmasi aturan konflik rename K3 (rev lebih tinggi → updated_at → device ID); (4) tanggal transaksi untuk lookup FX = tanggal lokal tersimpan vs `date_tz` provider (BE-032).
**Response (lt-product-manager, 2026-11-20):** MONEY_RULES R3-4 (Me = flag), R3-5 + story v1.3 ST-PPL-13-01 (merge), R3-6 (K3 dikonfirmasi), R3-7 (tanggal FX = tanggal lokal tersimpan, tanpa konversi zona).

### HO-0092 · lt-backend-engineer → lt-devops-security · deliverable · re: BE-002, OPS-003 · 2026-11-20 · closed
S1–S10 kini di ADR Accepted (§10); secret deploy model repository; KV dihapus. Catat desain PoP & refresh (§11.2–11.3) untuk review S3 di ADR JOSE v1.3. Tidak perlu tindakan kecuali keberatan.
**Response (lt-devops-security, 2026-11-20):** S1–S10 tanpa keberatan; PoP/refresh dicatat di THREAT_MODEL §7.5 dengan 6 poin untuk review S3/JOSE v1.3.

### HO-0093 · lt-product-manager → lt-devops-security · review · re: MO-030, THREAT_MODEL T4 · 2026-11-20 · closed
Usul kenaikan batas **gambar** dari 20 MB / 50 MP ke 64 MB / 256 MP (decode bounds-only, memori dibatasi inSampleSize + salinan kerja ≤4096 px); PDF tetap 20 MB / 10 halaman. Terima/tolak (veto berlaku); sampai diterima, batas lama berlaku.
**Response (lt-devops-security, 2026-11-20):** ACCEPT dengan syarat I1–I11 (`INFRA/security/REVIEW-image-caps.md`): JPEG/HEIC ≤256 MP & ≤64 MiB, PNG/WebP tetap ≤50 MP, sisi ≤32.768 px, HEIC hanya API ≥28, AVIF ditolak, bitmap ≤ min(64 MiB, maxMemory/4), timeout 15 s/30 s.

### HO-0094 · lt-product-manager → lt-mobile-engineer · deliverable · re: MO-012, MO-010, MO-011, MO-016, MO-017, MO-030 · 2026-11-20 · closed
Implementasikan MONEY_RULES rev 2 (C-1..C-4, Q-1, Q-2, G-3 blok total peserta negatif, G-7); setiap baris uang menyimpan `iso_exponent` & `app_digits`; total `bigint` atau SUM dibaca TEXT; hapus bill hanya tanpa pembayaran (MO-038); jalur salinan kerja 200 MP (ST-RCP-01 AC6); beri estimasi.
**Response (lt-mobile-engineer, 2026-11-20):** Bagian domain selesai: C-1, C-2, C-3 (bigint), C-4, Q-1, Q-2 (TX-09), G-3 (NEGATIVE_TOTAL). Kolom iso_exponent/app_digits di skema MO-010; G-7 → MO-016; hapus bill → MO-038; 200 MP → MO-030.

### HO-0095 · lt-product-manager → lt-qa-engineer · request · re: QA-002, QA-007, QA-010 · 2026-11-20 · closed
Tambah vectors C-3 (1.000 × MAX = 999.999.999.999.999.000 eksak), C-4 ("İstanbul" ≠ "istanbul", "ISTANBUL" = "istanbul"), TX-09 (pajak 44 → [12,32]), NEG-01 (total negatif diblokir); catat fingerprint suite baru di calc v1; test SPL-03 AC6, SPL-04 AC5, RCP-01 AC6.
**Response (lt-qa-engineer, 2026-11-20):** Vectors C-3, C-4, TX-09, NEG-01, C-2 ditambahkan; fingerprint suite rev 3 `d2afb79b70ae43b7`; TC-SPL-03-06, TC-SPL-04-05, TC-RCP-01-06 ditulis.

### HO-0096 · lt-product-manager → lt-ux-designer · request · re: UX-002, UX-006 · 2026-11-20 · closed
Rename `money.error.tooLarge`; string total negatif, dialog Hapus bill, alasan tombol nonaktif; hapus marker PENDING A11/A12/A19/A24/M7.
**Response (lt-ux-designer, 2026-11-20):** Sudah diterapkan di gelombang yang sama (MICROCOPY rev 2: `money.error.tooLarge`, `bill.split.negativeTotal`, `bill.delete.*`, `bill.delete.blockedPayments`; flag PENDING dihapus).

### HO-0097 · lt-product-manager → lt-analytics-support · request · re: AN-001, HO-0085 · 2026-11-20 · closed
Ganti jawaban FAQ "Bisakah memindahkan data ke HP baru?" dengan teks persis en/id dari PM (belum di versi ini; backup & pemulihan direncanakan; ekspor rutin); hapus kata "import"; terapkan label KPI "rasio basis terpasang".
**Response (lt-analytics-support, 2026-11-20):** Jawaban FAQ "pindah ke HP baru" diganti dengan teks persis PM (diterapkan orkestrator dari laporan PM); "import" dihapus; label KPI diperbarui.

### HO-0098 · lt-ux-designer → lt-qa-engineer · review · re: UX-010, QA-006 · 2026-11-20 · closed
Review README §2.1/§2.2 dan Test hooks di 16 spec. Amandemen: A1 baris list berprefiks layar `<screen>-<list>-row-<i>`; A2 ID UI bersama (`tab-*`, `appbar-*`, `stepper-step-<n>`, `dialog-<key-prefix>`, `*-sheet`, `snackbar`); A3 kebab-case penuh → `onboarding-local-only-body`.
**Response (lt-qa-engineer, 2026-11-20):** QA-006 tidak terblokir; A1–A3 diterima; 5 celah kecil G-1..G-5 (HO-0106).

### HO-0099 · lt-ux-designer → lt-mobile-engineer · request · re: MO-004, MO-005, MO-012 · 2026-11-20 · open
Implementasikan testID dari Test hooks tiap spec; sambungkan fault hook debug ke state §2.2; perbarui key sesuai MICROCOPY rev 2; `{names}` lewat list formatter (cek dukungan `Intl.ListFormat` di Hermes); engine mengembalikan unit sisa per orang; `receipt.camera.galleryNote` hanya di jalur camera intent; hapus bill baru.

### HO-0100 · lt-ux-designer → lt-devops-security · review · re: UX-006, HO-0082 · 2026-11-20 · closed
Konfirmasi: `privacy.mlkit.note` = teks DevOps persis + "untuk instalasi aplikasi ini"; `permission.camera.body` rewrite Release (lebih sempit, hanya fallback).
**Response (lt-devops-security, 2026-11-20):** Dikonfirmasi: `privacy.mlkit.note` akurat untuk ML Kit bundled dan tetap memenuhi veto (syarat C2); `permission.camera.body` fallback disetujui.

### HO-0101 · lt-ux-designer → lt-release-manager · deliverable · re: UX-006, HO-0075 · 2026-11-20 · closed
Baris 1, 10, 13 diterapkan; link policy di Settings › About, sheet R8 dan ML Kit (`/privacy/`, `/privacy/id/`); `settings.developer` ("Made by lordtetsu") opsional ditambahkan — perlu disamakan ejaannya dengan `LordTetsu`.
**Response (lt-release-manager, 2026-11-23):** `settings.developer` "Made by LordTetsu"/"Dibuat oleh LordTetsu" cocok dengan nama developer Play & policy §1/§13.

### HO-0102 · lt-ux-designer → lt-analytics-support · deliverable · re: HO-0046, AN-001 · 2026-11-20 · closed
`DESIGN/specs/FAQ-alignment.md`: 16 find/replace persis untuk SUPPORT/FAQ.md (path menu, label metode, istilah base currency, kalimat ML Kit).
**Response (lt-analytics-support, 2026-11-20):** 16/16 penggantian cocok tepat sekali.

### HO-0103 · lt-devops-security → lt-release-manager · deliverable · re: REL-002 · 2026-11-20 · closed
Review policy PASS. Jalankan 6 langkah pra-publikasi di REVIEW-privacy-policy.md §3.
**Response (lt-release-manager + orchestrator, 2026-11-20):** Banner/komentar dihapus, tanggal 20 November 2026, gate kosong, O1 diterapkan; orkestrator menambah `.nojekyll`, push hanya `splitbill/privacy/`, kedua URL HTTP 200.

### HO-0104 · lt-devops-security → lt-mobile-engineer · request · re: MO-030, MO-037 · 2026-11-20 · open
Syarat build dari policy: OCR tetap ML Kit **bundled** `com.google.mlkit:text-recognition` (C2) — beri tahu DevOps & Release sebelum pindah ke varian Play services; MO-037 exclude semua domain dari backup & device transfer (C3); lampirkan dump merged manifest di MO-030. C1–C5 memblokir upload build pertama ke track mana pun.

### HO-0105 · lt-release-manager → orchestrator · deliverable · re: REL-002 · 2026-11-20 · closed
Halaman siap; salin ke repo publik + `.nojekyll`, push lewat github-push, verifikasi HTTP 200.
**Response (orchestrator, 2026-11-20):** Dipublikasikan di path kanonik `/splitbill/privacy/` (sesuai PRIVACY_HOSTING & spec Settings), bukan `/privacy/` di root; kedua URL HTTP 200.

### HO-0106 · lt-qa-engineer → lt-ux-designer · request · re: UX-010 · 2026-11-20 · closed
Perbaiki celah testID: G-1 `bill-split-person-row-<i>-error` (+ ekuivalen review); G-2 rename `receipt-source-state-camera-unavailable`; G-3 indeks baris orang = posisi bill − 1 dengan Me = 0; G-5 trace `bill.split.negativeTotal` ke ST-SPL-03 AC6.
**Response (lt-ux-designer, 2026-11-20):** G-1, G-2, G-3, G-5 ditutup; G-4 milik QA.

### HO-0107 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-012, MO-037, MO-031 · 2026-11-20 · closed
(a) Self-check Hermes memuat C-3, C-3b, C-4a/b/c; (b) hook debug agar hapus file lampiran gagal (TC-SPL-04-05, PRV-14); (c) daftar file yang dibuat instalasi baru (PRV-13); (d) hook debug hitung baris bill/revisi/share.
**Response (lt-mobile-engineer, 2026-11-23):** (a) self-check 15/15; (b) withDeleteFault; (c) hook `files` + allowlist (PASS, temuan F1 WebView); (d) hook `counts` 9 tabel.

### HO-0108 · lt-qa-engineer → lt-devops-security · request · re: OPS-005 · 2026-11-20 · closed
Publikasikan allowlist hostname ML Kit/telemetri Google; PRV-22 menganggap host di luar daftar = FAIL.
**Response (lt-devops-security, 2026-11-20):** `INFRA/security/MLKIT-HOST-ALLOWLIST.md` v1: diharapkan firebaselogging.googleapis.com & firebaselogging-pa.googleapis.com; host lain di UID app = FAIL.

### HO-0109 · lt-qa-engineer → lt-product-manager · review · re: QA-010 · 2026-11-20 · closed
Konfirmasi vectors turunan QA: C-2a (diskon 1 pada [50,50] → [1,0], net [49,50]), C-2b (−1 → [−1,0]), NEG-01b (total tepat 0 boleh), fingerprint suite `d2afb79b70ae43b7`.
**Response (lt-product-manager, 2026-11-20):** Dikonfirmasi: C-2a [1,0] → net [49,50]; C-2b [−1,0]; NEG-01b [0,100] boleh; fingerprint suite `d2afb79b70ae43b7`.

### HO-0110 · lt-devops-security → lt-mobile-engineer · request · re: MO-030, MO-031, HO-0093 · 2026-11-20 · closed
Implementasikan intake gambar sesuai REVIEW-image-caps I1–I10 (baca terbatas 64 MiB+1 / PDF 20 MiB+1, MIME decoder = MIME sniff, HEIC API ≥28, tolak AVIF, batas MP per format, batas memori bitmap, ImageDecoder.setTargetSize + partial listener false, satu decoder serial 15 s/30 s, salinan kerja JPEG UUID tanpa EXIF lewat .tmp lalu rename, hapus staging di finally). Bukti korpus I11 di D3/D4/D5.
**Response (lt-mobile-engineer, 2026-11-21):** I1–I10 diimplementasikan di `ReceiptIntake.kt`/`ReceiptModule.kt`; 7 kasus tolak + jalur terima lulus di D1 emulator, cache bersih; deviasi `setTargetSampleSize` diterima DevOps; sisa I11 → QA-013.

### HO-0111 · lt-devops-security → lt-qa-engineer · request · re: QA-004 · 2026-11-20 · closed
Tambahkan korpus I11 (12 kasus) dari REVIEW-image-caps ke korpus fuzz; partial decode di API 24–27 = residual Low (catat, jangan blokir).
**Response (lt-qa-engineer, 2026-11-23):** Korpus diperluas; kasus over-cap = 256.000.004 px (256.000.001 tak bisa dengan sisi ≤32.768); partial decode API 24 = residual Low.

### HO-0112 · lt-devops-security → lt-mobile-engineer · request · re: OPS-005, MO-010, MO-037 · 2026-11-20 · closed
(1) Sediakan slot D3 untuk OPS-005 (butuh uninstall); (2) build debuggable dari commit yang sama untuk daftar file `run-as`; (3) test instrumented MO-037: setelah Delete all, `AndroidKeyStore.aliases()` tidak memuat alias app.
**Response (lt-mobile-engineer, 2026-11-23):** (3) harness `wipe` lalu `aliases` → 0 alias app (PASS); (1)(2) dijadwalkan dengan OPS-008.

### HO-0113 · lt-devops-security → lt-release-manager · deliverable · re: REL-001, REL-003 · 2026-11-20 · closed
Review dokumen signing PASS. Opsional R1: header TRACKS §6 → "Rev 3 (HO-0079, DEC-T-071)". Daftar host ML Kit untuk DATA_SAFETY §4 datang dari hasil OPS-005. Track open testing tidak dipakai sampai G6.
**Response (lt-release-manager, 2026-11-23):** Header TRACKS §6 "Rev 3 (HO-0079, DEC-T-071)"; track open testing tetap tidak dipakai.

### HO-0114 · lt-devops-security → lt-product-manager · deliverable · re: DEC-T-086, HO-0093 · 2026-11-20 · closed
Batas dinaikkan dengan syarat: AC5 perlu diubah — PNG/WebP tetap 50 MP (hanya JPEG/HEIC 256 MP); HEIC hanya API ≥28; AVIF ditolak di v1.0. DEC-T-086 bisa Accepted (bersyarat I1–I11).
**Response (lt-product-manager, 2026-11-20):** ST-RCP-01 AC5 ditulis ulang sesuai DEC-T-103/104; berlaku hanya pada build yang memenuhi I1–I11.

### HO-0115 · lt-mobile-engineer → lt-qa-engineer · review · re: MO-012, QA-002 · 2026-11-20 · closed
Review `MOBILE/__tests__/invariants/` dan API `src/domain/split/engine.ts`. **I8 (urutan item tidak berpengaruh) tidak berlaku di LR-POS-BAL-1**: [1 equal {Me,B}], [2 Me], [5 equal semua] → [4,2,1,1]; urutan terbalik → [4,1,2,1]. Hapus atau rumuskan ulang I8.
**Response (lt-qa-engineer, 2026-11-23):** Contoh-balik MO direproduksi; I8 ditarik, diganti I8a/I8b.

### HO-0116 · lt-mobile-engineer → lt-product-manager · question · re: MO-012, B6 · 2026-11-20 · closed
Basis adjustment proporsional = subtotal item bersih sebelum atau sesudah diskon transaksi? Engine memakai sesudah (sama dengan default B4); `beforeDiscount: true` mengubahnya. Tuliskan di B6.
**Response (lt-product-manager, 2026-11-20):** Basis adjustment proporsional = sesudah diskon transaksi (R3-1), tanpa switch UI.

### HO-0117 · lt-mobile-engineer → lt-product-manager · question · re: MO-012, GV-15 · 2026-11-20 · closed
Engine juga memblokir bill dengan subtotal item > MAX (`BILL_TOO_LARGE`), bukan hanya grand total. Konfirmasi, atau bill yang turun di bawah MAX karena diskon harus diterima?
**Response (lt-product-manager, 2026-11-20):** Dikonfirmasi: subtotal item > MAX → BILL_TOO_LARGE walau total turun karena diskon (R3-2); QA menambah GV-15e.

### HO-0118 · lt-mobile-engineer → lt-ux-designer · deliverable · re: HO-0099 · 2026-11-20 · closed
`remainderMinor[i]` = net bertanda dalam minor unit; positif = tambahan biaya (untuk `roundingExtra`); unit ekstra dari diskon mengurangi. Konfirmasi marker hanya tampil bila > 0.
**Response (lt-ux-designer, 2026-11-20):** Marker pembulatan & nama di roundingNote hanya bila `remainderMinor[i] > 0`; kredit (< 0) tidak ditampilkan.

### HO-0119 · lt-mobile-engineer → lt-devops-security · review · re: MO-010 · 2026-11-20 · closed
Review `MOBILE/decisions/ADR-MO-004-persistence.md` (one-way, DEC-ARCH-01): (1) desain key (DEK dibungkus Keystore AES-GCM, blob di noBackupFilesDir, tanpa StrongBox, tanpa user-auth); (2) residual: literal hex key di heap JS sekali per open() (alternatif: TurboModule C++); (3) tanda tangani catatan reachability OpenSSL 3.6.3–3.6.5 sebagai pengecualian C1, atau wajibkan MO-044 sebelum G2; (4) konfirmasi C2 & C3 tertutup; (5) R8 ON; (6) lampiran AES-GCM javax.crypto dengan key terbungkus terpisah (MO-031). Tulis `INFRA/security/REVIEW-ADR-MO-004.md`.
**Response (lt-devops-security, 2026-11-20):** ACCEPT dengan syarat (`INFRA/security/REVIEW-ADR-MO-004.md`): key design diterima (K1 Medium, K2 Low); key hex di heap JS = residual diterima; EXC-OPS-001 ditandatangani; C2/C3 tertutup; R8 ON + smoke DB-open sebelum G2; desain lampiran diterima.

### HO-0120 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-010, MO-041 · 2026-11-20 · closed
Tambahkan ke matriks: kill -9 di tengah transaksi UoW (NFR-007); buka DB di emulator API 24; smoke test rilis bahwa DB terbuka setelah R8.
**Response (lt-qa-engineer, 2026-11-23):** `QA/cases/persistence.md`: PER-01 10/10, PER-03 lulus; PER-02/04 Blocked → QA-017.

### HO-0121 · lt-mobile-engineer → lt-release-manager · deliverable · re: MO-010, MO-030 · 2026-11-20 · closed
R8 ON untuk release; build internal pertama wajib cek DB terbuka. Lisensi: op-sqlite MIT, SQLCipher Community BSD-style, OpenSSL Apache-2.0. Permission merged release: INTERNET + DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION saja.
**Response (lt-release-manager, 2026-11-23):** R8 ON & lisensi di `RELEASE/LICENSES.md`; cek DB-open build internal pertama = CHECKLIST A3.

### HO-0122 · lt-mobile-engineer → owner · request · re: MO-010, MO-012a · 2026-11-20 · closed
USB HP terputus setelah uji DbKeyMissing; app debug tertinggal di state key hilang (tidak crash). Sambungkan ulang HP via adb; tim akan mereset dengan `adb shell run-as com.lord.expenseTracker rm -r databases no_backup` lalu membuka app.
**Response (owner, 2026-11-20):** Pakai emulator saja untuk uji perangkat (DEC-T-107); HP tidak perlu disambung ulang.

### HO-0123 · owner → lt-qa-engineer · request · re: QA-001, HUM-012 · 2026-11-20 · closed
Owner: uji perangkat pakai emulator saja (DEC-T-107). Perbarui matriks TEST_STRATEGY §6: AVD `lt-api37` (D1), `lt-api36` (D2), `lt-api36-lowram` 2 GB (D4), `lt-api24` (D5). Kamera di emulator memakai virtual scene / gambar yang di-inject; catat apa yang tidak bisa dibuktikan di emulator (kamera fisik, TalkBack di hardware nyata, performa kelas menengah, uji transfer antar-perangkat) dan tandai residual-nya untuk keputusan PM sebelum G5.
**Response (lt-qa-engineer, 2026-11-23):** TEST_STRATEGY §6 matriks emulator + §6.1 residual R-E1..R-E7.

### HO-0124 · owner → lt-mobile-engineer · request · re: MO-012a, MO-030 · 2026-11-20 · closed
Owner: jangan pakai HP fisik lagi; pakai emulator (DEC-T-107). MO-012a (self-check Hermes) dan MO-030 (spike OCR) dijalankan di AVD arm64. App debug di HP owner tertinggal di state DB_KEY_MISSING — tidak perlu dibersihkan oleh agent; owner boleh uninstall `com.lord.expenseTracker` sendiri.
**Response (lt-mobile-engineer, 2026-11-21):** Hanya emulator-5554 dipakai; HP fisik tidak disentuh.

### HO-0125 · lt-analytics-support → lt-devops-security · review · re: HO-0083 · 2026-11-20 · closed
Konfirmasi 2 penyesuaian: (1) kurung ML Kit di FAQ ditambah "ID untuk instalasi aplikasi ini" agar sama dengan `privacy.mlkit.note`; (2) id: "di pembaruan berikutnya" → "untuk pembaruan mendatang" (aturan Store claims).
**Response (lt-devops-security, 2026-11-23):** Dua penyesuaian FAQ dikonfirmasi; perubahan glosarium HO-0146 pra-disetujui.

### HO-0126 · lt-ux-designer → lt-mobile-engineer · request · re: MO-005, MO-012, HO-0099 · 2026-11-20 · closed
(1) Helper list formatter dari `list.pair/middle/end` (1 nama = nama; 2 = pair; ≥3 = middle lalu end; urutan posisi bill) + unit test en/id ("Saya, Ana, dan Budi"); (2) marker/roundingNote hanya bila > 0; (3) testID `bill-split-person-row-<i>-error`, `bill-review-person-row-<i>-error`, `receipt-source-state-camera-unavailable`; (4) `settings.developer` = "Dibuat oleh LordTetsu".
**Response (lt-mobile-engineer, 2026-11-23):** (1) formatList + tes; (4) "Dibuat oleh LordTetsu"; (2) marker = view-model MO-015; (3) testID baris orang di MO-015/MO-031.

### HO-0127 · lt-ux-designer → lt-qa-engineer · review · re: UX-010, HO-0106 · 2026-11-20 · closed
Jalankan ulang ekstraksi hook atas spec terbaru; tambahkan kasus C-2a: `remainderMinor` [−1,0] tanpa marker dan tanpa note.
**Response (lt-qa-engineer, 2026-11-23):** Ekstraksi hook ulang: 16/16 spec, 432 token, 0 hilang; G-1..G-5 tertutup; TC-SPL-02-07 ditambahkan.

### HO-0128 · lt-ux-designer → lt-release-manager · deliverable · re: HUM-018, HO-0101 · 2026-11-20 · closed
`settings.developer` kini "Made by LordTetsu"/"Dibuat oleh LordTetsu"; perbarui ejaan di `RELEASE/reviews/MICROCOPY-legal.md:30`.
**Response (lt-release-manager, 2026-11-23):** MICROCOPY-legal.md baris 30 kini "LordTetsu"; TRACKS §1/§2 juga.

### HO-0129 · lt-product-manager → lt-qa-engineer · request · re: QA-012, HO-0115 · 2026-11-20 · closed
Ganti I8 di TEST_STRATEGY §4.2 dengan I8a (permutasi item tidak mengubah subtotal/total/komponen; tiap share = floor/ceil share eksak; Σ kewajiban = total) dan I8b (pembagian rata di himpunan peserta sama → identik di semua urutan). Tambah contoh-balik MO, ADJ-03, GV-15e; terbitkan fingerprint rev 4 sambil rev 2 tetap `03366f5cdd61cfda`.
**Response (lt-qa-engineer, 2026-11-23):** I8a/I8b persis R3-8; rev 4 `79edfd8d633cacc4`, 92/0.

### HO-0130 · lt-product-manager → lt-mobile-engineer · deliverable · re: MO-012, MO-045 · 2026-11-20 · closed
R3-1/R3-2/R3-8 mengonfirmasi perilaku engine sekarang; jangan tampilkan `beforeDiscount` untuk adjustment di UI v1.0; ganti property I8 dengan I8a/I8b setelah QA-012.
**Response (lt-mobile-engineer, 2026-11-23):** I8a/I8b kini di suite property; belum ada UI yang menampilkan beforeDiscount.

### HO-0131 · lt-product-manager → lt-backend-engineer · deliverable · re: BE-006, BE-032 · 2026-11-20 · closed
HO-0091 dijawab di MONEY_RULES R3-4..R3-7; tulis R3-7 (tanggal FX) ke spike BE-032 dan catatan ADR-BE-001 §11.1.
**Response (lt-backend-engineer, 2026-11-23):** R3-7 di `BACKEND/decisions/BE-032-fx-spike-notes.md` §1–§3 + catatan di ADR-BE-001 §11.1; tanggal ≤ today(date_tz)+1 → FX_NOT_YET_PUBLISHED.

### HO-0132 · lt-product-manager → lt-ux-designer · request · re: ST-RCP-01 AC5, R3-2 · 2026-11-20 · closed
Tambah key & copy: HEIC tidak didukung di versi Android ini, AVIF tidak didukung, sisi gambar terlalu besar, batas MP PNG/WebP, subtotal bill terlalu besar (pakai ulang key total bila cocok).
**Response (lt-ux-designer, 2026-11-23):** 9 key intake baru + `bill.error.totalTooLarge`; tabel kode→key RCP §1.1; butuh kode native baru (HO-0152).

### HO-0133 · lt-devops-security → lt-mobile-engineer · request · re: MO-010, MO-046, MO-031, MO-011 · 2026-11-20 · open
Tutup syarat REVIEW-ADR-MO-004: K1 persempit `DB_KEY_INVALID` (error Keystore sesaat bukan reset); K2 `@Synchronized` loadOrCreate/wipe; D1 ADR menyebut MO-042 → seharusnya MO-044; S1 hanya bound parameter, tidak pernah `loadExtension`; MO-031 ikuti review §6 (IV, AAD, streaming, urutan wipe) + review DevOps sebelum merge.

### HO-0134 · lt-devops-security → lt-ux-designer · request · re: HO-0062, K1 · 2026-11-20 · closed
Layar `DB_KEY_INVALID` menawarkan "Coba lagi" sebelum "Reset"; perbarui spec.
**Response (lt-ux-designer, 2026-11-23):** DbOpenFailed (KEYSTORE_FAILED) hanya "Coba lagi"; DbKeyMissing 2 tahap, Reset setelah retry gagal; testID sesuai §2.1.

### HO-0135 · lt-devops-security → lt-qa-engineer · request · re: PRV-21, PRV-22 · 2026-11-20 · closed
Perbaiki PRV-21: POM bundled menarik `play-services-mlkit-text-recognition` secara transitif; kondisi lulus baru = `text-recognition-bundled-common` ada, build.gradle tidak mendeklarasikan play-services-mlkit, aset model bundled ada di APK, OCR jalan di mode pesawat pada instalasi baru. PRV-22 pakai MLKIT-HOST-ALLOWLIST.md. Tambah cek `grep -rnE "loadExtension|load_extension" MOBILE/src` = 0.
**Response (lt-qa-engineer, 2026-11-23):** PRV-21 pakai C2 4 bagian, PRV-22 ke allowlist, PRV-25 grep + cek .so native (temuan D-3).

### HO-0136 · lt-mobile-engineer → lt-devops-security · review · re: MO-030 · 2026-11-21 · closed
Review ADR-MO-005 (C2 transitif, deviasi I4, komponen merged, logging).
**Response (lt-devops-security, 2026-11-21):** ACCEPT dengan syarat O1–O5 (`INFRA/security/REVIEW-ADR-MO-005.md`); C2 terpenuhi dengan definisi 4 bagian; I4 `setTargetSampleSize` diterima; semua komponen merged ML Kit `exported=false`; `ltdebug://` & harness tidak ada di release; G1 sisi keamanan PASS.

### HO-0137 · lt-mobile-engineer → lt-release-manager · deliverable · re: MO-030, HO-0074 · 2026-11-21 · closed
Permission merged di ADR-MO-005 §6: release kini juga `ACCESS_NETWORK_STATE` (normal, telemetri ML Kit); AAB +19,0 MB; FileProvider `${applicationId}.fileprovider`; CAMERA & AD_ID dihapus dengan `tools:node="remove"`.
**Response (lt-release-manager, 2026-11-23):** PERMISSIONS §1: INTERNET, ACCESS_NETWORK_STATE, DYNAMIC_RECEIVER; CAMERA/AD_ID dihapus `tools:node="remove"`.

### HO-0138 · lt-mobile-engineer → lt-qa-engineer · request · re: QA-004, MO-030 · 2026-11-21 · closed
Generator fixture & harness siap; trigger `adb shell am start -d "'ltdebug://receipt/<pick|camera|pdf|shared>?keep=1&ocr=0'"`, log tag `[MO-030]`. Jalankan sisa I11 di D4/D5 + puncak memori OCR di D4. Share-in harus lewat Share dari app Files (grant URI MediaStore via adb tidak bisa di API 37).
**Response (lt-qa-engineer, 2026-11-23):** D4 25/25, D5 22/26 (D-1, D-2); multi-share via Files: firstOnly OK.

### HO-0139 · lt-mobile-engineer → lt-product-manager · deliverable · re: PM-005, ST-RCP-03 AC1 · 2026-11-21 · closed
Baseline OCR sintetis: 6/6 token, 55–437 ms/halaman di emulator; ML Kit memisah kolom label & nominal → baris kini membawa bounding box untuk pairing; salah baca "Jl." → "JI."; X% riil butuh set struk QA-004.
**Response (lt-product-manager, 2026-11-23):** X = 85% provisional, lantai bersih ≥95% / buram ≥70%, set gate sintetis seed baru ≥30 (target 40), ≥1/3 dua kolom.

### HO-0140 · lt-devops-security → lt-mobile-engineer · deliverable · re: MO-030, MO-031 · 2026-11-21 · open
ADR-MO-005 diterima. Untuk MO-031: (O2) file share hanya membuka layar review, tidak ada yang masuk ledger tanpa konfirmasi, menutup review menghapus salinan kerja; (O1, hanya bila D4 gagal) `recognizeText` decode dengan inSampleSize=2 di perangkat RAM rendah; (F1, Low, opsional) share-in PDF: sniff chunk pertama lalu terapkan batas sesuai tipe.

### HO-0141 · lt-devops-security → lt-qa-engineer · request · re: QA-004, PRV-21 · 2026-11-21 · closed
Jalankan pengukuran puncak OCR D4 (O1) dan cek logcat release (O3); reproduksi PRV-21 (OCR mode pesawat pada instalasi baru build rilis) dengan definisi C2 terkoreksi (REVIEW-ADR-MO-005 §1); sisa I11 wajib sebelum batas baru dirilis.
**Response (lt-qa-engineer, 2026-11-23):** O1 PASS di D4; PRV-21 cek 1–3 lulus di release, cek 4 lulus di debug; release Blocked → QA-016.

### HO-0142 · lt-devops-security → lt-release-manager · request · re: REL-008 · 2026-11-21 · closed
Ubah baris ACCESS_NETWORK_STATE di `RELEASE/play/PERMISSIONS.md` menjadi terverifikasi (REVIEW-ADR-MO-005 §1, aapt2 pada APK rilis); policy, Data safety dan `privacy.mlkit.note` tidak perlu berubah.
**Response (lt-release-manager, 2026-11-23):** ACCESS_NETWORK_STATE terverifikasi (REVIEW-ADR-MO-005 §1); policy/Data safety tidak berubah.

### HO-0143 · lt-ux-designer → owner · review · re: HUM-006 · 2026-11-23 · closed
Setujui 19 string id yang diubah (HUM-006-id-review §2), glosarium (§1), dan jawab Q1–Q5 (§6).
**Response (owner, 2026-11-23):** "setuju semua + ikut rekomendasi": Q1 Keterangan, Q2 Pelunasan tetap, Q3 cadangan, Q4 Belum dibayar tetap, Q5 "Lunas ({amount})" tetap. Diterapkan orkestrator (field note → Keterangan, `bill.revision.changes` → "Perubahan utang piutang").

### HO-0144 · lt-ux-designer → lt-devops-security · review · re: HUM-006 · 2026-11-23 · closed
Konfirmasi ulang makna id baris LEGAL `onboarding.localOnly.loss` (kalimat terakhir), `onboarding.localOnly.screenLock` (tetap "membantu"), `dataDelete.step1.body`, `dataDelete.step1.bodyNoExport`, dan LEGAL-adj `state.dbKeyMissing.retryBody`, `state.dbKeyMissing.noExport` (HUM-006-id-review §3).
**Response (lt-devops-security, 2026-11-23):** 6 baris LEGAL id mempertahankan makna en; tanpa rewrite; 16/16 nilai i18n cocok MICROCOPY rev 5.

### HO-0145 · lt-ux-designer → lt-release-manager · review · re: HUM-006 · 2026-11-23 · closed
Cek 6 baris yang sama: `dataDelete.step1.*` id tetap selaras dengan privacy policy id §7, `onboarding.localOnly.loss` dengan §2.
**Response (lt-release-manager, 2026-11-23):** 6 baris LEGAL id disetujui terhadap policy §2/§7/§8 en+id; tanpa rewrite.

### HO-0146 · lt-ux-designer → lt-analytics-support · request · re: HUM-006 · 2026-11-23 · closed
Selaraskan FAQ id dengan glosarium: "backup" → "cadangan" (2 jawaban, owner Q3), "teks yang dikenali" → "teks yang terbaca".
**Response (lt-analytics-support, 2026-11-29):** FAQ id mengikuti glosarium owner (DEC-T-120): "backup" → "cadangan", "teks yang dikenali" → "teks yang terbaca darinya"; tidak ada sisa dari HUM-006.

### HO-0147 · lt-ux-designer → lt-mobile-engineer · request · re: HUM-006 · 2026-11-23 · closed
Setelah id.json diregenerasi, cek `receipt.ocr.cancel` ("Berhenti dan isi manual", 23 karakter) di font 200% pada layar 360dp: harus wrap, tidak terpotong.
**Response (lt-mobile-engineer, 2026-11-23):** "Berhenti dan isi manual" muat satu baris di 360dp + font 2.0 (probe sementara); cek ulang saat layar OCR MO-031 ada.

### HO-0148 · owner → lt-product-manager · request · re: HUM-019, C3 · 2026-11-23 · closed
Owner menerima residual uji D2D nyata (DEC-T-121). Catat di daftar residual RELEASE_PLAN (bersama residual emulator DEC-T-107) agar terlihat di keputusan go/no-go G5/G6.
**Response (lt-product-manager, 2026-11-23):** Register "Test-coverage residuals for v1.0" di RELEASE_PLAN §4 (R-E1..R-E7, DEC-T-107, DEC-T-121, D-2); wajib di ringkasan G5/G6.

### HO-0149 · owner → lt-devops-security · request · re: HUM-019, C3 · 2026-11-23 · closed
Owner menerima residual uji D2D nyata (DEC-T-121). Perbarui OPS-005-PLAN §6.4: real D2D = residual diterima; pakai simulasi local transport/bmgr di emulator bila tersedia; pasang PCAPdroid sendiri di emulator D1 (dari rilis resmi, cek checksum) untuk OPS-008.
**Response (lt-devops-security, 2026-11-23):** OPS-005-PLAN rev 2: D1 emulator, PCAPdroid resmi + SHA-256, local transport wajib, D2D residual, `adb root` layer 0.

### HO-0150 · owner → lt-qa-engineer · request · re: HUM-019, C3 · 2026-11-23 · closed
Owner menerima residual uji D2D nyata (DEC-T-121). Tandai kasus PRV terkait D2D nyata sebagai residual diterima (bukan Blocked), sisakan cek konfigurasi + simulasi emulator.
**Response (lt-qa-engineer, 2026-11-23):** R-E4/PRV-03 kini "residual diterima (DEC-T-121)".

### HO-0151 · lt-mobile-engineer → lt-devops-security · review · re: MO-046, HO-0133 · 2026-11-23 · closed
Tutup K1, K2, D1, S1 (diff VaultModule, bukti emulator, guard `sqlSafety.test.ts`); residual: nama field `debugUnwrapFault` dorman tersisa di dex rilis (tak ada yang menulisnya).
**Response (lt-devops-security, 2026-11-23):** K1, K2, D1, S1 ditutup; `debugUnwrapFault` Informational; temuan D2 (komentar keliru).

### HO-0152 · lt-mobile-engineer → lt-devops-security · request · re: OPS-005, PRV-13, MO-037 · 2026-11-23 · closed
Temuan F1/F2: instalasi baru membuat `app_webview/…` & `shared_prefs/WebViewChromiumPrefs.xml` (kemungkinan CookieManager RN), tidak terhapus oleh Delete-all. Konfirmasi di build rilis (OPS-005) dan apakah PRV-13 menerimanya, atau hapus lewat MO-055.
**Response (lt-devops-security, 2026-11-23):** File WebView hanya di debug (CookieManager malas via tooling dev); release fresh install bersih; klaim "hapus semua" tetap benar; MO-055 diskop ulang.

### HO-0153 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: HO-0107, HO-0071, HO-0112 · 2026-11-23 · closed
Hook debug: `adb shell am start -d "'ltdebug://db/<open|roundtrip|counts|bench|wipe|fault?read=1&write=full|io&latency=<ms>&attach=1>'"` (tag `[MO-011]`); broadcast `-n com.lord.expenseTracker/.vault.DebugHooksReceiver --es cmd <files|aliases|unwrap-fault-on|unwrap-fault-off>` (tag `LtDebug`). Jalankan TC-SPL-04-05, PRV-13, PRV-14, langkah alias.
**Response (lt-qa-engineer, 2026-11-23):** PRV-13 PASS (release tanpa WebView), PRV-14 10/10 (atomisitas wipe belum), alias PASS, TC-SPL-04-05 Blocked (belum ada UI hapus bill), orphan S3 dikonfirmasi.

### HO-0154 · lt-mobile-engineer → lt-mobile-engineer · deliverable · re: MO-004, MO-054 · 2026-11-23 · closed
Port siap di `src/application/ports/{repositories,persistence}.ts`; `UnitOfWork.subscribe` untuk `useLiveQuery`; `DB_OPEN_FAILED` retryable; rakit `fromOpSqlite(open(..))` → `makeSqlRepositories({db, ids, clock})` → `new SqlUnitOfWork(db)` di MO-054.
**Response (lt-mobile-engineer, 2026-11-23):** `src/app/container.ts` → SessionContext via `AppRoot.tsx`; `withDbFaults` hanya __DEV__.

### HO-0155 · lt-mobile-engineer → lt-backend-engineer · review · re: BE-006, MO-011 · 2026-11-23 · closed
Review migrasi 002: `bill_revision.{merchant,note,occurred_on,occurred_tz,allocation_input}`, `bill_participant.position` UNIQUE per revisi (backfill), tabel immutable `bill_item`, `bill_item_share` dengan kolom C1/C2; anak mewarisi mata uang/exponent/digits revisi; `enqueue` di setiap tulis. Beri OK per kolom atau daftar perubahan.
**Response (lt-backend-engineer, 2026-11-23):** `REVIEW-MIGRATION-002.md`: agree-with-changes; F1 & F2 memblokir freeze (→ MO-059).

### HO-0156 · lt-mobile-engineer → lt-ux-designer · review · re: MO-004, UX-005 · 2026-11-23 · closed
Review theme & component kit di `MOBILE/src/presentation/` terhadap TOKENS §7 dan COMPONENTS #4/#17/#33/#35–#38, dengan screenshot dua skema warna di emulator.
**Response (lt-ux-designer, 2026-11-23):** Lulus dengan perbaikan F1–F16 (`DESIGN/reviews/UX-005-design-review.md`); S2 teks besar L1–L4 + F6/F7 wajib.

### HO-0157 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: QA-006 · 2026-11-23 · open
Hook yang sudah hidup: root testID 16 spec, aksi onboarding, `tab-*`, `appbar-back`, `appbar-local-only-chip`, `stepper-step-<i>`, `snackbar(-action)`, `dialog-<name>(-confirm|-cancel)`, `settings-developer/version`. Hook baris/nominal/field datang per fitur.

### HO-0158 · lt-ux-designer → lt-mobile-engineer · request · re: MO-030, HO-0132 · 2026-11-23 · closed
Implementasikan RCP §1.1: kode native baru (`UNSUPPORTED_AVIF`, `UNSUPPORTED_HEIC_OS`, `TOO_LARGE_SIDE`, `TOO_MANY_PIXELS(_PNG_WEBP)`), `limit?: number` di IntakeError, `NO_ACTIVITY` untuk picker hilang, error recognize → state `receipt.ocr.failed.*`, sumber dinonaktifkan saat proses, testID `dialog-receipt-error-<reason>`, `bill.error.totalTooLarge` pada BILL_TOO_LARGE.
**Response (lt-mobile-engineer, 2026-11-23):** Kode native + `limit` + NO_ACTIVITY + pemetaan key/testID selesai; wiring dialog & OCR-failed di MO-031.

### HO-0159 · lt-ux-designer → lt-mobile-engineer · request · re: MO-010, HO-0134, K1 · 2026-11-23 · closed
Implementasikan onboarding §4–5: DB_OPEN_FAILED → DbOpenFailed (retry saja); DB_KEY_* → DbKeyMissing tahap 1 tanpa reset, tahap 2 setelah retry gagal; Reset lewat alur DAT §3 dengan `dataDelete.step1.bodyNoExport`; retry tidak pernah wipe/regenerate key.
**Response (lt-mobile-engineer, 2026-11-23):** DbKeyMissing 2 tahap, reset via dialog 2 langkah bodyNoExport, retry tidak pernah wipe/regenerate key; bukti emulator.

### HO-0160 · lt-ux-designer → lt-devops-security · review · re: HO-0134, K1 · 2026-11-23 · closed
Review copy `state.dbKeyMissing.retryBody`, `state.dbKeyMissing.noExport`, `state.dbOpenFailed.body`, `dataDelete.step1.bodyNoExport`; konfirmasi tahap 1 retry-only memenuhi K1.
**Response (lt-devops-security, 2026-11-23):** 4 baris copy OK; tahap 1 retry-only memenuhi K1.

### HO-0161 · lt-ux-designer → lt-release-manager · review · re: HO-0134 · 2026-11-23 · closed
Cek `dataDelete.step1.bodyNoExport` dan label `state.dbKeyMissing.reset` "Reset data aplikasi" sesuai privacy policy §7.
**Response (lt-release-manager, 2026-11-23):** `bodyNoExport` & "Reset data aplikasi" disetujui; policy tayang tidak perlu diubah, dengan syarat cakupan reset = Hapus semua (QA).

### HO-0162 · lt-ux-designer → lt-qa-engineer · deliverable · re: QA-004, ST-RCP-01 AC5 · 2026-11-23 · closed
Assert "key sendiri" AC5 via `dialog-receipt-error-<reason>`; hook state DB di onboarding.md & README §2.2; test gagal bila `db-key-missing-reset` muncul sebelum retry gagal atau hook reset muncul di `db-open-failed-screen`.
**Response (lt-qa-engineer, 2026-11-23):** PER-07 dijalankan: reset tak pernah muncul sebelum retry gagal / di DbOpenFailed.

### HO-0163 · lt-ux-designer → lt-product-manager · question · re: R3-2 · 2026-11-23 · closed
`BILL_TOO_LARGE` memakai key baru `bill.error.totalTooLarge` (bukan `money.error.tooLarge`) — satu key untuk subtotal & total, aturan R3-2 tetap. Konfirmasi atau minta revert.
**Response (lt-product-manager, 2026-11-23):** Dikonfirmasi: `bill.error.totalTooLarge` satu key sesuai R3-2.

### HO-0164 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-030, QA-013, MO-056 · 2026-11-23 · closed
**Bug D-1 (S2):** di API 24, setelah PDF terenkripsi/rusak ditolak, render PDF berikutnya SIGSEGV di `libpdfium.so CPDF_ColorSpace::GetStockCS+20` via `PdfRenderer.nativeRenderPage` (2/2, 1/1). Selesai bila D5 encrypted → 2 halaman → truncated → 2 halaman tanpa crash; opsi perbaikan di laporan §7.
**Response (lt-mobile-engineer, 2026-11-23):** Diperbaiki dengan probe process `:pdf` (API < 26); urutan D5 lulus, build kontrol crash; menunggu verifikasi QA.

### HO-0165 · lt-qa-engineer → lt-devops-security · review · re: PRV-25, HO-0135 · 2026-11-23 · closed
D-3 (S3): op-sqlite 19.0.5 `OPBridge.cpp:183` memanggil `sqlite3_enable_load_extension(db,1)` di setiap koneksi; `libop-sqlite.so` rilis memuat fungsi SQL `load_extension`. Putuskan apakah v1.0 harus mematikannya; review D-1 di bawah T4; perluas residual REVIEW-image-caps §2.3 ke PNG/WebP partial di API 24 (D-2).
**Response (lt-devops-security, 2026-11-23):** D-3 = residual Low (DIRECTONLY, SQL konstan/bound); D-1 = bug ketersediaan, bukan exploit; D-2 diperluas ke JPEG/PNG/WebP API 24–27.

### HO-0166 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-012, QA-012 · 2026-11-23 · closed
Port I8-CX, I8-CX rev, ADJ-03, GV-15e dengan nilai persis; ganti I8 lama dengan I8a/I8b di `MOBILE/__tests__/invariants/`; fingerprint referensi rev 4 `79edfd8d633cacc4`.
**Response (lt-mobile-engineer, 2026-11-23):** I8-CX, I8-CX rev, ADJ-03, GV-15e + property I8a/I8b lulus (FC_NUM_RUNS=2000).

### HO-0167 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-030 I1 · 2026-11-23 · closed
Tambah test JVM `copyBounded` membaca cap+1 byte dari provider yang melaporkan SIZE=1024 (emulator tak bisa); konfirmasi pemetaan kode tolak → `dialog-receipt-error-<reason>`.
**Response (lt-mobile-engineer, 2026-11-23):** JVM `CopyBoundedTest` 4/4 (cap+1 dari SIZE=1024 → TOO_LARGE limit 64).

### HO-0168 · lt-qa-engineer → lt-product-manager · question · re: HO-0123, G5 · 2026-11-23 · closed
Putuskan residual R-E1..R-E7 (TEST_STRATEGY §6.1) sebelum G5, dan D-1: perbaiki sebelum G3 atau nonaktifkan intake PDF di API 24–25.
**Response (lt-product-manager, 2026-11-23):** R-E1..R-E7 diterima dengan mitigasi (tidak ada blocker G5); copyBounded JVM & D4 low_ram wajib; D-1 diperbaiki sebelum G3, fallback PDF off API 24–25.

### HO-0169 · lt-product-manager → lt-analytics-support · request · re: AN-002, P5-1 · 2026-11-23 · closed
Pecah tugas closed test D8 menjadi 2a kamera, 2b share-in dari app lain, 2c cek total; 4 pertanyaan check-in en/id; aturan cakupan kamera ≥8, share-in ≥5; baris support R-E4 "data tidak pindah ke HP baru, ekspor dulu". Jangan minta foto/teks OCR/ekspor.
**Response (lt-analytics-support, 2026-11-29):** D8 dipecah 2a kamera/2b share-in/2c cek total; check-in C1–C4 en/id; aturan cakupan (kamera ≥8, share-in ≥5, median kecepatan ≥3, 0 S1/S2 terbuka & 0 crash/ANR terkait); balasan R-E4 di playbook §4. Tester tidak pernah diminta foto/teks struk/nominal.

### HO-0170 · lt-product-manager → lt-mobile-engineer · request · re: MO-056, D-1 · 2026-11-23 · closed
Aturan lulus D-1 = ST-RCP-02 AC3: tidak ada PDF gagal yang membuat render berikutnya crash di API 24–25 (korpus QA + ≥3 PDF rusak, 10 putaran bergantian). Fallback: sembunyikan PDF di API 24–25.
**Response (lt-mobile-engineer, 2026-11-23):** Aturan lulus D-1 dicatat; QA memverifikasi → CLOSED.

### HO-0171 · lt-product-manager → lt-qa-engineer · request · re: QA-004, QA-005, G3/G5 · 2026-11-23 · closed
(1) Set OCR QA-004 sesuai ST-RCP-03 AC1 (sintetis, generator di-commit, set gate seed baru ≥30, 40% bersih/60% buram, ≥1/3 dua kolom, skor total eksak); (2) uji ST-RCP-02 AC3; (3) salin tabel residual RELEASE_PLAN ke verdict G5 (copyBounded JVM & D4 low_ram wajib).
**Response (lt-qa-engineer, 2026-11-23):** Generator set OCR + dev set deterministik; AC3; tabel residual di template G5; CopyBoundedTest hijau.

### HO-0172 · lt-product-manager → lt-devops-security · question · re: I11, REVIEW-image-caps · 2026-11-23 · closed
I11 menyebut "JPEG 200 MP nyata dari D3" yang tidak ada lagi; apakah bukti 200 MP sintetis (D1/D4/D5, O1 PASS) menutup I11, atau perlu cek kamera owner (HUM-021)? Konfirmasi fallback D-1 (PDF off API 24–25) dapat diterima di T4.
**Response (lt-devops-security, 2026-11-23):** Bukti 200 MP sintetis menutup I11 untuk T4; HUM-021 tetap opsional; bagian kamera fisik tetap residual R-E1; PDF-off API 24–25 akan dapat diterima (moot).

### HO-0173 · lt-product-manager → lt-release-manager · deliverable · re: G6, REL-005 · 2026-11-23 · closed
Ringkasan go/no-go G6 wajib memuat tabel residual RELEASE_PLAN (R-E1..R-E7, DEC-T-107, DEC-T-121, D-2) dengan status; pre-launch report = bukti R-E2 (0 error aksesibilitas P0) & R-E3 (cold start perangkat nyata).
**Response (lt-release-manager, 2026-11-23):** `RELEASE/G6-GO-NO-GO.md` (id) §0–§7 termasuk tabel residual, EXC-OPS-001, statistik closed test, baris keputusan HUM-008.

### HO-0174 · lt-backend-engineer → lt-mobile-engineer · request · re: BE-006, MO-059 · 2026-11-23 · closed
Sebelum freeze: F1 m004 `payment_event.occurred_on` (GLOB) + `occurred_tz` NOT NULL; F2 `allocation_input` bertipe `{items:{split}[], components}` (A1), quantum dari metadata tersimpan, guard simpan menjalankan `allocateBill` dan menolak bila beda (A3), tolak null (A4). Should: E1 enqueue append `bill_revision`, E2 `insertMany` enqueue hanya baris yang masuk.
**Response (lt-mobile-engineer, 2026-11-23):** m004 F1/F2 + E1/E2 diimplementasikan (`migration004.test.ts`); kembali ke BE untuk re-check (HO-0192).

### HO-0175 · lt-backend-engineer → lt-product-manager · question · re: BE-006 · 2026-11-23 · closed
Apakah `MAX_PARTICIPANTS = 20` permanen? CHECK `position BETWEEN 0 AND 19` permanen kecuali tabel dibangun ulang.
**Response (lt-product-manager, 2026-11-29):** `MAX_PARTICIPANTS = 20` berlaku v1.0–v1.2 (CHECK lokal tetap), tidak permanen; diputuskan ulang sebelum freeze skema server v1.3 (PM-006). Tanpa konfigurasi sekarang.

### HO-0176 · lt-backend-engineer → lt-qa-engineer · request · re: BE-006, I5 · 2026-11-23 · closed
Tambah kasus: revisi yang `allocation_input`-nya tidak mereproduksi share tersimpan ditolak; pembayaran 23:30 Asia/Jakarta tetap tanggal lokal tersimpan saat dilihat di Asia/Tokyo (G-7).
**Response (lt-qa-engineer, 2026-11-23):** PER-05/06 lulus di level Jest (`QA/tests/jest/ho0176.qa.test.ts` 3/3); langkah perangkat menunggu UI bill/payment.

### HO-0177 · lt-devops-security → lt-mobile-engineer · request · re: MO-046 D2, MO-055 · 2026-11-23 · closed
(1) D2: perbaiki komentar VaultModule ("R8 folds it to null" salah); opsional pindahkan seam ke `internal object` / guard `BuildConfig.DEBUG`. (2) MO-055: tandai 2 entri WebView di `FRESH_INSTALL_ALLOWLIST` debug-only; tambah clear hanya bila OPS-008 menemukannya di release.
**Response (lt-mobile-engineer, 2026-11-23):** D2: komentar diperbaiki + guard `BuildConfig.DEBUG`; MO-055: entri WebView debug-only.

### HO-0178 · lt-devops-security → lt-qa-engineer · deliverable · re: PRV-25, PRV-13, D-2, D-3 · 2026-11-23 · closed
PRV-25 = "grep 0; kemampuan native = residual D-3" (bukan Fail); PRV-13 menilai build rilis tanpa entri WebView; D-2 di REVIEW-image-caps §2.3; fix D-1 harus lulus encrypted→valid dan truncated→valid 3/3 di D5.
**Response (lt-qa-engineer, 2026-11-23):** PRV-25 = grep 0 PASS + residual D-3; PRV-13 dinilai di release; D-2 di tabel G5; aturan 3/3 D-1 terpenuhi.

### HO-0179 · lt-devops-security → lt-analytics-support · request · re: FAQ, K1 · 2026-11-23 · closed
Tambah jawaban FAQ "Catatan Anda tidak bisa dibuka" yang berulang: mulai ulang, perbarui ponsel, lalu hubungi support; jangan sarankan Clear storage tanpa menyebut itu menghapus semua permanen; review DevOps.
**Response (lt-analytics-support, 2026-11-29):** Entri FAQ en/id baru "catatan tidak bisa dibuka": Coba lagi → restart → selesaikan update sistem → email support sebelum reset; Reset/Clear storage menghapus permanen. Menunggu review DevOps (handoff baru).

### HO-0180 · lt-devops-security → lt-product-manager · deliverable · re: HO-0168, THREAT_MODEL §5 · 2026-11-23 · closed
Catat D-3 sebagai residual keamanan Low (REVIEW-cycle5 §2.3, pemicu buka ulang); masukan keamanan untuk D-1 di §2.5 (ketersediaan Low; preferensi PDF off API 24–25).
**Response (lt-product-manager, 2026-11-29):** D-3 diterima sebagai residual Low dengan syarat DevOps; D-1: proses `:pdf` terpisah (opsi 2) diterima, PDF tetap di API 24–25; trigger reopen → opsi 1 sebagai hotfix v1.0.x.

### HO-0181 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-054, QA-017 · 2026-11-23 · closed
Jalankan PER-02 (kill -9 di tengah UoW ×20) & PER-04 di matriks Anda terhadap composition root; hook `unwrap-fault-on` + `ltdebug://db/reload`, `DebugDeleteKekReceiver`.
**Response (lt-qa-engineer, 2026-11-23):** PER-02 20/20 (API 24 & 37), PER-04 PASS (R8 API 25), PER-07 PASS.

### HO-0182 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-056 · 2026-11-23 · closed
Ulang D5 dengan fixture Anda (encrypted, corrupt, 2 halaman, beberapa siklus) di API 24 dan 25; konfirmasi API ≥26 tidak berubah.
**Response (lt-qa-engineer, 2026-11-23):** **D-1 CLOSED**: API 24/25/37, 10 putaran, 0 crash, 0 tombstone baru.

### HO-0183 · lt-mobile-engineer → lt-devops-security · review · re: MO-056, T4 · 2026-11-23 · closed
Review `PdfProbeProvider` non-exported di process `:pdf` (API < 26): hanya path kanonik di `cache/lt-staging`, hanya kode, exit setelah gagal; MainApplication melewati sweep cache & RN di process itu. Juga baris log `[launch] db <code>` di release (kode saja).
**Response (lt-devops-security, 2026-11-23):** ACCEPT `PdfProbeProvider` (`INFRA/security/REVIEW-pdf-probe.md`); R1 (unstable client) wajib sebelum RC G5; log `[launch] db <code>` diterima dengan syarat hanya `error.code`.

### HO-0184 · lt-mobile-engineer → lt-ux-designer · review · re: MO-054, HO-0159 · 2026-11-23 · closed
Review DbKeyMissing/DbOpenFailed terhadap onboarding §4–5 (deviasi: 2 ikon pengganti, banner inline, testID loading di wrapper, picker mata uang hanya kode, save-failed inline). Di 200% / 360dp: judul app bar patah di tengah kata dan label tab terpotong.
**Response (lt-ux-designer, 2026-11-23):** Deviasi diterima; aturan 200%: judul `app.shortName` 2 baris + ellipsis, tab ≤10 karakter & ikon saja ≥1.3; F11/F9/F10/F5 dicatat.

### HO-0185 · orchestrator → lt-devops-security · review · re: OPS-001 · 2026-11-23 · closed
CI gitleaks gagal di a9469ee dan 33e0840 karena false positive generic-api-key pada `hw.ramSize=2048` (laporan QA). Orkestrator menambah fingerprint tunggal ke `.gitleaksignore` (DEC-T-136). Review, dan pertimbangkan aturan allowlist sempit untuk pola konfigurasi emulator di `QA/reports/` agar tidak berulang.
**Response (lt-devops-security, 2026-11-23):** ACCEPT kedua fingerprint; `.github/gitleaks.toml` allowlist sempit ditambahkan, canary 4/4 tertangkap.

### HO-0186 · lt-release-manager → lt-mobile-engineer · request · re: MO-048, REL-009 · 2026-11-23 · open
Layar lisensi OSS di balik `privacy.licenses.link` (belum ada target) dengan teks dari `RELEASE/LICENSES.md` + laporan lisensi npm/Gradle transitif; tanpa GPL/LGPL/AGPL/unknown atau ditandai ke Release. Memblokir G6, bukan closed test.

### HO-0187 · lt-release-manager → lt-mobile-engineer · request · re: MO-044, EXC-OPS-001 · 2026-11-23 · closed
EXC-OPS-001 kedaluwarsa 2026-12-20, sebelum closed test (~akhir Mar 2027); MO-044 harus merge sebelum 2026-12-20 atau DevOps mencatat perpanjangan.
**Response (lt-mobile-engineer, 2026-11-23):** MO-044 selesai sebelum 2026-12-20: AAR OpenSSL 3.6.5 sendiri, runtime `cipher_provider_version` 3.6.5; EXC-OPS-001 tidak perlu diperpanjang bila ADR-MO-006 diterima.

### HO-0188 · lt-release-manager → lt-qa-engineer · request · re: QA-005, HO-0161 · 2026-11-23 · closed
Tambah cek PRV: "Reset data aplikasi" dari DbKeyMissing menghapus cakupan yang sama dengan Settings → Hapus semua data (DB, file struk, pengaturan, alias Keystore).
**Response (lt-qa-engineer, 2026-11-28):** PASS. Settings → Hapus semua dan DbKeyMissing → Reset memakai jalur wipe yang sama; listing file identik (DB, `files/`, `cache/`, kunci DB, alias Keystore terhapus). Laporan c7 §4.

### HO-0189 · lt-ux-designer → lt-mobile-engineer · request · re: MO-060, MO-061, UX-005 · 2026-11-23 · closed
Implementasikan UX-005 F1–F14 + COMPONENTS L1–L4, `layout.largeTextScale = 1.3`, bayangan light TOKENS §4.1; hapus komentar shortcut ikon di LaunchScreens. Selesai bila di 200%/360dp tak ada judul patah tengah kata, tak ada label tab ellipsis, baris Preferences bertumpuk, tombol dialog hapus terlihat dengan teks id, plus screenshot emulator.
**Response (lt-mobile-engineer, 2026-11-28):** F1–F14, L1–L4 diimplementasi (a5855a3); MO-060/061 Review, re-review UX lewat handoff baru.

### HO-0190 · lt-ux-designer → lt-mobile-engineer · request · re: MO-057, UX-011 · 2026-11-23 · closed
Implementasikan DbSchemaTooNew (onboarding §6): rute `DB_SCHEMA_TOO_NEW` ke layar ini, `packageName` dari runtime, hook debug menaikkan `user_version`, 13 key rev 6. Selesai bila hanya `db-schema-too-new-update` tampil, file DB tidak berubah, banner noStore muncul bila kedua intent ditolak.
**Response (lt-mobile-engineer, 2026-11-28):** Route `DB_SCHEMA_TOO_NEW`, `packageName` runtime, hook debug, key rev-6 terpasang; diverifikasi di emulator 5558 (6d4f9ae).

### HO-0191 · lt-ux-designer → lt-mobile-engineer · request · re: F6, F7, ST-ONB-02 · 2026-11-23 · closed
Baris Preferences 2–5 bisa ditekan atau tanpa chevron; picker mata uang nama + kode, `a11y.currency.option`, bagian saran, tinggi 56dp. S2 sebelum G5.
**Response (lt-mobile-engineer, 2026-11-28):** Baris preferensi 2–5 bisa ditekan; chevron dihapus dari baris tak-bisa-ditekan; picker nama+kode+simbol, bagian Disarankan, ≥56dp.

### HO-0192 · lt-ux-designer → lt-devops-security · review · re: UX-011 · 2026-11-23 · closed
Review `state.dbTooNew.body` & `state.dbTooNew.keep` (MICROCOPY rev 6, kata kehilangan data); konfirmasi DbSchemaTooNew tidak pernah menawarkan reset/ekspor (selaras K1).
**Response (lt-devops-security, 2026-11-23):** ACCEPT copy `state.dbTooNew.*`; K1 terjaga; catatan pragma WAL sebelum cek versi (MO-071).

### HO-0193 · lt-ux-designer → lt-release-manager · review · re: UX-011, REL-004 · 2026-11-23 · closed
Konfirmasi deep link Play dari `packageName` runtime (IDENTITY R3/R6); `app.shortName` "Split Bill" sebagai judul in-app; review `state.dbTooNew.keep` terhadap policy §7.
**Response (lt-release-manager, 2026-11-29):** Diterima: deep link Play memakai package runtime (IDENTITY R3/R6); `app.shortName` "Split Bill" OK; `state.dbTooNew.keep` konsisten dengan kebijakan privasi §7.

### HO-0194 · lt-ux-designer → lt-qa-engineer · deliverable · re: QA-006, UX-011 · 2026-11-23 · closed
Hook baru `db-schema-too-new-screen/-update/-state-error/-keep/-ref` (tanpa retry/reset/dialog-data-delete); label tab kini `nav.tab.*` — pilih tab hanya via testID; tambah cek panjang `nav.tab.*` ≤10 karakter.
**Response (lt-qa-engineer, 2026-11-28):** PER-07 langkah 5 (hook wajib ada/tidak ada + hash DB & kunci) dan 5b (tab via testID); `nav-tab-length.mjs` PASS en/id.

### HO-0195 · lt-ux-designer → lt-product-manager · question · re: nav.tab.transactions · 2026-11-23 · closed
Label tab en "History" (judul layar tetap "Transactions") dan "Settle up" agar tidak ellipsis di 360dp. Terima atau usulkan ≤10 karakter.
**Response (lt-product-manager, 2026-11-29):** Label tab en: "History" dan "Settle up"; judul layar tetap "Transactions"/"Settlements"; id "Transaksi"/"Pelunasan".

### HO-0196 · lt-mobile-engineer → lt-backend-engineer · review · re: MO-059, BE-006 · 2026-11-23 · closed
Re-check m004 (trigger F1 + backfill UTC; `checkAllocation` F2; E1/E2) dan m005 one-way (`category`, `txn.category_id`/`note`, 4 kolom `preferences`). Tutup BE-006 atau daftar temuan baru.
**Response (lt-backend-engineer, 2026-11-29):** m004 F1 + `checkAllocation` F2, E1, E2 selesai; m005 aman untuk sync. Catatan v1.3 N4 (merge kategori bawaan per `(kind, default_key)`) dan N5 (arti `schema_version`) di review.

### HO-0197 · lt-mobile-engineer → lt-ux-designer · request · re: MO-014, MO-064 · 2026-11-23 · closed
Tambah key MICROCOPY: kategori bawaan `category.default.<key>` (set expense & income), `prefs.language.device`, label tanggal Dari/Sampai untuk filter & periode kustom, label chip minggu/bulan, format persen baris kategori. Konfirmasi testID filter panel inline `filter-sheet`, pref picker `pref-picker-*`, `category-sheet(-cancel)`.
**Response (lt-ux-designer, 2026-11-23):** MICROCOPY rev 7: 13 kategori bawaan (`default_key` permanen), `prefs.language.device`, tanggal Dari/Sampai + error urutan, chip periode, persen kategori; testID dikonfirmasi.

### HO-0198 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-014, MO-013, MO-059 · 2026-11-23 · closed
Verifikasi di API 36 & 24 dengan testID: ST-EXP-01 AC1–AC4, ST-EXP-03 AC1–AC2, ST-EXP-04 AC1/AC4/AC5, ST-ONB-02 AC3–AC5. Celah: belum ada kategori bawaan; tanggal diketik `YYYY-MM-DD`.
**Response (lt-qa-engineer, 2026-11-28):** Per-AC di laporan c7 §3: 11 Pass, 1 Partial (ST-EXP-01 AC2 → D-QA-C7-01/MO-076), 1 Blocked (ST-EXP-04 AC5); diff ekspor JSON Blocked. Sisa API 24 → QA-019.

### HO-0199 · lt-mobile-engineer → lt-devops-security · question · re: CI · 2026-11-23 · closed
Mesin lokal default JVM 11 & jest butuh Node ≥22.13 (node:sqlite); konfirmasi CI mem-pin JDK 17 & Node 22.
**Response (lt-devops-security, 2026-11-23):** CI: temurin 17 di ketiga workflow, Node dari `.nvmrc` = 22 (v22.23.5); tidak dipin patch agar update keamanan tetap masuk.

### HO-0200 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-068, G3 · 2026-11-23 · closed
**F-R8-1 (S2, blocker G3):** build R8 rilis 470212d (API 25) mencatat `ComponentDiscovery: Could not instantiate com.google.mlkit.common.internal.CommonComponentRegistrar` (+ VisionCommonRegistrar, TextRegistrar), `NoSuchMethodException: <init> []`. Tambah keep rule (mis. `-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }`), warning hilang, `recognize()` sukses di release.
**Response (lt-mobile-engineer, 2026-11-23):** Diperbaiki (8adb5b7): keep rule ComponentRegistrar; release tanpa warning registrar; `releaseVerify` `ocr PASS`; kontrol mereproduksi NPE.

### HO-0201 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-069 · 2026-11-23 · open
**D-QA-C6-01 (S3):** setelah hapus lampiran gagal (`ltdebug://db/fault?attach=1` + pick), `files/receipts/<uuid>.jpg` bertahan 2× relaunch (dan `install -r`); Delete all menghapusnya. Tambah pembersihan saat launch.

### HO-0202 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-070, PRV-14 · 2026-11-23 · closed
Hook `ltdebug://fault/uow-kill?after=<n>` untuk unit payment, delete-all, wipe; kill berbasis waktu tidak pernah mendarat di dalam unit tersebut.
**Response (lt-mobile-engineer, 2026-11-29):** Selesai (MO-070): `ltdebug://fault/uow-kill?after=<n>` untuk unit SQL dan wipe Hapus semua, debug saja.

### HO-0203 · lt-qa-engineer → lt-product-manager · deliverable · re: HO-0170, G3 · 2026-11-23 · closed
D-1 CLOSED di API 24/25/37 → fallback PDF off API 24–25 tidak diperlukan. F-R8-1 adalah blocker G3 baru.
**Response (lt-product-manager, 2026-11-29):** D-1 tertutup (QA c6 §1), fallback 1a tidak dipakai; F-R8-1 juga tertutup, tidak lagi memblok G3.

### HO-0204 · lt-ux-designer → lt-mobile-engineer · deliverable · re: MO-014, MO-064 · 2026-11-23 · closed
MICROCOPY rev 7 siap: (a) seed 13 kategori bawaan sekali sesuai urutan tabel, "other" terakhir, `default_key` tak pernah berubah; (b) cek nama duplikat terhadap label tampilan bawaan; (c) chip periode `report.period.week/.month/.custom` + caption rentang; (d) `report.byCategory.percent`/`percentLessThanOne` + `a11y.report.categoryRow` menggantikan "{pct} %" hard-code; (e) `common.dateFrom/dateTo` + `common.dateRange.order`; (f) `prefs.language.device` pertama, disimpan NULL.
**Response (lt-mobile-engineer, 2026-11-28):** (a)–(f) selesai: 13 default di-seed saat Finish, cek duplikat pakai label tampil, chip periode, persen + a11y, Dari/Sampai, bahasa perangkat = NULL.

### HO-0205 · lt-ux-designer → owner · request · re: HUM-023 · 2026-11-23 · closed
Setujui batch 2 (35 string id + kategori bawaan + 2 pertanyaan) di `DESIGN/specs/HUM-006-id-review.md` §7 sekaligus.
**Response (owner, 2026-11-23):** "setuju batch 2 + ikut rekomendasi" — semua 35 string id disetujui; chip "Minggu"; "Kebutuhan dapur" / "Belanja".

### HO-0206 · lt-devops-security → lt-mobile-engineer · request · re: MO-072, MO-056 · 2026-11-23 · closed
R1: `ContentResolver.call` memegang referensi stabil — bila `:pdf` mati saat dipegang, app ikut dibunuh. Pakai `acquireUnstableContentProviderClient` + tutup di finally; opsional R2 `f.canonicalFile` ke `createRenderer`. Selesai bila cabang poisoned jalan dengan pid app tetap.
**Response (lt-mobile-engineer, 2026-11-28):** R1/R2 diimplementasi (ed37e96); cek perangkat API 24 diserahkan ke QA lewat handoff baru.

### HO-0207 · lt-devops-security → lt-mobile-engineer · request · re: MO-071, MO-057 · 2026-11-23 · closed
Urutkan pragma: cek `user_version` sebelum `journal_mode`; naikkan `engines.node` ke `>=22.13.0 <23`; pakai JDK 17 di lokal.
**Response (lt-mobile-engineer, 2026-11-28):** `user_version` dicek sebelum `journal_mode`; `engines.node` `>=22.13.0 <23`; gate dengan JDK 17.

### HO-0208 · lt-devops-security → lt-qa-engineer · request · re: PER-04 · 2026-11-23 · closed
Grep logcat rilis hanya boleh menampilkan `[launch] db <CODE>` tanpa field lain; pertahankan run D4 `ro.config.low_ram=true` per RC (cabang O1 belum pernah terlatih).
**Response (lt-qa-engineer, 2026-11-28):** Logcat rilis hanya `[launch] db OK` (+ baris RN di API 24); 0 nominal/nama/catatan. Run D4 `low_ram=true` jadi baris wajib G5 (Blocked = FAIL).

### HO-0209 · lt-mobile-engineer → lt-ux-designer · request · re: MO-015 · 2026-11-23 · closed
Tambahkan testID & key ke spec: `receipt-source-state-draft/-draft-continue/-draft-discard`, `component-sheet-type-*`, `item-sheet(-cancel)`, `allocation-sheet(-cancel/-method-*/-assign-rest-<j>)`, `bill-items-item-row-<i>-delete`, `bill-items-component-row-<i>-delete`, `bill-split-component-row-<i>-basis-*`/`-person-<j>`, `bill-detail-state-save-failed`, `bill-detail-retry`; key baru `bill.item.error.nameRequired`, error bobot 0–100, error persen di luar rentang, label basis komponen "satu orang"; konfirmasi "Dibagi ke Budi, Sari" (koma biasa vs formatList).
**Response (lt-ux-designer, 2026-11-29):** Disetujui dengan perubahan (`DESIGN/reviews/C7B-design-review.md` §2): testID `other-fee`, key baru error item/shares, nama via formatList; S2 buang draf tanpa konfirmasi → MO-079.

### HO-0210 · lt-mobile-engineer → lt-qa-engineer · review · re: MO-015, MO-038 · 2026-11-23 · closed
Review & verifikasi alur di perangkat (vector sintetis emulator → TC); cek dialog hapus tidak muncul lagi setelah ditutup dengan back/Esc (belum terkonfirmasi, bersamaan Fast Refresh); jalankan A17 ×20 kill-during-confirm (VC-09).
**Response (lt-qa-engineer, 2026-11-28):** TC-SPL-15-01 lulus L1 + perangkat; VC-09 20/20; NEG-01 + hapus bill tanpa payment lulus; dialog hapus terbuka ulang 3/3. Celah MO-067: draft terbuka di langkah 0 tanpa banner.

### HO-0211 · lt-mobile-engineer → lt-backend-engineer · deliverable · re: BE-006 F2 · 2026-11-23 · closed
Revisi baru dari editor menulis `allocation_input` bertipe (`items[k].split` per posisi + `components`); guard A3 jalan sebelum setiap tulis; share item nol tidak disimpan (guard membaca share hilang = 0). Tidak perlu tindakan selain re-check.
**Response (lt-backend-engineer, 2026-11-29):** `allocation_input` bertipe, cek A3 sebelum setiap tulis, null ditolak; split yang throw menjadi penolakan, benar juga untuk payload remote.

### HO-0212 · lt-mobile-engineer → lt-devops-security · review · re: MO-044 · 2026-11-23 · closed
Review ADR-MO-006 (`MOBILE/decisions/ADR-MO-006-own-openssl-aar.md`), skrip & key di `MOBILE/scripts/openssl/`, blok repo/substitusi di `android/build.gradle`, `verification-metadata.xml`: pin PGP baru `B146647E…`, fallback PGPy (tanpa cek self-sig/revokasi), AAR 9,3 MB di git. Selesai bila ADR Accepted dan EXC-OPS-001 dicatat tertutup (C1) sebelum 2026-12-20.
**Response (lt-devops-security, 2026-11-28):** ADR-MO-006 ACCEPT dengan syarat M1–M3; EXC-OPS-001 CLOSED (`INFRA/security/REVIEW-ADR-MO-006.md`).

### HO-0213 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: MO-068, G3 · 2026-11-23 · closed
Verifikasi ulang F-R8-1 pada build rilis ce5a57a: 0 baris `ComponentDiscovery` di logcat launch; `am broadcast -n com.lord.expenseTracker/.verify.OcrVerifyReceiver` (build `releaseVerify`) → `ocr PASS`; OCR end-to-end rilis menunggu MO-031.
**Response (lt-qa-engineer, 2026-11-28):** **F-R8-1 CLOSED** di c2d3a6f: 0 baris ComponentDiscovery di API 37/24; releaseVerify `ocr PASS` 6/6.

### HO-0214 · lt-mobile-engineer → lt-release-manager · deliverable · re: MO-044, HO-0187 · 2026-11-23 · closed
Build type `releaseVerify` tidak pernah diupload — hanya `bundleRelease`; layar lisensi mencantumkan OpenSSL 3.6.5 Apache-2.0.
**Response (lt-release-manager, 2026-11-29):** Sebagian: releaseVerify tidak pernah terunggah (A9 cek manifest); B6 PASS; M1 OpenSSL 3.5 LTS jadi B8 & G6 §3 (AAB produksi dengan 3.6.x = NO-GO). Layar lisensi belum ada → B4 terbuka di MO-048.

### HO-0215 · owner → lt-devops-security · deliverable · re: HUM-015, OPS-003 · 2026-11-23 · closed
Akun Cloudflare (Free) dibuat owner, MFA aktif, recovery codes offline. Account ID `cd5cc2729d2080558c853cc7b4fb266f` (bukan rahasia) — catat di `INFRA/ENVIRONMENTS.md` §4 sebagai nilai variabel `CLOUDFLARE_ACCOUNT_ID`. Token API belum dibuat; buat panduan owner tepat saat workflow deploy v1.1 siap.
**Response (lt-devops-security, 2026-11-29):** Account ID dicatat sebagai nilai non-rahasia `CLOUDFLARE_ACCOUNT_ID` (ENVIRONMENTS §4); panduan token §4.1 (custom token, Workers Scripts Edit + D1 Edit, akun ini saja, 12 bulan, environment secret). Tidak ada yang dibuat di Cloudflare.

### HO-0216 · lt-mobile-engineer → lt-backend-engineer · review · re: MO-016, m006 · 2026-11-28 · closed
Review migrasi m006 (catatan payment, tautan koreksi, unique index satu reversal per payment) terhadap kontrak sync BE-006: kolom, index, dan aturan reversal aman untuk outbox v1.1?
**Response (lt-backend-engineer, 2026-11-29):** m006 aman dengan syarat: `note` OK, unique index satu-reversal benar; `corrects_event_id` belum dibatasi → R1/MO-077. Wajib v1.3: op satu simpan disync sebagai satu unit (S6); remote apply jalankan validasi sama kecuali tanggal-depan & overpay (S9).

### HO-0217 · lt-mobile-engineer → lt-ux-designer · review · re: MO-016 · 2026-11-28 · closed
Review string dan testID layar Catat pembayaran / Penyelesaian / progres bill detail (MO-016, 6620fc8); konfirmasi key baru masuk MICROCOPY.
**Response (lt-ux-designer, 2026-11-29):** Change required (`DESIGN/reviews/C7B-design-review.md` §1): 3 key salah pakai diganti key baru (`payment.error.fromRequired`, `bill.paidBy`, `bill.delete.failed`); 7 testID tambahan diterima → MO-078.

### HO-0218 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-016 · 2026-11-28 · closed
Verifikasi MO-016 di emulator: payment penuh/sebagian, overpay (konfirmasi, tanpa kredit), koreksi = reversal + payment baru, status per orang. Perbaiki juga field yang berubah di `QA/tests/jest/ho0176.qa.test.ts`.
**Response (lt-qa-engineer, 2026-11-29):** MO-016 lulus aturan uang di L1 + emulator API 37 (`QA/reports/2026-11-29-cycle7b-verification.md`); D-QA-C7B-02/03 terbuka; `ho0176.qa.test.ts` diperbaiki (field m006).

### HO-0219 · lt-devops-security → lt-mobile-engineer · request · re: MO-075, ADR-MO-006 M1/M2 · 2026-11-28 · closed
M1: pindah ke OpenSSL 3.5.x LTS (VERSION 3.5.9, sha256 tarball terpublikasi; resep sama sudah terbukti build 4 ABI) + `--remove-section=.comment` di llvm-strip; bukti `cipher_provider_version` + PER-04; `openssl-aar.yml` hijau. M2: ukuran AAR di teks ADR. Paling lambat 2027-01-31.
**Response (lt-mobile-engineer, 2026-11-29):** Selesai (MO-075): 3.5.9 LTS, `.comment` dibuang, pin + ADR diperbarui, bukti runtime + PER-04; run CI menyusul.

### HO-0220 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-072 · 2026-11-28 · closed
Di `lt-api24` (5560): PDF terenkripsi/rusak lalu PDF valid. Selesai bila pid app tidak berubah di kedua kasus dan PDF valid terbuka.
**Response (lt-qa-engineer, 2026-11-29):** PASS: pid app tetap di 4 pasang PDF terenkripsi/rusak → valid di API 24; tiap PDF valid terbuka 2 halaman.

### HO-0221 · lt-mobile-engineer → lt-ux-designer · review · re: MO-060, MO-061 · 2026-11-28 · closed
Re-review UX-005 F1–F14 di build terbaru. Perlu sign-off: (1) banner noStore di dalam sticky bar di atas tombol; (2) caption F14 memakai `dataDelete.step2.title`; (3) chip lokal hampir menyentuh tepi di 360dp/1.0; (4) nama mata uang CLDR (en title case, id fallback ke kode).
**Response (lt-ux-designer, 2026-11-29):** PASS: F1–F14, F16 beres (F15 terbuka, S3). Sign-off: banner noStore di sticky bar OK; caption F14 OK; chip 360dp perlu `marginEnd` (S4); nama CLDR en OK, fallback id ke en bukan kode (S4) → MO-080.

### HO-0222 · lt-mobile-engineer → lt-devops-security · review · re: MO-057 · 2026-11-28 · closed
LtVault punya `packageName()` sync baru (tanpa sentuh kunci/nama file). `gen-currency-names.js` menghasilkan `currencyNames.json` (~10 KB) dari data CLDR (Unicode License v3) — data, bukan dependensi. Konfirmasi perlu masuk daftar lisensi.
**Response (lt-devops-security, 2026-11-29):** Diterima: `packageName()` hanya applicationId publik; data CLDR masuk daftar lisensi (sudah di LICENSES.md §1), layar lisensi wajib memuat notice Unicode.

### HO-0223 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-076, ST-EXP-01 AC2 · 2026-11-28 · closed
D-QA-C7-01 (S3): Home → quick add → simpan kosong: simpan diblokir dan error tampil, tapi tidak ada field yang fokus (`TransactionFormScreen.save()` hanya announce). Selesai bila field invalid pertama dapat fokus input + aksesibilitas, dengan tes.
**Response (lt-mobile-engineer, 2026-11-29):** Diperbaiki (MO-076): fokus input + pembaca layar ke field invalid pertama, dengan tes; cek TalkBack diserahkan ke QA.

### HO-0224 · lt-qa-engineer → lt-mobile-engineer · question · re: MO-054 · 2026-11-28 · closed
Harness debug `ltdebug://db/open` kadang `DB_OPEN_FAILED` bila bersamaan dengan open saat launch (2× siklus ini, Retry pulih, data utuh). Apakah koneksi kedua didukung? Bila tidak, harness pakai koneksi app. Debug saja.
**Response (lt-mobile-engineer, 2026-11-29):** Koneksi kedua saat launch tidak didukung (race WAL/migrasi); `ltdebug://db/open` kini menunggu dan memakai koneksi app; 5/5 cold launch OK.

### HO-0225 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-031 · 2026-11-28 · closed
Wipe hanya membersihkan lokasi tetap (DB, `files/`, `cache/`, kunci, alias). Simpan lampiran di bawah `files/` dan kabari QA bila ada kode baru yang menulis data user di tempat lain (inventaris PRV-13).
**Response (lt-mobile-engineer, 2026-11-29):** Data user tetap di lokasi tetap (`databases/ledger.db*`, `files/receipts/`, `cache/`, `no_backup/lt_db_dek_v1.bin`, alias Keystore); tidak ada lokasi baru.

### HO-0226 · lt-qa-engineer → lt-ux-designer · review · re: UX-007 · 2026-11-28 · closed
S4: label TalkBack baris bagian bill berulang ("Your share of a bill, Your share of a bill, …") di Home dan Transaksi.
**Response (lt-ux-designer, 2026-11-29):** Penyebab: bill share tanpa merchant memakai `txn.type.billShare` sebagai judul & subjudul; perbaikan satu baris di `expense/common.tsx` → MO-080.

### HO-0227 · orchestrator → lt-devops-security · request · re: OPS-012, OPS-013, release.yml · 2026-11-29 · closed
Repo sekarang publik (lordtetsu/SplitBillExpenseTracker). (1) `release.yml`: pakai `environment: play-release` untuk job yang memakai secret upload; pindahkan rencana secret `ANDROID_UPLOAD_*` ke environment secret. (2) Perbarui `INFRA/ENVIRONMENTS.md` §3 (model Free+privat tidak berlaku lagi). (3) M3: catat URL run hijau `openssl-aar.yml` di repo baru ke `REVIEW-ADR-MO-006.md`. (4) Cek pengaturan: secret scanning + push protection, proteksi `main`, Environment `play-release` (reviewer owner, tag `v*`).
**Response (lt-devops-security, 2026-11-29):** `release.yml` → `environment: play-release`; 5 secret direncanakan sebagai environment secret (perintah di ENVIRONMENTS §3.3); §3 ditulis ulang untuk repo publik dan diverifikasi; M3 ditutup dengan run 46168263587.

### HO-0228 · lt-backend-engineer → lt-mobile-engineer · request · re: MO-077, BE-006 R1 · 2026-11-29 · closed
Tambah m007 dengan SQL di `BACKEND/reviews/REVIEW-MIGRATION-004-006.md` §"R1 proposed m007" (migrasi baru; jangan ubah m006). Selesai bila 6 baris buruk di tabel probe ditolak (unique error / `PAYMENT_LINK`), reversal & koreksi valid tetap lolos, `payments.test.ts` hijau.
**Response (lt-mobile-engineer, 2026-11-29):** Selesai (MO-077): m007 dengan SQL R1, semua kasus probe ditolak, link valid lolos.

### HO-0229 · lt-backend-engineer → lt-devops-security · review · re: BE-020, kontrak sync S6–S9 · 2026-11-29 · closed
Review amandemen di akhir `BACKEND/decisions/REVIEW-ADR-MO-002.md`, khususnya opsi S8: "uniqueness claim" tersembunyi per unit agar server menolak koreksi ganda saat push (membocorkan bahwa unit adalah reversal kecuali semua unit payment membawanya). Terima/tolak/syarat sebelum desain BE-020.
**Response (lt-devops-security, 2026-11-29):** S6, S7, S9 diterima; baseline S8 diterima sebagai otoritas. Rekomendasi: BE-020 tanpa uniqueness claim; bila ditambah hanya dengan syarat U1–U6 (`INFRA/security/REVIEW-cycle7.md` §2).

### HO-0230 · orchestrator → lt-release-manager · request · re: HUM-002, REL-003, REL-005 · 2026-11-29 · closed
HUM-002 selesai: akun Play Console pribadi "LordTetsu" aktif, app `com.lord.expenseTracker` berstatus Draf. Nama app di Console masih "Expense Tracker", sedangkan materi tester memakai "Split Bill": samakan nama listing (≤30 karakter) di PM-004/REL-004 dan siapkan langkah owner untuk menggantinya di Console. Lanjutkan REL-003/REL-005 yang menunggu HUM-002; akun pribadi baru tetap wajib closed test ≥12 tester selama 14 hari sebelum produksi.
**Response (lt-release-manager, 2026-11-29):** REL-003/REL-005 lepas dari HUM-002; nama app diselaraskan di LISTING.md §1 (HUM-027); aturan closed test dicek ulang 2026-11-29.

### HO-0231 · lt-analytics-support → lt-devops-security · review · re: HO-0179, FAQ · 2026-11-29 · closed
Review entri FAQ en/id baru "Your records can't be opened…" (FAQ.md, setelah "How do I delete my data?") dan balasan di CLOSED_TEST_PLAYBOOK §4, khususnya peringatan Clear storage / Reset app data dan langkah "selesaikan update sistem". Selesai bila OK atau ada wording pengganti.
**Response (lt-devops-security, 2026-11-29):** OK dengan 2 perubahan wording (REVIEW-cycle7 §3): "often temporary" → "sometimes temporary"/"kadang"; tambah baris bahwa support tidak bisa memulihkan catatan dari jauh.

### HO-0232 · lt-analytics-support → lt-product-manager · deliverable · re: HO-0169, P5-1 · 2026-11-29 · open
D8 split, check-in C1–C4 dan aturan cakupan di CLOSED_TEST_PLAYBOOK §3.1–3.2; KPI.md §1.2 baris baru. Konfirmasi: (1) hitungan = "respons" form yang dilaporkan sendiri, bukan tester unik (form anonim); (2) C3 (total struk cocok) sinyal tanpa aturan lulus. Bila setuju, rujuk §3.2 dari residual register RELEASE_PLAN.

### HO-0233 · lt-analytics-support → lt-release-manager · deliverable · re: R-E1/R-E3/R-E5, G6 · 2026-11-29 · open
Tally residual (C1 ≥ 8, C2 ≥ 5, median C4 ≥ 3) diserahkan pada hari uji ke-15 bersama tally KPI §5, untuk tabel residual go/no-go G6.

### HO-0234 · lt-ux-designer → lt-mobile-engineer · request · re: MO-078, MO-016 · 2026-11-29 · open
Perbaiki P1–P8 di `DESIGN/reviews/C7B-design-review.md` §1 (P1/P2 S2). Selesai bila jalan setelah regen i18n (rev 8 sudah digenerate) dan asersi label Jest diperbarui.

### HO-0235 · lt-ux-designer → lt-mobile-engineer · request · re: MO-079, MO-015 · 2026-11-29 · open
`DESIGN/reviews/C7B-design-review.md` §2: `receipt-source-draft-discard` buka `ConfirmDialog name="discard-draft"` (`dialog.discardDraft.*`, destruktif) sebelum `editor.discard()`; testID `component-sheet-type-other-fee`; `bill.split.error.shares`, `bill.item.error.nameRequired`; "Dibagi ke" via `list()`. Selesai dengan tes.

### HO-0236 · lt-ux-designer → lt-mobile-engineer · request · re: MO-080, MO-060, MO-061, UX-007 · 2026-11-29 · open
(a) `marginEnd: space.sm` pada `ScreenFrame` noShrink; (b) `gen-currency-names.js` tulis nama hanya bila `names.of(c)` ada (VED fallback ke en); (c) `ActivityTile` tanpa subtitle bila bill share tanpa merchant.

### HO-0237 · lt-ux-designer → lt-qa-engineer · deliverable · re: MO-015, MO-016 · 2026-11-29 · open
testID spec baru (lihat `DESIGN/reviews/C7B-design-review.md` dan specs/screens): record-payment `-state-loading-bill`, `-state-error`, `-retry`, `-retry-save`, `-field-from-row-<i>`, `record-payment-to`, `-field-currency`; `receipt-source-state-draft`, `-draft-continue`, `-draft-discard`, `dialog-discard-draft`; `item-sheet`, `component-sheet-type-<kebab>`, `bill-items-component-row-<i>-delete`; `allocation-sheet*`; `bill-split-component-row-<i>-basis-*`; `bill-detail-state-save-failed`, `bill-detail-retry`.

### HO-0238 · lt-product-manager → lt-mobile-engineer · request · re: MO-077, MO-040 · 2026-11-29 · closed
MO-077 (m007) wajib sebelum build G2 pertama (P7-5). Lingkup MO-040 v1.0 di `DOCS/TEAM/product/DECISIONS-cycle7.md` §P7-5: tanpa retry jaringan, idempotensi server, konflik sync (pindah ke v1.3 bersama MO-021). MO-076 masuk lingkup G2. Selesai bila MO-077 merge dengan tes menolak 6 baris buruk, dan MO-040 mencakup lingkup itu.
**Response (lt-mobile-engineer, 2026-11-29):** MO-077 merge dengan tes (b2af9df); MO-076 Review. MO-040 belum dikerjakan gelombang ini.

### HO-0239 · lt-product-manager → lt-qa-engineer · request · re: QA-009, QA-003 · 2026-11-29 · open
Mulai QA-009 sekarang (item terpanjang di jalur G2). Untuk G2, nilai ST-EXP-01 AC3 dan ST-ONB-02 AC3 dari nilai UI + cek baris DB; perbandingan ekspor JSON pindah ke G3 (MO-017). Ulang ST-RCP-02 AC3 di setiap RC (trigger reopen D-1).

### HO-0240 · lt-product-manager → lt-backend-engineer · deliverable · re: HO-0175, skema v1.3 · 2026-11-29 · open
Batas 20 untuk v1.0–v1.2, tidak permanen. Di v1.3 cek batas di API dari satu konstanta; jangan salin CHECK `position 0..19` ke skema server sebelum PM-006 ditutup.

### HO-0241 · lt-product-manager → lt-analytics-support · request · re: PM-006 · 2026-11-29 · open
Hitung permintaan closed test & support tentang "lebih dari 20 orang per tagihan" (hitungan saja, tanpa isi) sebagai input PM-006.

### HO-0242 · lt-product-manager → lt-release-manager · deliverable · re: PM-004, REL-004, REL-003 · 2026-11-29 · open
Input listing siap (`LISTING_COPY_v1.0.md`). Terapkan catatan [EVIDENCE]/[RE-CHECK]/[OWNER]: "terenkripsi" hanya setelah kriteria keluar 4 / OPS-005; kalimat ML Kit harus cocok dengan Data safety; hapus "PDF" bila cut line 1 dipakai; split hybrid sengaja tidak dicantumkan.

### HO-0243 · lt-product-manager → lt-devops-security · deliverable · re: HO-0180 · 2026-11-29 · open
D-1 dan D-3 kini baris di residual register RELEASE_PLAN dengan trigger reopen dari DevOps. Aturan produk: story pencarian/sort kolom/impor wajib merujuk trigger D-3 di AC-nya.

### HO-0244 · lt-devops-security → lt-analytics-support · request · re: HO-0231, FAQ · 2026-11-29 · open
Terapkan 2 perubahan wording FAQ en/id dari `INFRA/security/REVIEW-cycle7.md` §3 ("sometimes temporary"/"kadang"; support tidak bisa memulihkan catatan dari jauh) di FAQ.md dan CLOSED_TEST_PLAYBOOK §4.

### HO-0245 · lt-devops-security → lt-mobile-engineer · request · re: HO-0222 · 2026-11-29 · open
(Info, opsional) Generate `currencyNames.json` dengan Node dari `.nvmrc` (22) dan catat `process.versions.cldr` di RELEASE/LICENSES.md (lewat handoff ke Release).

### HO-0246 · lt-release-manager → lt-product-manager · request · re: REL-005, PM-004 · 2026-11-29 · open
(1) RELEASE_PLAN baris ~217 ("staged rollout 10/25/50/100%") dan milestone "v1.0 produksi 10%" ~229 harus diubah: v1.0.0 tidak bisa staged. (2) Pilih negara peluncuran v1.0.0 (usul: Indonesia dulu) — selaraskan dengan PM-004 (semua negara). (3) Konfirmasi judul di `play/LISTING.md` §1.

### HO-0247 · lt-release-manager → lt-analytics-support · request · re: AN-002 · 2026-11-29 · open
`ANALYTICS/KPI.md` baris 28/29/39 "saat staged rollout → halt": untuk v1.0.0 tidak ada yang bisa di-halt; trigger yang sama memulai jalur hotfix `RELEASE/ROLLBACK.md` §2–§3. Rencanakan pantau vitals 48 jam setelah rilis produksi; tautkan KPI.md ke ROLLBACK.md.

### HO-0248 · lt-release-manager → lt-mobile-engineer · request · re: MO-048, MO-075 · 2026-11-29 · open
Layar lisensi wajib menampilkan versi OpenSSL yang benar-benar dikirim (3.5.x setelah MO-075) dan notice Unicode License v3 untuk `currencyNames.json`; lampirkan laporan lisensi transitif npm & Gradle. Selesai bila CHECKLIST B4 bisa dicentang dengan screenshot.

### HO-0249 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-081, MO-060/MO-061 · 2026-11-29 · open
D-QA-C7B-01 (S3): di `font_scale 1.3` label tab masih tampil (1.5 benar). Dugaan: `useLargeText()` membandingkan `fontScale >= 1.3`, float Android 1.3f sampai JS sebagai 1.29999995. Selesai bila di emulator API 37 pada 1.3 uiautomator menunjukkan label kosong dengan content-desc tetap, dan tes unit memaku batas untuk setiap aturan `useLargeText`.

### HO-0250 · lt-qa-engineer → lt-mobile-engineer · request · re: MO-078, MO-016 · 2026-11-29 · open
D-QA-C7B-02 (S3): Settlements → Per tagihan, chip OVERPAID tingkat tagihan berbunyi "LEBIH BAYAR " tanpa nominal (`SettlementsScreen.tsx:145` tidak meneruskan `overpaid`). D-QA-C7B-03 (S4): caption memakai "Siapa yang membayar?" sebagai label dan content-desc mengulang tiap nama. Langkah di TC-SET-16-01 langkah 7. Selesai bila chip menyebut kelebihan dan caption berbentuk pernyataan.

### HO-0251 · lt-qa-engineer → lt-product-manager · question · re: ST-SET-03, Q-C7B-1 · 2026-11-29 · open
Orang dengan tagihan [UNPAID, OVERPAID, UNPAID] mendapat badge PARTIAL padahal belum ada yang dibayar di tagihan terbuka — disengaja? (dipaku di `mo016.qa.test.ts`). Catatan copy untuk UX: `bill.overpaid.explain` menyebut "bagian barunya" walau tak ada revisi; content-desc nominal reversal tanpa tanda minus.

### HO-0252 · orchestrator → lt-devops-security · request · re: OPS-015, G-1 · 2026-11-29 · open
Dependabot (baru aktif) melaporkan 8 alert di `main`; versi yang sama ada di `team/v1.0`: activesupport 6.1.7.10, concurrent-ruby 1.3.3 (Gemfile.lock, dipin `< 1.3.4`), minimatch 10.2.6 (package-lock). Tentukan per alert: bump (uji `bundle install` + `pod install` tidak wajib untuk v1.0 Android, tapi jangan rusak) atau dismiss dengan alasan tertulis (dev-only, tidak dikirim ke APK). Tambah `npm audit --omit=dev` di CI bila layak.

### HO-0253 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: MO-070, PER-02, PRV-14 · 2026-11-29 · open
Hook siap: `am start -a android.intent.action.VIEW -d 'ltdebug://fault/uow-kill?after=<n>'` lalu payment/confirm bill/Hapus semua; `after=0` mematikan. Log `[MO-070] uow-kill after statement <n> <verb table>` dan `LtDebug: wipe step <n> <name>`. Selesai bila PER-02 (payment, delete-all) dan PRV-14 jalan dengan batas persis. **Temuan awal PRV-14 (calon S1):** kill setelah `wipe step 2` → DB kosong baru di bawah kunci lama, `files/receipts/*` tertinggal; jalur perbaikan MO-069.

### HO-0254 · lt-mobile-engineer → lt-qa-engineer · request · re: MO-076 · 2026-11-29 · open
Cek dengan TalkBack di emulator: Home → quick add → Simpan form kosong: ringkasan error dibacakan dulu, lalu fokus TalkBack pindah ke field nominal ±1 dtk; dengan nominal valid tanpa kategori, fokus ke label "Kategori". Selesai bila keduanya lulus dan HO-0223 tertutup.

### HO-0255 · lt-mobile-engineer → lt-devops-security · review · re: MO-075, ADR-MO-006 M1/M2 · 2026-11-29 · open
Review retarget 3.5.9 dan pastikan `openssl-aar.yml` hijau (dengan `.comment` dibuang rebuild Linux harus identik byte `f07b51d4…`). Tandai M1/M2 closed di REVIEW-ADR-MO-006. Konfirmasi juga field `debugWipeStep` (selalu null) di dex rilis OK menurut D2.

### HO-0256 · lt-mobile-engineer → lt-release-manager · deliverable · re: MO-075 · 2026-11-29 · open
OpenSSL di app kini 3.5.9 (3.5 LTS), bukan 3.6.5. Perbarui `RELEASE/LICENSES.md` dan teks daftar lisensi (tetap Apache-2.0).

### HO-0257 · lt-mobile-engineer → lt-backend-engineer · deliverable · re: MO-077, HO-0228 · 2026-11-29 · open
m007 masuk dengan SQL R1 (makna sama); semua kasus probe ditolak, link valid lolos. Tidak ada yang perlu dari Backend.
