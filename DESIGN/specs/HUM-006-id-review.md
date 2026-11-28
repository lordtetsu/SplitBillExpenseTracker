# HUM-006: native Indonesian review of critical strings (first pass)

| | |
|---|---|
| Task | HUM-006 (owner approves this list; approval closes HUM-006) |
| Reviewer | lt-ux-designer, 2026-11-23 |
| Source | [MICROCOPY.md](MICROCOPY.md) rev 4 → rev 5 (id column only) |
| Scope | 124 keys: the 121 keys matching the critical regex (privacy, permission, data delete, DB states, export warning, money/bill errors, bill delete, rounding, receipt errors/OCR, gallery note, settle, payment, settings.developer) plus `list.pair`, `list.middle`, `list.end` |
| Result | **19 changed, 105 OK as is.** 6 changed rows are LEGAL or LEGAL-adjacent (§3). No key, en text, ICU placeholder or plural changed (checked by script: placeholder sets identical before and after). |
| Checked against | Privacy policy id (`RELEASE/site/privacy/id/index.html`), `SUPPORT/FAQ.md` (id), `INFRA/security/REVIEW-copy-and-faq.md`, `INFRA/security/REVIEW-privacy-policy.md` |

## 1. Glossary (id, one term per concept)

| Concept (en) | id term | Do not use | Note |
|---|---|---|---|
| App name | **Split Bill** (in `app.name`: "Split Bill & Catat Pengeluaran") | — | Product name, not translated. Nav tab `Split bill` stays. |
| bill | **tagihan** | nota, bill | |
| receipt | **struk** | nota, kuitansi | Matches policy. |
| receipt file | **file struk** | lampiran | |
| split a bill (verb) | **membagi tagihan** | split (as id verb) | Except product name and nav tab. |
| share (a person's part) | **bagian** / **bagian tiap orang** | porsi, jatah | Never start a sentence with bare "Bagian" (reads as "Section"). |
| item | **item** | barang | |
| amount | **nominal** | jumlah uang | "jumlah utang" is fine when comparing to a debt. |
| records (user data) | **catatan** | data (in claims) | Claims say "catatan", never "data", except "data aplikasi" (app storage) and the screen-lock line. See Q1. |
| payment (recorded) | **pembayaran**; verb **mencatat pembayaran** | membayar, mentransfer, mengirim uang | The app records; it never pays. |
| payer | **pembayar** | | |
| owe / owed to you | **berutang … kepada**; **Utang Anda** / **Piutang Anda** | ke (in owe phrases), saldo | |
| balances (debts between people) | **utang piutang** | saldo | "saldo" = bank/wallet balance. |
| outstanding | **sisa** | tunggakan | |
| unpaid / partly paid / paid | **Belum dibayar** / **Dibayar sebagian** / **Lunas** | | See Q4. |
| overpaid | **lebih bayar** | kelebihan bayar (as status) | "kelebihan" only for the excess amount. |
| settlements (screen) | **Pelunasan** | | See Q2. |
| reversal / reversed | **Pembatalan** / **Dibatalkan** | | |
| correction | **koreksi** | | |
| rounding | **pembulatan** | | |
| currency / base currency | **mata uang** / **mata uang dasar** | | |
| export | **ekspor** (noun and verb), **mengekspor** | | |
| backup | **cadangan** | backup (in app) | Matches Android id ("Pencadangan") and the policy. FAQ still says "backup" (follow-up, §5). See Q3. |
| screen lock | **kunci layar** | | |
| reset (phone / app data) | **reset**, passive **di-reset** | direset, setel ulang | Hyphen per PUEBI for an unabsorbed foreign base. |
| restart (phone / app) | **mulai ulang** | nyalakan ulang, restart | Android id power menu wording. |
| uninstall | **aplikasi dihapus** | uninstal | Matches policy and `export.warning.body`. |
| can't be undone | **tidak bisa dibatalkan** (subject "Tindakan ini") | tidak dapat diurungkan | |
| crop | **pangkas** | potong | Android/Google Photos id. |
| identifier (ML Kit) | **ID** in app UI | pengenal (in app) | Policy §3 says "pengenal"; same meaning. In-app "pengenal" would clash with "pengenal teks" in the same sentence. Approved by DevOps-Sec (HO-0100). |
| "Anda" | **Anda** always | kamu, kau | MICROCOPY §0. |
| max. | **maks.** + human unit (MB, megapiksel, halaman) | | |

## 2. Changed strings

| # | Key | en | Current id (rev 4) | Proposed id (rev 5, applied) | Reason | LEGAL |
|---|---|---|---|---|---|---|
| 1 | `state.dbKeyMissing.retryBody` | This is sometimes temporary, for example right after your phone restarts or updates. Try again first. Nothing has been deleted. | Ini kadang hanya sementara, misalnya tepat setelah ponsel dinyalakan ulang atau diperbarui. Coba lagi dulu. Tidak ada yang dihapus. | Ini kadang hanya sementara, misalnya tepat setelah ponsel dimulai ulang atau diperbarui. Coba lagi dulu. Tidak ada yang dihapus. | Restart = "mulai ulang" (Android id power menu; matches `state.error.body`), not "dinyalakan ulang". | LEGAL-adj |
| 2 | `state.dbKeyMissing.retryFailed` | Trying again didn't open your records. | Mencoba lagi tidak berhasil membuka catatan Anda. | Sudah dicoba lagi, tetapi catatan Anda tetap tidak bisa dibuka. | "Mencoba lagi tidak berhasil membuka…" is a literal calque; natural order states the result. |  |
| 3 | `state.dbKeyMissing.noExport` | Because your records can't be opened, they can't be exported before you reset. | Karena catatan Anda tidak bisa dibuka, catatan tidak bisa diekspor sebelum direset. | Karena catatan Anda tidak bisa dibuka, catatan juga tidak bisa diekspor sebelum data aplikasi di-reset. | Records are not what gets reset; the app data is (matches the `Reset data aplikasi` button). Hyphen per PUEBI. | LEGAL-adj |
| 4 | `state.dbOpenFailed.body` | Nothing has been deleted. This is usually temporary, for example right after your phone restarts or updates. Try again in a moment. If it keeps happening, restart your phone. | Tidak ada yang dihapus. Ini biasanya sementara, misalnya tepat setelah ponsel dinyalakan ulang atau diperbarui. Coba lagi sebentar lagi. Jika masih terjadi, nyalakan ulang ponsel Anda. | Tidak ada yang dihapus. Ini biasanya sementara, misalnya tepat setelah ponsel dimulai ulang atau diperbarui. Tunggu sebentar, lalu coba lagi. Jika masih terjadi, mulai ulang ponsel Anda. | Removes "coba lagi sebentar lagi" (lagi…lagi); same pattern as `receipt.error.busy`; restart term per glossary. |  |
| 5 | `onboarding.localOnly.loss` | If you uninstall the app or reset your phone, your records are deleted for good. If you lose your phone, you can't get them back. Export a copy to keep one. | Jika aplikasi dihapus atau ponsel di-reset, catatan Anda terhapus permanen. Jika ponsel hilang, catatan tidak bisa dikembalikan. Ekspor salinan untuk menyimpannya. | Jika aplikasi dihapus atau ponsel di-reset, catatan Anda terhapus permanen. Jika ponsel hilang, catatan tidak bisa dikembalikan. Ekspor data untuk menyimpan salinannya. | "Ekspor salinan untuk menyimpannya" is ambiguous (keep what?). First two sentences untouched (DevOps-Sec verbatim). | LEGAL |
| 6 | `onboarding.localOnly.screenLock` | Your phone's screen lock helps protect this data, so keep it turned on. | Kunci layar ponsel membantu melindungi data ini, jadi tetap aktifkan. | Kunci layar ponsel membantu melindungi data ini, jadi biarkan tetap aktif. | "jadi tetap aktifkan" has no object and reads as an order. "membantu" (non-absolute) kept. | LEGAL |
| 7 | `bill.split.roundingNote` | Shares are rounded to whole {code} units, so some are slightly higher: {names}. | Bagian dibulatkan ke satuan {code}, jadi ada yang sedikit lebih besar: {names}. | Bagian tiap orang dibulatkan ke satuan {code}, jadi ada yang sedikit lebih besar: {names}. | A sentence starting with bare "Bagian" reads as "Section". Uses glossary "bagian tiap orang". |  |
| 8 | `bill.delete.blockedPayments` | This bill has recorded payments, which are kept as a record. You can edit the bill instead. | Tagihan ini punya pembayaran yang tercatat, yang tetap disimpan sebagai catatan. Anda bisa mengubah tagihan ini. | Tagihan ini punya pembayaran tercatat yang tetap disimpan sebagai catatan. Sebagai gantinya, Anda bisa mengubah tagihan ini. | Double "yang…yang" clause; restores "instead" (Sebagai gantinya), which was dropped. |  |
| 9 | `settle.youOweTo` | You owe {name} {amount} | Anda berutang {amount} ke {name} | Anda berutang {amount} kepada {name} | "kepada" like `settle.owesYou` and `a11y.money.youOwe` (TalkBack would say a different string from the screen). |  |
| 10 | `settle.empty.title` | No balances yet | Belum ada saldo | Belum ada utang piutang | "Saldo" means a bank/wallet balance to Indonesian users; debts between friends are "utang piutang". |  |
| 11 | `settle.empty.body` | When you split a bill, who owes whom shows here. | Setelah Anda membagi tagihan, siapa berutang ke siapa akan tampil di sini. | Setelah Anda membagi tagihan, siapa berutang kepada siapa akan tampil di sini. | "kepada" for consistency with the owe phrases. |  |
| 12 | `payment.error.selfPayment` | The payer can't record a payment to themselves | Pembayar tidak bisa mencatat pembayaran ke dirinya sendiri | Pembayar tidak bisa mencatat pembayaran kepada dirinya sendiri | "kepada" for consistency with the owe phrases. |  |
| 13 | `payment.overpay.title` | Record more than what's owed? | Catat lebih dari utangnya? | Catat lebih dari jumlah utangnya? | "lebih dari utangnya" is clipped; "jumlah utang" is what users compare. |  |
| 14 | `payment.overpay.body` | {name} owes {outstanding}. Recording {amount} marks them as overpaid by {excess}. The extra isn't credited or refunded automatically. | {name} berutang {outstanding}. Mencatat {amount} akan menandainya lebih bayar {excess}. Kelebihan tidak otomatis dikreditkan atau dikembalikan. | {name} berutang {outstanding}. Jika Anda mencatat {amount}, statusnya menjadi lebih bayar {excess}. Kelebihan ini tidak otomatis dikreditkan atau dikembalikan. | "menandainya lebih bayar" is a calque; status wording now matches the OVERPAID badge "Lebih bayar". |  |
| 15 | `receipt.error.sideTooLong` | This image is too long or too wide to read. Crop it, or take a new photo of the receipt. | Gambar ini terlalu panjang atau terlalu lebar untuk dibaca. Potong gambarnya, atau ambil foto struk yang baru. | Gambar ini terlalu panjang atau terlalu lebar untuk dibaca. Pangkas gambarnya, atau ambil foto struk yang baru. | Crop = "Pangkas" (Android/Google Photos id); "Potong" reads as "cut". |  |
| 16 | `receipt.error.busy` | Another file is still being opened. Wait a moment, then try again. | File lain masih dibuka. Tunggu sebentar, lalu coba lagi. | Masih ada file lain yang sedang dibuka. Tunggu sebentar, lalu coba lagi. | "File lain masih dibuka" can read as "is still open"; this says it is being processed. |  |
| 17 | `receipt.error.tooManyPages` | This PDF has too many pages (max {maxPages}). | PDF ini terlalu banyak halaman (maks. {maxPages}). | PDF ini punya terlalu banyak halaman (maks. {maxPages}). | Missing verb: "PDF ini terlalu banyak halaman" is ungrammatical. |  |
| 18 | `dataDelete.step1.body` | This deletes all bills, transactions, payments, receipt files and settings in this app. There is no backup, so it can't be undone. Export first if you want a copy. Files you've already exported aren't affected. | Ini menghapus semua tagihan, transaksi, pembayaran, file struk, dan pengaturan di aplikasi ini. Tidak ada cadangan, jadi tidak bisa dibatalkan. Ekspor dulu jika Anda ingin salinan. File yang sudah Anda ekspor tidak ikut terhapus. | Ini menghapus semua tagihan, transaksi, pembayaran, file struk, dan pengaturan di aplikasi ini. Tidak ada cadangan, jadi tindakan ini tidak bisa dibatalkan. Ekspor dulu jika Anda ingin menyimpan salinan. File yang sudah Anda ekspor tidak ikut terhapus. | "jadi tidak bisa dibatalkan" had no subject; aligns with `bill.delete.body` "Tindakan ini…". "ingin salinan" → "ingin menyimpan salinan". | LEGAL |
| 19 | `dataDelete.step1.bodyNoExport` | This deletes all bills, transactions, payments, receipt files and settings in this app. Your records can't be opened, so they can't be exported first. There is no backup, so it can't be undone. Files you've already exported aren't affected. | Ini menghapus semua tagihan, transaksi, pembayaran, file struk, dan pengaturan di aplikasi ini. Catatan Anda tidak bisa dibuka, jadi tidak bisa diekspor dulu. Tidak ada cadangan, jadi tidak bisa dibatalkan. File yang sudah Anda ekspor tidak ikut terhapus. | Ini menghapus semua tagihan, transaksi, pembayaran, file struk, dan pengaturan di aplikasi ini. Catatan Anda tidak bisa dibuka, jadi tidak bisa diekspor dulu. Tidak ada cadangan, jadi tindakan ini tidak bisa dibatalkan. File yang sudah Anda ekspor tidak ikut terhapus. | Same subject fix as `dataDelete.step1.body`; rest unchanged. | LEGAL |

## 3. LEGAL rows for re-confirmation (DevOps-Sec, Release)

The en text is unchanged and the claims are identical. Only Indonesian grammar and wording changed. No absolute claim was added ("membantu" kept; no "tanpa internet", "terenkripsi" or "tidak ada data yang keluar").

| Key | What changed in id |
|---|---|
| `onboarding.localOnly.loss` | Only the last sentence: "Ekspor salinan untuk menyimpannya." → "Ekspor data untuk menyimpan salinannya." The two DevOps-Sec verbatim sentences are unchanged. |
| `onboarding.localOnly.screenLock` | "jadi tetap aktifkan" → "jadi biarkan tetap aktif". "membantu melindungi" kept. |
| `dataDelete.step1.body` | Gives "tidak bisa dibatalkan" a subject ("tindakan ini"); "ingin salinan" → "ingin menyimpan salinan". Policy §7 meaning unchanged. |
| `dataDelete.step1.bodyNoExport` | Same subject fix as above. |
| `state.dbKeyMissing.retryBody` (adjacent) | Restart verb only. "Tidak ada yang dihapus" unchanged. |
| `state.dbKeyMissing.noExport` (adjacent) | "sebelum direset" → "sebelum data aplikasi di-reset" (says what is reset). |

`privacy.mlkit.note`, `receipt.camera.galleryNote`, `permission.camera.body`, `export.warning.*`, `state.dbKeyMissing.body`, `privacy.encrypted.records`: reviewed, **OK as is**; they match policy §3/§5/§6 and DevOps-Sec verbatim text.

## 4. OK as is

**105 of 124** strings are OK as is. Points checked and accepted:

- `list.end` "{0}, dan {1}": the comma before "dan" is correct per PUEBI and CLDR id.
- `dataDelete.step2.title` / `dataDelete.step2.word`: the typed word is **HAPUS** in both. Match.
- `payment.disclaimer` keeps "mencatat" and "tidak memindahkan atau mentransfer uang", which matches FAQ and en.
- `payment.payFull` "Lunas ({amount})": short and natural for a quick-fill chip (see Q5).
- Length at 200% font on a 360dp button: one risk, `receipt.ocr.cancel` "Berhenti dan isi manual" (23 chars, same length as en). It must wrap to 2 lines (Button spec allows it) and not truncate. Mobile should check it in the font-scale run. All other id button labels are no longer than en.

## 5. Out-of-scope follow-ups (not changed here)

- `bill.revision.changes` "Perubahan saldo" → suggest "Perubahan utang piutang" (glossary: no "saldo"). UX will change it after owner approval.
- `status.*` badges must stay equal to `settle.status.*` (they are equal now; change both together if Q4 changes).
- FAQ id (lt-analytics-support): "backup" → "cadangan" (2 answers); "tanpa koneksi" is OK (not "tanpa internet"); "teks yang dikenali" → "teks yang terbaca" to match the app.

## 6. Open questions for the owner (max 5)

1. **Catatan for two things.** "Catatan" means both "your records" (privacy copy) and the "Note" field (`txn/bill/payment.field.note`). Keep, or rename the field to **"Keterangan"** (like a bank transfer note)? Recommended: Keterangan.
2. **Settlements tab name.** Keep **"Pelunasan"**, or use **"Utang Piutang"**? Recommended: keep Pelunasan (short, fits the tab bar).
3. **cadangan vs backup.** The app uses "cadangan" (as Android does); the FAQ uses "backup". OK to standardize on **cadangan**?
4. **Unpaid badge.** Keep **"Belum dibayar"** (exact: nothing paid yet), or **"Belum lunas"**? "Belum lunas" also fits partly paid, so it is less precise. Recommended: keep.
5. **Full-amount chip.** Is **"Lunas ({amount})"** clear to you as "fill in the full amount", or would you prefer **"Semua ({amount})"**?

## 7. Batch 2 (pending owner)

Added 2026-11-23 (cycle 6 wave B, HO-0197). **35 new id strings** that have not had an owner review: the 13 added in MICROCOPY rev 6 and the 22 added in rev 7. Written with the §1 glossary. Approve the batch in one go, or mark the rows to change in the "Owner" column. Keys and en are fixed (additive only); only the id text can change.

| # | Rev | Key | en | Proposed id | Note | Owner (OK / change) |
|---|---|---|---|---|---|---|
| 1 | 6 | `app.shortName` | Split Bill | Split Bill |  | |
| 2 | 6 | `nav.tab.home` | Home | Beranda |  | |
| 3 | 6 | `nav.tab.transactions` | History | Transaksi | id keeps "Transaksi" (fits 10 chars); en is "History" | |
| 4 | 6 | `nav.tab.splitBill` | Split bill | Split bill | Product term kept (glossary: nav tab "Split bill") | |
| 5 | 6 | `nav.tab.settlements` | Settle up | Pelunasan |  | |
| 6 | 6 | `nav.tab.settings` | Settings | Pengaturan |  | |
| 7 | 6 | `state.dbTooNew.title` | Update the app to open your records | Perbarui aplikasi untuk membuka catatan Anda |  | |
| 8 | 6 | `state.dbTooNew.body` | Your records were saved by a newer version of this app, so this version can't open them. Nothing has been deleted. Update to the latest version, then open the app again. | Catatan Anda disimpan oleh versi aplikasi yang lebih baru, jadi versi ini tidak bisa membukanya. Tidak ada yang dihapus. Perbarui ke versi terbaru, lalu buka aplikasi lagi. | LEGAL-adj (data-loss wording; DevOps-Sec + Release too) | |
| 9 | 6 | `state.dbTooNew.keep` | Don't uninstall the app or clear its storage. That deletes your records for good. | Jangan copot pemasangan aplikasi atau hapus penyimpanannya. Itu akan menghapus catatan Anda secara permanen. | LEGAL-adj (data-loss wording; DevOps-Sec + Release too) | |
| 10 | 6 | `state.dbTooNew.ref` | Reference: data version {found}, app supports {supported} | Referensi: versi data {found}, aplikasi mendukung {supported} |  | |
| 11 | 6 | `state.dbTooNew.update` | Update app | Perbarui aplikasi |  | |
| 12 | 6 | `state.dbTooNew.noStore` | Google Play couldn't be opened on this phone. Install the latest version of this app from where you got it. | Google Play tidak bisa dibuka di ponsel ini. Pasang versi terbaru aplikasi ini dari tempat Anda mendapatkannya. |  | |
| 13 | 6 | `a11y.state.dbTooNew.update` | Update app, opens Google Play | Perbarui aplikasi, membuka Google Play |  | |
| 14 | 7 | `common.dateFrom` | From | Dari |  | |
| 15 | 7 | `common.dateTo` | To | Sampai |  | |
| 16 | 7 | `common.dateRange.order` | "To" must be the same as or after "From" | "Sampai" harus sama dengan atau setelah "Dari" | Same pattern as `filter.amount.minMax` | |
| 17 | 7 | `prefs.language.device` | Follow phone language | Ikuti bahasa ponsel | Same pattern as `prefs.timezone.device` "Ikuti zona waktu ponsel" | |
| 18 | 7 | `category.default.food` | Food & drink | Makan & minum |  | |
| 19 | 7 | `category.default.groceries` | Groceries | Kebutuhan dapur | Not "Belanja" (that is `shopping`) | |
| 20 | 7 | `category.default.transport` | Transport | Transportasi |  | |
| 21 | 7 | `category.default.utilities` | Bills & utilities | Tagihan rutin | "rutin" separates it from a split bill ("tagihan") | |
| 22 | 7 | `category.default.shopping` | Shopping | Belanja |  | |
| 23 | 7 | `category.default.entertainment` | Entertainment | Hiburan |  | |
| 24 | 7 | `category.default.health` | Health | Kesehatan |  | |
| 25 | 7 | `category.default.education` | Education | Pendidikan |  | |
| 26 | 7 | `category.default.other` | Other | Lainnya |  | |
| 27 | 7 | `category.default.salary` | Salary | Gaji |  | |
| 28 | 7 | `category.default.gift` | Gift | Hadiah |  | |
| 29 | 7 | `category.default.refund` | Refund | Pengembalian dana | Play Store id term | |
| 30 | 7 | `report.period.week` | Week | Minggu | "Minggu" is also "Sunday"; clear next to "Bulan" (Google Calendar id uses it). Alt: "Mingguan" | |
| 31 | 7 | `report.period.month` | Month | Bulan |  | |
| 32 | 7 | `report.period.custom` | Custom | Atur sendiri | Same as `bill.split.basis.custom` | |
| 33 | 7 | `report.byCategory.percent` | {pct}% | {pct}% | No space before % (CLDR id) | |
| 34 | 7 | `report.byCategory.percentLessThanOne` | <1% | <1% |  | |
| 35 | 7 | `a11y.report.categoryRow` | {category}, {amount}, {percent} of spending | {category}, {amount}, {percent} dari pengeluaran |  | |

Batch 2 questions (max 2):

1. **Week chip.** "Minggu" (also means Sunday) or "Mingguan"? Recommended: "Minggu", because the chip sits next to "Bulan" and the date range is shown under it.
2. **Groceries vs shopping.** "Kebutuhan dapur" / "Belanja" OK, or "Belanja harian" / "Belanja"? Recommended: "Kebutuhan dapur", so the two never start with the same word.

**Owner approval (batch 2):** 2026-11-23 — "setuju batch 2 + ikut rekomendasi": all 35 rows OK as proposed; Q1 "Minggu"; Q2 "Kebutuhan dapur" / "Belanja".

## 8. Batch 3 (pending owner)

Added 2026-11-29 (cycle 7 wave B, HO-0209/HO-0217, MICROCOPY rev 8). **8 new id strings** with no owner review yet. They use the §1 glossary. Approve them all at once, or mark the rows to change in the "Owner" column. Keys and en are fixed (additive only). Only the id text can change. None is LEGAL.

| # | Key | en | Proposed id | Note | Owner (OK / change) |
|---|---|---|---|---|---|
| 1 | `bill.item.error.nameRequired` | Enter an item name | Masukkan nama item |  | |
| 2 | `bill.split.error.shares` | Enter a whole number from 0 to {max} | Masukkan bilangan bulat 0 sampai {max} | Same pattern as `bill.item.error.qty` | |
| 3 | `bill.paidBy` | Paid by {name} | Dibayar oleh {name} | `bill.share.text.total` uses the shorter "dibayar {payer}" inside brackets. Here it stands alone, so it reads better with "oleh" | |
| 4 | `bill.delete.failed` | Couldn't delete the bill. Nothing was changed. Try again. | Tagihan gagal dihapus. Tidak ada yang berubah. Coba lagi. |  | |
| 5 | `payment.error.fromRequired` | Choose who the payment is from | Pilih dari siapa pembayaran ini | Field label `payment.field.from` = "Dari" | |
| 6 | `a11y.payment.fromTo` | {from} to {to} | {from} kepada {to} | Spoken only (TalkBack). "kepada" matches `payment.field.to` | |
| 7 | `dialog.discardDraft.title` | Discard this draft? | Buang draf ini? | Matches `state.draft.discard` "Buang draf" | |
| 8 | `dialog.discardDraft.body` | Everything entered for this unsaved bill is deleted from this phone. This can't be undone. | Semua isian tagihan yang belum disimpan ini dihapus dari ponsel ini. Tindakan ini tidak bisa dibatalkan. | "Tindakan ini tidak bisa dibatalkan" as in `bill.delete.body` | |
