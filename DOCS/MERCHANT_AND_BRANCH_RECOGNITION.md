# Merchant and Branch Recognition (Planning Draft)

## 1. Tujuan

Setiap bill/struk yang diunggah dapat mengusulkan merchant dan cabangnya, lalu mengaitkan transaksi pada katalog merchant bercabang. Satu merchant/brand dapat mempunyai banyak branch/location. OCR hasilnya tidak menjadi fakta tanpa review pengguna.

## 2. Entitas

- **Merchant:** organisasi/brand yang dikenali dari struk, contohnya nama chain atau usaha independen.
- **Branch:** satu lokasi operasional merchant; memiliki alamat/area, telepon atau identifier lokal bila tersedia.
- **Receipt merchant candidate:** hasil ekstraksi yang masih berupa draft dan memiliki confidence/provenance.
- **Receipt/bill:** sumber bukti yang tetap menyimpan apa yang tercetak, terpisah dari nama merchant/branch kanonik.
- **Merchant alias:** variasi nama, singkatan, nama legal, atau bentuk transliterasi yang membantu matching.

Jangan menyimpulkan satu cabang hanya dari nama brand. Bila alamat atau lokasi tidak tersedia, tautkan merchant saja dan biarkan branch belum diketahui.

## 3. Alur ingest dari bill/struk

1. Pengguna membuat receipt draft dari kamera, galeri, pemilih dokumen PDF, atau share/open-in gambar/lampiran dari aplikasi email. Isi inbox tidak dipindai otomatis.
2. Gambar diproses dengan OCR on-device. PDF diproses per halaman melalui text extraction lokal dan/atau render-to-image lalu OCR; pengguna dapat memilih halaman relevan. Ekstrak kandidat nama, alamat, telepon, tax/VAT ID bila disetujui, tanggal, currency, subtotal, pajak, dan total.
3. Parser menormalisasi whitespace/casing dan menyimpan raw string OCR sebagai data lokal privat; raw OCR bukan identifier katalog.
4. Resolver mencari kecocokan merchant dari alias/nama legal dan branch berdasarkan gabungan identifier berkeyakinan tinggi (alamat, telepon, koordinat jika pengguna izinkan, merchant code).
5. Tampilkan kandidat dan confidence kepada pengguna: merchant, branch, alamat terdeteksi, serta apakah hasil akan membuat entitas baru.
6. Pengguna konfirmasi, pilih hasil yang ada, edit, atau tandai “tidak tahu”.
7. Saat bill dikonfirmasi, commit bill dan hubungan merchant/branch secara atomik. Simpan provenance source type (`CAMERA`, `IMAGE_IMPORT`, `PDF_IMPORT`, `EMAIL_SHARED_IMAGE`, atau connector email yang kelak disetujui) serta `OCR`, `USER_CONFIRMED`, `USER_EDITED`, `IMPORTED`, atau sumber katalog.
8. Reprocessing OCR boleh memperbarui draft; tidak boleh mengganti referensi historis tanpa konfirmasi.

Receipt attachment dipertahankan sampai pengguna menghapusnya. Penghapusan lampiran terpisah dari bill/financial ledger dan menyinkronkan tombstone ke backup/cloud. Informasikan bahwa salinan yang pernah diunduh penerima atau disimpan di luar aplikasi tidak dapat dihapus jarak jauh.

## 4. Database dan deduplikasi

- Identitas merchant dan branch stabil; display name dapat berubah dengan alias historis.
- Merchant memiliki banyak branch; branch menunjuk satu merchant kanonik pada satu waktu, dengan audit untuk merger/migrasi.
- Candidate matching berurutan: exact verified identifier, normalized alias plus locality, alamat/telepon, lalu fuzzy name sebagai suggestion saja.
- Fuzzy match tidak otomatis menggabungkan entitas.
- Pertahankan raw printed name dan receipt location text pada bill agar koreksi master record tidak mengubah bukti historis.
- Duplicate reports masuk antrean merge review; merge mempertahankan alias, referensi bill, dan audit event.
- Karena katalog global telah dipilih, konflik/koreksi lintas pengguna memerlukan moderasi, abuse reporting, provenance, dan audit sebelum record katalog kanonik diperbarui.

## 5. Store/branch fields yang diusulkan

Merchant: `merchant_id`, canonical name, aliases, category optional, country/market, source, confidence/status, created/updated, merge target.  
Branch: `branch_id`, `merchant_id`, branch display name/number, printed address, normalized address, locality/region/postal code/country, phone, optional coordinates and precision, source/confidence/status.  
Receipt association: `receipt_id`, `merchant_id?`, `branch_id?`, raw printed merchant/location text, resolver version, OCR/model version, confidence, confirmation state, confirmed-by/at.

Exact physical schema perlu diselaraskan dengan model lokal terenkripsi dan E2EE cloud. Kontak, transaksi, OCR, dan data lokasi memiliki klasifikasi privat; metadata lokasi jangan dipublikasikan otomatis.

## 6. Direktori global merchant/cabang

Keputusan wizard: merchant dan branch yang terdeteksi dari struk masuk ke **direktori global untuk semua pengguna**. Implementasi produk yang disarankan membedakan ingest dari publikasi:

1. Setiap kandidat merchant/cabang hasil deteksi disimpan lokal. Setelah pengguna memberi one-time opt-in, kandidat dari struk baru dapat dikirim ke pipeline global. Kandidat lama tidak diunggah; aplikasi dapat menawarkan backfill historis melalui pilihan terpisah.
2. Resolver global melakukan deduplikasi terhadap merchant/branch yang ada. Kandidat yang dikirim disimpan; kandidat ambigu tetap berstatus unverified/pending review agar tidak hilang dan tidak terlihat sebagai hasil publik kanonik.
3. Keputusan wizard: kandidat baru terlihat oleh semua pengguna setelah cocok dari struk pada sedikitnya dua akun pengguna berbeda; duplicate detection mencegah upload ulang/varian gambar yang sama dihitung terpisah. Laporan pengguna memicu review.
4. Keputusan wizard: nama merchant dan alamat cabang dapat tampil di direktori global; koordinat tidak dipublikasikan. Foto struk, raw OCR, nilai tagihan, item, participant, dan identitas uploader tidak masuk direktori.
5. Direktori global memerlukan kebijakan koreksi, merge/split, laporan penyalahgunaan, moderasi, audit, serta penghapusan data personal/lokasi yang tidak layak.
6. Keputusan wizard: dua akun Google terverifikasi berbeda yang melaporkan issue category yang sama membuat laporan kredibel dan menyembunyikan record sementara. Community vote menentukan koreksi/merge/split/hide/restore: satu suara per verified account, 2/3 suara, sedikitnya 10 suara, dalam 14 hari. Jika quorum tidak tercapai, eskalasi ke tim support aplikasi dan record tetap tersembunyi sampai support memutuskan. Definisi issue taxonomy, response targets, Sybil resistance, notice, appeal, dan restoration masih perlu dirancang.

Dengan demikian setiap deteksi tercatat lokal, dan kandidat masuk ke ingestion database global hanya sesudah one-time opt-in. Status `unverified`/`verified` membedakan usulan OCR dari record katalog yang layak dipakai lintas pengguna. Hanya kandidat yang diverifikasi tampil ke semua.

Keputusan wizard tentang withdrawal: pengguna dapat menghentikan kontribusi baru kapan saja; kandidat yang belum diverifikasi dihapus, sedangkan record global yang sudah terbit tetap berada di direktori bersama.

## 7. Acceptance criteria

- OCR dapat mengusulkan merchant/branch dan mempertahankan raw printed text terpisah dari nilai kanonik.
- Pengguna bisa konfirmasi merchant tanpa branch ketika cabang tidak diketahui.
- Dua cabang brand sama di alamat berbeda tidak tergabung hanya karena nama sama.
- Satu akun tidak dapat memenuhi dua-receipt publication threshold; duplicate/recompressed copies do not count as independent receipts.
- Struk merchant dengan variasi nama dapat disarankan sebagai alias, tetapi merge butuh confidence/policy yang disetujui.
- Re-upload atau sync ulang tidak membuat merchant, branch, maupun association duplikat.
- Koreksi pengguna dapat ditelusuri dan tidak diam-diam mengubah transaction history.
- Foto struk dan data transaksi tidak tampil di direktori; hanya field katalog yang diizinkan terbit.
- Receipt dari foto, gambar email, dan halaman PDF dapat dikoreksi sebelum merchant/branch dikaitkan ke bill.
- PDF multi-halaman mempertahankan referensi halaman sumber; gambar email yang dibagikan diperlakukan sebagai input gambar.
- Setiap deteksi tersimpan lokal; tanpa opt-in tidak ada kandidat dikirim ke direktori global. Setelah opt-in, kandidat dikirim dan hanya yang terverifikasi tampil ke semua pengguna.
- Koreksi/merge global dapat diaudit dan mengalir ke klien tanpa menulis ulang raw receipt historis.
- Reports from two different Google-verified accounts in the same issue category create a credible case and temporarily hide the public record; community vote dismissal restores visibility and preserves review history.
- Only Google-verified accounts can vote and each account casts one vote per case; a decision requires 2/3 of votes cast and at least 10 votes within 14 days. Outcomes are auditable and protected against duplicate-account/Sybil voting.
- Cases that miss quorum after 14 days are escalated to app support and resolved/audited under the support review workflow.
- An escalated record remains hidden until support decision; decision and any restore/merge action are auditable.

## 8. Keputusan terbuka

- Field tambahan direktori global selain nama merchant dan alamat cabang yang dipilih, serta proses koreksi/penghapusan alamat.
- Duplicate fingerprinting method and anti-fraud controls that identify the same receipt across different accounts without retaining or exposing unnecessary receipt content.
- Consent/pemberitahuan uploader, dasar pemrosesan, retention, dan mekanisme opt-out/penghapusan.
- Withdrawal opt-in dan penghapusan kandidat yang sudah dikirim tetapi belum diverifikasi.
- Confidence threshold dan kapan perlu konfirmasi manual.
- Sumber master data eksternal, lisensi, negara/cakupan awal, dan proses update.
- Retensi foto struk, raw OCR, serta koordinat/alamat yang diekstrak.
- Siapa yang dapat menggabung/memisahkan merchant/cabang dan bagaimana koreksi dipropagasikan.
