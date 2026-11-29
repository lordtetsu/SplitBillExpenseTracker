# Review: LEGAL rows in MICROCOPY.md (HO-0061)

**Reviewer:** lt-release-manager · **Date:** 2026-11-20 · **Reviewed:** `DESIGN/specs/MICROCOPY.md` (v1.0 draft), rows marked **LEGAL** / **LEGAL-adjacent**, plus §0 forbidden claims and every other row that makes a privacy, storage or network claim.
**Checked against:**
- `RELEASE/site/privacy/index.html` and `id/index.html` (REL-006 draft)
- `RELEASE/play/DATA_SAFETY.md` (REL-003 draft)
- `RELEASE/play/PERMISSIONS.md`
- DEC-T-021, REVIEW-PM-001
- Play User Data policy (answer/10144311, checked 2026-11-20): a privacy policy link or text is required "within the app itself"

**Result:** 13 rows checked. 9 are consistent, 3 need a change (1 blocking before freeze), and 1 is a gap to add. No forbidden claim found.

| # | Key | Verdict | Finding | Proposed change (owner: lt-ux-designer) |
|---|---|---|---|---|
| 1 | `privacy.mlkit.note` | **Change (blocking for freeze)** | The note names "usage and diagnostic metrics" but not the **identifier**. Data safety declares *Device or other IDs*, and the policy §3 lists device/app details and an installation identifier. If the in-app disclosure is narrower than the store label and the policy, a reviewer or user sees a mismatch (ML Kit terms: we must inform users) | en: "Receipts are read on this phone. The text-recognition component (Google ML Kit) sends Google usage and diagnostic metrics, device and app details, and an identifier for this app installation. Your receipt images and the text read from them are not sent." · id: "Struk dibaca di ponsel ini. Komponen pengenal teks (Google ML Kit) mengirim metrik penggunaan dan diagnostik, detail perangkat dan aplikasi, serta pengenal untuk instalasi aplikasi ini ke Google. Gambar struk dan teks yang terbaca darinya tidak dikirim." Add a `privacy.policy.link` button to the same sheet |
| 2 | `onboarding.localOnly.title` / `.body` | Consistent | "records" / "bills, receipts and amounts stay on this phone" matches policy §2 and Data safety §2.2. "no account and no cloud backup yet" is true for v1.0 | none |
| 3 | `onboarding.localOnly.loss` | Consistent | Matches policy §2 (backup and device transfer off, MO-037) | none. **Dependency:** stays true only if MO-037 excludes every domain from cloud backup **and** device transfer |
| 4 | `onboarding.localOnly.screenLock` | Consistent | Matches policy §8 ("helps", no absolute claim) | none |
| 5 | `onboarding.localOnly.export` | Consistent | Matches policy §6 | none |
| 6 | `privacy.encrypted.records` | Consistent (gated) | The policy deliberately makes **no** encryption-at-rest claim yet. If OPS-005 evidence arrives and this row ships, Release adds the matching sentence to policy §8 in the same release | none now. Release + UX sync when the flag is turned on |
| 7 | `privacy.policy.link` | Consistent, **placement gap** | Play requires the policy to be reachable in the app. The row exists, but §10 Settings/About has no row that uses it | Add `settings.privacyPolicy` → reuse `privacy.policy.link` in Settings › About (and in the R8 sheet). Target URL: `https://lordtetsu.github.io/splitbill/privacy/` (`/id/` when the app language is Indonesian), once HUM-011 is live |
| 8 | `state.offline.note` | Consistent | "every feature offline" is true (OCR is on-device; ML Kit metrics are sent when online). It is not a "no internet" claim | none |
| 9 | `state.dbKeyMissing.body` | Consistent | Matches policy §2/§8 (data tied to the phone) | none |
| 10 | `permission.camera.body` (only if MO-030 keeps `CAMERA`) | **Change** | "Photos stay on this phone" is true for the app's copy, but some camera apps also keep a copy in the gallery, which may be backed up by a gallery app. The policy §5 says so. It also applies to the camera-intent path, which has no rationale screen | en: "The camera is used only to photograph receipts. The app keeps receipt photos on this phone." · id: "Kamera hanya dipakai untuk memotret struk. Aplikasi menyimpan foto struk di ponsel ini." MO-030 tells UX whether the chosen camera path leaves a gallery copy; if it does on common devices, add a one-line hint under `receipt.source.camera.sub` |
| 11 | `receipt.source.image.sub` | Consistent | Photo Picker / `ACTION_OPEN_DOCUMENT` give access only to the chosen file (PERMISSIONS.md §2) | none |
| 12 | `export.warning.title` / `.body` | Consistent | Matches policy §6 ("not encrypted", survives uninstall) | none |
| 13 | `dataDelete.step1.body` | **Change (minor)** | "This deletes all … in this app" is correct, but users may expect exported files to be deleted too. The policy §7 says they are not | Append: en "Files you've already exported aren't affected." · id "File yang sudah Anda ekspor tidak ikut terhapus." |

## Gap: developer identity in the app — closed (HO-0101, HO-0128)
`settings.developer` = "Made by LordTetsu" / "Dibuat oleh LordTetsu" in Settings › About. The spelling matches the Play developer name **LordTetsu** (HUM-018, DEC-T-076) and the privacy policy §1/§13 exactly. Checked 2026-11-23 in `MOBILE/src/presentation/i18n/en.json` and `id.json` (key `settings.developer`) and MICROCOPY.md. Never write "LordTetsu Inc./PT/company" (MICROCOPY §0, DEC-T-032).

## Cross-check: things the policy says that the app must make true (for QA at G5)
- Android backup and device-to-device transfer are off for all app data (MO-037).
- Settings → Delete all data erases everything, and single record / receipt-file delete exist (MO-017, MO-031).
- No network calls other than ML Kit (OPS-005).
- No `CAMERA`, location, contacts, microphone or `AD_ID` permission in the merged manifest (PERMISSIONS.md).

If any of these changes, the policy and Data safety change in the same release. Otherwise Release blocks G6.

## Re-check after HUM-006 (id rev 5) and HO-0134 (rev 4) — HO-0145, HO-0161

**Reviewer:** lt-release-manager · **Date:** 2026-11-23 · **Checked against:** live policy https://lordtetsu.github.io/splitbill/privacy/ and `/id/` (source `RELEASE/site/privacy/index.html`, `id/index.html`, v1.0 effective 2026-11-20) §2, §7 (and §8 where the row touches it). Text read from `MOBILE/src/presentation/i18n/en.json` / `id.json`, which match `DESIGN/specs/MICROCOPY.md` rev 5.

**Result: all 7 rows APPROVED in en and id. No rewrite. The live policy does not change.**

| Key | Policy clause | en | id | Note |
|---|---|---|---|---|
| `onboarding.localOnly.loss` | §2 last sentence ("uninstall, reset or lose it → gone unless exported") | Approved | Approved | id "terhapus permanen" (uninstall/reset) and "tidak bisa dikembalikan" (lost phone) keep DevOps-Sec's split (HO-0082): a lost phone does not delete the data. Still depends on MO-037 (no backup, no D2D) |
| `onboarding.localOnly.screenLock` | §8 ("Keep your phone's screen lock on") | Approved | Approved | "membantu melindungi": no absolute claim |
| `dataDelete.step1.body` | §7 bullets 1–2 | Approved | Approved | Lists what is deleted and that exported files stay ("File yang sudah Anda ekspor tidak ikut terhapus" = policy id §7 "tidak menghapus file yang sudah Anda ekspor") |
| `dataDelete.step1.bodyNoExport` | §7 bullets 1–2; §2 | Approved | Approved | Correctly drops "Export first", which is impossible when the key is gone. Same deleted-items list and exported-files sentence as `.body` |
| `state.dbKeyMissing.reset` "Reset app data" / "Reset data aplikasi" | §7 bullet 1 | Approved | Approved | It leads to the same two-step `dataDelete` confirm flow, so it is a second entry point to "erase everything the app has stored". The policy names Settings → Delete all data as one way to do this; it does not claim it is the only way, so no policy change. "Reset" is a common loanword in id UI and matches `onboarding.localOnly.loss` ("di-reset") |
| `state.dbKeyMissing.retryBody` | §2 | Approved | Approved | "Nothing has been deleted" / "Tidak ada yang dihapus" is true at stage 1 (no wipe before the reset flow, HO-0134) |
| `state.dbKeyMissing.noExport` | §6, §7 | Approved | Approved | True: export reads the DB, which can't be opened |

**Condition for QA (PRV cases at G5):** the reset path must wipe the same scope as Settings → Delete all data (DB, receipt files, settings, Keystore alias). If the two paths ever diverge, the `.bodyNoExport` list becomes inaccurate and this approval lapses.
