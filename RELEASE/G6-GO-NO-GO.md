# Ringkasan Go/No-Go G6 — Split Bill v1.0 (HO-0173)

**Untuk:** owner (persetujuan HUM-008) · **Disusun oleh:** lt-release-manager, bersama QA (G2/G3/G5) dan DevOps-Security (G4) · **Template dibuat:** 2026-11-23 · **Diperbarui:** 2026-11-29 (EXC-OPS-001 ditutup, syarat M1 OpenSSL 3.5 LTS, HUM-002 selesai, repo publik + Environment `play-release`) · **Diisi untuk build:** `vX.Y.Z` · versionCode `NNNNNNN` · commit `_______` · tanggal `____-__-__`

Cara membaca: setiap baris punya **Status** (`LULUS` / `GAGAL` / `BELUM` / `DITERIMA OWNER`) dan **Bukti** (link ke file/laporan). Kolom status hanya posisi pada tanggal di judul kolom (pembaruan 2026-11-29 ditandai "29/11:"); saat G6 kolom itu diganti dengan status akhir. **Aturan keputusan:** semua baris bagian 1–6 harus `LULUS` atau `DITERIMA` (dengan keputusan tercatat di DECISION_LOG). Satu baris `GAGAL`/`BELUM` tanpa keputusan = **NO-GO**. Release tidak merekomendasikan GO bila ada deklarasi Play yang tidak sesuai perilaku aplikasi.

## 0. Rekomendasi singkat

| | |
|---|---|
| Rekomendasi Release | `GO` / `NO-GO` — ______ |
| Alasan utama (≤3 poin) | 1. … 2. … 3. … |
| Persentase rollout awal | **v1.0.0: 100% di negara peluncuran** — rilis pertama tidak bisa staged (Play Help answer/6346149, dicek 2026-11-29; ROLLBACK.md §1). Negara peluncuran: ___ (PM-004). Update berikutnya: 10% → 25% → 50% → 100%, min. 48 jam per tahap |
| Syarat halt otomatis | crash yang dirasakan pengguna > 0,5%, ANR > 0,3%, atau satu laporan data hilang / saldo salah (ROLLBACK.md) |

## 1. Gate kualitas dan keamanan (G2–G5)

| Gate | Isi | Pemilik | Bukti | Status 2026-11-23 |
|---|---|---|---|---|
| G2 | Vertical slice offline lulus (QA-003) | QA | `QA/reports/<tgl>-G2.md` | BELUM (F2 berjalan) |
| G3 | Acceptance F3: struk/OCR, merchant, export (QA-004) | QA | `QA/reports/<tgl>-G3.md` | BELUM |
| G4 | Review keamanan/privasi scope lokal: 0 temuan critical/high (OPS-005/OPS-008, MO-042) | DevOps-Sec | `INFRA/security/OPS-005-RESULTS.md`, `INFRA/security/REVIEW-*.md` | BELUM (OPS-005 berjalan) |
| G5 | Release candidate lulus regression (QA-005), RC = AAB yang akan di-upload | QA | `QA/reports/<tgl>-G5.md`, `QA/cases/privacy-claims.md` PRV-01..32 | BELUM |
| — | Checklist teknis tiap AAB (package, permission, DB terbuka di R8, build `release` bukan `releaseVerify`, versi OpenSSL) | Release | [CHECKLIST.md](CHECKLIST.md) A1–A10 | Sebagian (APK rilis diverifikasi; AAB belum ada) |

## 2. Residual cakupan uji (RELEASE_PLAN "Test-coverage residuals")

Sumber: `DOCS/TEAM/product/RELEASE_PLAN.md` §4 v1.0. Pengujian memakai emulator (DEC-T-107), tanpa uji pindah HP nyata (DEC-T-121). "CT" = tugas penguji closed test; "vitals" = crash/ANR di Play Console. **Pre-launch report** (Play menguji di perangkat fisik secara gratis pada build track closed; *verifikasi saat dipakai*) adalah bukti utama R-E2 dan R-E3.

| # | Residual | Keputusan | Syarat lulus | Bukti | Status 2026-11-23 |
|---|---|---|---|---|---|
| R-E1 | Kamera fisik (aplikasi kamera OEM, file 200 MP) | Terima + mitigasi | ≥8 penguji mencoba Task 2a, 0 S1/S2 terbuka; 0 crash jalur kamera di vitals | Ringkasan CT, vitals; fixture 200 MP emulator (selesai 2026-11-23) | Sebagian |
| R-E2 | TalkBack di perangkat nyata | Terima + mitigasi | G5: label/role L2b + Accessibility Scanner tanpa S1/S2. **G6: pre-launch report 0 error aksesibilitas di layar P0** | Pre-launch report (screenshot bagian Accessibility), UX-007 | BELUM |
| R-E3 | Performa HP kelas menengah (OCR, cold start) | Terima + mitigasi | Emulator D4: OCR p95 ≤ 0,75 s/hal. **Pre-launch report: cold start ≤ 1,0 s** (bila lebih, HUM-017 Firebase Test Lab sebelum G6). CT median ≥3; 0 ANR | Pre-launch report (bagian Performance), laporan QA D4, vitals | BELUM |
| R-E4 | Transfer antar-HP & backup OEM | **Diterima owner** (DEC-T-121, HUM-019) | Review `dataExtractionRules` + simulasi local transport (OPS-005 C3) | `INFRA/security/OPS-005-PLAN.md` §6.4 | DITERIMA OWNER (bukti C3 belum) |
| R-E5 | Share dari aplikasi lain (Galeri, WhatsApp, email) | Terima + 1 cek wajib | Test JVM `copyBounded` (cap + 1 ditolak); ≥5 penguji Task 2b; 0 crash share-in | Test JVM (HO-0167), CT, vitals | Sebagian (test JVM ada) |
| R-E6 | Perilaku RAM rendah OEM | Terima + 1 cek wajib | Run D4 `low_ram=true` per RC; 0 ANR di alur P0 | Laporan QA G5, vitals | BELUM |
| R-E7 | Penyimpanan hampir penuh | Terima | Transaksi all-or-nothing, cek `NO_SPACE`, uji `fallocate` di RC | Laporan QA G5 | BELUM |
| DEC-T-107 | Uji hanya di emulator | Keputusan owner | Semua R-E di atas berstatus lulus/diterima | DECISION_LOG | Berlaku |
| DEC-T-121 | Tanpa uji D2D nyata | Keputusan owner | = R-E4 | DECISION_LOG | Berlaku |
| D-2 | API 24–27: gambar terpotong diterima sebagian | Terima (Low) | Pengguna melihat gambar di review dan bisa ulang/manual | `INFRA/security/REVIEW-image-caps.md` §2.3 | DITERIMA |
| D-3 | op-sqlite mengaktifkan `load_extension` di native | Residual Low (DevOps-Sec, HO-0178) | Tidak ada ekstensi dimuat; SQL konstan/bound. Bila ada kode yang memuat ekstensi, EXC-OPS-001 batal | `INFRA/security/REVIEW-cycle5.md` | DITERIMA (Low) |

Bila syarat lulus gagal, residual **tidak** otomatis diterima: QA mencatat defect, PM memutuskan fix vs v1.0.x di DECISION_LOG.

## 3. OpenSSL (libcrypto untuk SQLCipher): EXC-OPS-001 dan syarat M1

| Item | Isi | Status 2026-11-29 |
|---|---|---|
| EXC-OPS-001 (pengecualian lama untuk `io.github.ronickg:openssl:3.6.2-3`) | Ditutup oleh MO-044: AAR OpenSSL 3.6.5 buatan sendiri, PGP diverifikasi, reproducible | **DITUTUP** — ADR-MO-006 Accepted, DEC-T-151, `INFRA/security/REVIEW-ADR-MO-006.md`; rebuild Linux https://github.com/lordtetsu/SplitBillExpenseTracker/actions/runs/45227527429 |
| **M1** (DEC-T-152) | OpenSSL 3.6 sudah EOL sejak 2026-11-01, jadi 3.6.5 tidak akan menerima perbaikan lagi. AAR wajib pindah ke **OpenSSL 3.5.x LTS** (didukung sampai 2030) + `.comment` di-strip; bukti `cipher_provider_version` + smoke DB rilis PER-04; `openssl-aar.yml` hijau. Tugas **MO-075** (Mobile) | **BELUM** (MO-075 Todo) |
| Batas waktu M1 | **Sebelum G6, paling lambat 2027-01-31.** Menjadi blocker segera untuk build berikutnya bila ada advisory OpenSSL yang menyentuh libcrypto yang dipakai SQLCipher | — |
| Closed test | Build 3.6.5 boleh dipakai untuk internal/closed (C1 terpenuhi untuk G2 dan closed test) | Boleh |
| Status di G6 | `M1 SELESAI (MO-075, bukti: run openssl-aar.yml ___, cipher_provider_version 3.5.__, PER-04 ___)` / `BELUM → NO-GO` | — |

**Aturan:** AAB produksi dengan OpenSSL 3.6.x = **NO-GO**, tanpa pengecualian, kecuali DevOps-Security mencatat keputusan baru di DECISION_LOG. Layar lisensi harus menyebut versi OpenSSL yang benar-benar dikirim (CHECKLIST B4, B8, A10).

## 4. Closed test (syarat akun personal)

Akun personal "LordTetsu" aktif tanpa banner verifikasi (HUM-002 Done, 2026-11-29); app `com.lord.expenseTracker` masih Draf, belum ada upload. Aturan Google (Play Console Help answer/14151465, dicek ulang 2026-11-29; cek lagi saat Apply for production): **minimal 12 penguji ikut terus-menerus selama 14 hari berturut-turut**. Penguji yang keluar lalu masuk lagi mulai 14 hari baru.

| Item | Target | Nilai di G6 | Bukti |
|---|---|---|---|
| Penguji opt-in saat ini | ≥12 (target rekrut 20) | ___ | Screenshot Play Console → Closed testing → Testers |
| Hari berturut-turut dengan ≥12 penguji | ≥14 | ___ (mulai ____-__-__) | Catatan harian REL-005 |
| Build pembaruan yang dikirim ke closed | ≥2 | ___ | CHANGELOG.md |
| Respons Form feedback | — | ___ | Google Form (ringkasan, tanpa data pribadi) |
| Akses produksi (Apply for production) | Disetujui | `Disetujui ____-__-__` / `Belum` | Email Google |
| Pre-launch report | 0 crash | ___ | Play Console → Pre-launch report |

Grup: `split-bill-tester@googlegroups.com` · Form: lihat TRACKS.md §3.

## 5. Defect terbuka

| Severity | Jumlah terbuka | Syarat | ID |
|---|---|---|---|
| S1 (uang salah, data hilang, kebocoran privasi, crash di alur P0) | ___ | **0, tidak bisa diterima-risiko** | |
| S2 | ___ | 0, kecuali diterima PM + owner di DECISION_LOG | |
| S3 | ___ | ≤5 (G5) | |

Status 2026-11-23: D-1 (S2, crash PdfRenderer API 24) diperbaiki di MO-056 (Review), menunggu verifikasi ulang QA. 29/11: D-1 CLOSED (DEC-T-141) dan F-R8-1 CLOSED (MO-068, HO-0213); jumlah defect terbuka diisi QA saat G5.

## 6. Kepatuhan Play (Release)

| Item | Bukti | Status 2026-11-23 |
|---|---|---|
| Data safety = perilaku aplikasi (ML Kit: diagnostik + ID perangkat; tidak dibagikan; terenkripsi saat dikirim) | `play/DATA_SAFETY.md`, OPS-005 | Draft, menunggu OPS-005 |
| Permission: hanya INTERNET, ACCESS_NETWORK_STATE, permission internal app; tanpa CAMERA/AD_ID | `play/PERMISSIONS.md` | LULUS (APK rilis); AAB dicek di CHECKLIST A2 |
| Rating konten (IARC), target audiens 13+, fitur finansial "tidak ada", iklan "tidak" | `play/CONTENT_RATING.md`, REL-007 | Sebagian |
| Kebijakan privasi live dan ditautkan di aplikasi; nama developer **LordTetsu** sama persis | https://lordtetsu.github.io/splitbill/privacy/ (+ `/id/`) | LULUS (live) |
| Lisensi open source tampil di aplikasi | [LICENSES.md](LICENSES.md) §2 | BELUM (layar belum ada) |
| Listing toko en/id | `play/LISTING.md` (REL-004) | BELUM. 29/11: nama app diputuskan (`Split Bill & Expense Tracker` / `Split Bill & Catat Pengeluaran`); nama di Console masih "Expense Tracker" → HUM-027; deskripsi menunggu PM-004 |
| Infrastruktur rilis: secret upload hanya di Environment `play-release` (reviewer owner, tag `v*`), bukan repository secret | SIGNING.md §4 rev 4, `release.yml` (HO-0227) | 29/11: Environment ada (dicek `gh api`); belum ada secret; `release.yml` belum memakai environment (DevOps sedang mengubah) |

## 7. Keputusan owner (HUM-008)

> Saya, owner LordTetsu, telah membaca ringkasan ini untuk build `vX.Y.Z` (versionCode `_______`).
>
> **Keputusan:** ☐ GO — rilis ke produksi (100% di negara: ______; staged rollout baru tersedia mulai update pertama) ☐ NO-GO — alasan: ____________________
>
> Residual yang saya terima secara sadar (bila ada selain yang sudah tercatat): ____________________
>
> Tanggal: ____-__-__

Setelah GO: Release memantau vitals 48 jam bersama AN-002; pemicu halt/hotfix mengikuti [ROLLBACK.md](ROLLBACK.md).
