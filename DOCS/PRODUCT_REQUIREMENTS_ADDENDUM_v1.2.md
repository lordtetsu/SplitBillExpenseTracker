# Product Requirements Addendum v1.2 (Draft)

**Produk:** Split Bill & Expense Tracker  
**Status:** Draft perencanaan; belum menggantikan PRD v1.1.2  
**Tanggal:** 10 November 2026

Keputusan yang dikumpulkan melalui product wizard dicatat sebagai **pilihan Product Owner** di [Wizard Decision Log](PRODUCT_WIZARD_DECISIONS.md). Dokumen ini tetap draft sampai pemilik produk dan reviewer terkait mengesahkan revisi PRD.

## 1. Tujuan

Addendum ini menambahkan kebutuhan multilingual/globalization, dukungan banyak currency, penautan pengguna dan kontak untuk tagging/assignment, serta katalog merchant/cabang yang terbentuk dari bill/struk. PRD v1.1.2 tetap menjadi baseline sampai addendum ini ditinjau dan disahkan.

## 2. Prinsip tambahan

- **Bahasa dan format lokal terpisah:** bahasa UI, locale format, zona waktu, dan currency pilihan pengguna adalah preferensi berbeda.
- **Jumlah asli tetap sumber kebenaran:** transaksi dan tagihan menyimpan amount/currency asli; angka hasil konversi adalah representasi laporan, bukan pengganti histori.
- **Assignment dapat diaudit:** mengirim kewajiban ke akun lain membutuhkan identitas penerima yang terverifikasi, status delivery yang jelas, dan jejak perubahan.
- **Kontak berdasarkan consent:** friend/contact memudahkan pemilihan/tagging, tetapi tidak memberi izin membaca seluruh address book atau mengungkap akun tanpa persetujuan.
- **Merchant dapat dikoreksi:** OCR mengusulkan merchant dan cabang; pengguna mengonfirmasi atau memperbaiki sebelum data bill disimpan.
- **Katalog global tetap privat-by-design:** jangan mengekspos aktivitas belanja, alamat, atau data struk milik pengguna lain melalui pencarian merchant.

## 3. Requirement tambahan

### 3.0 Sumber bill/struk dan impor dokumen

| ID | Requirement draft | Prioritas usulan |
|---|---|---|
| SRC-001 | Pengguna dapat membuat bill dari foto kamera, gambar yang dipilih dari perangkat, dokumen PDF, atau gambar/screenshot yang dipilih dari isi email. | P0 |
| SRC-002 | Pengguna dapat membagikan/mengekspor gambar atau lampiran melalui sistem share/open-in dan dapat menghubungkan provider email untuk memilih receipt secara langsung. | P0 |
| SRC-003 | Aplikasi memproses hanya file/email content yang dipilih pengguna; tidak memindai seluruh inbox secara default. | P0 |
| SRC-004 | PDF multi-halaman diproses per halaman: ekstrak teks bila tersedia dan gunakan OCR pada halaman/gambar bila perlu; pengguna dapat memilih halaman yang relevan. | P0 |
| SRC-005 | Semua sumber masuk ke receipt draft yang sama, menyimpan provenance jenis sumber, dan membutuhkan review/koreksi sebelum menjadi bill final. | P0 |
| SRC-006 | Validasi tipe/ukuran file, PDF terenkripsi/rusak, halaman berlebih, gambar tertanam, dan konten tidak didukung dengan pesan yang jelas. | P0 |
| SRC-007 | Pengguna dapat mengimpor gambar/lampiran dengan share/open-in atau menghubungkan Gmail untuk memilih pesan/konten receipt; keduanya termasuk scope yang dipilih. | P0 |
| SRC-008 | Gmail connector hanya memproses pesan, screenshot, atau lampiran yang dipilih secara eksplisit; izin OAuth, scope, dan retensi ditampilkan sebelum koneksi. Tidak ada pemindaian seluruh inbox. | P0 |
| SRC-009 | Foto/PDF struk disimpan sampai pengguna menghapusnya; pengguna dapat menghapus lampiran secara terpisah tanpa menghapus bill dan histori finansial. | P0 |

### 3.0.1 Alur sumber dokumen

1. Pengguna memilih kamera, galeri/file, PDF, atau berbagi gambar/lampiran dari aplikasi email.
2. Aplikasi mengimpor salinan lokal privat dan mencatat source type serta file/page metadata.
3. Untuk PDF, aplikasi mencoba text extraction lokal dan/atau rendering halaman ke image untuk OCR; sumber email yang berupa image diproses sebagai image biasa.
4. Hasil parsing/OCR disatukan sebagai draft editable, dengan page/source reference bila lebih dari satu halaman.
5. Pengguna memilih halaman/konten yang membentuk satu bill, mengoreksi merchant, cabang, item dan nominal, lalu mengonfirmasi.
6. Receipt image/PDF dibagikan ke penerima assignment sesuai pilihan yang sudah diputuskan, dengan akses terotorisasi dan enkripsi.

Koneksi email langsung termasuk requirement yang dipilih pengguna, dengan pemilihan pesan/konten secara eksplisit. Daftar provider, OAuth scopes, retensi, revoke/disconnect, dan UX pemilihan email harus disetujui sebelum integrasi.

### 3.1 Bahasa, locale, dan aksesibilitas

| ID | Requirement draft | Prioritas usulan |
|---|---|---|
| LOC-001 | Aplikasi mendukung bahasa UI yang dipilih pengguna dan dapat mengikuti bahasa perangkat pada first launch. | P0 |
| LOC-002 | Arsitektur mendukung penambahan bahasa tanpa mengubah domain logic; semua teks UI berasal dari resource terjemahan. | P0 |
| LOC-003 | Tanggal, waktu, angka, pemisah desimal/ribuan, kalender, dan plural mengikuti locale terpilih. | P0 |
| LOC-004 | Pengguna dapat mengganti bahasa/locale kapan saja tanpa mengubah data finansial. | P0 |
| LOC-005 | Teks terjemahan mendukung ekspansi panjang, font scaling, screen reader labels, dan fallback yang konsisten. | P0 |
| LOC-006 | Rilis global mendukung Indonesia, English, Mandarin Sederhana/Tradisional, Spanish Amerika Latin/Spanyol, Modern Standard Arabic (RTL), dan Hindi; terjemahan direview dan diperluas bertahap. | P0 |
| LOC-007 | English menjadi fallback untuk string belum diterjemahkan dan bahasa perangkat yang belum didukung; fallback diterapkan konsisten per screen. | P0 |

### 3.2 Currency dan multi-currency

| ID | Requirement draft | Prioritas usulan |
|---|---|---|
| CUR-001 | Target dukungan adalah seluruh currency ISO 4217 aktif yang dapat digunakan aplikasi, dengan metadata exponent, simbol, nama lokal, dan aturan tampilan; bila FX belum tersedia, transaksi tetap dicatat dalam currency asal. | P0 |
| CUR-002 | Base currency wajib dipilih sesuai keputusan PRD; transaksi dapat memakai currency berbeda. | P0 |
| CUR-003 | Simpan nominal sebagai integer minor units bersama currency code dan exponent/metadata version yang digunakan. | P0 |
| CUR-004 | Format nominal mengikuti locale, termasuk simbol/code placement, digit, grouping, dan currency tanpa fractional unit. | P0 |
| CUR-005 | Perhitungan bill berlangsung dalam currency bill; FX ke base currency hanya untuk ringkasan/laporan dan mengikuti daily-average-rate policy PRD. | P0 |
| CUR-006 | Historical FX snapshot immutable setelah diterapkan; transaksi tanpa rate tetap `CONVERSION_PENDING`. | P0 |
| CUR-007 | Mendukung input, display, export, filter, dan laporan atas transaksi multi-currency tanpa mencampur nominal lintas currency secara aritmetika. | P0 |
| CUR-008 | Jika FX rate belum tersedia, transaksi tetap disimpan dalam currency asal dengan status `CONVERSION_PENDING`; laporan tidak mengarang nilai base currency. | P0 |
| CUR-009 | Payment untuk kewajiban split hanya dicatat dalam currency bill; aplikasi tidak memproses transfer. | P0 |
| CUR-010 | Pengguna tidak dapat memasukkan FX rate manual; jika rate tidak tersedia, simpan transaksi dalam original currency dengan `CONVERSION_PENDING` sampai rate provider tersedia. | P0 |

### 3.3 Akun, teman/kontak, dan assignment

| ID | Requirement draft | Prioritas usulan |
|---|---|---|
| IDN-001 | Guest dapat membuat participant lokal tanpa akun; menghubungkan participant ke akun adalah pilihan eksplisit. | P0 |
| IDN-002 | Pengguna dapat mencari/mengundang akun melalui email yang dimasukkan langsung. Respon pencarian tidak boleh membocorkan keberadaan akun tanpa kontrol verifikasi/consent. | P0 |
| IDN-003 | Pengguna dapat menambahkan friend/contact secara manual atau memilih kontak perangkat secara eksplisit setelah izin OS diberikan. | P1 |
| IDN-004 | Daftar teman membantu memilih participant dan melakukan tagging tanpa mengetik email berulang; email/nomor kontak ditampilkan sesuai consent dan privacy setting. | P1 |
| IDN-005 | Saat participant yang terhubung ke akun ditugaskan pada bill, sistem mengirim assignment yang berstatus menunggu persetujuan penerima; status pending/accepted/disputed/declined/settled dapat dilihat. | P0 |
| IDN-006 | Penerima dapat melihat detail bill lengkap beserta foto struk untuk meninjau assignment; pengiriman dan penyimpanan data mengikuti E2EE dan kontrol akses. | P0 |
| IDN-007 | Setelah penerima menyetujui assignment, sistem otomatis membuat expense pribadi di akun penerima yang tertaut ke bill/shared obligation kanonik. Sebelum persetujuan, hanya assignment pending yang dicatat. | P0 |
| IDN-008 | Pengguna dapat menerima, menolak, mempertanyakan, mencatat pembayaran, atau menyembunyikan/menutup assignment sesuai role dan aturan ledger. | P0 |
| IDN-009 | Friend relationship bersifat mutual dan aktif setelah kedua pihak menerima. Penghapusan teman atau unlink account tidak menghapus bill/payment history; data identitas dapat diminimalkan sesuai kebijakan retensi. | P1 |
| IDN-010 | Perubahan terhadap bill yang telah disetujui meminta persetujuan ulang dari penerima; payment ledger entry lama di-reverse dan dicatat ulang terhadap revisi setelah disetujui, dengan histori dan bukti pembayaran tetap dapat ditelusuri. Ledger reversal tidak menyatakan transfer eksternal dibatalkan. | P0 |
| IDN-011 | Saat guest login/registrasi, aplikasi menawarkan merge data lokal ke akun dan hanya menjalankannya setelah konfirmasi pengguna; proses idempotent dan tidak menghilangkan histori. | P0 |
| IDN-012 | Aplikasi mencatat pembayaran yang dilakukan di luar aplikasi dan tidak memproses transfer uang dalam scope ini. | P0 |
| IDN-013 | Merge guest-account menggabungkan match pasti secara otomatis setelah pengguna menyetujui merge; kasus ambigu ditampilkan untuk keputusan pengguna. | P0 |
| IDN-014 | Jika payment eksternal melebihi kewajiban bill yang direvisi, tandai `OVERPAID`; pengembalian atau penyelesaian selisih berlangsung di luar aplikasi. | P0 |
| IDN-015 | Jika email penerima belum terhubung ke akun, kirim undangan tanpa detail bill; bagikan assignment dan receipt hanya setelah akun dibuat serta email diverifikasi. | P0 |
| IDN-016 | Sign-in akun aplikasi hanya tersedia melalui Google; gunakan email Google terverifikasi untuk account matching, assignment, dan invitation claim. | P0 |
| IDN-017 | Block mencegah friend invite dan assignment baru antar akun; shared bill/payment history yang sudah ada tetap tersimpan dan tunduk pada akses/retention policy. | P0 |
| IDN-018 | Friend request tidak kedaluwarsa otomatis; request tetap pending sampai diterima, ditolak, ditarik pengirim, atau ditutup oleh block. | P1 |
| IDN-019 | Account deletion menghapus data pribadi dan menganonimkan data histori bersama yang perlu dipertahankan untuk integritas ledger; ruang lingkup retensi dan pengecualian hukum dijelaskan kepada pengguna. | P0 |
| IDN-020 | Kehilangan akses Google dipulihkan melalui Google; aplikasi tidak memindahkan kepemilikan account/vault ke identitas Google baru. Recovery key E2EE tidak menggantikan autentikasi account. | P0 |
| IDN-021 | Assignment yang masih pending memicu satu pengingat setelah tiga hari; penerima dapat mematikan pengingat assignment. | P1 |
| IDN-022 | Notifikasi aplikasi untuk assignment, payment, friend, dan reminder menggunakan push saja. Email generik untuk undangan pengguna yang belum memiliki akun tetap diizinkan sebagai alur invitation terpisah. | P1 |
| IDN-023 | Push preview menggunakan teks generik tanpa nama merchant, jumlah, participant, atau detail transaksi; detail hanya tampil di aplikasi setelah autentikasi. | P0 |
| IDN-024 | Assignment yang ditolak menjadi `DISPUTED`; sistem tidak membuat expense personal penerima sampai kewajiban disepakati melalui penyelesaian sengketa. | P0 |
| IDN-025 | Pengirim dan penerima disputed dapat mengusulkan revisi penyelesaian; hasil baru berlaku setelah kedua pihak menyetujui versi yang sama. Perubahan yang memengaruhi peserta lain mengikuti aturan re-approval bill. | P0 |
| IDN-026 | Pada revisi dispute, setiap penerima yang kewajibannya berubah harus menyetujui versi kewajiban baru; participant yang tidak terdampak tidak diminta mengulang persetujuan. | P0 |
| IDN-027 | Pending assignment tidak kedaluwarsa otomatis; status bertahan sampai accepted, declined/disputed, atau canceled. | P1 |
| IDN-028 | Pengirim dapat withdraw assignment saat pending; setelah accepted, perubahan/pembatalan harus melalui dispute dan resolution workflow. | P0 |
| IDN-029 | Pencatatan external payment menerima catatan atau lampiran bukti secara opsional; lampiran disimpan sampai pengguna menghapusnya dan tidak menjadi syarat mencatat pembayaran. | P1 |
| IDN-037 | Profil friend yang sudah terhubung dan memiliki relasi mutual aktif menyediakan panggilan suara internet. Backend mengautentikasi dan meneruskan signaling; audio mencoba koneksi WebRTC langsung dengan TURN relay sebagai fallback. Tidak ada chat, perekaman, atau penyimpanan audio. | P1 |
| IDN-030 | Payment proof attachment mengikuti retensi struk: disimpan sampai pengguna menghapusnya; penghapusan bukti tidak menghapus ledger payment event. | P1 |
| IDN-031 | Expense otomatis penerima mencatat hanya share/obligation penerima, mewarisi merchant, tanggal transaksi, kategori bill, dan ditautkan ke shared bill kanonik. | P0 |
| IDN-032 | Penerima dapat mengedit catatan dan kategori pada personal expense; amount dan link ke bill terkunci dan perubahan personal tidak mengubah shared bill/obligation. | P0 |
| IDN-033 | Penerima tidak dapat menghapus personal expense projection; setelah obligation lunas, expense boleh disembunyikan dari daftar pribadi tanpa menghapus histori bersama atau pembayaran. | P0 |
| IDN-034 | Personal expense yang disembunyikan tetap disertakan dalam laporan; hide hanya memengaruhi daftar transaksi. | P0 |
| IDN-035 | Email invitation generik kepada penerima yang belum memiliki akun tidak dikirim ulang otomatis; pengirim dapat meminta resend secara manual. | P1 |
| IDN-036 | Friend/contact yang dipilih pengguna dapat disinkronkan ke perangkat pengguna lain dalam bentuk terenkripsi E2EE; aplikasi tidak mengunggah seluruh phonebook. | P1 |

### 3.4 Merchant dan cabang dari bill/struk

| ID | Requirement draft | Prioritas usulan |
|---|---|---|
| MER-001 | Upload/capture struk memicu ekstraksi kandidat nama merchant, alamat, nomor telepon, cabang, tanggal, currency, dan total jika tersedia. | P0 |
| MER-002 | Setiap kandidat merchant/cabang hasil deteksi disimpan lokal. Hanya setelah one-time opt-in kandidat dari receipt baru dikirim ke ingestion database global; pengguna meninjau dan mengonfirmasi merchant/branch yang ditautkan ke bill, sedangkan publikasi katalog mengikuti verifikasi global. | P0 |
| MER-003 | Merchant adalah entitas brand/organisasi; lokasi operasional adalah branch/location terpisah. Satu merchant dapat memiliki banyak cabang. | P0 |
| MER-004 | Setiap bill dapat ditautkan ke merchant dan, bila dapat dikenali, branch; confidence dan provenance disimpan. | P0 |
| MER-005 | Sistem menggunakan pencocokan bertahap untuk menghindari duplikasi, tetapi tidak menyatukan cabang berbeda berdasarkan nama merchant saja. | P0 |
| MER-006 | Pengguna dapat membuat merchant/cabang baru atau memperbaiki kandidat yang tidak cocok. Koreksi harus dapat diaudit dan tidak mengubah bill historis secara diam-diam. | P0 |
| MER-007 | Katalog merchant/cabang adalah direktori global. Setelah one-time opt-in, deteksi struk memasukkan kandidat ke pipeline; nama merchant dan alamat cabang tampil setelah cocok dari struk pada dua akun berbeda dengan duplicate detection. Koordinat, foto struk, bill, participant, uploader, dan transaksi tidak dipublikasikan. Laporan memicu review. | P0 |
| MER-008 | Setiap deteksi merchant/cabang disimpan sebagai kandidat lokal. Pengiriman ke ingestion database global dimulai hanya setelah one-time opt-in; kandidat belum terverifikasi tidak tampil ke pengguna lain. | P0 |
| MER-009 | Merchant/branch baru dipublikasikan setelah receipt match berasal dari sedikitnya dua akun pengguna berbeda; duplicate detection mencegah repeated/altered uploads dari dihitung sebagai bukti independen. | P0 |
| MER-010 | One-time catalog opt-in berlaku untuk struk baru. Kandidat dari struk lama tidak diunggah otomatis; backfill historis memerlukan pilihan/consent terpisah. | P0 |
| MER-011 | Laporan pengguna memulai review komunitas melalui voting; jika laporan memenuhi kriteria kredibilitas yang ditetapkan, entri disembunyikan sementara sampai hasil vote. | P0 |
| MER-012 | Komunitas pengguna memoderasi koreksi, merge/split, hide/restore merchant/branch melalui vote yang tercatat dan memiliki proteksi abuse. | P0 |
| MER-013 | Hak voting diberikan kepada semua akun Google terverifikasi dengan satu suara per akun per review case; quorum dan threshold keputusan ditetapkan terpisah. | P0 |
| MER-014 | Keputusan review memerlukan dukungan 2/3 dari suara yang masuk, minimal 10 suara, dalam 14 hari; jika quorum tidak tercapai, eskalasi ke tim support aplikasi dan pertahankan record tersembunyi sampai keputusan support. | P0 |
| MER-015 | Laporan dianggap kredibel untuk temporary hide jika masalah yang sama dilaporkan oleh sedikitnya dua akun Google terverifikasi yang berbeda; hasil akhir tetap ditentukan melalui voting komunitas/support escalation. | P0 |
| MER-016 | Pengguna dapat menarik one-time opt-in kapan saja; penghentian berlaku untuk kontribusi baru, kandidat belum terverifikasi dihapus, sedangkan entri katalog yang sudah terbit tetap berada di direktori global. | P0 |

### 3.5 Cakupan rilis global dan platform

| ID | Requirement draft | Prioritas usulan |
|---|---|---|
| REL-001 | Target produk adalah rilis global sejak awal di semua negara yang didukung app store, hukum, dan provider; fitur/provider yang tidak tersedia di suatu negara dijelaskan dan mengalami graceful degradation. | P0 |
| REL-002 | Pada tanggal rilis, dukung dua versi mayor terbaru Android dan iOS; minimum version dan device matrix harus dipublikasikan dan ditinjau pada setiap rilis mayor. | P0 |

## 4. Definisi assignment yang diusulkan

Istilah “otomatis masuk ke database user lain” perlu ditetapkan sebagai **shared obligation inbox**: ketika bill disimpan dan participant terhubung ke akun terverifikasi, satu obligation dengan ID global dikirim ke inbox penerima. Penerima tidak harus membuat data manual. Pengirim tetap memiliki bill asal; penerima memperoleh record kewajiban yang merujuk pada bill bersama. Payment/status tersinkronisasi berdasarkan ID yang sama.

Usulan ini menghindari dua ledger transaksi yang terduplikasi atau tidak konsisten. Keputusan wizard: assignment menunggu persetujuan; setelah diterima, expense pribadi dibuat otomatis dan merujuk bill bersama kanonik. Tagging saja tidak dianggap sebagai persetujuan utang.

## 5. Kriteria penerimaan ringkas

- Pengguna dapat memilih bahasa UI dan locale format secara terpisah; restart tidak mengubah pilihan.
- String UI tidak hard-coded pada screen baru; ada fallback jika terjemahan belum tersedia.
- Nilai bill dapat dihitung tepat dalam currency asal, termasuk currency tanpa pecahan; total hasil split sama persis dengan total bill.
- Laporan tidak menjumlahkan currency berbeda tanpa FX snapshot yang valid dan label konversi.
- Email assignment yang terverifikasi menghasilkan satu obligation inbox yang idempotent; retry atau notifikasi duplikat tidak membuat kewajiban ganda.
- Akun yang belum diverifikasi tidak menerima data finansial; pengirim melihat status undangan/pending.
- OCR merchant/branch dapat dikoreksi; struk yang sama tidak otomatis menciptakan merchant/cabang duplikat.
- Merchant, branch, transaksi, dan obligation mempertahankan provenance dan referensi yang dapat ditelusuri.

## 6. Keputusan yang membutuhkan sign-off

1. Tingkat kelengkapan terjemahan per bahasa dan proses review native-level.
2. Sumber metadata currency/FX, dan perilaku UI ketika currency aktif belum memiliki rate atau metadata lengkap.
3. Detail siklus assignment: dispute/cancel dan cara mencegah duplicate payment evidence saat reversal dan re-entry pada revisi; pending tidak expires otomatis dan reminder satu kali setelah tiga hari sudah dipilih.
4. Field yang disalin ke expense penerima, perilaku link saat bill berubah, dan aturan penyesuaian balance.
5. Detail izin dan retention foto struk yang dibagikan kepada penerima.
6. Friend request reporting/repeat-request, unlink/block, account discovery, dan retention data identitas; mutual approval dan no expiry sudah dipilih.
7. Direktori merchant global: field yang boleh diterbitkan, verifikasi/moderasi, koreksi/deletion, opt-out dan pemberitahuan uploader.
8. Proses merge guest data, duplicate resolution, konflik dengan data cloud, dan pemulihan jika merge terhenti.
9. Deteksi struk duplikat/palsu, definisi detail duplicate fingerprinting, serta SLA moderasi katalog global.
10. Gmail OAuth scope minimum, UX pemilihan pesan, retensi, dan disconnect/revoke flow.
11. Rencana global launch: ketersediaan per negara, legal/privacy, FX/provider coverage, localization, dan operasi katalog.
12. Definisi waktu acuan untuk dua versi mayor OS terbaru saat rilis dan kebijakan drop support pada update berikutnya.
13. Detail withdrawal opt-in katalog, penghapusan kandidat yang belum terverifikasi, dan perilaku receipt yang dibuat saat offline sebelum/sesudah opt-in; struk lama memerlukan pilihan backfill terpisah.
14. Google OAuth/OIDC scopes dan token lifecycle, account deletion, email Google berubah, dan pencegahan account takeover.
