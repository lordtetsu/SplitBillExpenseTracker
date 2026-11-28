# FAQ — v1.0 (en / id) — DRAFT

**Owner:** lt-analytics-support · **Date:** 2026-11-20 · **Status:** Draft rev 3 (2026-11-29). Rev 2: DevOps-Sec §C rewrites (HO-0083), PM roadmap wording (HO-0097, DEC-T-088), UX menu paths (HO-0102). Rev 3: id glossary from owner-approved HUM-006 (DEC-T-120: "cadangan", "teks yang terbaca"; HO-0146); new entry "records can't be opened" (HO-0179, wording from MICROCOPY `state.dbKeyMissing.*`/`state.dbOpenFailed.*`/`common.retry`) pending DevOps-Sec review.
**Copy rules:** never say the app uses no internet, collects no data, or that nothing leaves the phone. Approved line: "Your bills, receipts and amounts stay on this phone." No "E2EE", "cloud backup", "bank-grade", and no "encrypted" claim until OPS-005 evidence exists. Say clearly that the app does not transfer money. Roadmap (DEC-T-088): only "backup and restore planned for a later update"; no dates, versions, "soon"/"next update", import, sync or moving data between phones.
Menu paths match DESIGN/specs/FAQ-alignment.md (UX, HO-0046). Contact: tetsulord@gmail.com. Privacy policy (REL-002, live): https://lordtetsu.github.io/splitbill/privacy/ (en), https://lordtetsu.github.io/splitbill/privacy/id/ (id).

---

## English

**Where is my data stored?**
Your bills, receipts and amounts stay on this phone. There is no account and no sign-in in this version.

**Does the app use the internet or send anything?**
You can use every feature offline. Receipt text recognition runs on your phone with Google ML Kit. ML Kit sends usage and diagnostic metrics (such as device and app information, an identifier for this app installation, and error codes) to Google; your receipt images and the recognised text are not sent. Details are in the privacy policy (Settings → About → Privacy policy) and online: https://lordtetsu.github.io/splitbill/privacy/

**Is there a backup? What happens if I lose or reset my phone?**
Not yet. In this version, uninstalling the app, clearing its data or resetting the phone deletes your records, and if you lose your phone you can't get them back. Backup is planned for a later update. Until then, export your data regularly (see below).

**How do I export my data?**
Settings → Your data → Export data. Choose CSV (opens in spreadsheet apps) or JSON (complete, machine-readable), and an optional date range. You can also open a bill and tap Share summary to send a plain-text summary.
Exported files are **not encrypted**. Anyone who gets the file can read it, so store it somewhere you trust.

**Can I move my data to a new phone?**
Not in this version. Backup and restore is planned for a later update. Until then, export your data regularly so you keep your own copy.

**Who can see my data on my phone?**
Anyone who can unlock your phone can open the app. Use a screen lock on your phone; it helps protect the app's data if your phone is lost.

**Does the app send or receive money?**
No. The app does not transfer, hold or lend money. It only records who paid and who owes whom. Pay each other with your usual bank or wallet app, then record the payment here.

**How does splitting work?**
Add a bill, choose who took part and who paid, then split them: Equal, By item, Shares, Percent or Fixed amount. The app makes sure everyone's parts add up exactly to the total.

**I added a bill in another currency. Why isn't it converted?**
Currency conversion isn't available yet. Amounts in other currencies are kept as they are and shown separately, never added to your base currency. They are marked "Conversion pending".

**The receipt scan got something wrong.**
Scanning only creates a draft. Check and fix the fields before saving; nothing is saved until you confirm.

**How do I delete my data?**
Settings → Your data → Delete all data. You'll confirm twice. This removes everything the app stored on this phone and cannot be undone. Uninstalling the app also deletes it. Files you've already exported aren't affected. We hold no copy of your records, so there is nothing for us to delete on our side.

**The app says "Your records can't be opened on this phone" or "couldn't be opened just now".**
Nothing has been deleted at this point. This is often temporary, for example right after your phone restarts or installs an update. Do this, in order:
1. Tap **Try again**.
2. Restart your phone, then open the app again.
3. Make sure your phone has finished any pending system update, then open the app again.
4. If your records still can't be opened, email tetsulord@gmail.com before you reset anything. Tell us your phone model and Android version and which message you see. Don't send your records.

**Reset app data** (offered only after Try again fails) and Android's **Clear storage** for this app both delete everything the app stored on this phone, permanently. There is no backup, so this can't be undone. Files you've already exported aren't affected.

**Which languages are supported?**
English and Indonesian.

**Is it free?**
Yes. No ads and no in-app purchases.

**Where can I read the privacy policy, and who do I contact?**
In the app: Settings → About → Privacy policy. Online: https://lordtetsu.github.io/splitbill/privacy/ (English) or https://lordtetsu.github.io/splitbill/privacy/id/ (Indonesian). For questions about privacy or your data, email tetsulord@gmail.com.

**How do I report a problem or give feedback?**
Email tetsulord@gmail.com. Please don't include real names, amounts or card numbers, and blur personal details in screenshots.

---

## Bahasa Indonesia

**Di mana data saya disimpan?**
Tagihan, struk, dan nominal Anda tetap di ponsel ini. Versi ini tidak memakai akun dan tidak perlu login.

**Apakah aplikasi memakai internet atau mengirim sesuatu?**
Semua fitur bisa dipakai tanpa koneksi. Pengenalan teks struk berjalan di ponsel Anda dengan Google ML Kit. ML Kit mengirim metrik penggunaan dan diagnostik (seperti info perangkat dan aplikasi, sebuah ID untuk instalasi aplikasi ini, dan kode error) ke Google; foto struk dan teks yang terbaca darinya tidak dikirim. Rinciannya ada di kebijakan privasi (Pengaturan → Tentang → Kebijakan privasi) dan online: https://lordtetsu.github.io/splitbill/privacy/id/

**Apakah ada cadangan? Bagaimana jika ponsel hilang atau di-reset?**
Belum ada. Di versi ini, menghapus aplikasi, menghapus data aplikasi, atau me-reset ponsel akan menghapus catatan Anda, dan jika ponsel hilang catatan tidak bisa dikembalikan. Fitur cadangan direncanakan untuk pembaruan mendatang. Sementara itu, ekspor data Anda secara rutin (lihat di bawah).

**Bagaimana cara mengekspor data?**
Pengaturan → Data Anda → Ekspor data. Pilih CSV (bisa dibuka di aplikasi spreadsheet) atau JSON (lengkap, untuk dibaca mesin), dan rentang tanggal bila perlu. Anda juga bisa membuka tagihan lalu mengetuk Bagikan ringkasan untuk mengirim ringkasan berupa teks.
File ekspor **tidak dienkripsi**. Siapa pun yang mendapat file itu bisa membacanya, jadi simpan di tempat yang Anda percaya.

**Bisakah data dipindah ke ponsel baru?**
Belum di versi ini. Fitur cadangan dan pemulihan direncanakan untuk pembaruan mendatang. Sementara itu, ekspor data Anda secara rutin agar Anda punya salinan sendiri.

**Siapa yang bisa melihat data saya di ponsel?**
Siapa pun yang bisa membuka kunci ponsel Anda bisa membuka aplikasi ini. Pasang kunci layar di ponsel; itu membantu melindungi data aplikasi bila ponsel hilang.

**Apakah aplikasi ini mengirim atau menerima uang?**
Tidak. Aplikasi ini tidak mentransfer, menyimpan, atau meminjamkan uang. Aplikasi hanya mencatat siapa yang membayar dan siapa berutang kepada siapa. Bayar seperti biasa lewat aplikasi bank atau dompet digital, lalu catat pembayarannya di sini.

**Bagaimana cara membagi tagihan?**
Tambahkan tagihan, pilih siapa yang ikut dan siapa yang membayar, lalu pilih cara bagi: Rata, Per item, Porsi, Persen, atau Nominal tetap. Aplikasi memastikan semua bagian berjumlah tepat sama dengan total.

**Saya mencatat tagihan dalam mata uang lain. Kenapa tidak dikonversi?**
Konversi mata uang belum tersedia. Nominal dalam mata uang lain disimpan apa adanya dan ditampilkan terpisah, tidak pernah dijumlahkan dengan mata uang dasar Anda. Nominal itu ditandai "Konversi tertunda".

**Hasil pindai struk ada yang salah.**
Pindai hanya membuat draf. Periksa dan perbaiki isiannya sebelum menyimpan; tidak ada yang tersimpan sebelum Anda konfirmasi.

**Bagaimana cara menghapus data saya?**
Pengaturan → Data Anda → Hapus semua data. Anda akan diminta konfirmasi dua kali. Ini menghapus semua yang disimpan aplikasi di ponsel ini dan tidak bisa dibatalkan. Menghapus aplikasi juga menghapusnya. File yang sudah Anda ekspor tidak ikut terhapus. Kami tidak menyimpan salinan catatan Anda, jadi tidak ada yang perlu kami hapus di pihak kami.

**Aplikasi menampilkan "Catatan Anda tidak bisa dibuka di ponsel ini" atau "belum bisa dibuka saat ini".**
Sampai tahap ini tidak ada yang dihapus. Ini sering hanya sementara, misalnya tepat setelah ponsel dimulai ulang atau memasang pembaruan. Lakukan berurutan:
1. Ketuk **Coba lagi**.
2. Mulai ulang ponsel, lalu buka aplikasi lagi.
3. Pastikan pembaruan sistem ponsel sudah selesai terpasang, lalu buka aplikasi lagi.
4. Jika catatan tetap tidak bisa dibuka, kirim email ke tetsulord@gmail.com sebelum me-reset apa pun. Sebutkan model ponsel, versi Android, dan pesan yang muncul. Jangan kirim catatan Anda.

**Reset data aplikasi** (baru muncul setelah Coba lagi gagal) dan **Hapus penyimpanan** (Clear storage) Android untuk aplikasi ini sama-sama menghapus semua yang disimpan aplikasi di ponsel ini secara permanen. Tidak ada cadangan, jadi tindakan ini tidak bisa dibatalkan. File yang sudah Anda ekspor tidak ikut terhapus.

**Bahasa apa saja yang didukung?**
Bahasa Inggris dan Indonesia.

**Apakah gratis?**
Ya. Tanpa iklan dan tanpa pembelian dalam aplikasi.

**Di mana saya bisa membaca kebijakan privasi, dan ke mana menghubungi?**
Di aplikasi: Pengaturan → Tentang → Kebijakan privasi. Online: https://lordtetsu.github.io/splitbill/privacy/id/ (bahasa Indonesia) atau https://lordtetsu.github.io/splitbill/privacy/ (bahasa Inggris). Untuk pertanyaan tentang privasi atau data Anda, kirim email ke tetsulord@gmail.com.

**Bagaimana cara melaporkan masalah atau memberi masukan?**
Kirim email ke tetsulord@gmail.com. Mohon jangan sertakan nama asli, nominal, atau nomor kartu, dan samarkan data pribadi di screenshot.
