# Microcopy: v1.0 Local Ledger (en / id)

| | |
|---|---|
| Task | UX-006 (HO-0016, HO-0025) |
| Owner | lt-ux-designer |
| Consumers | lt-mobile-engineer (MO-005 resources `en.json` / `id.json`), lt-qa-engineer (string checks, e.g. A1 `onboarding.localOnly.body`), lt-release-manager (store/privacy wording must agree) |
| Status | v1.0 draft rev 8, 2026-11-29 (cycle 7 wave B: HO-0209, HO-0217, HO-0221, HO-0226; additive only, see "Changes in rev 8"); rev 7 2026-11-23 (cycle 6 wave B: HO-0197; additive only); rev 6 2026-11-23 (cycle 6: UX-011, UX-005/HO-0184; additive only); rev 5 2026-11-23 (HUM-006 native id first pass, [HUM-006-id-review.md](HUM-006-id-review.md): 19 id strings changed, en and keys untouched, pending owner approval; rev 4 cycle 5 wave A: HO-0132, HO-0134; rev 3 cycle 4 wave B: HO-0106, HO-0118; rev 2 cycle 3: UX-008, UX-010, HO-0075, HO-0082). Indonesian needs native review (HUM-006). **LEGAL** rows were reviewed by lt-devops-security (`INFRA/security/REVIEW-copy-and-faq.md` §A) and lt-release-manager (`RELEASE/reviews/MICROCOPY-legal.md`); their changes are applied below. Money rules follow `DOCS/TEAM/product/MONEY_RULES.md` (B1–B8 decided). |
| Key changes in rev 2 | Renamed: `txn.error.amountTooLarge` → `money.error.tooLarge` (PM G-2 name, stories DoD-5). Removed (meaning changed, never shipped): `bill.adjust.assignTo`, `bill.adjust.toPayer`, `receipt.shared.multiple`. Placeholder changed: `bill.split.roundingNote` `{amount}`,`{name}` → `{names}`. New keys are marked *(new)* in the Context column. |
| Changes in rev 8 (cycle 7 wave B, HO-0209/HO-0217) | **Additive only: no key renamed or removed, no existing en/id text or placeholder changed.** **Added (8):** `bill.item.error.nameRequired`, `bill.split.error.shares`, `bill.paidBy`, `bill.delete.failed`, `payment.error.fromRequired`, `a11y.payment.fromTo`, `dialog.discardDraft.title`, `dialog.discardDraft.body`. **Context only (text unchanged):** `bill.component.percentHint` is also the out-of-range error for a person's percent in the allocation sheet; `bill.adjust.onePerson` is also the "one person" basis label for a tax/fee/discount row in the Split step; `state.draft.discard` now opens `dialog.discardDraft.*` (was `dialog.discard.*`, whose "on this screen" wording does not fit a multi-step draft); `dataDelete.step2.title` is also the caption under the disabled confirm (UX-005 F14). None is LEGAL. id is a first draft, queued for the owner in [HUM-006-id-review.md](HUM-006-id-review.md) §8. |
| Changes in rev 7 (cycle 6 wave B, HO-0197) | **Additive only: no key renamed or removed, no existing en/id text or placeholder changed.** **Added (22):** date range labels `common.dateFrom`, `common.dateTo`, `common.dateRange.order` (filter and custom period); `prefs.language.device`; default categories (permanent `default_key` list in [screens/transaction-form.md](screens/transaction-form.md) §Default categories) expense `category.default.food`, `.groceries`, `.transport`, `.utilities`, `.shopping`, `.entertainment`, `.health`, `.education`, `.other`, income `category.default.salary`, `.gift`, `.refund` (income "Other" reuses `category.default.other`); period chips `report.period.week`, `report.period.month`, `report.period.custom`; category percent `report.byCategory.percent`, `report.byCategory.percentLessThanOne`, `a11y.report.categoryRow`. None is LEGAL. id is a first draft, queued for the owner in [HUM-006-id-review.md](HUM-006-id-review.md) §7. |
| Changes in rev 3 (cycle 4, HO-0106/HO-0118) | No key renamed or removed. Added `list.pair`, `list.middle`, `list.end`. Text changed: `settings.developer` "lordtetsu" → "LordTetsu" (HUM-018). Context only: `bill.split.negativeTotal` trace → ST-SPL-03 AC6; `bill.split.roundingNote` / `roundingExtra` use signed `remainderMinor[i]` > 0. testID renamed (spec, not a key): `receipt-source-camera-unavailable` → `receipt-source-state-camera-unavailable`. |
| Changes in rev 6 (cycle 6, UX-011 / UX-005) | **Additive only: no key renamed or removed, no existing en/id text or placeholder changed.** **Added (13):** `app.shortName` (root app-bar title, COMPONENTS §L1); tab labels `nav.tab.home`, `nav.tab.transactions`, `nav.tab.splitBill`, `nav.tab.settlements`, `nav.tab.settings` (≤10 characters, COMPONENTS §L2; `nav.*` stay as screen titles); DB newer than app `state.dbTooNew.title`, `.body`, `.keep`, `.ref`, `.update`, `.noStore`, `a11y.state.dbTooNew.update` (onboarding §6). Usage change, not a key change: the root app bar shows `app.shortName` instead of `app.name`. **LEGAL-adjacent** (data-loss wording, needs DevOps-Sec + Release review): `state.dbTooNew.body`, `state.dbTooNew.keep`. id is a first draft for HUM-006. |
| Changes in rev 5 (HUM-006, id only) | **No key, en text or placeholder changed.** Indonesian text changed in 19 keys (list and reasons in [HUM-006-id-review.md](HUM-006-id-review.md) §2). LEGAL/LEGAL-adjacent id rows changed (re-confirm, meaning identical to approved en): `onboarding.localOnly.loss`, `onboarding.localOnly.screenLock`, `dataDelete.step1.body`, `dataDelete.step1.bodyNoExport`, `state.dbKeyMissing.retryBody`, `state.dbKeyMissing.noExport`. id glossary: HUM-006-id-review.md §1. |
| Changes in rev 4 (cycle 5, HO-0132/HO-0134) | **No key renamed or removed.** **Added (17):** intake errors `receipt.error.heicUnsupported`, `receipt.error.avifUnsupported`, `receipt.error.sideTooLong`, `receipt.error.tooManyPixels`, `receipt.error.tooManyPixelsPngWebp`, `receipt.error.noSpace`, `receipt.error.timeout`, `receipt.error.busy`, `receipt.error.failed`; bill limit `bill.error.totalTooLarge`; DB open states `state.dbOpenFailed.title`, `state.dbOpenFailed.body`, `state.dbKey.retrying`, `state.dbKeyMissing.retryBody`, `state.dbKeyMissing.retryFailed`, `state.dbKeyMissing.noExport`; delete flow `dataDelete.step1.bodyNoExport`. **Text changed (meaning kept):** `receipt.error.corrupt` adds "or not fully downloaded" (truncated files, AC5 g); `state.dbKeyMissing.reset` "Start fresh" → "Reset app data" (HO-0134). **Context changed:** `money.error.tooLarge` is no longer shown for a bill total; a bill item subtotal or grand total above the max (engine `BILL_TOO_LARGE`, MONEY_RULES R3-2) uses `bill.error.totalTooLarge` on Items and Review. `state.dbKeyMissing.*` now covers both `DB_KEY_MISSING` and `DB_KEY_INVALID`. Intake error code → key table: [flows/RCP.md](flows/RCP.md) §1.1. |
| Specs | [flows/README.md](flows/README.md) and the screen specs reference these keys. A key used in a spec must exist here. |

## 0. Rules

- **Format:** ICU MessageFormat. `{amount}` is always a fully formatted money string from the money formatter (format locale + currency code, e.g. `IDR 12.500` / `USD 12.50`); never build money from parts in a string. `{count}` uses `plural`. Indonesian has no grammatical plural, so `id` uses only `other`.
- **Voice:** plain, calm, short. Second person. Indonesian uses **"Anda"** (matches HO-0025 wording and money-app norms; two-way, can change after HUM-006).
- **Forbidden claims (DEC-T-021 veto, HO-0025):** never say or imply "no internet", "offline only, nothing is sent", "no data leaves your device", "100% on-device", "zero-knowledge", "E2EE", "bank-grade", "encrypted" (until OPS-005 evidence; then only "your records database", see `privacy.encrypted.records`). The mockups contain several of these ("Local Only • 100% On-Device", "Seluruh data terenkripsi lokal", "E2EE ACTIVE", "Zero sync latency"); they **must not ship**.
- **Brand:** written `LordTetsu` in UI copy (= Play developer name, HUM-018). Never call LordTetsu a company, "PT" or "Inc." The app has no company voice ("we") in v1.0 copy except the privacy policy link label.
- **Money and payments:** the app *records* payments; never "pay", "send money", "transfer", "collect". Use "record a payment".
- **Status words** are always paired with an icon and never rely on color (TOKENS §1.3). Badge strings are uppercase via style, so they are stored in sentence case here.
- **a11y keys** (`a11y.*`) are spoken text for TalkBack. Money is spoken with direction in words, never "minus".
- **Key stability (QA F-7):** a key is never renamed or reused for a different meaning after it is referenced by a test or shipped. Changed meaning = new key; the old key is marked *deprecated* for one release, then removed. Placeholder changes count as a changed meaning. Before freeze, renames are allowed only when listed old → new in the Status block above. QA's key-diff check (`QA/reviews/UX-002-testability.md` Method) guards this in CI.
- **Lists of names** (`{names}`) are a list already formatted for the UI language by the app's list formatter (MO-005 helper; Hermes has no `Intl.ListFormat`, MO-012), e.g. "Me and Budi" / "Saya dan Budi". Never join names with commas in a string. The helper builds the list from the `list.*` keys (§1): 1 name = the name; 2 = `list.pair`; 3+ = fold the first n−1 names with `list.middle`, then join the last with `list.end` (CLDR conjunction pattern, `start` = `middle` in en and id). Names keep bill position order and are never re-sorted. `{0}`/`{1}` are the two parts being joined.

---

## 1. App and common

| Key | en | id | Context |
|---|---|---|---|
| `app.name` | Split Bill & Expense Tracker | Split Bill & Catat Pengeluaran | Launcher label = Play title (RELEASE/IDENTITY.md, provisional, REL-004). Do not hard-code. Not used as an app-bar title (rev 6). |
| `app.shortName` | Split Bill | Split Bill | *(new rev 6)* Root app-bar title (Home, onboarding, blocking launch screens). ≤12 characters. Follows the brand if REL-004 renames the app. |
| `list.pair` | {0} and {1} | {0} dan {1} | *(new)* List formatter, 2 items (§0 Lists of names). Not a UI string on its own. |
| `list.middle` | {0}, {1} | {0}, {1} | *(new)* List formatter, joins items before the last (3+ items). |
| `list.end` | {0}, and {1} | {0}, dan {1} | *(new)* List formatter, last join (3+ items). Serial comma per CLDR en and id: "Me, Ana, and Budi" / "Saya, Ana, dan Budi". |
| `common.continue` | Continue | Lanjut | Primary CTA |
| `common.back` | Back | Kembali | App bar back, a11y label too |
| `common.cancel` | Cancel | Batal | |
| `common.save` | Save | Simpan | |
| `common.saving` | Saving… | Menyimpan… | Button loading state, announced |
| `common.done` | Done | Selesai | |
| `common.edit` | Edit | Ubah | |
| `common.delete` | Delete | Hapus | |
| `common.retry` | Try again | Coba lagi | Error/retry |
| `common.close` | Close | Tutup | |
| `common.apply` | Apply | Terapkan | Filter sheet |
| `common.clear` | Clear | Hapus filter | Filter reset |
| `common.search` | Search | Cari | |
| `common.undo` | Undo | Urungkan | Snackbar action |
| `common.keepEditing` | Keep editing | Lanjut mengedit | Discard dialog, safe option |
| `common.discard` | Discard | Buang | Discard dialog, destructive |
| `common.openSettings` | Open settings | Buka pengaturan | Permanently denied permission |
| `common.optional` | Optional | Opsional | Field suffix |
| `common.required` | Required | Wajib | Field suffix (also spoken) |
| `common.today` | Today | Hari ini | |
| `common.yesterday` | Yesterday | Kemarin | |
| `common.dateFrom` | From | Dari | *(new rev 7)* Start-date field label: Transactions filter (`filter.dateRange`) and Report custom period. Always inside a group headed by the range label, so TalkBack reads the header first. |
| `common.dateTo` | To | Sampai | *(new rev 7)* End-date field label, same places as `common.dateFrom`. Both dates are inclusive. |
| `common.dateRange.order` | "To" must be the same as or after "From" | "Sampai" harus sama dengan atau setelah "Dari" | *(new rev 7)* Inline error under the "To" date when it is before "From". No automatic swap (same rule as `filter.amount.minMax`). Apply / period change is blocked until fixed. |
| `common.me` | Me | Saya | The device-owner participant (R1). Shown wherever "Me" appears in a bill. |
| `common.meSuffix` | {name} (me) | {name} (saya) | Only if the user renames "Me" (PM to confirm renaming is allowed) |
| `a11y.common.moreFor` | More options for {name} | Opsi lain untuk {name} | Overflow buttons on rows |

## 2. States (shared)

| Key | en | id | Context |
|---|---|---|---|
| `state.loading` | Loading… | Memuat… | Only after 300 ms (no flash). Paired with skeleton. |
| `state.error.title` | Something went wrong | Terjadi kesalahan | Generic local error (DB read failed). Never show stack traces or codes beyond a short ref. |
| `state.error.body` | Your records are safe. Try again, and if this keeps happening, restart the app. | Catatan Anda aman. Coba lagi, dan jika masih terjadi, mulai ulang aplikasi. | Only when the read failed without writing. |
| `state.saveFailed.title` | Couldn't save | Gagal menyimpan | |
| `state.saveFailed.body` | Nothing was changed. Your entries are still here, so you can try again. | Tidak ada yang berubah. Isian Anda masih ada, jadi Anda bisa mencoba lagi. | Atomic save failed (M3). The form stays filled. |
| `state.saveFailed.storage` | Your phone is out of storage. Free up some space, then try again. Your entries are still here. | Penyimpanan ponsel penuh. Kosongkan sedikit ruang, lalu coba lagi. Isian Anda masih ada. | Disk full (M3) |
| `state.offline.note` | No connection needed. You can use every feature in this app offline. | Tidak perlu koneksi. Semua fitur aplikasi ini bisa dipakai secara offline. | Info only (About, help). v1.0 shows **no** offline banner because nothing depends on the network. Do not rephrase into "the app doesn't use the internet". |
| `state.offline.share` | The app you share to may need a connection to send it. | Aplikasi tujuan berbagi mungkin perlu koneksi untuk mengirimnya. | Caption under share/export actions |
| `state.draft.restored` | Your unsaved bill is still here. Continue where you left off? | Tagihan yang belum disimpan masih ada. Lanjutkan dari terakhir kali? | Draft-preserved banner (Home, Split bill entry). |
| `state.draft.continue` | Continue draft | Lanjutkan draf | |
| `state.draft.discard` | Discard draft | Buang draf | Opens `dialog.discardDraft.*` (rev 8) |
| `state.draft.savedHint` | Draft saved on this phone | Draf tersimpan di ponsel ini | Caption under stepper after autosave |
| `dialog.discard.title` | Discard changes? | Buang perubahan? | Leaving a form with edits |
| `dialog.discard.body` | Your changes on this screen will be lost. | Perubahan di layar ini akan hilang. | |
| `dialog.discardDraft.title` | Discard this draft? | Buang draf ini? | *(new rev 8)* Confirm for `state.draft.discard` (HO-0209). Destructive; confirm label `state.draft.discard`, cancel `common.cancel`. testID `dialog-discard-draft`. |
| `dialog.discardDraft.body` | Everything entered for this unsaved bill is deleted from this phone. This can't be undone. | Semua isian tagihan yang belum disimpan ini dihapus dari ponsel ini. Tindakan ini tidak bisa dibatalkan. | *(new rev 8)* |
| `state.dbKeyMissing.title` | Your records can't be opened on this phone | Catatan Anda tidak bisa dibuka di ponsel ini | DB file present but Keystore key missing (privacy review row 8). Not dismissible. |
| `state.dbKeyMissing.body` | This can happen after moving to a new phone, restoring a backup, or a security change on this phone. The key that unlocks your records is no longer available, so they can't be recovered here. You can start fresh. | Ini bisa terjadi setelah pindah ke ponsel baru, memulihkan cadangan, atau ada perubahan keamanan di ponsel ini. Kunci untuk membuka catatan Anda sudah tidak tersedia, jadi catatan tidak bisa dipulihkan di sini. Anda bisa memulai dari awal. | **LEGAL-adjacent**. DevOps-Sec verbatim rewrite (HO-0082). |
| `state.dbKeyMissing.reset` | Reset app data | Reset data aplikasi | *(text changed rev 4, was "Start fresh")* Destructive, shown only after one failed `common.retry` on this screen (HO-0134, K1). Goes to the `dataDelete` confirm flow (step 1 uses `dataDelete.step1.bodyNoExport`), then onboarding. |
| `state.dbKeyMissing.retryBody` | This is sometimes temporary, for example right after your phone restarts or updates. Try again first. Nothing has been deleted. | Ini kadang hanya sementara, misalnya tepat setelah ponsel dimulai ulang atau diperbarui. Coba lagi dulu. Tidak ada yang dihapus. | *(new)* HO-0134 stage 1, shown under `state.dbKeyMissing.title` **instead of** `.body` until one retry has failed. **LEGAL-adjacent** (data-loss wording): DevOps-Sec review. |
| `state.dbKeyMissing.retryFailed` | Trying again didn't open your records. | Sudah dicoba lagi, tetapi catatan Anda tetap tidak bisa dibuka. | *(new)* HO-0134 stage 2. InfoBanner (warning) at the top, announced politely, takes focus once. |
| `state.dbKeyMissing.noExport` | Because your records can't be opened, they can't be exported before you reset. | Karena catatan Anda tidak bisa dibuka, catatan juga tidak bisa diekspor sebelum data aplikasi di-reset. | *(new)* HO-0134 stage 2, the line right above `state.dbKeyMissing.reset`. **LEGAL-adjacent**: DevOps-Sec + Release review. |
| `state.dbKey.retrying` | Trying again… | Mencoba lagi… | *(new)* Progress text while a retry runs, on DbKeyMissing and DbOpenFailed. Buttons disabled meanwhile. |
| `state.dbOpenFailed.title` | Your records couldn't be opened just now | Catatan Anda belum bisa dibuka saat ini | *(new)* HO-0134/K1: `DB_OPEN_FAILED` (includes native `KEYSTORE_FAILED`). Transient. Blocking screen, **never** offers reset or delete. |
| `state.dbTooNew.title` | Update the app to open your records | Perbarui aplikasi untuk membuka catatan Anda | *(new rev 6)* UX-011, `DB_SCHEMA_TOO_NEW`. Blocking, header. |
| `state.dbTooNew.body` | Your records were saved by a newer version of this app, so this version can't open them. Nothing has been deleted. Update to the latest version, then open the app again. | Catatan Anda disimpan oleh versi aplikasi yang lebih baru, jadi versi ini tidak bisa membukanya. Tidak ada yang dihapus. Perbarui ke versi terbaru, lalu buka aplikasi lagi. | *(new rev 6)* **LEGAL-adjacent** (data-loss wording): DevOps-Sec + Release review. |
| `state.dbTooNew.keep` | Don't uninstall the app or clear its storage. That deletes your records for good. | Jangan copot pemasangan aplikasi atau hapus penyimpanannya. Itu akan menghapus catatan Anda secara permanen. | *(new rev 6)* Warning line with icon. Users often reinstall to fix an error; here that destroys the data. **LEGAL-adjacent**: same review. |
| `state.dbTooNew.ref` | Reference: data version {found}, app supports {supported} | Referensi: versi data {found}, aplikasi mendukung {supported} | *(new rev 6)* Caption for support. `{found}`, `{supported}` = integers (`user_version`), formatted as plain numbers without grouping. |
| `state.dbTooNew.update` | Update app | Perbarui aplikasi | *(new rev 6)* Primary button; opens the Play listing. |
| `a11y.state.dbTooNew.update` | Update app, opens Google Play | Perbarui aplikasi, membuka Google Play | *(new rev 6)* Button label for TalkBack (contains the visible text, WCAG 2.5.3). |
| `state.dbTooNew.noStore` | Google Play couldn't be opened on this phone. Install the latest version of this app from where you got it. | Google Play tidak bisa dibuka di ponsel ini. Pasang versi terbaru aplikasi ini dari tempat Anda mendapatkannya. | *(new rev 6)* Banner when both store intents fail. Button stays enabled. |
| `state.dbOpenFailed.body` | Nothing has been deleted. This is usually temporary, for example right after your phone restarts or updates. Try again in a moment. If it keeps happening, restart your phone. | Tidak ada yang dihapus. Ini biasanya sementara, misalnya tepat setelah ponsel dimulai ulang atau diperbarui. Tunggu sebentar, lalu coba lagi. Jika masih terjadi, mulai ulang ponsel Anda. | *(new)* Only action `common.retry`. |

## 3. Local-only disclosure (R8) and privacy  **LEGAL**

| Key | en | id | Context |
|---|---|---|---|
| `privacy.localOnly.chip` | On this phone | Di ponsel ini | App bar chip replacing the mockup SyncStatusBadge. Tap opens the R8 sheet. |
| `a11y.privacy.localOnly.chip` | Stored on this phone. Learn more | Tersimpan di ponsel ini. Pelajari lebih lanjut | |
| `onboarding.localOnly.title` | Your records stay on this phone | Catatan Anda tetap di ponsel ini | Says "records", not "data": SDK diagnostics do leave the phone (DEC-T-021). |
| `onboarding.localOnly.body` | Your bills, receipts and amounts stay on this phone. There is no account and no cloud backup yet. | Tagihan, struk, dan nominal Anda tetap di ponsel ini. Belum ada akun maupun cadangan cloud. | QA A1 checks this key. Wording fixed by HO-0025. |
| `onboarding.localOnly.loss` | If you uninstall the app or reset your phone, your records are deleted for good. If you lose your phone, you can't get them back. Export a copy to keep one. | Jika aplikasi dihapus atau ponsel di-reset, catatan Anda terhapus permanen. Jika ponsel hilang, catatan tidak bisa dikembalikan. Ekspor data untuk menyimpan salinannya. | R8, ST-ONB-01 AC2. DevOps-Sec verbatim rewrite (HO-0082): a lost phone does not delete the records, they stay on it. Release row 3: true only while MO-037 excludes all backup and device-transfer domains. |
| `onboarding.localOnly.screenLock` | Your phone's screen lock helps protect this data, so keep it turned on. | Kunci layar ponsel membantu melindungi data ini, jadi biarkan tetap aktif. | HO-0025. "helps" is deliberate: no absolute claim. |
| `onboarding.localOnly.export` | You can export a copy (CSV or JSON) at any time in Settings. | Anda bisa mengekspor salinan (CSV atau JSON) kapan saja di Pengaturan. | |
| `onboarding.localOnly.ack` | I understand | Saya mengerti | Required tap (ST-ONB-01). Not pre-checked. |
| `privacy.localOnly.sheetTitle` | Stored on this phone | Tersimpan di ponsel ini | Sheet from the chip and from Settings › Your data; reuses `onboarding.localOnly.body/loss/screenLock/export`, ends with `privacy.policy.link` |
| `privacy.mlkit.note` | Receipts are read on this phone. The text-recognition component (Google ML Kit) sends usage and diagnostic metrics to Google, such as device and app information and an identifier for this app installation. Your receipt images and the text read from them are not sent. | Struk dibaca di ponsel ini. Komponen pengenal teks (Google ML Kit) mengirim metrik penggunaan dan diagnostik ke Google, seperti info perangkat dan aplikasi serta sebuah ID untuk instalasi aplikasi ini. Gambar struk dan teks yang terbaca darinya tidak dikirim. | **LEGAL.** Settings › About › `settings.mlkit` sheet and receipt source footnote sheet; both sheets end with `privacy.policy.link`. Merge of DevOps-Sec verbatim (HO-0082) + Release row 1 (HO-0075, blocking): DevOps text kept word for word, plus "for this app installation" so the identifier is named as Release and policy §3 require. Must stay no narrower than Data safety and the policy ML Kit clause. |
| `privacy.encrypted.records` | Your records database is encrypted on this phone. | Basis data catatan Anda dienkripsi di ponsel ini. | **Do not ship until** OPS-005 exit-criterion-4 evidence exists. Says "records database" because attachments may be plaintext (privacy review row 11b). Feature-flag hidden by default. |
| `privacy.policy.link` | Privacy policy | Kebijakan privasi | **LEGAL** (Play User Data policy: reachable in the app). Used in Settings › About, the R8 sheet and the ML Kit sheet. Opens the external browser: `https://lordtetsu.github.io/splitbill/privacy/`, or `.../privacy/id/` when the app language is Indonesian (live after HUM-011). a11y label appends `a11y.opensInBrowser`. |
| `a11y.opensInBrowser` | {label}, opens in browser | {label}, dibuka di browser | *(new)* Any link that leaves the app |
| `privacy.licenses.link` | Open-source licences | Lisensi open source | |

## 4. Onboarding and preferences (ONB)

| Key | en | id | Context |
|---|---|---|---|
| `onboarding.welcome.title` | Split bills and track spending | Bagi tagihan dan catat pengeluaran | No sign-in step (ST-ONB-01) |
| `onboarding.welcome.body` | No sign-up needed. Start right away. | Tanpa daftar akun. Langsung mulai. | |
| `onboarding.welcome.start` | Get started | Mulai | |
| `onboarding.prefs.title` | Set up your preferences | Atur preferensi Anda | |
| `onboarding.prefs.body` | You can change these later in Settings. | Anda bisa mengubahnya nanti di Pengaturan. | |
| `onboarding.prefs.baseCurrencyMissing` | Choose a base currency to continue | Pilih mata uang dasar untuk melanjutkan | Inline error + announced (ST-ONB-02 AC2) |
| `onboarding.step` | Step {current} of {total} | Langkah {current} dari {total} | Stepper a11y + visible |
| `onboarding.finish` | Start using the app | Mulai pakai aplikasi | |
| `prefs.language` | App language | Bahasa aplikasi | |
| `prefs.language.hint` | Text in menus and screens | Teks di menu dan layar | |
| `prefs.language.device` | Follow phone language | Ikuti bahasa ponsel | *(new rev 7)* First option in the language picker; default (stored as NULL). If the phone language is neither English nor Indonesian, the app shows English. The two languages below it keep their endonyms (not translated). |
| `prefs.formatLocale` | Number and date format | Format angka dan tanggal | Separate from language (LOC-003) |
| `prefs.formatLocale.example` | Example: {number} · {date} | Contoh: {number} · {date} | Live preview, e.g. `12.500,50 · 20/11/2026` |
| `prefs.timezone` | Time zone | Zona waktu | |
| `prefs.timezone.device` | Use phone time zone ({zone}) | Ikuti zona waktu ponsel ({zone}) | Default |
| `prefs.baseCurrency` | Base currency | Mata uang dasar | |
| `prefs.baseCurrency.hint` | Used for your totals. Other currencies are shown separately. | Dipakai untuk total Anda. Mata uang lain ditampilkan terpisah. | R6 |
| `prefs.weekStart` | Week starts on | Minggu dimulai hari | |
| `prefs.theme` | Theme | Tema | **v1.1, not in v1.0 resources** (DEC-T-048: v1.0 follows the system theme). Kept here so v1.1 reuses the keys. |
| `prefs.theme.system` | Same as phone | Ikuti ponsel | v1.1 |
| `prefs.theme.light` | Light | Terang | v1.1 |
| `prefs.theme.dark` | Dark | Gelap | v1.1 |
| `prefs.baseCurrency.changeTitle` | Change base currency to {code}? | Ganti mata uang dasar ke {code}? | ST-ONB-02 AC5 impact dialog |
| `prefs.baseCurrency.changeBody` | Nothing you've recorded will be converted or rewritten. Amounts in currencies other than {code} will show as "Conversion pending" in reports, with a separate total for each currency. | Tidak ada catatan yang dikonversi atau diubah. Nominal dalam mata uang selain {code} akan tampil sebagai "Konversi tertunda" di laporan, dengan total terpisah untuk tiap mata uang. | |
| `prefs.baseCurrency.changeConfirm` | Change to {code} | Ganti ke {code} | |
| `prefs.saved` | Saved | Tersimpan | Snackbar after a preference change |
| `currency.picker.title` | Choose currency | Pilih mata uang | |
| `currency.picker.search` | Search by code or name | Cari kode atau nama | Matches code prefix, name substring, UI language and English (QA A3) |
| `currency.picker.noResults` | No currency matches "{query}" | Tidak ada mata uang yang cocok dengan "{query}" | Empty search |
| `currency.picker.suggested` | Suggested | Disarankan | Device-region currency + recently used |
| `currency.picker.all` | All currencies | Semua mata uang | |
| `a11y.currency.option` | {name}, {code} | {name}, {code} | e.g. "Indonesian rupiah, IDR" |

## 5. Home, transactions, categories, reports (EXP)

| Key | en | id | Context |
|---|---|---|---|
| `nav.home` | Home | Beranda | Tab |
| `nav.transactions` | Transactions | Transaksi | Tab (PRD "Expenses") |
| `nav.splitBill` | Split bill | Split bill | Center FAB tab. "Split bill" is understood in id; HUM-006 may prefer "Bagi tagihan". |
| `nav.settlements` | Settlements | Pelunasan | Tab |
| `nav.settings` | Settings | Pengaturan | Tab |
| `nav.tab.home` | Home | Beranda | *(new rev 6)* Visible tab label and its TalkBack label (COMPONENTS §L2). ≤10 characters. `nav.*` stay as screen titles. |
| `nav.tab.transactions` | History | Transaksi | *(new rev 6)* Short form: "Transactions" ellipsizes on a 360 dp phone at 100%. The screen title stays `nav.transactions`. |
| `nav.tab.splitBill` | Split bill | Split bill | *(new rev 6)* Follows `nav.splitBill` if HUM-006 changes it; must stay ≤10 characters. |
| `nav.tab.settlements` | Settle up | Pelunasan | *(new rev 6)* Short form of "Settlements". |
| `nav.tab.settings` | Settings | Pengaturan | *(new rev 6)* |
| `home.period.thisMonth` | This month | Bulan ini | Period chip |
| `home.net` | Net this month | Bersih bulan ini | Hero label |
| `home.income` | Income | Pemasukan | |
| `home.expense` | Spending | Pengeluaran | |
| `home.otherCurrencies` | {count, plural, one {# other currency} other {# other currencies}} | {count, plural, other {# mata uang lain}} | Opens Reports per-currency section (R6) |
| `home.owedToYou` | Owed to you | Piutang Anda | |
| `home.youOwe` | You owe | Utang Anda | |
| `home.quick.scan` | Scan receipt | Pindai struk | Quick action |
| `home.quick.scan.sub` | Read items from a photo | Baca item dari foto | |
| `home.quick.splitManual` | Split manually | Split manual | |
| `home.quick.splitManual.sub` | Type the items yourself | Ketik item sendiri | |
| `home.quick.add` | Add expense or income | Catat pengeluaran/pemasukan | |
| `home.quick.add.sub` | Just for you | Untuk Anda sendiri | |
| `home.recent` | Recent activity | Aktivitas terbaru | |
| `home.seeAll` | See all | Lihat semua | |
| `home.reports` | View report | Lihat laporan | |
| `home.empty.title` | Nothing here yet | Belum ada catatan | First-run Home |
| `home.empty.body` | Add your first expense, or scan a receipt to split a bill. | Catat pengeluaran pertama, atau pindai struk untuk membagi tagihan. | |
| `txn.type.expense` | Expense | Pengeluaran | |
| `txn.type.income` | Income | Pemasukan | |
| `txn.type.billShare` | Your share of a bill | Bagian Anda dari tagihan | Read-only row linked to a bill, shown in the Transactions list with Me's share (R3; stories ST-EXP-04 AC2, A11 decided). |
| `txn.add.title.expense` | Add expense | Catat pengeluaran | |
| `txn.add.title.income` | Add income | Catat pemasukan | |
| `txn.edit.title` | Edit transaction | Ubah transaksi | |
| `txn.field.amount` | Amount | Nominal | |
| `txn.field.currency` | Currency | Mata uang | |
| `txn.field.date` | Date | Tanggal | |
| `txn.field.category` | Category | Kategori | |
| `txn.field.note` | Note | Keterangan | HUM-006 Q1: avoids clash with "catatan" = your records |
| `txn.amount.preview` | Will be saved as {amount} | Akan disimpan sebagai {amount} | Parse preview under the amount field (LOC spec §6) |
| `txn.error.amountRequired` | Enter an amount | Masukkan nominal | Inline, focus moves here (QA A7) |
| `txn.error.amountPositive` | Amount must be more than 0 | Nominal harus lebih dari 0 | |
| `money.error.tooLarge` | That amount is too large | Nominal terlalu besar | *(renamed from `txn.error.amountTooLarge`)* Shared by **every** MoneyInput: transaction amount, item price and item total (qty × price), item discount, component amount, fixed share, payment, correction, filter bounds. Rejected, never truncated (MONEY_RULES GV-15 and rev 2 C-1: IDR max Rp9.999.999.999.999; stories DoD-5, G-2). Totals across rows (reports, Settlements) are never rejected (C-3). **Not** used for a bill item subtotal or grand total above the max (rev 4: those use `bill.error.totalTooLarge`, R3-2). |
| `txn.error.amountFormat` | Enter a number like {example} | Masukkan angka seperti {example} | Unparseable input, including a leading `+` or `-` (MONEY_RULES A9). `{example}` is a formatted sample in the current locale. |
| `txn.error.tooManyDecimals` | {code} allows {digits, plural, =0 {no decimals} one {# decimal} other {# decimals}} | {code} {digits, plural, =0 {tidak memakai desimal} other {memakai # desimal}} | Rejected, never rounded (QA A7). `{digits}` = the currency's `app_digits` (MONEY_RULES B1: IDR 0, USD 2). Used by every MoneyInput. |
| `txn.error.categoryRequired` | Choose a category | Pilih kategori | |
| `txn.error.dateRequired` | Choose a date | Pilih tanggal | |
| `txn.error.summary` | {count, plural, one {# field needs attention} other {# fields need attention}} | {count, plural, other {# isian perlu diperbaiki}} | Announced on blocked save |
| `txn.saved` | Saved | Tersimpan | Snackbar |
| `txn.delete.title` | Delete this transaction? | Hapus transaksi ini? | |
| `txn.delete.body` | It will be removed from your list and reports. This can't be undone. | Transaksi akan dihapus dari daftar dan laporan. Tindakan ini tidak bisa dibatalkan. | |
| `txn.deleted` | Transaction deleted | Transaksi dihapus | |
| `txn.pendingConversion` | Conversion pending | Konversi tertunda | Badge on non-base rows (R6). Not "PENDING FX". |
| `a11y.txn.pendingConversion` | Not converted to {base}. Counted in its own currency total. | Belum dikonversi ke {base}. Dihitung di total mata uangnya sendiri. | |
| `txn.list.empty.title` | No transactions yet | Belum ada transaksi | |
| `txn.list.empty.body` | Your expenses and income will show here. | Pengeluaran dan pemasukan Anda akan tampil di sini. | |
| `txn.list.noResults.title` | No matches | Tidak ada yang cocok | Filtered empty |
| `txn.list.noResults.body` | Try a different search or clear the filters. | Coba kata kunci lain atau hapus filter. | |
| `txn.search.placeholder` | Search notes and categories | Cari catatan dan kategori | |
| `filter.title` | Filter | Filter | |
| `filter.dateRange` | Date range | Rentang tanggal | Inclusive, on the stored local date (MONEY_RULES B8) |
| `filter.dateRange.hint` | Includes both dates | Termasuk kedua tanggal | |
| `filter.type` | Type | Jenis | |
| `filter.type.all` | All | Semua | |
| `filter.category` | Category | Kategori | |
| `filter.amount` | Amount | Nominal | |
| `filter.amount.currency` | Amounts in | Nominal dalam | Required when an amount bound is set (MONEY_RULES B8). Bound fields stay disabled until a currency is picked. |
| `filter.amount.min` | From | Dari | |
| `filter.amount.max` | To | Sampai | |
| `filter.amount.hint` | Includes both amounts. Only {code} transactions are matched. | Termasuk kedua nominal. Hanya transaksi {code} yang dicocokkan. | |
| `filter.amount.billShareHint` | For split bills, your share is matched. | Untuk tagihan patungan, yang dicocokkan adalah bagian Anda. | *(new)* B8: a bill row is filtered on Me's share. Shown under `filter.amount.hint`. |
| `filter.amount.currencyRequired` | Choose a currency for the amount filter | Pilih mata uang untuk filter nominal | |
| `filter.amount.minMax` | "To" must be the same as or more than "From" | "Sampai" harus sama dengan atau lebih dari "Dari" | No automatic swap |
| `a11y.filter.remove` | Remove filter: {filter} | Hapus filter: {filter} | Active filter chip |
| `filter.active` | {count, plural, one {# filter on} other {# filters on}} | {count, plural, other {# filter aktif}} | |
| `category.title` | Categories | Kategori | |
| `category.add` | Add category | Tambah kategori | |
| `category.rename` | Rename | Ganti nama | |
| `category.archive` | Archive | Arsipkan | |
| `category.unarchive` | Restore | Pulihkan | |
| `category.archived` | Archived | Diarsipkan | Section + badge |
| `category.archive.body` | It won't be offered for new entries. Existing transactions keep it. | Kategori tidak ditawarkan untuk catatan baru. Transaksi lama tetap memakainya. | ST-EXP-02 AC2 |
| `category.error.nameRequired` | Enter a name | Masukkan nama | |
| `category.error.duplicate` | You already have a category with this name | Nama kategori ini sudah ada | |
| `category.default.food` | Food & drink | Makan & minum | *(new rev 7)* Default expense category. Key is permanent (transaction-form.md §Default categories); the label follows the UI language until the user renames it. |
| `category.default.groceries` | Groceries | Kebutuhan dapur | *(new rev 7)* Default expense. id avoids "Belanja", which is `shopping`. |
| `category.default.transport` | Transport | Transportasi | *(new rev 7)* Default expense. |
| `category.default.utilities` | Bills & utilities | Tagihan rutin | *(new rev 7)* Default expense. id says "rutin" so it is not confused with a split bill ("tagihan", glossary). |
| `category.default.shopping` | Shopping | Belanja | *(new rev 7)* Default expense. |
| `category.default.entertainment` | Entertainment | Hiburan | *(new rev 7)* Default expense. |
| `category.default.health` | Health | Kesehatan | *(new rev 7)* Default expense. |
| `category.default.education` | Education | Pendidikan | *(new rev 7)* Default expense. |
| `category.default.other` | Other | Lainnya | *(new rev 7)* Default **expense and income** category (one row per kind, same key and label). Always last in the picker. |
| `category.default.salary` | Salary | Gaji | *(new rev 7)* Default income. |
| `category.default.gift` | Gift | Hadiah | *(new rev 7)* Default income. |
| `category.default.refund` | Refund | Pengembalian dana | *(new rev 7)* Default income. A refund from a shop, not a settlement payment from a friend (R3: payments never count as income). |
| `report.title` | Report | Laporan | |
| `report.period` | Period | Periode | |
| `report.period.prev` | Previous period | Periode sebelumnya | IconButton label; icon mirrors in RTL |
| `report.period.next` | Next period | Periode berikutnya | |
| `report.period.week` | Week | Minggu | *(new rev 7)* Period SegmentedControl option. The selected range is shown as a date caption under the control (date formatter), not in the chip. Week follows `prefs.weekStart`. |
| `report.period.month` | Month | Bulan | *(new rev 7)* Period option. |
| `report.period.custom` | Custom | Atur sendiri | *(new rev 7)* Period option; shows `common.dateFrom` / `common.dateTo` fields. id matches `bill.split.basis.custom`. |
| `report.income` | Income | Pemasukan | |
| `report.expense` | Spending | Pengeluaran | |
| `report.net` | Net | Bersih | |
| `report.byCategory` | By category | Per kategori | |
| `report.byCategory.percent` | {pct}% | {pct}% | *(new rev 7)* Share of spending on a category row. `{pct}` is a whole number formatted by the number formatter in the **format locale** (digits/grouping), rounded half-up; rows may not add up to exactly 100. No space before % in en and id (CLDR). A locale that puts the sign elsewhere changes only this string. |
| `report.byCategory.percentLessThanOne` | <1% | <1% | *(new rev 7)* Used instead of `report.byCategory.percent` when the share is above 0 but rounds to 0. Never show "0%" for a category that has spending. |
| `a11y.report.categoryRow` | {category}, {amount}, {percent} of spending | {category}, {amount}, {percent} dari pengeluaran | *(new rev 7)* One focus stop per category row. `{percent}` = the rendered `report.byCategory.percent` / `percentLessThanOne` string. |
| `report.perCurrency` | Totals in {code} | Total dalam {code} | One section per currency (R6, CUR-007) |
| `report.notCombined` | Different currencies are never added together. | Mata uang berbeda tidak pernah dijumlahkan. | Caption when >1 section |
| `report.shareNote` | Split bills count only your share. | Tagihan patungan hanya dihitung bagian Anda. | R3 |
| `report.receivable` | Owed to you | Piutang Anda | Link to Settlements |
| `report.payable` | You owe | Utang Anda | |
| `report.empty` | No income or spending in this period. | Tidak ada pemasukan atau pengeluaran di periode ini. | |

## 6. Split bill (SPL)

| Key | en | id | Context |
|---|---|---|---|
| `bill.new.title` | New bill | Tagihan baru | |
| `bill.edit.title` | Edit bill | Ubah tagihan | Creates a revision (R5) |
| `bill.step.items` | Items | Item | Stepper |
| `bill.step.people` | People | Peserta | |
| `bill.step.split` | Split | Pembagian | |
| `bill.step.review` | Review | Tinjau | |
| `bill.field.merchant` | Merchant | Merchant | Editable text (R7) |
| `bill.field.branchAddress` | Branch address | Alamat cabang | Prefilled from OCR, editable |
| `bill.field.phone` | Phone | Telepon | |
| `bill.field.date` | Date | Tanggal | |
| `bill.field.currency` | Currency | Mata uang | |
| `bill.field.note` | Note | Keterangan | HUM-006 Q1: avoids clash with "catatan" = your records |
| `bill.currency.changeTitle` | Change currency to {code}? | Ganti mata uang ke {code}? | Shown if amounts are entered (LOC spec §6) |
| `bill.currency.changeBody` | The numbers you typed stay the same but will be read as {code}. Nothing is converted. | Angka yang Anda ketik tetap sama tetapi dibaca sebagai {code}. Tidak ada konversi. | |
| `bill.items.title` | Items | Daftar item | |
| `bill.items.add` | Add item | Tambah item | |
| `bill.items.empty` | No items yet. Add the first item from the bill. | Belum ada item. Tambahkan item pertama dari tagihan. | |
| `bill.item.name` | Item name | Nama item | |
| `bill.item.qty` | Quantity | Jumlah | Whole number 1–999 (MONEY_RULES M7). Weighed items: qty 1 with the line total. |
| `bill.item.error.qty` | Enter a whole number from 1 to {max} | Masukkan bilangan bulat 1 sampai {max} | *(new)* M7, `{max}` = 999 |
| `bill.item.error.nameRequired` | Enter an item name | Masukkan nama item | *(new rev 8)* Item sheet, empty name after trim (HO-0209). Replaces the reuse of `bill.people.error.nameRequired`. |
| `bill.item.unitPrice` | Price each | Harga satuan | |
| `bill.item.total` | Item total | Total item | |
| `bill.item.discount` | Item discount | Diskon item | |
| `bill.item.delete` | Delete item | Hapus item | |
| `bill.item.deleted` | Item deleted | Item dihapus | Snackbar with Undo |
| `bill.item.reorder` | Move {name} up / down | Pindahkan {name} ke atas / bawah | a11y custom actions (drag is not the only way) |
| `a11y.bill.itemRow` | {name}, {qty} at {unitPrice}, total {total} | {name}, {qty} × {unitPrice}, total {total} | COMPONENTS #20 |
| `bill.component.discount` | Bill discount | Diskon tagihan | |
| `bill.component.tax` | Tax | Pajak | |
| `bill.component.service` | Service charge | Biaya layanan | |
| `bill.component.delivery` | Delivery fee | Ongkos kirim | |
| `bill.component.otherFee` | Other fee | Biaya lain | |
| `bill.component.add` | Add tax, discount or fee | Tambah pajak, diskon, atau biaya | |
| `bill.component.inputPercent` | Percent | Persen | Segmented Amount / Percent for tax and service charge (MONEY_RULES B4). Amount is first and is the default; OCR always prefills Amount. |
| `bill.component.inputAmount` | Amount | Nominal | |
| `bill.component.percentHint` | Up to 2 decimals, 0 to 100 | Maksimal 2 desimal, 0 sampai 100 | *(new)* Helper under the % field (B4/B5). A third decimal is rejected with this text as the error. Rev 8: also the error for a person's percent outside 0–100 or with 3+ decimals in the allocation sheet (same rule, B5). |
| `bill.component.amountWins` | The amount printed on the receipt is used. | Nominal yang tercetak di struk yang dipakai. | *(new)* Caption in Amount mode on an OCR draft (B4) |
| `bill.component.basis` | Apply percent to | Persen dihitung dari | Shown in Percent mode only (B4) |
| `bill.component.basis.afterDiscount` | Subtotal after discount | Subtotal setelah diskon | Default (B4) |
| `bill.component.basis.beforeDiscount` | Subtotal before discount | Subtotal sebelum diskon | |
| `bill.component.includeService` | Include service charge in the tax base | Termasuk biaya layanan dalam dasar pajak | *(new)* Switch, tax component in Percent mode only, default off (B4, PB1 receipts) |
| `bill.component.includeService.hint` | Turn on if the receipt charges tax on the subtotal plus service. | Aktifkan jika struk mengenakan pajak atas subtotal ditambah biaya layanan. | *(new)* |
| `bill.component.computed` | = {amount} | = {amount} | Computed amount next to a % input, from the engine (rounded half-up once, B4) |
| `bill.subtotal` | Subtotal | Subtotal | |
| `bill.grandTotal` | Grand total | Total akhir | |
| `bill.error.totalTooLarge` | This bill adds up to more than the app can record. Check the item prices, or split it into smaller bills. | Total tagihan ini melebihi batas yang bisa dicatat aplikasi. Periksa harga item, atau pecah menjadi beberapa tagihan yang lebih kecil. | *(new rev 4)* Engine `BILL_TOO_LARGE` (MONEY_RULES R3-2, GV-15e): item subtotal **or** grand total above the currency's max. One key for both (R3-2). Shown under `bill.grandTotal` on Items and under the grand total on Review (the engine does not say which figure is over); blocks Continue/Confirm. Not `money.error.tooLarge`: the user never typed this figure, so "That amount" has no referent and no next step. |
| `bill.receiptTotal` | Total on receipt | Total di struk | OCR value, editable |
| `bill.reconcile.match` | Items match the receipt total | Item cocok dengan total struk | Success state, with check icon |
| `bill.reconcile.diff` | Difference {amount} | Selisih {amount} | Signed. Blocks Continue. |
| `bill.reconcile.diffBody` | Items add up to {itemsTotal}, but the receipt total is {receiptTotal}. Fix the items or the total, or add an adjustment. | Jumlah item {itemsTotal}, tetapi total struk {receiptTotal}. Perbaiki item atau totalnya, atau tambahkan penyesuaian. | ST-RCP-03 AC3 |
| `bill.adjust.cta` | Add adjustment | Tambah penyesuaian | |
| `bill.adjust.title` | Add an adjustment of {amount}? | Tambah penyesuaian {amount}? | `{amount}` signed (MONEY_RULES B6) |
| `bill.adjust.body` | An "Adjustment" line is added to the bill so the totals match. It shows in the breakdown, the shared summary and exports. | Baris "Penyesuaian" ditambahkan ke tagihan agar totalnya cocok. Baris ini tampil di rincian, ringkasan yang dibagikan, dan ekspor. | |
| `bill.adjust.basis` | Split it by | Bagi berdasarkan | *(new, replaces removed `bill.adjust.assignTo`)* Radio group in the dialog and on the Adjustment row in the Split step (B6) |
| `bill.adjust.proportional` | What each person ordered (recommended) | Pesanan tiap orang (disarankan) | *(new)* Default, preselected (B6: proportional to net item subtotal) |
| `bill.adjust.equal` | Split equally | Bagi rata | |
| `bill.adjust.onePerson` | One person… | Satu orang… | *(new)* Opens a person picker; the chosen name then shows as the value. Rev 8: also the "one person" basis option on a tax/fee/discount row in the Split step (person chips `-person-<j>` follow) |
| `bill.adjust.line` | Adjustment | Penyesuaian | Line label |
| `bill.people.title` | Who's in this bill? | Siapa saja di tagihan ini? | |
| `bill.people.add` | Add person | Tambah orang | |
| `bill.people.namePlaceholder` | Name | Nama | |
| `bill.people.suggestions` | People from earlier bills | Orang dari tagihan sebelumnya | Saved People list (MONEY_RULES B7), max 5 while typing |
| `bill.people.linked` | Same person as in earlier bills | Orang yang sama dengan di tagihan sebelumnya | *(new)* Caption on a participant row auto-linked to exactly one saved person (B7) |
| `bill.people.notSame` | Not the same person | Bukan orang yang sama | *(new)* Chip/text button next to `bill.people.linked`; creates a new person with the same name |
| `a11y.bill.people.notSame` | {name} is not the same person as in earlier bills | {name} bukan orang yang sama dengan di tagihan sebelumnya | *(new)* |
| `person.nameWithIndex` | {name} ({n}) | {name} ({n}) | *(new)* Two different people with the same name: "Budi", "Budi (2)" in pickers, rows and Settlements (B7). `{n}` from the domain, ≥2. |
| `bill.people.error.duplicate` | {name} is already in this bill | {name} sudah ada di tagihan ini | *(new)* Same saved person added twice (B7). Typing the same name for a different person: use `bill.people.notSame`. |
| `bill.people.rename` | Rename | Ganti nama | |
| `bill.people.remove` | Remove | Hapus | |
| `bill.people.removed` | {name} removed. Shares recalculated. | {name} dihapus. Pembagian dihitung ulang. | ST-SPL-01 AC2 |
| `bill.people.error.nameRequired` | Enter a name | Masukkan nama | |
| `bill.people.error.nameTooLong` | Use {max} characters or fewer | Gunakan maksimal {max} karakter | MONEY_RULES A12: 1–40 after trim |
| `bill.people.error.min` | Add at least one other person | Tambahkan minimal satu orang lain | A12: ≥2 incl. Me |
| `bill.people.error.max` | A bill can have up to {max} people | Satu tagihan maksimal {max} orang | A12: 20 |
| `bill.people.removePayerBlocked` | Choose a different payer before removing {name}. | Pilih pembayar lain sebelum menghapus {name}. | QA A13 |
| `bill.payer.title` | Who paid? | Siapa yang membayar? | R2 single payer |
| `bill.payer.hint` | Everyone else owes their share to this person. | Yang lain berutang bagiannya kepada orang ini. | |
| `bill.payer.badge` | Paid | Membayar | Chip on the payer |
| `bill.paidBy` | Paid by {name} | Dibayar oleh {name} | *(new rev 8)* Bill detail summary and the Settlements by-bill caption (HO-0217). Never `bill.payer.title` + name (that is a question). |
| `bill.split.method.equal` | Equal | Rata | Segmented, per item or default |
| `bill.split.method.byItem` | By item | Per item | |
| `bill.split.method.shares` | Shares | Porsi | Multi-share weights |
| `bill.split.method.percent` | Percent | Persen | |
| `bill.split.method.fixed` | Fixed amount | Nominal tetap | |
| `bill.split.method.hybrid` | Mixed | Campuran | Cut-line 3; hide if cut |
| `bill.split.applyAll` | Use for all items | Pakai untuk semua item | |
| `bill.split.sharedBy` | Shared by | Dibagi ke | |
| `bill.split.everyone` | Everyone ({count}) | Semua orang ({count}) | |
| `bill.split.componentBasis` | Split {component} by | Bagi {component} berdasarkan | Tax/discount/fee basis (ST-SPL-03 AC3) |
| `bill.split.basis.equal` | Equal | Rata | |
| `bill.split.basis.proportional` | Each person's items | Proporsional item | |
| `bill.split.basis.byItem` | Specific items | Item tertentu | |
| `bill.split.basis.custom` | Custom | Atur sendiri | |
| `bill.split.percentRemaining` | Remaining {value} % | Sisa {value} % | MONEY_RULES B5: 2 decimals, must sum to exactly 100.00, no auto-fix. `{value}` formatted with 2 decimals in the format locale. Blocks confirm. |
| `bill.split.percentOver` | Over by {value} % | Lebih {value} % | Blocks confirm |
| `bill.split.negativeTotal` | {name}'s total is below zero. Change how the discount or adjustment is split. | Total {name} di bawah nol. Ubah cara membagi diskon atau penyesuaian. | *(new)* MONEY_RULES rev 2 G-3, stories ST-SPL-03 AC6 (trace fixed, HO-0106 G-5). Blocks confirm; links to the discount/adjustment row. A total of 0 is allowed. |
| `bill.split.basisZero` | Choose equal or custom for {component}. Nobody has items to base it on. | Pilih rata atau atur sendiri untuk {component}. Tidak ada item yang bisa dijadikan dasar. | *(new)* Proportional basis sums to 0 (B4). Blocks confirm. |
| `bill.split.fixedRemaining` | {amount} not assigned yet | {amount} belum dibagikan | QA A14 |
| `bill.split.fixedOver` | Assigned {amount} too much | Kelebihan {amount} | Blocks confirm |
| `bill.split.error.shares` | Enter a whole number from 0 to {max} | Masukkan bilangan bulat 0 sampai {max} | *(new rev 8)* Allocation sheet, Shares method: weight per person is a whole number 0–`MAX_SHARE_WEIGHT` (100); empty = 0 (HO-0209). Not `bill.item.error.qty`, which starts at 1. |
| `bill.split.assignRest` | Give the rest to… | Berikan sisanya ke… | Under-allocation action |
| `bill.split.splitRestEqually` | Split the rest equally | Bagi sisanya rata | |
| `bill.split.unallocated` | {component} isn't assigned to anyone | {component} belum dibagikan ke siapa pun | ST-SPL-03 AC4 |
| `bill.split.allAllocated` | Everything is assigned | Semua sudah dibagikan | Success state |
| `bill.split.roundingNote` | Shares are rounded to whole {code} units, so some are slightly higher: {names}. | Bagian tiap orang dibulatkan ke satuan {code}, jadi ada yang sedikit lebih besar: {names}. | **Placeholders changed** (QA F-5): `{names}` = formatted list (§0) of everyone whose signed net `remainderMinor[i]` > 0 (HO-0118; credits < 0 are not listed), in bill position order. One caption per bill, never one name. Engine output only (MONEY_RULES B2/B3). |
| `bill.split.roundingExtra` | +{amount} rounding | +{amount} pembulatan | *(new)* Per-person marker on ExpandablePersonTotal (#24) only when that person's signed net `remainderMinor[i]` > 0 (HO-0118); `{amount}` = that value, formatted. No marker and no string for a credit (< 0) or 0. Icon `info` + text. |
| `a11y.bill.split.roundingExtra` | Includes {amount} extra from rounding | Termasuk tambahan {amount} dari pembulatan | *(new)* |
| `bill.review.title` | Check and confirm | Periksa dan konfirmasi | |
| `bill.review.perPerson` | Each person pays | Bagian tiap orang | |
| `bill.review.row.subtotal` | Items | Item | Breakdown row |
| `bill.review.row.discount` | Discount | Diskon | Shown with explicit minus sign |
| `bill.review.row.tax` | Tax | Pajak | |
| `bill.review.row.fees` | Fees | Biaya | |
| `bill.review.row.total` | Total | Total | |
| `bill.review.sumCheck` | Shares add up to {amount} | Total bagian {amount} | Invariant shown; success with check |
| `bill.review.sumMismatch` | Shares don't add up to the grand total. This is a bug; the bill can't be confirmed. | Total bagian tidak sama dengan total akhir. Ini bug; tagihan tidak bisa dikonfirmasi. | Defensive; should never appear (NFR-006) |
| `bill.review.owesPayer` | owes {payer} | berutang ke {payer} | |
| `bill.review.isPayer` | paid the bill | membayar tagihan | |
| `bill.confirm` | Confirm bill | Konfirmasi tagihan | |
| `bill.confirm.blocked` | Fix the items marked above to confirm | Perbaiki bagian yang ditandai untuk konfirmasi | Disabled CTA helper, announced |
| `bill.review.fixIn` | Fix in {step} | Perbaiki di {step} | Review link back to the blocking step; `{step}` is a `bill.step.*` label |
| `bill.confirmed` | Bill saved | Tagihan tersimpan | Snackbar |
| `bill.revision.title` | Save changes as a new version? | Simpan perubahan sebagai versi baru? | R5 |
| `bill.revision.body` | The previous version is kept in the bill's history. Recorded payments stay as they are. | Versi sebelumnya disimpan di riwayat tagihan. Pembayaran yang tercatat tetap seperti semula. | |
| `bill.revision.changes` | Balance changes | Perubahan utang piutang | Before → after per person (HUM-006 glossary: no "saldo") |
| `bill.revision.noChange` | No change | Tidak berubah | |
| `bill.revision.save` | Save version {n} | Simpan versi {n} | |
| `bill.revision.label` | Version {n} | Versi {n} | |
| `bill.revision.history` | Version history | Riwayat versi | |
| `bill.overpaid.explain` | {name} already paid {paid}, which is {excess} more than their new share. The extra isn't credited automatically. | {name} sudah membayar {paid}, {excess} lebih dari bagian barunya. Kelebihan ini tidak otomatis dikreditkan. | ST-SPL-04 AC3, R4 |
| `bill.detail.attachment` | Receipt | Struk | |
| `bill.detail.attachment.page` | Page {n} | Halaman {n} | |
| `bill.detail.attachment.source.camera` | From camera | Dari kamera | Source type (ST-RCP-04) |
| `bill.detail.attachment.source.image` | From image | Dari gambar | |
| `bill.detail.attachment.source.pdf` | From PDF | Dari PDF | |
| `bill.detail.attachment.source.shared` | Shared from another app | Dibagikan dari aplikasi lain | |
| `bill.delete.cta` | Delete bill | Hapus tagihan | *(new)* Bill detail overflow (ST-SPL-04 AC5). Disabled when the bill has any payment event. |
| `bill.delete.title` | Delete this bill? | Hapus tagihan ini? | ST-SPL-04 AC5 |
| `bill.delete.body` | This removes the bill, all its versions, items, shares and its receipt file from this phone. People stay in your list. This can't be undone. | Ini menghapus tagihan, semua versinya, item, bagian tiap orang, dan file struknya dari ponsel ini. Daftar orang tetap ada. Tindakan ini tidak bisa dibatalkan. | *(new)* Destructive ConfirmDialog |
| `bill.delete.confirm` | Delete bill | Hapus tagihan | *(new)* Destructive action |
| `bill.deleted` | Bill deleted | Tagihan dihapus | *(new)* Snackbar, no Undo (hard delete in one transaction) |
| `bill.delete.blockedPayments` | This bill has recorded payments, which are kept as a record. You can edit the bill instead. | Tagihan ini punya pembayaran tercatat yang tetap disimpan sebagai catatan. Sebagai gantinya, Anda bisa mengubah tagihan ini. | *(new)* Reason under the disabled `bill.delete.cta` (stories wording) |
| `bill.delete.failed` | Couldn't delete the bill. Nothing was changed. Try again. | Tagihan gagal dihapus. Tidak ada yang berubah. Coba lagi. | *(new rev 8)* Inline error on bill detail when the delete transaction fails (`bill-detail-state-save-failed`), with an `error` icon. Not `state.saveFailed.body` ("your entries" has no referent here). |
| `bill.share.cta` | Share summary | Bagikan ringkasan | ST-DAT-02 |
| `bill.share.text.header` | {merchant} · {date} | {merchant} · {date} | Plain-text summary line 1 |
| `bill.share.text.total` | Total: {amount} (paid by {payer}) | Total: {amount} (dibayar {payer}) | |
| `bill.share.text.person` | {name}: {total} · outstanding {outstanding} | {name}: {total} · sisa {outstanding} | One line per person (A29: format locale + code) |
| `bill.share.text.footer` | Recorded with {appName} | Dicatat dengan {appName} | Optional; PM may drop |

## 7. Settlements (SET)

| Key | en | id | Context |
|---|---|---|---|
| `settle.title` | Settlements | Pelunasan | |
| `settle.view.perPerson` | By person | Per orang | Segmented. Groups by person ID, per currency (MONEY_RULES B7); same-name people use `person.nameWithIndex`. |
| `settle.view.perBill` | By bill | Per tagihan | |
| `settle.owedToYou` | Owed to you | Piutang Anda | Totals per currency |
| `settle.youOwe` | You owe | Utang Anda | |
| `settle.owesYou` | owes you {amount} | berutang {amount} kepada Anda | Row text after name |
| `settle.youOweTo` | You owe {name} {amount} | Anda berutang {amount} kepada {name} | |
| `settle.status.unpaid` | Unpaid | Belum dibayar | Badge |
| `settle.status.partial` | Partly paid | Dibayar sebagian | |
| `settle.status.paid` | Paid | Lunas | |
| `settle.status.overpaid` | Overpaid {amount} | Lebih bayar {amount} | |
| `settle.outstanding` | Outstanding | Sisa | |
| `settle.paidSoFar` | Paid so far | Sudah dibayar | |
| `settle.share` | Share | Bagian | |
| `settle.progress` | {percent} paid | {percent} terbayar | SplitSummaryBar value text |
| `settle.empty.title` | No balances yet | Belum ada utang piutang | |
| `settle.empty.body` | When you split a bill, who owes whom shows here. | Setelah Anda membagi tagihan, siapa berutang kepada siapa akan tampil di sini. | |
| `settle.allSettled` | All settled | Semua lunas | Success state |
| `settle.noSuggestions` | Shown per bill and person. Settle-up suggestions are coming later. | Ditampilkan per tagihan dan orang. Saran pelunasan akan hadir nanti. | Optional caption; PM may drop |
| `payment.record.cta` | Record payment | Catat pembayaran | |
| `payment.record.title` | Record a payment | Catat pembayaran | |
| `payment.disclaimer` | This app records payments made outside the app. It does not move or transfer money. | Aplikasi ini mencatat pembayaran yang dilakukan di luar aplikasi. Aplikasi ini tidak memindahkan atau mentransfer uang. | ST-SET-01 AC3. Always visible on the payment sheet. |
| `payment.field.from` | From | Dari | Debtor |
| `payment.field.to` | To | Kepada | Fixed = payer (R2) |
| `payment.field.amount` | Amount | Nominal | |
| `payment.field.currency.fixed` | In {code}, the bill currency | Dalam {code}, mata uang tagihan | Non-editable currency (ST-SET-01 AC3) |
| `payment.field.date` | Date paid | Tanggal bayar | Default today = device local date at entry (MONEY_RULES rev 2 G-7). Picker max = today (A19). |
| `payment.field.note` | Note | Keterangan | HUM-006 Q1: avoids clash with "catatan" = your records |
| `payment.payFull` | Full amount ({amount}) | Lunas ({amount}) | Quick-fill chip |
| `payment.error.amountPositive` | Amount must be more than 0 | Nominal harus lebih dari 0 | |
| `payment.error.selfPayment` | The payer can't record a payment to themselves | Pembayar tidak bisa mencatat pembayaran kepada dirinya sendiri | A19 |
| `payment.error.fromRequired` | Choose who the payment is from | Pilih dari siapa pembayaran ini | *(new rev 8)* No From person chosen, or the chosen person is not on the bill (`NOT_DEBTOR`). Not `payment.error.selfPayment` (HO-0217). |
| `payment.error.futureDate` | The date can't be in the future | Tanggal tidak boleh di masa depan | A19 decided (blocked). Shown if a typed or restored date is after today. |
| `payment.overpay.title` | Record more than what's owed? | Catat lebih dari jumlah utangnya? | ST-SET-01 AC4 |
| `payment.overpay.body` | {name} owes {outstanding}. Recording {amount} marks them as overpaid by {excess}. The extra isn't credited or refunded automatically. | {name} berutang {outstanding}. Jika Anda mencatat {amount}, statusnya menjadi lebih bayar {excess}. Kelebihan ini tidak otomatis dikreditkan atau dikembalikan. | |
| `payment.overpay.confirm` | Record {amount} | Catat {amount} | |
| `payment.recorded` | Payment recorded | Pembayaran tercatat | Snackbar (no Undo: correction is the undo, R4) |
| `payment.history` | Payment history | Riwayat pembayaran | |
| `payment.event.payment` | Payment | Pembayaran | |
| `payment.event.reversal` | Reversal of {amount} | Pembatalan {amount} | |
| `payment.event.reversed` | Reversed | Dibatalkan | Badge on the original event (not color/strikethrough only) |
| `payment.event.correction` | Correction | Koreksi | |
| `payment.correct.cta` | Correct | Koreksi | |
| `payment.correct.title` | Correct this payment | Koreksi pembayaran ini | |
| `payment.correct.body` | The original {amount} stays in the history. A reversal and a new payment are added. | Pembayaran awal {amount} tetap di riwayat. Pembatalan dan pembayaran baru ditambahkan. | ST-SET-02, R4 |
| `payment.correct.toZero` | Set to 0 to cancel the payment | Isi 0 untuk membatalkan pembayaran | A20 |
| `payment.correct.confirm` | Save correction | Simpan koreksi | |
| `payment.corrected` | Payment corrected | Pembayaran dikoreksi | |
| `a11y.payment.fromTo` | {from} to {to} | {from} kepada {to} | *(new rev 8)* Spoken part of a payment-history row instead of the visible "→" (bill detail A11y). |
| `a11y.money.owedToYou` | {name} owes you {amount} | {name} berutang {amount} kepada Anda | |
| `a11y.money.youOwe` | You owe {name} {amount} | Anda berutang {amount} kepada {name} | |
| `a11y.money.income` | Income {amount} | Pemasukan {amount} | |
| `a11y.money.expense` | Spent {amount} | Pengeluaran {amount} | Never "minus" |
| `a11y.money.discount` | Discount of {amount} | Diskon {amount} | QA F-6: never "minus" (§0) |

## 8. Receipt intake and OCR (RCP)

| Key | en | id | Context |
|---|---|---|---|
| `receipt.source.title` | Add a receipt | Tambah struk | |
| `receipt.source.camera` | Take a photo | Ambil foto | |
| `receipt.source.camera.sub` | Opens your camera to photograph the receipt | Membuka kamera untuk memotret struk | Purpose text. v1.0 default path = system camera intent, **no permission prompt** (DEC-T-049, MO-030 confirms) |
| `receipt.camera.galleryNote` | Your camera app may also save a copy of the photo in your gallery. | Aplikasi kamera Anda mungkin juga menyimpan salinan foto di galeri. | *(new)* **LEGAL.** DevOps-Sec verbatim (HO-0082) and Release row 10 hint. Second caption line under `receipt.source.camera.sub`, **only on the system-camera-intent path**. |
| `receipt.camera.unavailable` | No camera app was found on this phone. You can choose an image or enter the bill manually. | Tidak ada aplikasi kamera di ponsel ini. Anda bisa memilih gambar atau mengisi tagihan secara manual. | *(new)* ST-RCP-01 AC1: intent cannot be resolved. InfoBanner in the source sheet; Image and Manual stay enabled. |
| `receipt.source.image` | Choose an image | Pilih gambar | |
| `receipt.source.image.sub` | Pick one photo. The app only sees the image you choose. | Pilih satu foto. Aplikasi hanya melihat gambar yang Anda pilih. | Photo Picker, no storage permission (ST-RCP-01 AC2) |
| `receipt.source.pdf` | Choose a PDF | Pilih PDF | Cut-line 1; hide if cut |
| `receipt.source.manual` | Enter manually | Isi manual | Always available fallback |
| `receipt.source.footnote` | Receipts are read on this phone. | Struk dibaca di ponsel ini. | Links to `privacy.mlkit.note` sheet |
| `permission.camera.title` | Allow camera access? | Izinkan akses kamera? | **Fallback only**: shown only if MO-030 disproves DEC-T-049 and `CAMERA` is required. Not in the v1.0 default path. |
| `permission.camera.body` | The camera is used only to photograph receipts. The app keeps receipt photos on this phone. | Kamera hanya dipakai untuk memotret struk. Aplikasi menyimpan foto struk di ponsel ini. | **LEGAL** (purpose text). Release row 10 rewrite (HO-0075): claims only the app's own copy. DevOps-Sec approved the in-app-capture case; this wording is narrower, so it stays inside that approval. Fallback only. |
| `permission.camera.allow` | Continue | Lanjut | Then the system dialog |
| `permission.camera.denied` | Camera access is off. You can still choose an image or enter the bill manually. | Akses kamera nonaktif. Anda tetap bisa memilih gambar atau mengisi tagihan secara manual. | ST-RCP-01 AC1 |
| `permission.camera.blocked` | Camera access is turned off for this app. To use it, allow Camera in the app's settings. | Akses kamera untuk aplikasi ini dimatikan. Untuk memakainya, izinkan Kamera di pengaturan aplikasi. | Permanently denied (QA A21) + `common.openSettings` |
| `receipt.crop.title` | Adjust photo | Sesuaikan foto | Only if FR-011 survives cut-line 2 |
| `receipt.crop.rotate` | Rotate | Putar | |
| `receipt.retake` | Retake | Ambil ulang | Kept even if crop/rotate is cut (HO-0028) |
| `receipt.usePhoto` | Use this photo | Pakai foto ini | |
| `receipt.pdf.pagesTitle` | Choose the bill pages | Pilih halaman tagihan | ST-RCP-02 AC2 |
| `receipt.pdf.pageN` | Page {n} | Halaman {n} | Checkbox label |
| `receipt.pdf.selected` | {count, plural, one {# page selected} other {# pages selected}} | {count, plural, other {# halaman dipilih}} | |
| `receipt.pdf.selectOne` | Select at least one page | Pilih minimal satu halaman | |
| `receipt.shared.title` | Receipt from another app | Struk dari aplikasi lain | Share-in entry header |
| `receipt.shared.firstOnly` | {count} files were shared. Only the first one is used for this bill. | {count} file dibagikan. Hanya file pertama yang dipakai untuk tagihan ini. | *(new, replaces removed `receipt.shared.multiple`)* ST-RCP-02 AC1 / A24: multi-file is v1.1 (DEC-T-048). InfoBanner (info) under `receipt.shared.title`, not dismissible until the draft is confirmed or discarded. |
| `receipt.error.unsupported` | This file type isn't supported. Use a JPG, PNG or PDF. | Jenis file ini tidak didukung. Gunakan JPG, PNG, atau PDF. | Nothing saved (ST-RCP-01 AC4) |
| `receipt.error.corrupt` | This file can't be opened. It may be damaged or not fully downloaded. | File ini tidak bisa dibuka. Mungkin rusak atau belum terunduh sepenuhnya. | *(text changed rev 4)* `CORRUPT`: corrupt or truncated file, decoder failure (AC5 g) |
| `receipt.error.heicUnsupported` | This phone's Android version can't open HEIC photos. Choose a JPG or PNG image, or take a new photo. | Versi Android di ponsel ini tidak bisa membuka foto HEIC. Pilih gambar JPG atau PNG, atau ambil foto baru. | *(new)* `UNSUPPORTED_HEIC_OS`: HEIC on Android 7–8.1 (API < 28, AC5 d). Never name the API level. |
| `receipt.error.avifUnsupported` | This app can't open AVIF images. Choose a JPG or PNG image instead. | Aplikasi ini tidak bisa membuka gambar AVIF. Pilih gambar JPG atau PNG. | *(new)* `UNSUPPORTED_AVIF` (AC5 e, REVIEW-image-caps I2). No "yet": AVIF is not on a committed train. |
| `receipt.error.sideTooLong` | This image is too long or too wide to read. Crop it, or take a new photo of the receipt. | Gambar ini terlalu panjang atau terlalu lebar untuk dibaca. Pangkas gambarnya, atau ambil foto struk yang baru. | *(new)* `TOO_LARGE_SIDE`: a side above 32,768 px (AC5 c). No number: pixels per side mean nothing to users. |
| `receipt.error.tooManyPixels` | This image is too large to read (max {maxMp} megapixels). Choose a smaller image, or take a new photo. | Gambar ini terlalu besar untuk dibaca (maks. {maxMp} megapiksel). Pilih gambar yang lebih kecil, atau ambil foto baru. | *(new)* `TOO_MANY_PIXELS`: JPEG/HEIC area cap (AC5 a). `{maxMp}` = the cap that rejected the file, whole megapixels (256, or 50 before I1–I11), from the error, never hard-coded. |
| `receipt.error.tooManyPixelsPngWebp` | PNG and WebP images can be up to {maxMp} megapixels, and this one is larger. Save it as a JPG, or choose a smaller image. | Gambar PNG dan WebP maksimal {maxMp} megapiksel, dan gambar ini lebih besar. Simpan sebagai JPG, atau pilih gambar yang lebih kecil. | *(new)* `TOO_MANY_PIXELS_PNG_WEBP`: PNG/WebP area cap (AC5 b). `{maxMp}` = 50. |
| `receipt.error.noSpace` | There isn't enough free space on this phone to open this file. Free up some space, then try again. | Ruang kosong di ponsel ini tidak cukup untuk membuka file ini. Kosongkan sedikit ruang, lalu coba lagi. | *(new)* `NO_SPACE` (I1 free-space check). Not `state.saveFailed.storage`: there are no entries to keep here. |
| `receipt.error.timeout` | This file took too long to read. Try a smaller image, or enter the bill manually. | File ini terlalu lama dibaca. Coba gambar yang lebih kecil, atau isi tagihan secara manual. | *(new)* `TIMEOUT` during intake (I6 15 s decode). OCR timeouts use `receipt.ocr.failed.*` instead (RCP §1.1). |
| `receipt.error.busy` | Another file is still being opened. Wait a moment, then try again. | Masih ada file lain yang sedang dibuka. Tunggu sebentar, lalu coba lagi. | *(new)* `BUSY`. Defensive: source options are disabled while a file is processed, so users should rarely see it. |
| `receipt.error.failed` | This file couldn't be opened. Try again, or enter the bill manually. | File ini tidak bisa dibuka. Coba lagi, atau isi tagihan secara manual. | *(new)* `FAILED` and any unknown code (incl. native `NO_ACTIVITY`, `NOT_FOUND`). Never raw text. |
| `receipt.error.encrypted` | This PDF is password-protected. Remove the password and try again. | PDF ini dilindungi kata sandi. Hapus kata sandinya lalu coba lagi. | `ENCRYPTED` (AC5 f) |
| `receipt.error.tooLarge` | This file is too large (max {maxMb} MB). | File terlalu besar (maks. {maxMb} MB). | `TOO_LARGE`: byte cap only (AC5 a/b/f). `{maxMb}` = the cap that rejected the file in whole MB (64 image, 20 PDF; 20 for every image before I1–I11), from the error. |
| `receipt.error.tooManyPages` | This PDF has too many pages (max {maxPages}). | PDF ini punya terlalu banyak halaman (maks. {maxPages}). | `TOO_MANY_PAGES` (AC5 f). `{maxPages}` = 10, from the error. |
| `receipt.error.nothingSaved` | Nothing was saved. | Tidak ada yang disimpan. | Appended to every intake error |
| `receipt.ocr.reading` | Reading your receipt… | Membaca struk… | Progress, with spinner (allowed under reduced motion) |
| `receipt.ocr.readingPage` | Reading page {n} of {total}… | Membaca halaman {n} dari {total}… | |
| `receipt.ocr.cancel` | Stop and enter manually | Berhenti dan isi manual | |
| `receipt.draft.banner` | This is a draft read from your receipt. Check every line before you continue. Nothing is saved until you confirm the bill. | Ini draf hasil baca struk. Periksa setiap baris sebelum lanjut. Belum ada yang disimpan sampai Anda mengonfirmasi tagihan. | R7, always visible on the OCR draft |
| `receipt.draft.badge` | Draft | Draf | Status chip |
| `receipt.draft.check` | Check this | Periksa | Low-confidence marker (DEC-MER-02 threshold), text + icon |
| `a11y.receipt.draft.check` | Low confidence, please check | Kurang yakin, mohon periksa | |
| `receipt.draft.unreadable` | Couldn't read | Tidak terbaca | Empty field marker |
| `receipt.draft.fromReceipt` | Read from receipt | Dari struk | Provenance caption on merchant/address/phone (R7) |
| `receipt.ocr.failed.title` | Couldn't read this receipt | Struk ini tidak terbaca | AC-003 |
| `receipt.ocr.failed.body` | You can type the items yourself. The photo is kept with the bill. | Anda bisa mengetik item sendiri. Fotonya tetap disimpan bersama tagihan. | |
| `receipt.ocr.failed.manual` | Enter items manually | Isi item manual | |
| `receipt.ocr.failed.retake` | Try another photo | Coba foto lain | |
| `receipt.viewPhoto` | View photo | Lihat foto | |
| `a11y.receipt.photo` | Receipt photo | Foto struk | |
| `attachment.delete.cta` | Delete receipt file | Hapus file struk | ST-RCP-04 AC2 |
| `attachment.delete.title` | Delete only the receipt file? | Hapus file struknya saja? | |
| `attachment.delete.body` | The photo or PDF is removed from this phone. The bill, everyone's shares and recorded payments stay exactly as they are. | Foto atau PDF dihapus dari ponsel ini. Tagihan, bagian tiap orang, dan pembayaran yang tercatat tetap seperti semula. | Privacy UX: attachment vs bill |
| `attachment.delete.confirm` | Delete file | Hapus file | |
| `attachment.deleted` | Receipt file deleted | File struk dihapus | |
| `attachment.none` | No receipt file | Tidak ada file struk | After deletion / manual bill |

## 9. Export, share and delete (DAT)

| Key | en | id | Context |
|---|---|---|---|
| `export.title` | Export data | Ekspor data | |
| `export.format` | Format | Format | |
| `export.format.csv` | CSV (spreadsheet) | CSV (spreadsheet) | |
| `export.format.json` | JSON (full copy) | JSON (salinan lengkap) | |
| `export.range` | Date range | Rentang tanggal | |
| `export.range.all` | All time | Semua waktu | |
| `export.filters` | Filters | Filter | Reuses `filter.*` |
| `export.preview` | {count, plural, one {# record will be exported} other {# records will be exported}} | {count, plural, other {# catatan akan diekspor}} | Count from manifest |
| `export.empty` | Nothing matches these filters, so there's nothing to export. | Tidak ada yang cocok dengan filter ini, jadi tidak ada yang bisa diekspor. | Export CTA disabled |
| `export.timezoneNote` | Dates use the time zone {zone}. | Tanggal memakai zona waktu {zone}. | ST-DAT-01 AC1 |
| `export.warning.title` | This file is not encrypted | File ini tidak dienkripsi | **LEGAL**, HO-0025 / privacy review row 10. Shown on the export screen, before the destination picker. |
| `export.warning.body` | Anyone with access to where you save or send it can read it. It stays there even if you uninstall this app. | Siapa pun yang punya akses ke tempat Anda menyimpan atau mengirimnya bisa membacanya. File tetap ada meski aplikasi ini dihapus. | |
| `export.save` | Save to device | Simpan ke perangkat | System save dialog (SAF) |
| `export.share` | Share | Bagikan | OS share sheet |
| `export.preparing` | Preparing file… | Menyiapkan file… | |
| `export.done` | Export saved | Ekspor tersimpan | Snackbar |
| `export.cancelled` | Export cancelled. Nothing was saved. | Ekspor dibatalkan. Tidak ada yang disimpan. | User backed out of SAF |
| `export.failed` | Couldn't create the export file. Try again, or choose another location. | Gagal membuat file ekspor. Coba lagi, atau pilih lokasi lain. | |
| `dataDelete.cta` | Delete all data | Hapus semua data | Settings, destructive |
| `dataDelete.step1.title` | Delete everything on this phone? | Hapus semua data di ponsel ini? | First confirm (ST-DAT-03) |
| `dataDelete.step1.body` | This deletes all bills, transactions, payments, receipt files and settings in this app. There is no backup, so it can't be undone. Export first if you want a copy. Files you've already exported aren't affected. | Ini menghapus semua tagihan, transaksi, pembayaran, file struk, dan pengaturan di aplikasi ini. Tidak ada cadangan, jadi tindakan ini tidak bisa dibatalkan. Ekspor dulu jika Anda ingin menyimpan salinan. File yang sudah Anda ekspor tidak ikut terhapus. | Release row 13 (HO-0075): matches policy §7. From DbKeyMissing use `dataDelete.step1.bodyNoExport` instead (rev 4). |
| `dataDelete.step1.bodyNoExport` | This deletes all bills, transactions, payments, receipt files and settings in this app. Your records can't be opened, so they can't be exported first. There is no backup, so it can't be undone. Files you've already exported aren't affected. | Ini menghapus semua tagihan, transaksi, pembayaran, file struk, dan pengaturan di aplikasi ini. Catatan Anda tidak bisa dibuka, jadi tidak bisa diekspor dulu. Tidak ada cadangan, jadi tindakan ini tidak bisa dibatalkan. File yang sudah Anda ekspor tidak ikut terhapus. | *(new rev 4)* **LEGAL** (policy §7 wording, Release + DevOps-Sec review). Step 1 body **only when entered from DbKeyMissing** (HO-0134); replaces `dataDelete.step1.body`, whose "Export first" sentence is false there. No Export action. |
| `dataDelete.step1.export` | Export first | Ekspor dulu | |
| `dataDelete.step1.next` | Continue | Lanjut | |
| `dataDelete.step2.title` | Type DELETE to confirm | Ketik HAPUS untuk konfirmasi | Second confirm. Also the visible field label and the caption under the disabled confirm (UX-005 F14, rev 8 context) |
| `dataDelete.step2.word` | DELETE | HAPUS | Compared case-insensitively, trimmed |
| `dataDelete.step2.confirm` | Delete everything | Hapus semuanya | Enabled only when the word matches |
| `dataDelete.deleting` | Deleting… | Menghapus… | Non-cancellable |
| `dataDelete.failed` | Couldn't delete everything. Try again. | Gagal menghapus semuanya. Coba lagi. | |

## 10. Settings and about

| Key | en | id | Context |
|---|---|---|---|
| `settings.title` | Settings | Pengaturan | |
| `settings.section.preferences` | Preferences | Preferensi | |
| `settings.section.data` | Your data | Data Anda | |
| `settings.section.about` | About | Tentang | |
| `settings.storage` | Where your data is stored | Tempat data Anda disimpan | Opens R8 sheet |
| `settings.export` | Export data | Ekspor data | |
| `settings.version` | Version {version} | Versi {version} | |
| `settings.categories` | Categories | Kategori | |
| `settings.mlkit` | Receipt reading | Pembacaan struk | Opens `privacy.mlkit.note` sheet |
| `settings.developer` | Made by LordTetsu | Dibuat oleh LordTetsu | *(new)* Release optional gap. Spelling = Play developer name exactly `LordTetsu` (HUM-018); not translated. Plain text, not a link. Never "Inc.", "PT" or "company" (§0). |

**Settings › About order** (Release row 7, HO-0075): `settings.version`, `settings.mlkit`, `privacy.policy.link` (the privacy policy row reuses that key; Release proposed `settings.privacyPolicy`, but a second key with the same text would drift, so it is not added), `privacy.licenses.link`, `settings.developer`, caption `state.offline.note`.

## 11. Status badges

| Key | en | id | Icon (Material Symbols) |
|---|---|---|---|
| `status.draft` | Draft | Draf | `edit_note` |
| `status.confirmed` | Confirmed | Terkonfirmasi | `check_circle` |
| `status.revised` | Version {n} | Versi {n} | `history` |
| `status.unpaid` | Unpaid | Belum dibayar | `schedule` |
| `status.partial` | Partly paid | Dibayar sebagian | `timelapse` |
| `status.paid` | Paid | Lunas | `check_circle` |
| `status.overpaid` | Overpaid | Lebih bayar | `info` |
| `status.conversionPending` | Conversion pending | Konversi tertunda | `pending` |
| `status.localOnly` | On this phone | Di ponsel ini | `smartphone` |
