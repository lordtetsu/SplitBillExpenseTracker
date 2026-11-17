# Localization and Currency Specification (Planning Draft)

## 1. Tujuan dan batas

Dokumen ini merencanakan dukungan bahasa dan currency secara global. Mendukung “berbagai bahasa umum” bukan berarti string otomatis diterjemahkan dengan mutu yang sama di semua bahasa. Peluncuran perlu memilih bahasa awal, fallback, pemilik terjemahan, dan proses review. Currency adalah dimensi transaksi yang berbeda dari locale tampilan dan base currency.

## 2. Model preferensi pengguna

Simpan preferensi berikut secara independen:

- `ui_language`: bahasa antarmuka pilihan pengguna (tag BCP 47 bila sesuai).
- `format_locale`: aturan format tanggal/angka/alamat yang dipilih; default mengikuti perangkat.
- `time_zone_id`: zona waktu IANA yang dipakai untuk tanggal lokal transaksi dan pemilihan rate.
- `base_currency`: currency untuk ringkasan konversi; wajib dipilih saat first launch sesuai PRD.
- `week_start_day`, calendar preference, dan 12/24-hour display bila diperlukan.

Mengubah bahasa atau locale hanya mengubah tampilan. Mengubah base currency tidak boleh menulis ulang amount asli atau snapshot historis.

## 3. Bahasa dan translation operations

Target rilis global mencakup **Indonesia, English, Mandarin, Spanish, Arabic, dan Hindi**; Mandarin tersedia dalam varian **Sederhana dan Tradisional**, Spanish menyediakan pilihan **Amerika Latin atau Spanyol**, dan Arabic menggunakan **Modern Standard Arabic** dengan RTL. Reviewer bahasa masih perlu ditetapkan.

### 3.1 Strategi cakupan

1. Prioritaskan bahasa rilis awal di atas; daftar bahasa tambahan ditentukan melalui data pengguna dan kapasitas reviewer.
2. Keputusan wizard: gunakan English sebagai fallback untuk bahasa perangkat yang belum didukung dan string terjemahan yang belum tersedia; terapkan fallback konsisten dalam satu screen dan jangan tampilkan key mentah.
3. Eksternalisasi semua label, error, validasi, onboarding, consent, privacy, recovery, notification, email template, accessibility label, dan format pesan jamak.
4. Pisahkan terjemahan UI dari konten buatan pengguna (catatan, nama merchant, participant); jangan menerjemahkan data tersebut otomatis.
5. Rencanakan RTL/layout direction, font fallback, panjang teks, input keyboard, dan screen reader dalam desain komponen.
6. Simpan translation key stabil; perubahan copy tidak mengubah data/model.

### 3.2 Alur bahasa yang hilang

- Gunakan fallback locale yang disetujui, lalu tampilkan semua string dalam satu bahasa fallback yang konsisten pada satu screen.
- Catat key/locale yang hilang pada build-time/QA report; jangan mengirim teks finansial pengguna ke layanan penerjemahan.
- String penting untuk angka/konfirmasi pembayaran/recovery wajib direview native-level sebelum release.

### 3.3 Konten dan notifikasi lintas akun

Push/email template menggunakan bahasa penerima bila tersedia, tanpa memasukkan detail finansial sensitif ke notification preview. Teks notifikasi ringkas; detail assignment dibuka di aplikasi setelah autentikasi.

## 4. Currency registry dan amount

### 4.1 Currency registry

Gunakan metadata terkontrol berdasarkan kode currency standar (umumnya ISO 4217), dengan versi/tanggal efektif agar perubahan metadata tidak merusak histori. Registry mencakup:

- code, localized display name, symbol/format pattern;
- minor-unit exponent (termasuk zero-decimal currency);
- status aktif/retired, effective dates, source/version;
- aturan tampilan digit dan kebijakan input.

Target cakupan adalah seluruh currency ISO 4217 aktif yang dapat digunakan aplikasi. Jangan mengasumsikan semua currency memakai dua digit pecahan atau simbol unik. Simbol bisa ambigu; tampilkan kode currency pada daftar/selector dan konteks yang berpotensi membingungkan. Jika metadata atau FX rate untuk currency tertentu belum tersedia, tetap catat amount asli dengan jelas dan tandai konversi pending; jangan menolak transaksi atau menciptakan kurs.

### 4.2 Penyimpanan dan perhitungan uang

- Simpan `amount_minor` integer bertanda ditambah `currency_code` dan metadata/exponent version yang dipakai.
- Quantity, exchange rate, dan bobot split memakai representasi desimal presisi tetap/rational yang ditinjau; hindari floating point biner untuk nilai uang.
- Setiap kalkulasi memiliki `calculation_version` dan `rounding_policy_version`.
- Semua alokasi dibulatkan deterministik dengan largest remainder/tie-break stabil sehingga jumlah bagian tepat sama dengan total.
- Bill dihitung dalam currency bill. Keputusan wizard menetapkan pembayaran kewajiban menggunakan currency bill yang sama; aplikasi hanya mencatat pembayaran eksternal dan tidak memproses transfer.

## 5. Multi-currency, FX, dan laporan

- Base currency dipilih pada first launch menurut PRD.
- Original amount/currency tidak berubah saat konversi.
- FX memakai daily average untuk tanggal transaksi lokal dan timezone yang disimpan; snapshot menyimpan date, rate, source, retrieval time, precision, dan versi rumus.
- Offline/tidak ada rate: keputusan wizard adalah menyimpan original amount dengan `CONVERSION_PENDING`; laporan menandai item tersebut dan tidak memasukkan nilai konversi rekaan. Transaksi tetap dapat dibuat dan digunakan dalam currency asal.
- Keputusan wizard: pengguna tidak dapat memasukkan rate manual. Konversi baru terjadi saat provider menyediakan rate valid sesuai aturan tanggal transaksi.
- Snapshot yang sudah diterapkan immutable. Re-rate historis memerlukan tindakan eksplisit, audit, dan kebijakan produk.
- Laporan memisahkan amount asli per currency dari total base-currency converted; tunjukkan jumlah pending dan waktu/sumber data bila relevan.
- CSV/export menyertakan original currency/amount serta converted amount/base currency/rate metadata agar dapat diaudit.

## 6. UI dan input nominal

- Selector currency menyediakan pencarian berdasarkan code, nama lokal, dan simbol; code selalu tampak pada pilihan.
- Input menggunakan digit/separator locale pengguna tetapi memvalidasi ke minor units currency yang dipilih.
- Perubahan currency setelah nominal diisi tidak boleh diam-diam menafsirkan ulang digit atau mengonversi nilai; minta pengguna mengonfirmasi konversi atau pertahankan numeric amount dengan currency baru secara eksplisit.
- Hindari format ambigu di form edit; tampilkan currency code dan preview hasil parse sebelum simpan bila separator dapat ambigu.
- Format dan parsing harus round-trip: nilai yang ditampilkan lalu diedit tidak berubah karena grouping/locale.

## 7. Test/acceptance matrix

| Area | Kasus minimum |
|---|---|
| Bahasa | Ganti bahasa tanpa kehilangan form; fallback hilang; teks panjang; RTL; screen reader labels; plural dan interpolasi. |
| Locale | Decimal/grouping berbeda; tanggal ambigu; kalender; zona waktu berubah; format 12/24 jam. |
| Currency | 0/2/3 fractional digits; simbol ambigu; currency retired; amount besar; negative/refund. |
| Split | Remainder deterministik; semua share integer minor units; total bagian sama dengan tagihan. |
| FX | Offline pending; rate tanggal lampau; timezone boundary; weekend/holiday; provider unavailable; immutable snapshot. |
| Export | CSV tidak kehilangan kode/exponent; angka tidak salah diparse spreadsheet; konversi dan original tersaji jelas. |

## 8. Keputusan terbuka

- Target coverage/reviewer untuk setiap bahasa rilis awal.
- Lokalisasi konten support/legal/privacy dan siapa yang menyetujui terjemahannya.
- Sumber registry currency, pembaruan retired/redenominated codes, dan currency non-ISO yang ingin didukung.
- Kebijakan memasukkan pending conversion ke laporan/budget.
- Mata uang pembayaran antar peserta dan perlakuan selisih kurs/biaya transfer.
- Policy pembulatan yang disetujui Product/Finance (termasuk tie-break dan konversi FX).
- Cakupan global per negara dan negara/market yang dikecualikan saat peluncuran.
