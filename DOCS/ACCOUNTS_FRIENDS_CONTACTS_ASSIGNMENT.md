# Accounts, Friends, Contacts, and Assignment (Planning Draft)

## 1. Tujuan

Memudahkan pemilihan orang saat membuat split, mengaitkan participant lokal ke akun terdaftar, dan mengirim obligation kepada pengguna yang ditugaskan. Desain ini tetap mendukung guest dan peserta tanpa akun sebagaimana PRD.

Keputusan wizard (menggantikan pilihan sebelumnya): akun aplikasi sign-in melalui Google saja. Email Google yang verified dipakai untuk matching/assignment. Google OAuth/OIDC scopes, email change, session policy, dan account deletion workflow masih perlu ditetapkan.

Keputusan wizard: jika pengguna kehilangan akses Google, pemulihan dilakukan melalui Google; aplikasi tidak memindahkan akun/vault ke identitas Google lain. Recovery key untuk E2EE membuka encryption key tetapi bukan pengganti autentikasi account.

## 2. Istilah dan sumber kebenaran

- **Account:** identitas autentikasi pengguna aplikasi.
- **Local participant:** nama/persona dalam bill; tidak membutuhkan akun.
- **Linked participant:** local participant yang telah dikaitkan secara aman dengan account ID.
- **Friend/contact:** shortcut yang disimpan pengguna untuk memilih participant/account; bukan akses ke seluruh data teman.
- **Shared bill:** bill dan perhitungan asal yang dibagikan kepada anggota terkait.
- **Obligation inbox item:** kewajiban tersinkronisasi yang merujuk pada bill bersama dan diterima/ditinjau oleh akun penerima.
- **Assignment:** hubungan antara participant pada bill dengan penerima yang telah dicocokkan/diundang.

Bill dan payment ledger bersama memiliki ID kanonik agar perubahan status dan pembayaran tidak menjadi salinan yang saling bertentangan. Pengirim dan penerima boleh memiliki tampilan/transaksi personal terpisah hanya jika perilaku tersebut disetujui Product.

## 3. Alur assignment berbasis email

1. Pengirim memilih participant dan memasukkan email atau memilih friend yang telah terhubung.
2. Aplikasi menormalisasi email di client dan meminta server melakukan lookup dengan proteksi anti-enumeration/rate limit.
3. Jika akun ditemukan dan eligibility/consent terpenuhi, server menerbitkan undangan/assignment ke account ID tanpa mengekspos email pada payload lintas pengguna bila tidak dibutuhkan.
4. Jika tidak ditemukan atau belum terverifikasi, participant tetap lokal dan undangan dikirim melalui workflow generik bila pengguna mengonfirmasi pengiriman.
   - Keputusan wizard: undangan email tidak memuat detail bill, jumlah, merchant, atau foto struk; undangan tidak dikirim ulang otomatis dan pengirim dapat meminta resend manual. Hubungkan assignment pending dan bagikan konten hanya setelah akun/email diverifikasi.
5. Pengirim melihat status: `LOCAL_ONLY`, `INVITE_PENDING`, `DELIVERY_PENDING`, `AWAITING_ACCEPTANCE`, `ACCEPTED`, `DISPUTED`, `DECLINED`, `SETTLED`, atau `REVOKED` sesuai keputusan produk.
6. Penerima membuka detail setelah login, meninjau pembagian, lalu menerima/mempertanyakan/menolak sesuai policy.
7. Assignment dan status payment dipropagasikan melalui sync dengan idempotency key dan audit events.

Keputusan wizard: assignment yang tetap pending memicu satu reminder setelah tiga hari; recipient dapat mematikan reminder assignment. Pengingat tidak mengubah status persetujuan dan dikirim melalui kanal notifikasi yang diaktifkan pengguna.

Keputusan wizard: pending assignment tidak memiliki expiry otomatis dan tetap ada sampai accepted, declined/disputed, atau canceled oleh sender.

Keputusan wizard: sender dapat menarik assignment saat status pending. Setelah accepted, sender tidak dapat membatalkan sepihak; lakukan perubahan melalui dispute workflow.

Keputusan wizard: notifikasi aktivitas aplikasi memakai push notification saja. Email generik untuk mengundang penerima yang belum memiliki akun bukan kanal notifikasi transaksi dan tetap mengikuti aturan invitation tanpa detail bill.

Keputusan wizard: jika penerima menolak assignment, tandai `DISPUTED`; jangan buat expense personal penerima sampai disepakati. Kewajiban asal tetap terlihat sebagai disputed agar pengirim dapat menindaklanjuti.

Keputusan wizard: setelah accepted, expense pribadi penerima mencatat hanya porsi penerima, mewarisi merchant/tanggal/kategori bill, dan merujuk shared bill/obligation yang sama; jangan salin grand total bill sebagai expense penerima.

Penerima dapat mengedit catatan dan kategori lokal pada expense tersebut. Amount, currency, tanggal/merchant yang diwarisi, dan link bill terkunci; edit personal tidak mengubah settlement atau shared bill.

Expense projection tidak dapat dihapus penerima. Setelah lunas, penerima boleh menyembunyikannya dari daftar pribadi; shared obligation, payment ledger, dan histori audit tetap tersimpan.

Expense tersembunyi tetap dihitung dalam laporan pribadi; hide hanya mengubah tampilan daftar transaksi.

Keputusan wizard: pengirim dan penerima disputed sama-sama dapat mengusulkan revisi; keduanya harus menyetujui revisi yang sama. Setiap proposal/resolution memakai revision ID, dan perubahan yang memengaruhi peserta lain mengikuti re-approval bill.

Keputusan wizard: setiap penerima yang nominal/kewajibannya berubah harus menyetujui ulang. Participant yang tidak terdampak tidak diminta melakukan re-approval.

### Arti “otomatis masuk database penerima”

Keputusan wizard: ketika participant terhubung ke akun, assignment otomatis muncul pada **inbox kewajiban** penerima dalam status pending. Pengirim membagikan detail bill lengkap beserta foto struk. Setelah penerima menyetujui, sistem membuat expense pribadi di akun penerima yang tertaut ke bill/shared obligation kanonik. Sebelum acceptance, assignment bukan utang yang telah dikonfirmasi dan tidak membuat expense pribadi.

## 4. Friend/contact UX

- Tambah teman melalui undangan/email/manual alias; kontak perangkat opsional.
- Izin OS diminta saat pengguna memilih “Tambah dari kontak”, bukan saat startup.
- Pengguna memilih kontak tertentu; jangan mengunggah address book lengkap atau membuat hash upload massal.
- Keputusan wizard: selected phone contacts dapat tersinkron antar-perangkat secara terenkripsi dalam vault pengguna; seluruh phonebook tidak diunggah. Identifier yang dipakai untuk account matching dikirim/ditangani terpisah secara minimum hanya saat pengguna memilih linking/invite.
- Simpan data minimum: local friend ID, display name/alias, account linkage state, identifier reference yang diperlukan, timestamps, consent state.
- Daftar friend dapat dipakai kembali pada split, tag, dan settlement.
- Profil friend yang sudah terhubung dan menerima friend request bersama menyediakan aksi **Panggilan suara** melalui internet. Chat teks P2P bukan bagian dari produk. Kontak perangkat yang belum ditautkan ke akun aplikasi tidak dapat menerima panggilan dari aplikasi.
- Panggilan memakai WebRTC: backend mengautentikasi pihak, mengirim undangan/sinyal sesi, dan menyediakan konfigurasi ICE. Media mencoba mengalir langsung antarperangkat; TURN dapat merelay media jika jaringan menghalangi koneksi langsung. Backend tidak merekam atau menyimpan media panggilan.
- Pengguna memulai panggilan dari profil friend dan memberi izin mikrofon saat mulai/menjawab panggilan. Panggilan masuk hanya ditampilkan untuk friend yang terhubung; pengguna dapat menolak, mengakhiri, memblokir, dan melaporkan penyalahgunaan. Status panggilan serta notifikasi tidak memuat detail transaksi.
- Sediakan unlink, remove, block/report, dan kontrol siapa yang dapat menemukan/mengundang pengguna.
- Friend relationship bersifat mutual: request menjadi aktif setelah kedua pihak menerima. Friend list tidak otomatis membuka seluruh kontak atau histori transaksi kepada pihak lain.
- Keputusan wizard: friend request tidak memiliki expiry otomatis; status berakhir saat accepted/declined/withdrawn/blocked. Reminder frequency dan suppress/quiet-hours preference masih perlu ditentukan.
- Keputusan wizard: block menghentikan invitation/friend request dan assignment baru; riwayat bill/payment bersama tetap dipertahankan. Data yang sudah diunduh ke perangkat pihak lain tidak dapat dihapus secara retroaktif, dan hal ini harus dijelaskan.
- Jangan memperlihatkan apakah suatu email terdaftar melalui error text, waktu respons, atau perbedaan response yang mudah dieksploitasi.

## 5. Data sharing dan privacy boundary

- Bagikan data minimum yang dibutuhkan untuk kewajiban: bill ID, pengirim, jumlah, currency, alokasi penerima, tanggal, status, perubahan, dan informasi merchant bila policy mengizinkan.
- OCR text mentah, foto struk, catatan privat, lokasi detail, dan participant lain hanya dibagikan jika pengirim diberi pilihan jelas dan penerima memerlukannya.
- Semua payload cloud yang berisi data pribadi/finansial mengikuti E2EE PRD. Notifikasi lock-screen tidak menyertakan nominal/merchant secara default.
- Account discovery, email verification, friend graph, dan consent harus masuk threat model serta privacy notice.
- Hapus/unlink tidak menghapus catatan keuangan bersama yang perlu dipertahankan untuk integritas; tentukan retensi, pseudonymization, dan legal obligations.

## 6. Konsistensi dan konflik

- `assignment_id`, `shared_bill_id`, participant ID, dan obligation ID stabil dan global.
- Create/invite/payment operations idempotent; retry tidak menggandakan assignment atau payment.
- Edits atas item yang sudah diterima menambah revision dan membuat change notice; perubahan total memerlukan acknowledgment/dispute policy.
- Payment ledger append-only; koreksi sebagai reversal, bukan overwrite.
- Jika pengirim menghapus akun, account unlink, atau perangkat dicabut, riwayat harus tetap dapat direkonsiliasi menurut retention policy.
- Keputusan wizard: account deletion menghapus data pribadi dan menganonimkan bagian shared history yang perlu dipertahankan. Exact fields, retention period, pending assignments, backups, dan legal holds harus ditetapkan; salinan yang sudah diunduh perangkat lain dijelaskan.
- Konflik status (accepted vs declined, dua edits bersamaan) harus menghasilkan state konflik eksplisit; hindari last-write-wins.
- Keputusan wizard: perubahan pada bill yang sudah accepted memerlukan persetujuan ulang; payment ledger entry lama di-reverse dan dicatat ulang terhadap revision setelah disetujui. Simpan audit/evidence lama; ledger reversal bukan pembatalan transfer eksternal dan re-entry tidak boleh menggandakan payment aktual.
- Jika jumlah payment aktual lebih besar daripada kewajiban revisi, tampilkan `OVERPAID`; penyelesaian/refund dilakukan di luar aplikasi, tanpa mengubah selisih menjadi kredit otomatis.
- Aplikasi hanya mencatat pembayaran yang dilakukan di luar aplikasi; transfer uang tidak diproses dalam scope saat ini.
- Bukti payment berupa catatan/lampiran opsional; lampiran bukti terenkripsi dan disimpan sampai pengguna menghapusnya (retensi sama dengan struk). Bukti tidak menjadi syarat posting payment event; menghapus bukti tidak menghapus event ledger.

## 7. Acceptance criteria

1. Pengguna guest dapat membuat bill dengan participant nama saja tanpa email/izin kontak.
2. Pengguna dapat memilih friend berulang kali tanpa mengetik email lagi.
3. Lookup/undangan tidak mengungkap akun yang belum menyetujui discovery.
4. Assignment ke akun terverifikasi muncul satu kali di inbox penerima, termasuk setelah retry/offline reconnect.
5. Penerima dapat membedakan assignment pending dari kewajiban yang telah dikonfirmasi.
6. Satu payment yang dicatat pengirim/penerima terlihat konsisten pada bill bersama dan tidak diduplikasi.
7. Pengirim tidak dapat membaca private contact list penerima; kontak tidak diunggah massal.
8. Unlink/block tidak menghapus audit history dan aturan akses setelah unlink jelas.
9. Email penerima yang belum memiliki akun hanya menerima invitation generik; data bill/receipt baru dapat diakses setelah signup dan verifikasi.
10. Profil friend aktif menyediakan aksi panggilan suara; tidak ada aksi atau kanal chat.
11. Backend menolak panggilan dari akun yang tidak terautentikasi, tidak terkait sebagai friend aktif, diblokir, atau perangkatnya dicabut.
12. Panggilan mencoba koneksi media langsung; bila ICE memilih TURN relay, panggilan tetap berjalan dan tidak merekam media.
13. Log dan notifikasi panggilan tidak memuat audio, isi transaksi, atau identifier kontak yang tidak diperlukan.

## 8. Keputusan produk/security terbuka

- Bagaimana email invitation dan assignment terhubung dibatalkan/di-invalidasi jika sender menarik pending assignment.
- Pencegahan duplicate payment evidence dan aturan balance bila nilai pembayaran aktual tidak cocok dengan kewajiban baru setelah re-approval.
- Field tepat yang disalin ke expense pribadi dan perilaku link saat bill asal berubah.
- Proses friend request, block, report, re-request, dan account deletion.
- Masa berlaku friend request dan apakah block juga menghentikan notifikasi/akses sinkronisasi lanjutan untuk shared records.
- Identifier yang didukung untuk matching (email dahulu; phone opsional) dan kebijakan verifikasi.
- Aturan pembatalan assignment setelah accepted atau pembayaran terjadi.
- Retensi assignment, contact reference, dan data setelah account deletion.
