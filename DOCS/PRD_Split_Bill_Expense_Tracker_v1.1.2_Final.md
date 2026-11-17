**PRODUCT REQUIREMENTS  
DOCUMENT**

**Split Bill & Expense Tracker**

Offline-First Mobile Application  
Android & iOS \| React Native

| **Dokumen** | **Nilai**                                   |
|-------------|---------------------------------------------|
| Versi       | 1.1.2 – Final Product Requirements           |
| Status      | Keputusan produk dikonfirmasi; detail teknis mengikuti TDD dan validasi engineering |
| Versi dasar | PRD v1.1.1 – Final Decisions                 |
| Pemilik     | Product Team                                |
| Platform    | Android dan iOS                             |
| Tanggal     | 9 November 2026                             |

*Dokumen ini mengonsolidasikan seluruh keputusan Product Owner yang telah dikonfirmasi. Hal teknis yang masih memerlukan proof-of-concept atau security review ditandai sebagai keputusan teknis terbuka, bukan keputusan produk.*

# Kontrol Dokumen

| **Versi** | **Tanggal**                     | **Perubahan**                                                                                                                         | **Status**                  |
|-----------|---------------------------------|---------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|
| 1.0.0     | —                               | Visi, persona, OCR, split bill dasar, arsitektur awal, NFR dan roadmap.                                                               | Approved (dokumen sumber)   |
| 1.1.0     | 09-11-2026                      | Memperinci business rules, expense tracking, grup, settlement, offline data, sync, security, schema, API, QA dan acceptance criteria. | Draft untuk validasi        |
| 1.1.1     | 09-11-2026                      | Keputusan daily average FX, dual recovery dan seluruh scope sebelum akhir 2026. | Confirmed product decisions |
| 1.1.2     | 10-11-2026                      | Konsolidasi keputusan final, sinkronisasi multi-perangkat, dan penghapusan konflik/open decision yang telah diputuskan. | Final product baseline |

## Cara Membaca Dokumen

- BASELINE: informasi yang dinyatakan dalam PRD v1.0.0.

- RECOMMENDED: rekomendasi spesifikasi teknis yang harus divalidasi sebelum implementasi.

- TECHNICAL OPEN ITEM: pilihan implementasi yang masih harus divalidasi melalui technical spike, vendor review, atau security review; tidak mengubah keputusan produk yang sudah dikonfirmasi.

- P0/P1/P2: prioritas dan urutan implementasi. Seluruh scope yang dikonfirmasi tetap ditargetkan untuk rilis sebelum 31 Desember 2026.

# Daftar Isi

1\. Ringkasan Eksekutif dan Visi Produk

2\. Tujuan, Non-Goals, Persona dan Prinsip Produk

3\. Scope dan Prioritas Rilis

4\. User Journey dan Navigasi

5\. Functional Requirements

6\. Business Rules dan Calculation Engine

7\. Data Model dan Database Schema

8\. Offline-First, Sync dan Conflict Resolution

9\. Arsitektur Teknis dan API

10\. Security, Privacy, Backup dan Recovery

11\. Non-Functional Requirements

12\. Analytics, KPI dan Observability

13\. QA Strategy dan Acceptance Criteria

14\. Roadmap, Dependencies dan Risiko

15\. Open Decisions dan Sign-off

# 1. Ringkasan Eksekutif dan Visi Produk

Split Bill & Expense Tracker adalah aplikasi mobile lintas platform
untuk memindai struk, membagi tagihan secara akurat, mencatat
pengeluaran pribadi maupun bersama, serta melihat ringkasan keuangan.
Aplikasi dirancang dengan pendekatan local-first/offline-first: pengguna
dapat memulai tanpa registrasi dan menjalankan fitur inti tanpa koneksi
internet.

PRD v1.0.0 menetapkan prinsip Zero Friction, 100% Offline-First, dan
Optional Cloud Backup. v1.1.0 mempertahankan prinsip tersebut dan
memperjelas perilaku sistem agar dapat dibangun dan diuji secara
konsisten.

## 1.1 Problem Statement

- Penghitungan tagihan bersama menjadi rumit ketika item, pajak, diskon,
  service charge dan biaya tambahan dibagi dengan cara berbeda.

- Input transaksi manual memakan waktu; OCR membantu mempercepat tetapi
  hasilnya harus dapat diperiksa dan dikoreksi.

- Aplikasi keuangan yang bergantung pada jaringan tidak dapat diandalkan
  di area konektivitas rendah.

- Pengguna membutuhkan kendali atas data keuangan dan pilihan untuk
  tidak membuat akun.

## 1.2 Product Vision

Menjadi aplikasi praktis dan privat untuk membagi tagihan serta
mengelola pengeluaran, yang tetap berguna tanpa internet dan tidak
memaksa pengguna membuat akun.

## 1.3 Product Principles

| **Prinsip**        | **Makna produk**                                                                 |
|--------------------|----------------------------------------------------------------------------------|
| Zero Friction      | Pengguna dapat menggunakan fitur inti sebagai guest tanpa registrasi.            |
| Offline-First      | Operasi inti membaca dan menulis ke penyimpanan lokal; jaringan bukan prasyarat. |
| Privacy-First      | Cloud sync dan backup bersifat opt-in. Data tidak dikirim tanpa persetujuan.     |
| Financial Accuracy | Perhitungan menggunakan aturan eksplisit, deterministik, dan dapat diaudit.      |
| User Control       | Pengguna dapat mengoreksi OCR, mengedit transaksi, ekspor dan menghapus datanya. |

# 2. Tujuan, Non-Goals, Persona dan Prinsip

## 2.1 Tujuan Produk

- Membuat transaksi split bill standar dapat diselesaikan dengan cepat
  dan hasil alokasi dapat dijelaskan.

- Menyediakan pencatatan income dan expense yang dapat digunakan
  sepenuhnya offline.

- Menjaga integritas data lokal ketika aplikasi ditutup, crash, atau
  perangkat offline.

- Memberikan opsi backup dan sinkronisasi multi-perangkat tanpa
  menjadikan akun sebagai syarat penggunaan.

- Menyediakan laporan sederhana untuk membantu pengguna memahami pola
  pengeluaran.

## 2.2 Non-Goals

- Bukan bank digital, dompet elektronik, atau payment gateway.

- Tidak memproses transfer uang atau menyimpan kredensial pembayaran.

- Tidak mewajibkan anggota grup memasang aplikasi atau membuat akun.

- Tidak menjanjikan sinkronisasi real-time/background yang selalu
  berjalan; eksekusi background tunduk pada kebijakan OS.

- Tidak menjadikan OCR sebagai otoritas final tanpa konfirmasi pengguna.

## 2.3 Persona

| **Persona**              | **Kebutuhan**                                                                   | **Solusi**                                                          |
|--------------------------|---------------------------------------------------------------------------------|---------------------------------------------------------------------|
| Mahasiswa / Social Diner | Bagi tagihan makan bersama tanpa perhitungan manual dan tanpa registrasi.       | OCR, item assignment, pajak/biaya proporsional, equal/custom split. |
| Pekerja / Freelancer     | Pencatatan transaksi privat, cepat dan dapat diekspor.                          | Local encrypted database, kategori, laporan, CSV/PDF.               |
| Komuter / Traveler       | Aplikasi tetap berfungsi di area tanpa sinyal dan mencatat mata uang transaksi. | Offline-first, local data, optional sync, multi-currency (P1).      |

# 3. Scope dan Prioritas Rilis

| **Fitur**                                       | **MVP P0**                      | **Rilis P1**        | **P2**        |
|-------------------------------------------------|---------------------------------|---------------------|---------------|
| Guest mode & local database                     | Ya                              |                     |               |
| Manual expense/income                           | Ya                              |                     |               |
| Receipt capture, OCR, correction                | Ya                              |                     |               |
| Split bill: equal, by item, multi-share, custom | Ya                              |                     |               |
| Pajak, diskon, service charge dan rounding      | Ya                              |                     |               |
| Grup, peserta, status pembayaran manual         | Dasar                           | Settlement lanjutan |               |
| CSV export                                      | Ya                              |                     |               |
| PDF/share summary                               | Dasar/opsional                  | Ya                  |               |
| Encrypted backup/restore                        | Desain dan implementasi minimum | Penyempurnaan       |               |
| Cloud auth, sync dan receipt backup             |                                 | Ya                  |               |
| Budget, recurring transaction, analytics        |                                 | Ya                  | Lanjutan      |
| Smart categorization dan insights               |                                 |                     | Ya            |
| Multi-currency reporting                        |                                 | Ya                  | Penyempurnaan |

Catatan final: seluruh kemampuan produk pada tabel dan addendum keputusan final termasuk target rilis sebelum 31 Desember 2026. P0/P1/P2 menunjukkan prioritas dan urutan implementasi, bukan izin untuk mengeluarkan fitur dari target rilis. Perubahan scope atau tanggal hanya dapat dilakukan melalui persetujuan Product Owner dan pencatatan perubahan PRD.

# 4. User Journey dan Navigasi

## 4.1 Struktur Navigasi

| **Menu**   | **Fungsi utama**                                                                        |
|------------|-----------------------------------------------------------------------------------------|
| Dashboard   | Ringkasan periode, saldo, pengeluaran, transaksi terakhir dan shortcut tindakan.       |
| Expenses    | Daftar income/expense, kategori, pencarian, filter dan detail transaksi.                |
| Split Bill  | Buat tagihan, scan/input struk, peserta, alokasi item dan kalkulasi.                     |
| Settlements | Kewajiban peserta, pembayaran penuh/sebagian, utang-piutang dan status pelunasan.        |
| Settings    | Mata uang utama, preferensi, keamanan, akun, perangkat, backup, sync dan ekspor data.   |

Reports menjadi bagian Dashboard dan/atau halaman laporan yang dapat dibuka dari Dashboard.

## 4.2 Journey A – Split Bill dari Struk

1.  Pengguna memilih Split Bill \> Scan Receipt atau Input Manually.

2.  Aplikasi mengambil foto atau memilih gambar; pengguna dapat
    crop/rotate sebelum OCR.

3.  OCR mengekstrak teks dan parser mengusulkan item, qty, harga,
    subtotal, pajak, diskon dan grand total.

4.  Pengguna meninjau serta mengoreksi item dan komponen biaya; hasil
    OCR belum dianggap final.

5.  Pengguna menambahkan peserta (nama lokal; akun tidak diperlukan).

6.  Pengguna menetapkan pemilik item, pembagian item, metode alokasi
    pajak/diskon/biaya.

7.  Calculation engine menghitung kewajiban setiap peserta dan
    menampilkan rincian.

8.  Pengguna mengonfirmasi lalu menyimpan transaksi secara atomik ke
    database lokal.

9.  Pengguna mencatat pembayaran penuh/sebagian dan membagikan ringkasan
    bila diinginkan.

## 4.3 Journey B – Expense Manual

10. Pengguna memilih Add Expense atau Add Income.

11. Pengguna mengisi nominal, mata uang, tanggal, kategori, akun/metode
    pembayaran opsional dan catatan.

12. Pengguna dapat melampirkan foto bukti.

13. Aplikasi memvalidasi input dan menyimpan transaksi lokal.

14. Home dan Reports memperbarui ringkasan secara lokal.

## 4.4 Journey C – Optional Cloud

15. Pada penggunaan pertama, pengguna memilih base currency sebelum menggunakan laporan dan konversi.

16. Pengguna dapat membuat akun untuk mengaktifkan cloud sync dan backup; guest mode tetap tersedia untuk penggunaan lokal.

17. Satu akun dapat digunakan pada beberapa perangkat. Setiap instalasi memiliki device_id dan menjalankan initial sync setelah autentikasi serta persetujuan pengguna.

18. Perubahan lokal dimasukkan ke outbox; sync mengirim operasi dengan idempotency key dan version metadata.

19. Server memvalidasi pemilik data dan menyimpan perubahan; perangkat lain mengambil perubahan melalui incremental sync.

20. Konflik pada transaksi finansial dan payment ledger dideteksi dan tidak boleh diselesaikan dengan silent overwrite.

# 5. Functional Requirements

## 5.1 Onboarding dan Guest Mode

| **ID** | **Requirement**                                                           | **Prioritas** | **Acceptance summary**                              |
|--------|---------------------------------------------------------------------------|---------------|-----------------------------------------------------|
| FR-001 | Aplikasi dapat dibuka dan digunakan tanpa akun.                           | P0            | Pengguna dapat membuat transaksi lokal tanpa login. |
| FR-002 | Aplikasi menjelaskan bahwa data guest tersimpan di perangkat.             | P0            | Disclosure ditampilkan saat onboarding/backup.      |
| FR-003 | Pengguna dapat memilih bahasa, locale, mata uang default dan awal minggu. | P1            | Preferensi disimpan lokal.                          |
| FR-004 | Pengguna dapat mengaktifkan autentikasi cloud secara opsional.            | P1            | Fitur lokal tetap berjalan jika login dibatalkan.   |

## 5.2 Receipt Capture dan OCR

| **ID** | **Requirement**                                                            | **Prioritas** | **Acceptance summary**                                                               |
|--------|----------------------------------------------------------------------------|---------------|--------------------------------------------------------------------------------------|
| FR-010 | Capture dari kamera atau pilih gambar.                                     | P0            | Format gambar yang didukung diproses atau ditolak dengan pesan jelas.                |
| FR-011 | Pra-pemrosesan grayscale dan Otsu thresholding sesuai rancangan sumber.    | P0            | Hasil dapat dibandingkan dan fallback tersedia jika preprocessing memperburuk hasil. |
| FR-012 | OCR on-device menggunakan Google ML Kit.                                   | P0            | Pemrosesan teks dilakukan lokal; tidak ada upload otomatis.                          |
| FR-013 | Parser mengusulkan item, qty, unit price, subtotal, pajak dan grand total. | P0            | Field yang tidak terbaca ditandai untuk koreksi.                                     |
| FR-014 | Pengguna dapat mengedit, menambah, menghapus dan mengurutkan item.         | P0            | Nilai hasil koreksi menjadi data transaksi.                                          |
| FR-015 | Pengguna dapat crop, rotate, retake dan input manual.                      | P0            | OCR gagal tidak menghalangi pembuatan transaksi manual.                              |
| FR-016 | Validasi subtotal dan grand total.                                         | P0            | Selisih ditampilkan; pengguna harus menyelesaikan atau mengonfirmasi adjustment.     |
| FR-017 | Simpan foto struk sebagai attachment lokal; cloud backup hanya opt-in.     | P0/P1         | Tidak ada upload tanpa persetujuan.                                                  |

## 5.3 Split Bill dan Grup

| **ID** | **Requirement**                                                            | **Prioritas** | **Acceptance summary**                                                   |
|--------|----------------------------------------------------------------------------|---------------|--------------------------------------------------------------------------|
| FR-020 | Buat transaksi split bill dengan merchant, tanggal, mata uang dan catatan. | P0            | Transaksi tersimpan lokal.                                               |
| FR-021 | Tambah/edit/hapus peserta tanpa akun.                                      | P0            | Peserta terhubung ke transaksi.                                          |
| FR-022 | Simpan grup dan gunakan kembali anggota.                                   | P1            | Grup dapat dipakai pada transaksi berikutnya.                            |
| FR-023 | Metode equal split, by item, percentage, fixed amount dan hybrid.          | P0            | Setiap metode menghasilkan alokasi yang balance.                         |
| FR-024 | Item dapat dialokasikan ke satu atau lebih peserta dengan bobot/kuantitas. | P0            | Jumlah alokasi item sama dengan jumlah item.                             |
| FR-025 | Dukung diskon item dan diskon transaksi.                                   | P0            | Aturan alokasi terlihat pada rincian.                                    |
| FR-026 | Dukung pajak, service charge, delivery, parking dan fee lain.              | P0            | Komponen dapat dipilih basis alokasinya.                                 |
| FR-027 | Tampilkan breakdown per peserta.                                           | P0            | Subtotal, diskon, pajak, fee dan total terlihat.                         |
| FR-028 | Simpan snapshot hasil kalkulasi dan versi aturan.                          | P0            | Riwayat tidak berubah akibat perubahan algoritma di versi aplikasi baru. |

## 5.4 Expense dan Income Tracking

| **ID** | **Requirement**                                                    | **Prioritas** | **Acceptance summary**                                 |
|--------|--------------------------------------------------------------------|---------------|--------------------------------------------------------|
| FR-030 | Tambah, lihat, edit dan hapus income/expense.                      | P0            | CRUD tersedia offline.                                 |
| FR-031 | Kategori default dan kategori custom.                              | P0            | Kategori dapat dipilih dan dikelola.                   |
| FR-032 | Tanggal transaksi, merchant/payee, catatan dan nominal.            | P0            | Validasi field wajib dilakukan.                        |
| FR-033 | Search dan filter berdasarkan tanggal, kategori, tipe dan nominal. | P0            | Hasil berasal dari database lokal.                     |
| FR-034 | Lampiran bukti transaksi.                                          | P1            | File dikelola dan dihapus sesuai lifecycle transaksi.  |
| FR-035 | Recurring transaction.                                             | P1            | Aturan jadwal dapat dibuat, dijeda dan dihentikan.     |
| FR-036 | Budget per periode dan kategori.                                   | P1            | Progress dihitung dari transaksi yang memenuhi aturan. |
| FR-037 | Laporan income, expense, net cash flow dan kategori.               | P1            | Perhitungan tidak menghitung bagian split bill ganda.  |

## 5.5 Payment dan Settlement

| **ID** | **Requirement**                                                  | **Prioritas** | **Acceptance summary**                                                           |
|--------|------------------------------------------------------------------|---------------|----------------------------------------------------------------------------------|
| FR-040 | Catat pembayaran penuh atau sebagian per peserta.                | P0            | Paid amount tidak melebihi kewajiban kecuali dicatat sebagai overpayment/credit. |
| FR-041 | Catat siapa membayar kepada siapa, tanggal, nominal dan catatan. | P0            | Payment ledger dapat ditelusuri.                                                 |
| FR-042 | Status unpaid, partially paid dan paid dihitung otomatis.        | P0            | Status konsisten dengan paid amount dan obligation.                              |
| FR-043 | Tampilkan saldo antar peserta dan saran settlement.              | P1            | Saran tidak mengeksekusi transfer uang.                                          |
| FR-044 | Batalkan/koreksi pembayaran dengan audit trail.                  | P1            | Koreksi tidak menghapus jejak pembayaran sebelumnya.                             |

## 5.6 Export, Reports dan Sharing

- P0: ekspor transaksi ke CSV dengan pemilihan rentang tanggal.

- P1: ekspor PDF dan gambar ringkasan split bill yang dapat dibagikan
  melalui share sheet OS.

- Laporan menampilkan mata uang dan timezone yang digunakan.

- Ekspor harus menghormati filter dan tidak memasukkan data tersembunyi
  tanpa persetujuan.

- Data yang dibagikan kepada peserta hanya memuat ringkasan transaksi
  yang dipilih pengguna.

# 6. Business Rules dan Calculation Engine

## 6.1 Prinsip Kalkulasi

- Semua nominal disimpan sebagai integer minor units (misalnya rupiah
  sebagai integer rupiah; mata uang dengan pecahan menggunakan minor
  unit sesuai currency exponent). Hindari floating-point untuk uang.

- Calculation engine bersifat deterministic: input dan versi aturan yang
  sama menghasilkan output yang sama.

- Setiap transaksi menyimpan currency code, currency exponent, rounding
  policy dan calculation_version.

- Semua komponen harus dapat ditelusuri dari subtotal sampai total
  akhir.

- Total kewajiban peserta harus sama persis dengan grand total transaksi
  setelah adjustment yang terlihat.

## 6.2 Definisi Nilai

| **Komponen**         | **Definisi / aturan usulan**                                                              |
|----------------------|-------------------------------------------------------------------------------------------|
| Item gross           | quantity × unit_price; quantity mendukung decimal hanya jika use case memerlukannya.      |
| Item discount        | Diskon yang diterapkan ke item sebelum alokasi biaya transaksi.                           |
| Net item             | Item gross dikurangi diskon item.                                                         |
| Subtotal net         | Jumlah seluruh net item.                                                                  |
| Transaction discount | Diskon tingkat transaksi; basis alokasi dapat proporsional terhadap net item atau custom. |
| Tax                  | Komponen pajak; basis (sebelum/sesudah diskon) ditentukan per komponen.                   |
| Service/other fee    | Biaya tambahan dengan basis alokasi equal, proporsional, by item atau custom.             |
| Grand total          | Jumlah net item setelah diskon transaksi + pajak + fee + adjustment.                      |

## 6.3 Metode Alokasi

| **Metode**   | **Aturan**                                                                                              |
|--------------|---------------------------------------------------------------------------------------------------------|
| Equal        | Total komponen dibagi sama rata kepada peserta yang eligible.                                           |
| By item      | Peserta menanggung item yang dialokasikan kepadanya.                                                    |
| Multi-share  | Item dibagi berdasarkan peserta dan bobot/portion; bobot total dinormalisasi.                           |
| Percentage   | Persentase peserta harus berjumlah 100% untuk komponen yang dibagi.                                     |
| Fixed amount | Nominal per peserta diinput; jumlah harus sama dengan komponen atau sisa dialokasikan secara eksplisit. |
| Hybrid       | Gabungan metode per item atau per komponen biaya; hasil akhir harus balance.                            |

## 6.4 Rounding

PROPOSED: gunakan largest-remainder allocation untuk membagikan sisa
minor unit. Hitung nilai ideal presisi tinggi, ambil bagian integer
dasar, lalu distribusikan sisa unit kepada penerima dengan pecahan
terbesar. Tie-break harus deterministik (misalnya participant_id
terurut). Hindari selalu membebankan selisih kepada item termahal karena
dapat menghasilkan bias.

## 6.5 Validasi Wajib

- Quantity harus lebih besar dari nol; harga dan fee mengikuti aturan
  nilai non-negatif kecuali adjustment/refund secara eksplisit
  diizinkan.

- Persentase harus berada dalam rentang yang valid dan totalnya tepat
  100% setelah normalisasi yang disepakati.

- Peserta yang tidak eligible tidak menerima alokasi komponen.

- Tidak boleh ada komponen biaya yang tidak teralokasi tanpa konfirmasi
  pengguna.

- Jika OCR subtotal berbeda dari penjumlahan item, tampilkan discrepancy
  dan minta koreksi/konfirmasi.

- Jika transaksi diedit setelah pembayaran tercatat, hitung ulang saldo
  dan tampilkan dampak perubahan.

## 6.6 Contoh Acceptance Invariant

Untuk setiap transaksi: SUM(participant_obligation_minor) =
transaction_grand_total_minor. Untuk setiap item: SUM(item_share_minor)
= item_net_minor. Untuk setiap payment: SUM(valid_payment_minor)
digunakan menghitung paid status. Semua invariant diuji otomatis.

## 6.7 Mata Uang Utama dan Kurs Valuta Asing

- Pada first launch, pengguna wajib memilih base currency aplikasi. Base currency digunakan untuk ringkasan dan laporan; transaksi tetap menyimpan mata uang asli.
- Jika mata uang transaksi berbeda dari base currency, gunakan **daily average exchange rate** untuk tanggal transaksi. Rate date ditentukan berdasarkan tanggal lokal transaksi dan timezone yang disimpan.
- Simpan sekurang-kurangnya `original_amount_minor`, `original_currency`, `base_currency`, `rate_date`, `average_rate`, `rate_source`, `rate_retrieved_at`, `rate_precision`, `converted_amount_minor`, dan `conversion_status`.
- Kurs yang diterapkan menjadi snapshot historis dan tidak berubah hanya karena provider menerbitkan kurs baru. Koreksi historis harus menjadi tindakan eksplisit yang tercatat dalam audit trail.
- Jika kurs harian belum tersedia saat offline, transaksi tetap dapat disimpan dalam mata uang asal dengan status `CONVERSION_PENDING`. Jangan mengarang atau memakai kurs terkini sebagai pengganti. Konversi dilakukan setelah rate tanggal transaksi tersedia.
- Perubahan base currency setelah onboarding harus melalui preview dampak dan proses migrasi/konversi eksplisit. Nilai historis tidak boleh diam-diam ditulis ulang.

# 7. Data Model dan Database Schema

Skema berikut adalah rancangan logis PROPOSED. Nama tabel/kolom dapat
disesuaikan saat technical design, tetapi relasi dan aturan integritas
perlu dipertahankan.

| **Entitas**             | **Kolom inti**                                                                                           | **Relasi / catatan**                                                           |
|-------------------------|----------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| app_settings            | key, value_json, updated_at                                                                              | Preferensi lokal; tidak semua setting disinkronkan.                            |
| devices                 | device_id, created_at, last_seen_at, app_version                                                         | Identitas instalasi untuk sync; jangan gunakan sebagai rahasia.                |
| categories              | id, name, type, icon, is_default, is_archived                                                            | type: income/expense/both.                                                     |
| groups                  | id, name, avatar_ref, created_at, updated_at, deleted_at                                                 | Grup lokal; cloud owner_id jika disinkronkan.                                  |
| participants            | id, group_id, display_name, contact_hint_optional                                                        | Kontak bersifat opsional; hindari menyimpan data kontak yang tidak diperlukan. |
| transactions            | id, type, date, currency, merchant, note, status, created_at, updated_at, deleted_at                     | UUID stabil; simpan snapshot FX dan conversion_status untuk transaksi foreign currency. |
| receipt_attachments     | id, transaction_id, local_path, cloud_object_key, mime_type, size, checksum, status                      | File lokal; upload cloud hanya opt-in.                                         |
| bill_items              | id, transaction_id, description, qty, unit_price_minor, gross_minor, discount_minor, net_minor           | Item struk.                                                                    |
| bill_item_shares        | id, item_id, participant_id, weight, amount_minor                                                        | Alokasi item per peserta.                                                      |
| bill_charges            | id, transaction_id, type, label, amount_minor, basis, tax_rate_optional                                  | Pajak, service, delivery, parking, discount.                                   |
| participant_obligations | id, transaction_id, participant_id, subtotal_minor, discount_minor, tax_minor, fee_minor, total_minor    | Snapshot kewajiban peserta.                                                    |
| payments                | id, transaction_id, payer_participant_id, receiver_participant_id, amount_minor, paid_at, status, note   | Ledger pembayaran; koreksi dengan reversal.                                    |
| budgets                 | id, category_id, period_type, amount_minor, currency, start_date, end_date                               | P1.                                                                            |
| recurring_rules         | id, template_json, cadence, next_due_at, is_active                                                       | P1; jangan membuat transaksi ganda.                                            |
| sync_outbox             | id, entity_type, entity_id, operation, payload_version, idempotency_key, created_at, retry_count, status | Operasi lokal yang menunggu sync.                                              |
| sync_state              | scope, cursor, last_success_at, last_error                                                               | Cursor per user/device/sync scope.                                             |
| conflict_records        | id, entity_type, entity_id, local_version, remote_version, conflict_type, status                         | Konflik yang perlu diselesaikan.                                               |

## 7.1 ID, Timestamp dan Soft Delete

- Gunakan UUID/ULID yang dibuat di client agar record dapat dibuat
  offline.

- Simpan created_at dan updated_at dalam UTC; simpan
  transaction_date/timezone atau local date sesuai kebutuhan laporan.

- Gunakan deleted_at/tombstone untuk entitas tersinkronisasi agar
  penghapusan dapat direplikasi.

- Jangan menghapus payment ledger secara hard delete; gunakan
  void/reversal.

- Simpan schema_version dan calculation_version.

## 7.2 Index dan Constraint

- Index transactions(date, type), transactions(updated_at),
  bill_items(transaction_id), payments(transaction_id), serta foreign
  key yang relevan.

- Unique id pada seluruh entitas; unique idempotency_key untuk operasi
  cloud.

- Foreign key cascade hanya untuk data turunan yang aman; attachment dan
  payment perlu lifecycle eksplisit.

- Database transaction digunakan saat menyimpan bill, item, shares,
  charges dan obligations agar tidak ada state parsial.

# 8. Offline-First, Sync dan Conflict Resolution

## 8.1 Local-First Behavior

- Semua operasi create/read/update/delete fitur inti berjalan terhadap
  database lokal.

- UI tidak menunggu respons server untuk menyimpan transaksi.

- Saat sync aktif, perubahan lokal masuk ke outbox dalam transaksi
  database yang sama.

- Jika jaringan tidak tersedia, operasi tetap pending dan pengguna dapat
  melanjutkan pekerjaan.

- Status sync ditampilkan: Local Only, Pending, Syncing, Synced, Failed,
  Conflict.

## 8.2 Sync Protocol

21. Client mengambil batch outbox berdasarkan created_at/sequence.

22. Client mengirim batch dengan device_id, entity_id,
    operation_id/idempotency_key, base_version dan payload_version.

23. Server memverifikasi JWT, owner scope, schema version dan
    idempotency key.

24. Server menerapkan operasi secara atomik dan mengembalikan remote
    version/cursor.

25. Client menandai operasi sukses dan menarik perubahan remote sejak
    cursor terakhir.

26. Client menerapkan perubahan remote ke local database dengan
    mekanisme upsert idempotent.

27. Jika base_version tidak cocok, server mengembalikan conflict
    response; client membuat conflict record.

## 8.3 Conflict Policy

| **Jenis data**                 | **Kebijakan usulan**                                                                                  |
|--------------------------------|-------------------------------------------------------------------------------------------------------|
| Preferensi non-kritis          | LWW dapat digunakan dengan server revision; tidak menjadi dasar integritas finansial.                 |
| Transaksi nominal / split bill | Jangan silent overwrite. Deteksi versi bersamaan; minta pengguna memilih atau merge secara eksplisit. |
| Item/share/charge              | Konflik pada struktur bill memicu recalculation dan review.                                           |
| Payment ledger                 | Append-only; koreksi sebagai reversal/new entry agar riwayat tidak hilang.                            |
| Delete                         | Tombstone; konflik delete-vs-update perlu aturan dan konfirmasi.                                      |
| Attachment                     | Metadata sync terpisah dari upload binary; checksum dan status upload diverifikasi.                   |

## 8.4 Retry dan Idempotency

- Retry menggunakan exponential backoff dengan jitter dan batas
  maksimum; retry manual tersedia.

- Operasi yang sama dengan idempotency key yang sama tidak boleh membuat
  record ganda.

- Error permanen (schema invalid, permission denied) tidak di-retry
  tanpa perubahan.

- Background execution mengikuti batas Android/iOS; sediakan sync saat
  app foreground dan tindakan manual.

- Jika kuota cloud habis, data lokal tetap bisa dipakai dan status
  kegagalan dijelaskan.

## 8.5 Guest-to-Account Migration

PROPOSED: ketika guest mengaktifkan akun, data lokal tidak dihapus.
Tampilkan pilihan backup/sync data lokal ke akun baru. Gunakan proses
migrasi idempotent, deteksi kemungkinan data yang sudah ada, dan jangan
menggabungkan record hanya berdasarkan nama/tanggal/nominal tanpa aturan
pencocokan yang aman.

# 9. Arsitektur Teknis dan API

## 9.1 Baseline Teknologi dari v1.0.0

| **Layer**        | **Teknologi sumber**             | **Tanggung jawab**                                                                         |
|------------------|----------------------------------|--------------------------------------------------------------------------------------------|
| Mobile           | React Native + TypeScript        | UI dan business workflows Android/iOS.                                                     |
| Local DB         | WatermelonDB / SQLite            | Penyimpanan lokal dan query offline.                                                       |
| Local encryption | SQLCipher                        | Enkripsi database lokal; integrasi dengan adapter harus dibuktikan.                        |
| Key-value        | react-native-mmkv                | Preferensi/token/metadata non-transaksi; rahasia disimpan melalui secure platform storage. |
| OCR              | Google ML Kit + image processing | OCR on-device dan preprocessing.                                                           |
| Cloud backend    | Supabase Auth + PostgreSQL + RLS | Autentikasi opsional dan penyimpanan metadata cloud.                                       |
| Object storage   | Cloudflare R2                    | Backup foto struk dan attachment yang diizinkan.                                           |

## 9.2 Logical Architecture

Mobile UI → Domain/use-case layer → Calculation/OCR services →
Repository interfaces → Local database. Sync worker membaca outbox dan
berkomunikasi dengan Supabase API. Attachment manager menangani file
lokal dan upload/download R2 melalui jalur backend yang aman. UI tidak
mengakses database cloud secara langsung.

## 9.3 API Contract – Proposed

| **Endpoint**                  | **Method** | **Fungsi**                                           |
|-------------------------------|------------|------------------------------------------------------|
| /v1/sync/push                 | POST       | Mengirim batch operasi lokal dengan idempotency key. |
| /v1/sync/pull?cursor=...      | GET        | Mengambil perubahan remote sejak cursor.             |
| /v1/attachments/upload-intent | POST       | Meminta izin/URL upload untuk attachment.            |
| /v1/attachments/{id}/complete | POST       | Mengonfirmasi upload dan checksum.                   |
| /v1/attachments/{id}/download | GET        | Mendapatkan akses download terotorisasi.             |
| /v1/account/export            | POST       | Memulai ekspor data cloud milik pengguna.            |
| /v1/account/delete            | DELETE     | Memulai penghapusan data cloud sesuai kebijakan.     |

## 9.4 API Rules

- Semua endpoint memakai versioning /v1 dan format error konsisten.

- Setiap request tersinkronisasi membawa idempotency key, device_id dan
  base_version.

- Server menentukan owner_id dari JWT, bukan mempercayai owner_id dari
  payload client.

- RLS diterapkan pada setiap tabel user-owned dan diuji dengan dua akun
  berbeda.

- Upload binary tidak boleh memakai kredensial R2 permanen di aplikasi;
  gunakan mekanisme upload terotorisasi/URL sementara.

- Payload memiliki schema_version agar perubahan aplikasi lama/baru
  dapat ditangani.

# 10. Security, Privacy, Backup dan Recovery

## 10.1 Local Security

- Database dienkripsi dengan SQLCipher; kunci dibuat acak dan disimpan
  melalui Android Keystore/iOS Keychain.

- Jangan menyimpan encryption key plaintext di MMKV, log, source code
  atau backup tidak terenkripsi.

- Tentukan strategi key lifecycle, key rotation dan recovery. Kehilangan
  kunci tanpa backup recovery dapat membuat data tidak dapat dipulihkan.

- File struk, thumbnail, cache dan export perlu perlindungan terpisah;
  SQLCipher tidak otomatis mengenkripsinya.

- Biometric/PIN app lock adalah lapisan akses UI, bukan pengganti
  enkripsi database.

## 10.2 Cloud Security & Privacy

- Cloud sync/backup opt-in dengan penjelasan jenis data yang diunggah.

- RLS wajib membatasi row berdasarkan authenticated user.

- Token disimpan di secure storage, memiliki expiry dan refresh
  handling.

- Terapkan rate limiting, validasi payload, audit event keamanan dan
  proteksi abuse.

- Sediakan logout, revoke session, export dan delete account/data.

- Jangan mengirim receipt image ke OCR cloud pada flow standar.

## 10.3 Backup dan Restore

| **Requirement** | **Detail**                                                                                   |
|-----------------|----------------------------------------------------------------------------------------------|
| Manual backup   | Pengguna dapat membuat arsip terenkripsi berisi database dan attachment yang dipilih.        |
| Cloud backup    | Opsional; status backup dan waktu terakhir ditampilkan.                                      |
| Restore         | Preview sumber backup, versi schema, tanggal, ukuran dan validitas sebelum restore.          |
| Integrity       | Manifest berisi daftar file, ukuran dan checksum; validasi sebelum data diterapkan.          |
| Atomic restore  | Restore ke staging lalu swap/commit; jika gagal, data aktif tidak rusak.                     |
| Migration       | Mendukung migrasi schema backup lama ke versi aplikasi baru atau menolak dengan pesan jelas. |
| Deletion        | Pengguna dapat menghapus backup cloud dan data akun sesuai retention policy.                 |

Keputusan final recovery: kedua metode wajib tersedia, yaitu passphrase pengguna dan recovery key. Keduanya membuka **DEK yang sama** melalui dua key envelope terpisah. Passphrase tidak dikirim ke server. Recovery key ditampilkan saat dibuat, hanya ditampilkan sesuai desain keamanan, dan pengguna wajib mengonfirmasi bahwa recovery key telah disimpan. Jika kedua metode hilang, penyedia layanan tidak dapat memulihkan data E2EE.

# 11. Non-Functional Requirements

| **ID**  | **Kategori**        | **Target usulan**                                                        | **Cara ukur**                                                           |
|---------|---------------------|--------------------------------------------------------------------------|-------------------------------------------------------------------------|
| NFR-001 | OCR performance     | ≤1,5 detik pada perangkat kelas menengah untuk test set yang disepakati. | Benchmark dataset, ukuran gambar dan perangkat dicatat.                 |
| NFR-002 | Cold start          | \<1,0 detik sebagai target awal PRD sumber.                              | Ukur p50/p95 pada perangkat referensi; klarifikasi definisi cold start. |
| NFR-003 | UI responsiveness   | Target 60 FPS pada interaksi utama.                                      | Frame/drop monitoring.                                                  |
| NFR-004 | App size            | ≤45 MB target sumber; perlu klarifikasi APK/IPA dan download size.       | Build release per platform.                                             |
| NFR-005 | Offline core        | 100% fungsi inti P0 dapat dipakai tanpa jaringan.                        | Automated airplane-mode test.                                           |
| NFR-006 | Financial integrity | 0 selisih pada invariant perhitungan.                                    | Property-based/unit tests.                                              |
| NFR-007 | Data durability     | Transaksi committed tetap ada setelah force close/restart.               | Crash/restart tests.                                                    |
| NFR-008 | Sync idempotency    | 0 duplikasi dari retry operasi identik.                                  | Integration tests.                                                      |
| NFR-009 | Crash-free          | Target ≥99,5% sessions setelah beta baseline tersedia.                   | Crash analytics opt-in/privacy-reviewed.                                |
| NFR-010 | Accessibility       | Dynamic text, screen reader label, contrast memadai.                     | Accessibility audit.                                                    |
| NFR-011 | Compatibility       | Minimum OS version ditetapkan sebelum sprint implementasi.               | Device/OS matrix.                                                       |
| NFR-012 | Privacy             | Tidak ada cloud transfer tanpa consent.                                  | Network inspection dan consent tests.                                   |

Target NFR yang berasal dari v1.0.0 dipertahankan sebagai baseline,
tetapi definisi pengukuran harus dilengkapi. Angka target baru merupakan
usulan dan perlu persetujuan.

# 12. Analytics, KPI dan Observability

## 12.1 Product KPI (Proposed)

| **KPI**                    | **Target awal** | **Catatan**                                                                        |
|----------------------------|-----------------|------------------------------------------------------------------------------------|
| Split completion rate      | ≥95%            | Transaksi split yang selesai / flow split yang dimulai; definisi event disepakati. |
| Split calculation accuracy | 100%            | Seluruh invariant kalkulasi lolos automated tests.                                 |
| Local save success         | ≥99,9%          | Diukur dari operasi commit yang valid.                                             |
| OCR correction rate        | Baseline dahulu | Persentase field yang diedit; bukan otomatis berarti OCR buruk.                    |
| Sync success               | ≥99%            | Hanya untuk pengguna yang mengaktifkan sync dan memiliki konektivitas.             |
| Duplicate sync writes      | 0               | Operasi idempotent.                                                                |
| Crash-free sessions        | ≥99,5%          | Jika crash analytics diaktifkan dengan disclosure.                                 |

## 12.2 Privacy-Aware Diagnostics

- Diagnostic log tidak memuat nama peserta, merchant, item struk,
  nominal, foto atau catatan pribadi.

- Crash reporting/analytics harus opt-in atau mengikuti consent policy
  yang disetujui.

- Sediakan export diagnostic log lokal untuk dukungan pengguna.

- Retensi log dan mekanisme penghapusan harus ditentukan.

# 13. QA Strategy dan Acceptance Criteria

## 13.1 Test Layers

- Unit tests: calculation engine, rounding, currency, validation,
  recurring schedule.

- Property-based tests: random item/participant/discount combinations
  untuk memverifikasi invariants.

- Integration tests: local database transaction, migration, attachment
  lifecycle, sync protocol.

- End-to-end tests: user journey scan-to-settlement, expense capture,
  export/restore.

- Offline tests: airplane mode, intermittent network, app kill, device
  restart.

- Security tests: SQLCipher verification, key storage, RLS cross-user
  isolation, token expiry.

- Compatibility tests: Android/iOS device and OS matrix.

## 13.2 Acceptance Criteria MVP

| **ID** | **Given / When**                                                         | **Then**                                                                          |
|--------|--------------------------------------------------------------------------|-----------------------------------------------------------------------------------|
| AC-001 | Given aplikasi baru dipasang tanpa internet; when dibuka.                | Pengguna dapat masuk ke Home dan membuat transaksi lokal tanpa akun.              |
| AC-002 | Given foto struk valid; when OCR dijalankan.                             | Item dan nominal yang dikenali ditampilkan sebagai draft yang dapat diedit.       |
| AC-003 | Given OCR gagal atau tidak lengkap.                                      | Pengguna dapat memasukkan item secara manual dan menyimpan transaksi.             |
| AC-004 | Given item dibagi kepada tiga peserta.                                   | Total alokasi item sama persis dengan nilai item setelah diskon.                  |
| AC-005 | Given pajak, diskon dan service fee.                                     | Rincian alokasi per peserta ditampilkan dan jumlahnya sama dengan grand total.    |
| AC-006 | Given hasil pembagian mengandung sisa pembulatan.                        | Sisa dibagikan menurut rounding policy deterministik dan dapat diaudit.           |
| AC-007 | Given pembayaran sebagian dicatat.                                       | Status peserta menjadi partially paid dan saldo tersisa dihitung benar.           |
| AC-008 | Given expense disimpan saat offline.                                     | Transaksi muncul di daftar dan laporan lokal setelah app restart.                 |
| AC-009 | Given pengguna mengekspor CSV.                                           | File berisi transaksi sesuai filter dan nilai/currency yang benar.                |
| AC-010 | Given operasi sync dikirim dua kali dengan idempotency key sama.         | Server tidak membuat duplikasi.                                                   |
| AC-011 | Given dua perangkat mengubah transaksi yang sama dari base version sama. | Konflik terdeteksi; perubahan finansial tidak silent overwrite.                   |
| AC-012 | Given backup terenkripsi valid.                                          | Restore memulihkan database dan attachment serta memverifikasi manifest/checksum. |
| AC-013 | Given akun A meminta data cloud.                                         | Akun B tidak dapat membaca atau mengubah data A.                                  |
| AC-014 | Given pengguna belum menyetujui cloud backup.                            | Foto struk dan transaksi tidak diunggah ke cloud.                                 |

## 13.3 Calculation Test Scenarios

| **Skenario**         | **Input ringkas**                                 | **Ekspektasi**                                                      |
|----------------------|---------------------------------------------------|---------------------------------------------------------------------|
| Equal split          | Total 100 dibagi 3 peserta.                       | Alokasi 34, 33, 33 menurut tie-break deterministik; total 100.      |
| Multi-share          | Item 90 dibagi bobot 1:2.                         | Share 30 dan 60.                                                    |
| Percentage           | Fee 101 dibagi 50%:50%.                           | Alokasi integer total 101 dengan sisa sesuai largest remainder.     |
| Item discount        | Item 100 diskon 10.                               | Net item 90; shares dihitung dari 90.                               |
| Transaction discount | Dua item net 100 dan 300; diskon 40 proporsional. | Diskon 10 dan 30 sebelum tax jika policy memilih basis tersebut.    |
| Partial payment      | Kewajiban 150; pembayaran 50.                     | Sisa 100 dan status partially paid.                                 |
| Zero-price/free item | Item 0 atau promo gratis.                         | Tidak menghasilkan pembagian negatif/NaN; aturan eligibility jelas. |

# 14. Roadmap, Dependencies dan Risiko

## 14.1 Roadmap Usulan

| **Fase**              | **Fokus**             | **Deliverables**                                                                                        |
|-----------------------|-----------------------|---------------------------------------------------------------------------------------------------------|
| Phase 1 – Core local-first | Fondasi dan transaksi inti | Onboarding/base currency, database lokal terenkripsi, expense/income, OCR, split bill, grup/peserta, payment dan debt ledger, kalkulasi serta CSV. |
| Phase 2 – Financial completeness | Fitur keuangan lengkap | Multi-currency daily average FX, laporan, budget, recurring transaction, settlement, export/share. |
| Phase 3 – Cloud & security | Akun dan proteksi cloud | Auth, multi-device sync, conflict handling, E2EE backup, dual recovery, restore, attachment backup, device management. |
| Phase 4 – Release hardening | Kesiapan rilis | Security review, performance, accessibility, regression, observability, store compliance dan release candidate. |

Semua fase adalah urutan delivery menuju satu target rilis produk: sebelum 31 Desember 2026. Fase bukan pembagian fitur ke pascarilis.

## 14.2 Dependencies

- Proof-of-concept WatermelonDB dengan SQLCipher pada Android dan iOS.

- Validasi ML Kit offline behavior, model availability dan ukuran
  aplikasi.

- Penetapan API contract, Supabase RLS dan desain object storage.

- Dataset struk berizin untuk OCR testing, termasuk variasi merchant dan
  kualitas foto.

- Persetujuan kebijakan currency, timezone, rounding dan diskon/pajak.

## 14.3 Risiko dan Mitigasi

| **Risiko**                                | **Dampak**                                | **Mitigasi**                                                   |
|-------------------------------------------|-------------------------------------------|----------------------------------------------------------------|
| OCR salah membaca nominal                 | Tagihan salah.                            | Review wajib, manual correction, discrepancy checks.           |
| Aturan pajak/diskon ambigu                | Perbedaan hasil split.                    | Konfirmasi business rules dan tampilkan breakdown.             |
| LWW menghilangkan perubahan               | Kehilangan data finansial.                | Versioning, conflict detection, append-only payment ledger.    |
| SQLCipher tidak kompatibel dengan adapter | Database tidak terenkripsi sesuai klaim.  | Spike teknis dan security verification sebelum MVP sign-off.   |
| Key hilang                                | Data lokal/backup tidak dapat dipulihkan. | Key lifecycle, recovery design, encrypted export.              |
| OS membatasi background task              | Sync tertunda.                            | Foreground/manual sync dan ekspektasi UX yang jelas.           |
| Free-tier quota habis                     | Cloud backup/sync gagal.                  | Quota monitoring, graceful degradation, data lokal tetap utuh. |
| Scope dan tenggat agresif                  | Rilis terlambat atau kualitas turun.      | Vertical slices, feature flags, estimasi realistis, release gates; eskalasi perubahan scope/tanggal kepada Product Owner, bukan menghapus fitur diam-diam. |

# 15. Keputusan Teknis Terbuka dan Sign-off

Keputusan produk utama telah dikonfirmasi. Daftar berikut hanya memuat pilihan teknis yang belum dikunci dan harus divalidasi sebelum implementasi terkait; daftar ini tidak membatalkan scope rilis.

| **Area** | **Hal teknis yang harus ditetapkan** | **Kriteria penyelesaian** |
|---|---|---|
| FX provider | Provider/sumber daily average, lisensi, cakupan currency, SLA, fallback, weekend/holiday carry-forward. | Adapter provider diuji; rate date/source dan fallback terdokumentasi. |
| FX calendar | Aturan timezone IANA, tanggal transaksi, dan kapan daily rate dianggap tersedia. | Test cases untuk timezone, weekend, hari libur dan transaksi offline disetujui. |
| E2EE crypto suite | Algoritma AEAD, KDF, parameter, envelope format, library dan key rotation. | POC dan security review lulus; kedua jalur recovery diuji. |
| Multi-device key sharing | Cara perangkat baru memperoleh akses DEK tanpa mengirim plaintext key ke server. | Threat model, device enrollment/revocation dan recovery flow lulus review. |
| Contact matching | Normalisasi email/nomor, verifikasi, consent, retention dan anti-enumeration. | Privacy/security review dan UX consent disetujui. |
| Minimum OS | Versi minimum Android/iOS dan device matrix. | Kompatibilitas diuji pada perangkat target dan dicantumkan di store listing. |
| Release readiness | Jadwal code freeze, kapasitas QA, store review dan kriteria rollback. | Release checklist ditandatangani Product Owner dan Engineering Lead. |

## 15.1 Definition of Ready

- Business rules split bill, pajak, diskon, fee, rounding dan FX tersedia untuk fitur terkait.
- Data model, migration strategy, dan dampak offline telah direview engineering.
- Setiap requirement memiliki acceptance criteria dan desain UI yang memadai.
- Risiko SQLCipher, OCR, sync dan E2EE telah diuji melalui technical spike sebelum dinyatakan production-ready.
- API/sync contract serta threat model disetujui sebelum implementasi cloud.

## 15.2 Definition of Done

- Acceptance criteria lulus pada platform dan versi OS yang didukung.
- Unit, integration, end-to-end dan regression tests lulus.
- Offline, force-close, restart, intermittent network, retry dan multi-device scenarios lulus.
- Tidak ada defect kritis yang menyebabkan salah hitung, duplikasi, kehilangan transaksi atau kebocoran data.
- Security/privacy review selesai untuk fitur cloud, contacts dan E2EE.
- Dokumentasi pengguna, release notes, migration notes dan recovery guidance tersedia.

## 15.3 Sign-off

| **Peran** | **Nama** | **Persetujuan** | **Tanggal** |
|---|---|---|---|
| Product Owner | | | |
| Engineering Lead | | | |
| QA Lead | | | |
| Security/Privacy Reviewer | | | |

# Lampiran A – Glosarium

| **Istilah** | **Definisi** |
|---|---|
| Offline-first | Aplikasi memprioritaskan penyimpanan dan operasi lokal; jaringan digunakan sebagai kemampuan tambahan. |
| Guest mode | Mode penggunaan tanpa akun. |
| Base currency | Mata uang utama yang dipilih pengguna untuk ringkasan dan laporan. |
| Daily average exchange rate | Kurs rata-rata harian yang diterapkan untuk tanggal transaksi. |
| FX snapshot | Salinan kurs dan hasil konversi yang disimpan permanen pada transaksi. |
| Conversion pending | Status transaksi foreign currency yang belum memiliki kurs harian untuk dikonversi. |
| OCR | Optical Character Recognition untuk membaca teks dari gambar struk. |
| Settlement | Pencatatan penyelesaian kewajiban pembayaran antar peserta. |
| Tombstone | Penanda penghapusan yang disinkronkan agar penghapusan tidak muncul kembali. |
| Idempotency key | Identifier agar request yang sama diproses satu kali secara logis. |
| Conflict resolution | Proses menangani perubahan bersamaan pada data yang sama. |
| RLS | Row Level Security untuk membatasi baris data yang dapat diakses user. |
| DEK | Data Encryption Key, kunci acak untuk mengenkripsi data pengguna. |
| E2EE | End-to-end encryption; data dienkripsi di client dan tidak dapat dibaca penyedia cloud. |

# Lampiran B – Keputusan Produk Terkonfirmasi

Keputusan berikut adalah baseline produk yang wajib dipertahankan dalam implementasi. Jika terdapat perbedaan dengan rekomendasi lama pada dokumen sumber, tabel ini yang berlaku.

| **ID** | **Keputusan final** | **Implikasi requirement** |
|---|---|---|
| PD-01 – Base currency | Pengguna wajib memilih mata uang utama pada penggunaan pertama. | Onboarding meminta base currency sebelum laporan/konversi digunakan; perubahan berikutnya harus eksplisit dan tidak mengubah histori secara diam-diam. |
| PD-02 – Foreign currency | Transaksi foreign currency menggunakan daily average exchange rate untuk tanggal transaksi. | Simpan original amount/currency, base currency, rate date, rate, source, retrieval timestamp, precision dan converted amount; snapshot historis dikunci. |
| PD-03 – Peserta tanpa akun | Peserta dapat ditambahkan hanya dengan nama. | Akun tidak menjadi syarat membuat split bill atau mencatat utang. |
| PD-04 – Kontak dan pencocokan | Phonebook/contact integration opsional; pencocokan dengan user terdaftar dilakukan dengan consent dan verifikasi yang sesuai. | Permission OS eksplisit, hanya kontak terpilih, minimisasi data, tidak mengunggah seluruh address book dan tidak membocorkan keberadaan akun. |
| PD-05 – Pembayaran dan utang | Pembayaran penuh/sebagian dan debt tracking wajib. | Payment ledger, payer/receiver, outstanding balance, status unpaid/partial/paid, koreksi/reversal dan settlement. |
| PD-06 – Cloud encryption | Cloud backup/sync data pribadi dan finansial harus E2EE. | Enkripsi client-side untuk payload dan attachment; server hanya menyimpan ciphertext serta metadata minimum. |
| PD-07 – Kurs | Daily average exchange rate. | Sumber/provider dan aturan kalender merupakan technical open items, bukan open decision produk. |
| PD-08 – Recovery E2EE | Kedua metode tersedia: passphrase dan recovery key. | DEK yang sama dibungkus dengan dua key envelope terpisah; kedua jalur harus dapat memulihkan data. |
| PD-09 – Scope rilis | Seluruh scope produk ditargetkan rilis sebelum 31 Desember 2026. | Tidak ada fitur yang dipindahkan ke pascarilis tanpa persetujuan perubahan scope/tanggal dari Product Owner. |
| PD-10 – Multi-device | Satu akun dapat digunakan pada beberapa perangkat dan data tersinkronisasi. | Device identity, initial sync, incremental sync, idempotency, conflict handling dan mekanisme key sharing E2EE wajib tersedia. |

## B.1 Aturan Multi-Currency Final

1. Base currency wajib dipilih pada first launch.
2. Untuk transaksi yang currency-nya berbeda dari base currency, gunakan daily average rate untuk tanggal transaksi berdasarkan tanggal lokal dan timezone yang disimpan.
3. Simpan sekurang-kurangnya `original_amount_minor`, `original_currency`, `base_currency`, `rate_date`, `average_rate`, `rate_source`, `rate_retrieved_at`, `rate_precision`, `converted_amount_minor`, dan `conversion_status`.
4. Rate snapshot yang telah diterapkan immutable. Koreksi historis hanya melalui tindakan eksplisit dengan audit trail.
5. Jika daily rate belum tersedia saat offline, simpan transaksi dalam mata uang asal dengan status `CONVERSION_PENDING`; jangan mengarang kurs. Konversi dilakukan ketika rate untuk tanggal transaksi tersedia.
6. Laporan base currency harus menandai transaksi yang masih `CONVERSION_PENDING` dan tidak menjumlahkan nilai konversi fiktif.

## B.2 Aturan E2EE dan Dual Recovery Final

1. Data cloud backup, attachment dan payload sync yang memuat data pribadi/keuangan dienkripsi di client sebelum dikirim.
2. DEK acak digunakan untuk mengenkripsi data. DEK yang sama dibungkus secara terpisah oleh key turunan passphrase dan recovery key.
3. Passphrase tidak dikirim ke server. Recovery key memiliki entropy tinggi dan tidak disimpan server dalam bentuk yang dapat membuka data.
4. Recovery key ditampilkan saat proses pembuatan dan pengguna diminta mengonfirmasi penyimpanannya.
5. Kedua jalur recovery harus diuji pada acceptance/security tests.
6. Kehilangan passphrase sekaligus recovery key berarti penyedia layanan tidak dapat memulihkan data E2EE. Risiko ini harus dijelaskan secara jelas kepada pengguna.

## B.3 Aturan Sync Multi-Device Final

- Satu akun dapat login pada beberapa perangkat.
- Data lokal tetap menjadi sumber operasi saat offline; perubahan masuk ke outbox dan dikirim dengan idempotency key.
- Server menyediakan incremental sync menggunakan cursor/revision; realtime notification hanya pemicu untuk melakukan pull, bukan satu-satunya mekanisme konsistensi.
- Konflik pada transaksi finansial, alokasi split, dan payment ledger tidak boleh diselesaikan dengan last-write-wins secara diam-diam.
- Perangkat baru harus melalui enrollment/key-sharing flow yang aman agar dapat membaca data E2EE.
- Pengguna dapat melihat dan mencabut perangkat yang terhubung; pencabutan mencegah sinkronisasi berikutnya dan harus dipertimbangkan dalam rotasi/revokasi kunci.

# Lampiran C – Batasan dan Catatan Implementasi

- Dokumen ini menetapkan kebutuhan produk, bukan menjamin bahwa tenggat 31 Desember 2026 pasti tercapai. Kelayakan jadwal harus terus dievaluasi melalui estimasi dan release gates; risiko harus dieskalasikan secara transparan.
- Prioritas P0/P1/P2 adalah urutan engineering. Seluruh scope yang telah dikonfirmasi tetap menjadi target rilis berdasarkan PD-09.
- Detail teknis yang belum dipilih (provider FX, algoritma E2EE, library, minimum OS, dan key sharing) harus dibuktikan melalui POC/review dan dicatat pada Technical Design Document.
- Supabase/R2 atau layanan cloud lain tidak boleh menerima plaintext data finansial atau encryption key yang dapat membuka data E2EE.
