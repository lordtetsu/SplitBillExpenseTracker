# Store listing copy input — v1.0 (PM-004)

**Owner:** lt-product-manager · **Date:** 2026-11-29 · **Status:** Draft for REL-004. Dependency HUM-005 is Done (release train approved, DEC-T-019). Items marked **[OWNER]** need the owner, **[EVIDENCE]** may ship only when the named evidence exists, **[RE-CHECK]** must be compared with the shipped build at REL-004.

lt-release-manager owns the final listing (REL-004), screenshots and the feature graphic. This file is the product input: value proposition, copy en/id, countries and the claim rules. Character counts were checked with a script (Play limits: title 30, short description 80, full description 4000; full description en 1,938 and id 2,119 characters).

## 1. Claim rules (binding for every line below and for REL-004 edits)

From RELEASE_PLAN §3 R8 and §6 "Store claims", DEC-T-021, DEC-T-032, HO-0085:

| Never write | Write instead |
|---|---|
| "works without internet", "offline", "tanpa internet" | Say what works with no account: "No sign-up". Do not mention the network at all |
| "nothing leaves your phone", "data tidak pernah keluar", "no data collected" | "Your bills, receipts and amounts stay on this phone" / "Tagihan, struk, dan nominal Anda tetap di ponsel ini" (same as `onboarding.localOnly.body`) |
| "E2EE", "bank-grade", "secure cloud", "backup", "sync" | Nothing. These are later trains |
| "encrypted" without evidence | Only the [EVIDENCE] line in §3, and only for "records" |
| "company", "PT", "Inc.", "we are a team" | "LordTetsu, an independent developer" / "LordTetsu, developer independen" |
| dates, version numbers, "soon", "next update" | Nothing. Roadmap items are not mentioned in the listing |
| "transfer money", "pay your friends", "wallet" | "It records bills and payments. It does not send, receive or hold money." |
| competitor names (e.g. Splitwise), "#1", "best" | Nothing |

## 2. Value proposition

**For** people in Indonesia (and anyone who reads English) who share meals, trips and household costs, **who** lose track of who paid and who still owes, **Split Bill & Expense Tracker** turns a receipt into an exact split and a clear list of who owes what, and also tracks their own spending. **Unlike** most bill-splitting apps, it needs no account, and every split adds up exactly to the bill, down to the last rupiah.

Three proof points for screenshots (REL-004): 1) receipt → checked draft, 2) exact split with tax/service, 3) "who still owes you" list and own spending report.

## 3. English (en-US)

**Title** (28): `Split Bill & Expense Tracker`

**Short description** (75):
`Split bills exactly, track who paid, and log your own spending. No sign-up.`

**Full description:**

```
Split Bill & Expense Tracker helps you split a bill fairly, keep track of who still owes what, and see where your own money goes. No account needed.

SCAN OR TYPE A BILL
• Take a photo of a receipt, pick one from your gallery, open a PDF receipt, or share one from another app.
• Text recognition fills in a draft for you. You always check the items and amounts before anything is saved.
• No receipt? Enter the bill by hand.

SPLIT IT EXACTLY
• Split equally, by item, by shares, by percentage or by fixed amounts.
• Add discounts, tax and service charge.
• Every split adds up exactly to the bill total, down to the smallest unit of the currency. Nothing is lost to rounding.
• Up to 20 people per bill. Nobody else needs the app or an account.

TRACK WHO PAID
• Record full or partial payments.
• Fix a mistake with a correction that keeps the full history.
• See who still owes you and whom you still owe.

TRACK YOUR OWN SPENDING
• Add expenses and income with categories.
• Only your share of a bill counts as your spending, not the whole bill.
• See income, spending and net for any period and by category. Different currencies are shown separately and never mixed.

YOUR RECORDS STAY ON THIS PHONE
• No sign-up. Your bills, receipts and amounts stay on this phone.
• Your records are stored in an encrypted database on your phone.
• Export to CSV or JSON at any time, or delete all data in Settings.
• There is no cloud backup. If you uninstall the app, reset or lose your phone, your records are gone. Export regularly to keep a copy.
• The text recognition component by Google sends basic usage and diagnostic information to Google. Your receipt images and the recognized text are not sent. See the Data safety section for details.

GOOD TO KNOW
• This app records bills and payments. It does not send, receive or hold money.
• Available in English and Bahasa Indonesia.
• No ads.
• Made by LordTetsu, an independent developer.
```

Line notes:
- "open a PDF receipt" **[RE-CHECK]**: PDF is cut-line 1. It ships (D-1 closed, P7-2). Remove the phrase if cut line 1 is ever used.
- "by item … fixed amounts" **[RE-CHECK]**: hybrid split is cut-line 3, so it is deliberately not listed.
- "encrypted database" **[EVIDENCE]**: only after RELEASE_PLAN exit criterion 4 (OPS-005 shows the SQLCipher file cannot be opened without the key). Without it, delete the line. It says "records", not attachments, unless OPS-005 also covers attachments.
- "sends basic usage and diagnostic information" **[RE-CHECK]**: must match the Data safety form (REL-003, `RELEASE/play/DATA_SAFETY.md`) and the OPS-005 egress finding word for word in meaning.
- "No ads." **[OWNER]**: true for v1.0 (baseline §8). Keep it only if the owner has no plan to add ads; otherwise drop the line now so the listing never has to retract it.

## 4. Bahasa Indonesia (id-ID)

Terms follow the HUM-006 glossary (DESIGN/specs/HUM-006-id-review.md): "Split Bill" as product term, "membagi tagihan" as verb, "Pelunasan".

**Title** (30): `Split Bill & Catat Pengeluaran`

**Short description** (76):
`Bagi tagihan dengan tepat, catat siapa yang sudah bayar. Tanpa perlu daftar.`

**Full description:**

```
Split Bill & Catat Pengeluaran membantu Anda membagi tagihan dengan adil, mencatat siapa yang masih berutang, dan melihat ke mana uang Anda sendiri pergi. Tanpa perlu akun.

FOTO ATAU KETIK TAGIHAN
• Foto struk, pilih dari galeri, buka struk PDF, atau bagikan dari aplikasi lain.
• Pengenalan teks mengisi draf untuk Anda. Anda selalu memeriksa item dan nominal sebelum disimpan.
• Tidak ada struk? Masukkan tagihan secara manual.

BAGI DENGAN TEPAT
• Bagi rata, per item, per porsi, per persentase, atau dengan nominal tetap.
• Tambahkan diskon, pajak, dan biaya layanan.
• Setiap pembagian pas dengan total tagihan, sampai satuan terkecil mata uang. Tidak ada selisih pembulatan.
• Hingga 20 orang per tagihan. Teman Anda tidak perlu aplikasi atau akun.

CATAT SIAPA YANG SUDAH BAYAR
• Catat pembayaran penuh atau sebagian.
• Perbaiki kesalahan dengan koreksi tanpa menghapus riwayat.
• Lihat siapa yang masih berutang kepada Anda dan kepada siapa Anda masih berutang.

PANTAU PENGELUARAN ANDA
• Catat pengeluaran dan pemasukan dengan kategori.
• Hanya bagian Anda dari tagihan yang dihitung sebagai pengeluaran Anda, bukan seluruh tagihan.
• Lihat pemasukan, pengeluaran, dan selisih per periode dan per kategori. Mata uang berbeda ditampilkan terpisah, tidak pernah dicampur.

CATATAN ANDA TETAP DI PONSEL INI
• Tanpa perlu daftar. Tagihan, struk, dan nominal Anda tetap di ponsel ini.
• Catatan Anda disimpan dalam database terenkripsi di ponsel Anda.
• Ekspor ke CSV atau JSON kapan saja, atau hapus semua data di Pengaturan.
• Belum ada cadangan cloud. Jika aplikasi dihapus, ponsel di-reset, atau ponsel hilang, catatan Anda ikut hilang. Ekspor secara rutin untuk menyimpan salinan.
• Komponen pengenalan teks dari Google mengirim informasi penggunaan dan diagnostik dasar ke Google. Foto struk dan teks yang dikenali tidak dikirim. Lihat bagian Keamanan data untuk detailnya.

PERLU DIKETAHUI
• Aplikasi ini mencatat tagihan dan pembayaran. Aplikasi ini tidak mengirim, menerima, atau menyimpan uang.
• Tersedia dalam Bahasa Indonesia dan English.
• Tanpa iklan.
• Dibuat oleh LordTetsu, developer independen.
```

The same [RE-CHECK], [EVIDENCE] and [OWNER] notes as §3 apply line by line. "Belum ada cadangan cloud" matches `onboarding.localOnly.body` ("Belum ada … cadangan cloud") and is a statement of today, not a promise. **[OWNER]** native review of this listing text by the HUM-006 reviewer before REL-004 (new HUM task proposed: HUM-024).

## 5. Countries and languages

| Item | Input | Reason |
|---|---|---|
| Countries | **All countries where Google Play distributes apps** (DEC-GLOBAL-01, RELEASE_PLAN §6) | v1.0 has no server, payment provider or legal-service dependency, and English is available. Primary market Indonesia |
| Listing languages | en-US (default) + id-ID | LOC-006 limited to en + id in v1.0 |
| Category | Finance | Records spending and IOUs |
| Financial features declaration | Records spending and IOUs only; no money movement, lending or holding of funds (REL-003 picks the exact option) | RELEASE_PLAN §6 |
| Contact email | `tetsulord@gmail.com` (HUM-013) **[OWNER]** | Play shows it publicly. The owner gave it for the privacy policy; confirm it may also be public on the listing, or name a separate support address |
| Website | Privacy page on GitHub Pages (HUM-011, REL-006) | Optional field; no separate website in v1.0 |

**[OWNER] country exceptions:** none proposed. If the owner wants a smaller first launch (for example Indonesia only), that is allowed: it changes only the Play country list, not the app, and can be widened later without an update. PM's recommendation stays "all countries", because a narrower list gives no risk reduction for an app without a server.

## 6. Open items

| Item | Owner | Task |
|---|---|---|
| Native review of §4 id listing text | owner (HUM-006 reviewer) | HUM-024 (proposed) |
| Confirm public contact email and the "No ads" line | owner | HUM-024 (same task) |
| "Encrypted" line evidence | lt-devops-security | OPS-005 (exit criterion 4) |
| ML Kit disclosure sentence matches Data safety | lt-release-manager | REL-003 / REL-004 |
| Final copy, screenshots, feature graphic | lt-release-manager | REL-004 |
