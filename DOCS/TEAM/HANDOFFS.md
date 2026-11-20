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

### HO-0003 · lt-devops-security → owner · request · re: OPS-001 · 2026-11-20 · open
Opsional: `brew install gitleaks` lalu `gitleaks detect --source . --redact` sebelum push pertama.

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

### HO-0008 · lt-ux-designer → lt-mobile-engineer · deliverable · re: UX-001 · 2026-11-20 · open
Implementasikan `DESIGN/specs/TOKENS.md` 1:1 sebagai theme RN (colors light/dark + money, typography per-weight family, space/radius/elevation/motion, useColorScheme + override, reduced-motion). Bundle 8 TTF OFL + lisensi. Selesai bila tanpa hex mentah, dua skema render, checklist §7 lulus, dan UX-005 diminta.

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

### HO-0023 · lt-devops-security → lt-release-manager · request · re: REL-002, REL-003 · 2026-11-20 · open
Data safety untuk ML Kit: Collected → App info & performance (Diagnostics), Device or other IDs; tujuan Analytics; tidak dibagikan; terenkripsi in transit; wajib. Privacy policy harus menyebut pemrosesan metrik ML Kit oleh Google.

### HO-0024 · lt-devops-security → lt-mobile-engineer · request · re: MO-010, MO-030, MO-031, MO-017, MO-037 · 2026-11-20 · open
Implementasikan THREAT_MODEL §4: `dataExtractionRules` exclude semua domain (cloud-backup + device-transfer), allowBackup=false; tangani "DB ada, key hilang"; share-in hanya content:// dengan nama file UUID; batas magic-byte/ukuran/halaman/piksel; netralisasi formula CSV; strip EXIF; ADR enkripsi lampiran (rekomendasi Tink AEAD + Keystore); setRecentsScreenshotEnabled(false) API 33+; strip console di release.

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

### HO-0030 · lt-mobile-engineer → lt-devops-security · review · re: MO-010, OPS-005 · 2026-11-20 · open
Supply-chain review: op-sqlite 19.0.5 dengan `sqlcipher: true` menarik OpenSSL repackaged pihak ketiga (`io.github.ronickg:openssl:3.6.2-3`) sebelum MO-010 mengadopsinya.

### HO-0031 · lt-mobile-engineer → lt-qa-engineer · deliverable · re: QA-001, QA-002 · 2026-11-20 · open
Pembagian test di ADR-MO-002 Decision 7; dev dependency property-based butuh ADR; golden vectors di `MOBILE/__tests__/invariants/`; snapshot tanpa data finansial.

### HO-0032 · lt-qa-engineer → lt-product-manager · deliverable · re: PM-003 · 2026-11-20 · closed
8 item blocking Ready (menentukan angka expected): B1 exponent IDR, B2 kunci tie-break sisa pembulatan, B3 tahap pembulatan per item vs per peserta (GV-16 beda hasil), B4 basis pajak & pembulatan pajak persen, B5 presisi persen & normalisasi, B6 ke mana adjustment, B7 pencocokan orang lintas bill, B8 mata uang/batas/timezone filter. Plus rewrite A1–A30, M1–M7; A26 masih menyebut OPS-004 (seharusnya OPS-005). QA merekomendasikan pembulatan satu tahap per peserta.
**Response (lt-product-manager, 2026-11-20):** B1–B8 + GV-15 diputuskan di MONEY_RULES.md; A1–A30, M1–M7 diterapkan; GV-16 → [1,1] lewat balanced tie-break per item (PRD §6.6 butuh share item integer).

### HO-0033 · lt-qa-engineer → lt-product-manager · question · re: QA-001 · 2026-11-20 · closed
Konfirmasi tafsir "AC-001–009 lulus di device minSdk": D5 (API 24) = suite P0 otomatis + 1 run OCR + 1 run export; kegagalan D5 maks S2 kecuali uang salah/data hilang (selalu S1).
**Response (lt-product-manager, 2026-11-20):** Dikonfirmasi: D5 = suite P0 + 1 OCR + 1 export; maks S2 kecuali uang salah/data hilang (S1).

### HO-0034 · lt-qa-engineer → lt-mobile-engineer · request · re: QA-002, MO-012 · 2026-11-20 · open
(1) ADR menambah `fast-check` 4.10.2 exact-pinned sebagai devDependency; (2) hooks TEST_STRATEGY §9: domain TS murni, `testID`, fault injection debug-only, pseudo-locale/forced-RTL; (3) spek pembulatan di MO-012 + aturan GV-15 (amount × weight bisa > 2^53: hitung eksak atau tolak).

### HO-0035 · lt-qa-engineer → lt-devops-security · request · re: OPS-006 · 2026-11-20 · open
Buat workflow nightly per TEST_STRATEGY §3/§5 dengan budget menit CI; emulator hanya nightly bila repo privat.

### HO-0036 · lt-qa-engineer → owner · request · re: HUM-012 · 2026-11-20 · open
Butuh HP fisik referensi (Android 16/17 kelas menengah) untuk kamera OCR, TalkBack dan performa di G5, atau setujui Firebase Test Lab. Tanpa itu, pemeriksaan tsb Blocked di G5.

### HO-0037 · lt-release-manager → lt-mobile-engineer · request · re: REL-001, MO-006 · 2026-11-20 · open
Terapkan identitas & kontrak signing: (1) namespace/applicationId `com.lordtetsu.splitbill`, Kotlin pindah ke `com/lordtetsu/splitbill/`, grep `splitbillexpensetracker` kosong, nama modul RN tetap; (2) app_name "Split Bill" (values, values-in), displayName "Split Bill"; (3) versionCode/versionName dari -P / env `LT_VERSION_*` / default 1 & "0.0.0-dev"; (4) signingConfig release dari env `LT_UPLOAD_*`, gagal jelas bila kosong, tak pernah fallback ke debug key; (5) tanpa secret; (6) bukti: assembleDebug hijau, bundleRelease tanpa env gagal dengan pesan, app terpasang sebagai `com.lordtetsu.splitbill`. Review IDENTITY.md §1.

### HO-0038 · lt-release-manager → lt-devops-security · deliverable · re: OPS-004 · 2026-11-20 · open
Kontrak pipeline rilis: trigger tag `vX.Y.Z`/`-rc.N`; versi dari `RELEASE/scripts/version-from-tag.sh` → `LT_VERSION_*`; secret hanya di Environment `play-release` (reviewer = owner); keystore ke `$RUNNER_TEMP/upload.p12`; CI hanya upload ke internal track, upload pertama manual oleh owner. Selesai bila dry-run membangun AAB bertanda tangan dari tag rc.

### HO-0039 · lt-release-manager → lt-product-manager · review · re: REL-001, PM-004 · 2026-11-20 · closed
Review nama: launcher "Split Bill"; judul store sementara "Split Bill & Expense Tracker" / "Split Bill & Catat Pengeluaran"; developer "lordtetsu". Aturan baru: jangan sebut lordtetsu "company", "PT", "Inc." sebelum berbadan hukum.
**Response (lt-product-manager, 2026-11-20):** Nama launcher, judul store, developer "lordtetsu" dan aturan "bukan company" disetujui. Persetujuan PM atas `com.lordtetsu.splitbill` digantikan keputusan owner `com.lord.expenseTracker` (DEC-T-035).

### HO-0040 · lt-release-manager → lt-product-manager · deliverable · re: RELEASE_PLAN §6–§7 · 2026-11-20 · closed
Akun personal: mulai closed test di build G2 pertama, bukan G5 (butuh ≥12 tester siap; target 20). Mulai di G5 menambah ~30 hari. Closed AAB → produksi ~4 minggu (TRACKS.md §5). Sesuaikan urutan release plan.
**Response (lt-product-manager, 2026-11-20):** Closed test mulai di build G2 pertama; OPS-004 pindah ke F1–F2.

### HO-0041 · lt-release-manager → owner · request · re: HUM-002, HUM-007, HUM-013 · 2026-11-20 · open
Mulai HUM-002 minggu ini (verifikasi identitas ~1–2 minggu), langkah di TRACKS.md §2; buat Google Group tester sekarang (§3). Kirim ke tim hanya: akun disetujui (ya/tidak), app dibuat, email developer. Jangan pernah kirim password, dokumen identitas, atau data kartu.

### HO-0042 · orchestrator → lt-release-manager · request · re: REL-001 · 2026-11-20 · open
Owner memutuskan applicationId `com.lord.expenseTracker` (DEC-T-035) dan sudah mendaftar Play Console personal (verifikasi identitas diproses, belum ada upload). Perbarui IDENTITY.md §1, SIGNING.md, TRACKS.md dan semua referensi `com.lordtetsu.splitbill`. Catat risiko/konsekuensi huruf besar bila ada (mis. nama path Kotlin, deep link, tooling yang case-sensitive).

### HO-0043 · orchestrator → lt-mobile-engineer · request · re: MO-006, HO-0037 · 2026-11-20 · open
Kriteria HO-0037 tetap berlaku, tetapi namespace/applicationId = `com.lord.expenseTracker` dan sumber Kotlin pindah ke `com/lord/expenseTracker/`. Bukti: app terpasang dan berjalan sebagai `com.lord.expenseTracker`.

### HO-0044 · lt-analytics-support → lt-product-manager · review · re: AN-001 · 2026-11-20 · open
Konfirmasi target KPI.md §1: crash ≤0,5%, ANR ≤0,3%, churn ratio ≤50%, retention proxy ≥35% di hari 90, rating ≥4,3, ≥8 tester per flow inti; north star "bill split per pengguna aktif per minggu" ditunda ke v1.3.

### HO-0045 · lt-analytics-support → lt-devops-security · review · re: AN-001 · 2026-11-20 · open
Review aturan forbidden-fields & identitas di EVENT_TAXONOMY.md §1, dan kepatuhan FAQ.md (en/id) terhadap HO-0025/DEC-T-021 (internet, ML Kit, export tidak terenkripsi).

### HO-0046 · lt-analytics-support → lt-ux-designer · review · re: UX-006 · 2026-11-20 · open
Selaraskan FAQ.md dengan microcopy UX-006 dan path menu sebenarnya (Settings → Export, Delete all data).

### HO-0047 · lt-analytics-support → lt-release-manager · deliverable · re: REL-005 · 2026-11-20 · open
CLOSED_TEST_PLAYBOOK §3 = checklist harian closed test; KPI.md §5 memetakan pertanyaan Apply for production ke bukti. Konfirmasi saat dipakai: lokasi feedback privat tester di Console, dan apakah Statistics memisahkan install closed track.

### HO-0048 · lt-backend-engineer → lt-devops-security · review · re: BE-002 · 2026-11-20 · open
Review ADR-BE-001 (one-way): tanpa RLS → authz di kode + suite authz-matrix (§6); secret via Workers secrets + GitHub environments; batas DoS akun Free; trigger upgrade (§7).

### HO-0049 · lt-backend-engineer → lt-mobile-engineer · review · re: BE-002 · 2026-11-20 · open
Review ADR-BE-001 §5: endpoint FX mengembalikan seluruh tabel harian; v1.3 memakai sesi opaque terikat device dari Google ID token.

### HO-0050 · lt-backend-engineer → lt-mobile-engineer · request · re: MO-003, MO-010 · 2026-11-20 · open
Adopsi REVIEW-ADR-MO-002 C1–C7 di skema MO-010 dan kontrak repository; catat di ADR-MO-002/003.

### HO-0051 · lt-backend-engineer → lt-devops-security · deliverable · re: OPS-002, BE-003 · 2026-11-20 · open
Gabungkan THREAT_MODEL_v1.3_DELTAS.md Part A ke THREAT_MODEL §7 dan terapkan catatan Part B ke §1–§3.

### HO-0052 · lt-backend-engineer → lt-release-manager · request · re: REL-003 · 2026-11-20 · open
Data safety v1.1: request FX keluar dari perangkat (kode mata uang, tanggal, IP di platform). Mulai v1.3 cek panduan Play apakah data E2EE dihitung "collected" sebelum mengklaim pengecualian.

### HO-0053 · lt-product-manager → lt-mobile-engineer · review · re: MO-012, DEC-CUR-01 · 2026-11-20 · open
Review MONEY_RULES (one-way): exponent dua tingkat, kebijakan `LR-POS-BAL-1`, half-up persen, `MAX_AMOUNT_MINOR`=10^15−1, perhitungan eksak (BigInt di Hermes). MO-030 konfirmasi: manifest tanpa CAMERA dengan camera intent; apakah kamera OEM menyimpan salinan ke galeri; batas file 20 MB / 50 MP / 10 halaman. Selesai bila review tertulis dan MO-012 lulus GV/PF.

### HO-0054 · lt-product-manager → lt-qa-engineer · review · re: PM-003, QA-002 · 2026-11-20 · open
Cek ulang stories rev 2 dan tabel Criteria-Ready; hitung ulang vectors (QA-007). GV-16 → [1,1] lewat balanced tie-break per item, bukan pembulatan per peserta (MONEY_RULES B3).

### HO-0055 · lt-product-manager → lt-backend-engineer · review · re: BE-006 · 2026-11-20 · open
Cek People list lokal B7 (ID orang stabil, Me tetap, rename di semua tempat, tidak bisa dihapus bila direferensikan) terhadap guest-merge v1.3 dan friend linking v1.4 sebelum MO-011 membekukan skema.

### HO-0056 · lt-product-manager → lt-ux-designer · request · re: UX-002, UX-006 · 2026-11-20 · open
UI/string baru: `error.amount.tooLarge`; chip "Bukan orang yang sama" + "Budi (2)"; "Sisa / Lebih x %"; baris Adjustment + pemilih basis; toggle pajak nominal/% ("sebelum diskon", "termasuk service"); filter nominal wajib mata uang; peringatan export; copy R8; kamera tanpa prompt izin; "hanya file pertama yang diimpor". v1.0 mengikuti tema sistem.

### HO-0057 · lt-product-manager → lt-devops-security · deliverable · re: OPS-002, OPS-004, OPS-005 · 2026-11-20 · open
T1b, T2, T6, T12 dan tanpa backup diterima untuk v1.0; app lock & opsi FLAG_SECURE ke v1.1; ML Kit tetap dengan disclosure; OPS-004 harus bisa menandatangani build closed test G2 (pindah ke F1–F2); exit criterion 3 memakai rumusan Anda.

### HO-0058 · lt-product-manager → owner · escalation · re: HUM-007, HUM-002 · 2026-11-20 · open
Tester dibutuhkan sekitar akhir Maret 2027 (G2), slack ~4 minggu; hindari mulai di minggu Lebaran (~9–10 Mar 2027); rekrut 20 pengguna nyata. Opsional: "Split Bill" nama generik — brand khas bisa dipilih kapan saja sebelum produksi.

### HO-0059 · lt-ux-designer → lt-product-manager · review · re: UX-002 · 2026-11-20 · open
Putuskan flag di flows/README §3: A11 (baris "porsi Anda" di daftar Transaksi?), A12 (2–20 orang, nama ≤40, nama duplikat?), A19 (tanggal bayar di masa depan), A24 (beberapa file), M7 (quantity integer), hapus bill di v1.0?, dan konfirmasi editor bill 4 langkah (Items → People → Split → Review).

### HO-0060 · lt-ux-designer → lt-devops-security · review · re: UX-006 · 2026-11-20 · open
Review baris LEGAL di MICROCOPY.md (§3 `onboarding.localOnly.*`, `privacy.mlkit.note`, `privacy.encrypted.records`, `permission.camera.body`, `export.warning.*`, `state.dbKeyMissing.*`) terhadap veto DEC-T-021.

### HO-0061 · lt-ux-designer → lt-release-manager · review · re: UX-006, REL-006 · 2026-11-20 · open
Review baris LEGAL yang sama di MICROCOPY.md agar konsisten dengan privacy policy (REL-006) dan Data safety.

### HO-0062 · lt-ux-designer → lt-mobile-engineer · question · re: UX-002 · 2026-11-20 · open
(1) Bisakah editor bill autosave draft lokal di DB SQLCipher, di luar laporan/settlement, satu draft terbuka? (2) Konfirmasi jalur system camera intent tanpa permission CAMERA. (3) Konfirmasi deteksi DbKeyMissing dan Delete all data menghapus key terakhir. (4) Helper `shadow(level)` sesuai TOKENS §4.1.

### HO-0063 · lt-ux-designer → lt-qa-engineer · review · re: UX-002 · 2026-11-20 · open
Cek testability state layar dan key microcopy; hook QA A1 = `onboarding.localOnly.body` dengan testID `onboarding-localOnly-body`.

### HO-0064 · orchestrator → lt-devops-security · review · re: OPS-001 · 2026-11-20 · open
CI pertama (run 44744779749, PR #1): job mobile lint/tsc/jest **lulus**; gitleaks gagal pada false positive `ios/Podfile.lock:2109` (SPEC CHECKSUMS). Orkestrator menambah `.gitleaksignore` dengan fingerprint itu saja. Review, pastikan container gitleaks membaca `.gitleaksignore`, dan perbarui actions ke versi yang tidak memakai Node 20 (peringatan deprecasi).
