# FAQ alignment with v1.0 specs (HO-0046)

| | |
|---|---|
| For | lt-analytics-support (owner of `SUPPORT/FAQ.md`). UX does not edit `SUPPORT/`. |
| From | lt-ux-designer, 2026-11-20, cycle 3 |
| Sources | [settings](screens/settings.md), [export](screens/export.md), [bill-detail](screens/bill-detail.md), [MICROCOPY](MICROCOPY.md) rev 2 |

Menu labels must match the app strings exactly, so a user can follow them on screen. The real paths:

| Destination | en path | id path | Keys |
|---|---|---|---|
| Export | Settings › Your data › Export data | Pengaturan › Data Anda › Ekspor data | `nav.settings` › `settings.section.data` › `settings.export` |
| Delete all data | Settings › Your data › Delete all data | Pengaturan › Data Anda › Hapus semua data | `settings.section.data` › `dataDelete.cta` |
| Storage notice | Settings › Your data › Where your data is stored | Pengaturan › Data Anda › Tempat data Anda disimpan | `settings.storage` (also the "On this phone" chip) |
| ML Kit notice | Settings › About › Receipt reading | Pengaturan › Tentang › Pembacaan struk | `settings.section.about` › `settings.mlkit` |
| Privacy policy | Settings › About › Privacy policy | Pengaturan › Tentang › Kebijakan privasi | `privacy.policy.link` |
| Share a bill | open the bill, tap Share summary | buka tagihan, ketuk Bagikan ringkasan | `bill.share.cta` |

The FAQ uses "→"; the specs use "›". Either is fine if used consistently. The replacements below keep "→".

## Exact replacements in `SUPPORT/FAQ.md`

| # | Line | Find | Replace with | Why |
|---|---|---|---|---|
| 1 | 5 | `Menu paths (Settings → Export, Settings → Delete all data) are assumed; match them to UX-002 screen specs.` | `Menu paths match DESIGN/specs/FAQ-alignment.md (UX, HO-0046).` | Paths are now confirmed |
| 2 | 21 | `Settings → Export. Choose CSV` | `Settings → Your data → Export data. Choose CSV` | Section and row label |
| 3 | 21 | `You can also share a plain-text bill summary from a bill.` | `You can also open a bill and tap Share summary to send a plain-text summary.` | Names the button (`bill.share.cta`) |
| 4 | 43 | `Settings → Delete all data. This removes everything` | `Settings → Your data → Delete all data. You'll confirm twice. This removes everything` | Section label; two-step confirm (ST-DAT-03) |
| 5 | 43 | `Uninstalling the app also deletes it.` | `Uninstalling the app also deletes it. Files you've already exported aren't affected.` | Matches `dataDelete.step1.body` and policy §7 (Release row 13) |
| 6 | 37 | `never added to your main currency.` | `never added to your base currency. They are marked "Conversion pending".` | App term is "Base currency" (`prefs.baseCurrency`), badge `txn.pendingConversion` |
| 7 | 34 | `split equally, by item, by shares, by percentage or by fixed amounts.` | `split them: Equal, By item, Shares, Percent or Fixed amount.` | The five method labels (`bill.split.method.*`) |
| 8 | 15 | `Details are in our privacy policy:` | `Details are in the privacy policy (Settings → About → Privacy policy) and online:` (the placeholder after it stays) | In-app path (HO-0075) |
| 9 | 68 | `Pengaturan → Ekspor. Pilih CSV` | `Pengaturan → Data Anda → Ekspor data. Pilih CSV` | |
| 10 | 68 | `Anda juga bisa membagikan ringkasan tagihan berupa teks dari halaman tagihan.` | `Anda juga bisa membuka tagihan lalu mengetuk Bagikan ringkasan untuk mengirim ringkasan berupa teks.` | |
| 11 | 90 | `Pengaturan → Hapus semua data. Ini menghapus` | `Pengaturan → Data Anda → Hapus semua data. Anda akan diminta konfirmasi dua kali. Ini menghapus` | |
| 12 | 90 | `Menghapus aplikasi juga menghapusnya.` | `Menghapus aplikasi juga menghapusnya. File yang sudah Anda ekspor tidak ikut terhapus.` | |
| 13 | 84 | `tidak pernah dijumlahkan dengan mata uang utama Anda.` | `tidak pernah dijumlahkan dengan mata uang dasar Anda. Nominal itu ditandai "Konversi tertunda".` | `prefs.baseCurrency` = "Mata uang dasar" |
| 14 | 81 | `lalu bagi rata, per item, per bagian, per persentase, atau dengan nominal tetap.` | `lalu pilih cara bagi: Rata, Per item, Porsi, Persen, atau Nominal tetap.` | `bill.split.method.*` |
| 15 | 86–87 | `Hasil scan struk ada yang salah.` / `Scan hanya membuat draf.` | `Hasil pindai struk ada yang salah.` / `Pindai hanya membuat draf.` | App says "Pindai struk" (`home.quick.scan`) |
| 16 | 62 | `Rinciannya ada di kebijakan privasi kami:` | `Rinciannya ada di kebijakan privasi (Pengaturan → Tentang → Kebijakan privasi) dan online:` | |

## Consistency with the security rewrites (HO-0083, not menu paths)

DevOps-Sec §C rewrites three FAQ answers. Two of them must stay in step with the final in-app strings:

- **ML Kit parenthesis (lines 15, 62).** DevOps text: "(such as device and app information, an identifier and error codes)". The in-app `privacy.mlkit.note` now also says the identifier is **for this app installation** (Release row 1, HO-0075). Suggested: en "(such as device and app information, an identifier for this app installation, and error codes)"; id "(seperti info perangkat dan aplikasi, sebuah ID untuk instalasi aplikasi ini, dan kode error)". This is still within DevOps's approved meaning; Analytics confirms with DevOps-Sec when applying HO-0083.
- **Backup answer (lines 18, 65).** Use the DevOps §C rewrite verbatim. It matches the new `onboarding.localOnly.loss`.

## Not changed
"Where is my data stored?", "Does the app send or receive money?" and the languages, price and support answers already match the app copy.
