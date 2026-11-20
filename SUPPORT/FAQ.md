# FAQ — v1.0 (en / id) — DRAFT

**Owner:** lt-analytics-support · **Date:** 2026-11-20 · **Status:** Draft. UX (UX-006 microcopy) and DevOps-Security (HO-0025 copy rules, DEC-T-021) review before publishing.
**Copy rules:** never say the app uses no internet, collects no data, or that nothing leaves the phone. Approved line: "Your bills, receipts and amounts stay on this phone." No "E2EE", "cloud backup", "bank-grade", and no "encrypted" claim until OPS-005 evidence exists. Say clearly that the app does not transfer money.
Menu paths (Settings → Export, Settings → Delete all data) are assumed; match them to UX-002 screen specs. Placeholders: `<support email>` = developer mailbox; `<privacy policy URL>` = REL-002 page.

---

## English

**Where is my data stored?**
Your bills, receipts and amounts stay on this phone. There is no account and no sign-in in this version.

**Does the app use the internet or send anything?**
You can use every feature offline. Receipt text recognition runs on your phone with Google ML Kit. ML Kit sends usage and diagnostic metrics (such as device and app information and error codes) to Google; your receipt images and the recognised text are not sent. Details are in our privacy policy: `<privacy policy URL>`.

**Is there a backup? What happens if I lose or reset my phone?**
Not yet. In this version, uninstalling the app, clearing its data, resetting the phone or losing it deletes your records. Backup is planned for a later update. Until then, export your data regularly (see below).

**How do I export my data?**
Settings → Export. Choose CSV (opens in spreadsheet apps) or JSON (complete, machine-readable), and an optional date range. You can also share a plain-text bill summary from a bill.
Exported files are **not encrypted**. Anyone who gets the file can read it, so store it somewhere you trust.

**Can I move my data to a new phone?**
Not automatically in this version. Keep your export file; import and backup are planned for later updates.

**Who can see my data on my phone?**
Anyone who can unlock your phone can open the app. Use a screen lock on your phone; it is what protects the app's data if your phone is lost.

**Does the app send or receive money?**
No. The app does not transfer, hold or lend money. It only records who paid and who owes whom. Pay each other with your usual bank or wallet app, then record the payment here.

**How does splitting work?**
Add a bill, choose who took part and who paid, then split equally, by item, by shares, by percentage or by fixed amounts. The app makes sure everyone's parts add up exactly to the total.

**I added a bill in another currency. Why isn't it converted?**
Currency conversion isn't available yet. Amounts in other currencies are kept as they are and shown separately, never added to your main currency.

**The receipt scan got something wrong.**
Scanning only creates a draft. Check and fix the fields before saving; nothing is saved until you confirm.

**How do I delete my data?**
Settings → Delete all data. This removes everything the app stored on this phone and cannot be undone. Uninstalling the app also deletes it. We hold no copy of your records, so there is nothing for us to delete on our side.

**Which languages are supported?**
English and Indonesian.

**Is it free?**
Yes. No ads and no in-app purchases.

**How do I report a problem or give feedback?**
Email `<support email>`. Please don't include real names, amounts or card numbers, and blur personal details in screenshots.

---

## Bahasa Indonesia

**Di mana data saya disimpan?**
Tagihan, struk, dan nominal Anda tetap di ponsel ini. Versi ini tidak memakai akun dan tidak perlu login.

**Apakah aplikasi memakai internet atau mengirim sesuatu?**
Semua fitur bisa dipakai tanpa koneksi. Pengenalan teks struk berjalan di ponsel Anda dengan Google ML Kit. ML Kit mengirim metrik penggunaan dan diagnostik (seperti info perangkat dan aplikasi serta kode error) ke Google; foto struk dan teks yang dikenali tidak dikirim. Rinciannya ada di kebijakan privasi kami: `<privacy policy URL>`.

**Apakah ada backup? Bagaimana jika ponsel hilang atau di-reset?**
Belum ada. Di versi ini, menghapus aplikasi, menghapus data aplikasi, me-reset ponsel, atau kehilangan ponsel akan menghapus catatan Anda. Backup direncanakan di pembaruan berikutnya. Sementara itu, ekspor data Anda secara rutin (lihat di bawah).

**Bagaimana cara mengekspor data?**
Pengaturan → Ekspor. Pilih CSV (bisa dibuka di aplikasi spreadsheet) atau JSON (lengkap, untuk dibaca mesin), dan rentang tanggal bila perlu. Anda juga bisa membagikan ringkasan tagihan berupa teks dari halaman tagihan.
File ekspor **tidak dienkripsi**. Siapa pun yang mendapat file itu bisa membacanya, jadi simpan di tempat yang Anda percaya.

**Bisakah data dipindah ke ponsel baru?**
Belum otomatis di versi ini. Simpan file ekspor Anda; fitur impor dan backup direncanakan di pembaruan berikutnya.

**Siapa yang bisa melihat data saya di ponsel?**
Siapa pun yang bisa membuka kunci ponsel Anda bisa membuka aplikasi ini. Pasang kunci layar di ponsel; itulah yang melindungi data aplikasi bila ponsel hilang.

**Apakah aplikasi ini mengirim atau menerima uang?**
Tidak. Aplikasi ini tidak mentransfer, menyimpan, atau meminjamkan uang. Aplikasi hanya mencatat siapa yang membayar dan siapa berutang kepada siapa. Bayar seperti biasa lewat aplikasi bank atau dompet digital, lalu catat pembayarannya di sini.

**Bagaimana cara membagi tagihan?**
Tambahkan tagihan, pilih siapa yang ikut dan siapa yang membayar, lalu bagi rata, per item, per bagian, per persentase, atau dengan nominal tetap. Aplikasi memastikan semua bagian berjumlah tepat sama dengan total.

**Saya mencatat tagihan dalam mata uang lain. Kenapa tidak dikonversi?**
Konversi mata uang belum tersedia. Nominal dalam mata uang lain disimpan apa adanya dan ditampilkan terpisah, tidak pernah dijumlahkan dengan mata uang utama Anda.

**Hasil scan struk ada yang salah.**
Scan hanya membuat draf. Periksa dan perbaiki isiannya sebelum menyimpan; tidak ada yang tersimpan sebelum Anda konfirmasi.

**Bagaimana cara menghapus data saya?**
Pengaturan → Hapus semua data. Ini menghapus semua yang disimpan aplikasi di ponsel ini dan tidak bisa dibatalkan. Menghapus aplikasi juga menghapusnya. Kami tidak menyimpan salinan catatan Anda, jadi tidak ada yang perlu kami hapus di pihak kami.

**Bahasa apa saja yang didukung?**
Bahasa Inggris dan Indonesia.

**Apakah gratis?**
Ya. Tanpa iklan dan tanpa pembelian dalam aplikasi.

**Bagaimana cara melaporkan masalah atau memberi masukan?**
Kirim email ke `<support email>`. Mohon jangan sertakan nama asli, nominal, atau nomor kartu, dan samarkan data pribadi di screenshot.
