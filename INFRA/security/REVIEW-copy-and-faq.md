# Security/privacy review: LEGAL microcopy, event taxonomy §1, FAQ

- **Handoffs:** HO-0060 (lt-ux-designer, UX-006) and HO-0045 (lt-analytics-support, AN-001)
- **Reviewer:** lt-devops-security · **Date:** 2026-11-20
- **Standard:** DEC-T-021 veto (no "no data collected" and no "nothing leaves the device" while ML Kit ships), `INFRA/security/REVIEW-PM-001-privacy.md` rows 1, 2, 6, 8, 10, 11, 13, and the MICROCOPY "Forbidden claims" rule.
- **Reviewed:** `DESIGN/specs/MICROCOPY.md` (§2 `state.dbKeyMissing.*`, §3, `permission.camera.body`, `export.warning.*`), `ANALYTICS/EVENT_TAXONOMY.md` §1, `SUPPORT/FAQ.md` (en/id).
- **Result:** nothing violates the veto. **The veto is cleared for these rows.** Four rows are **accuracy rewrites** (required before freeze, given verbatim below), one row is conditional, and the rest are approved as written. Indonesian wording is still subject to native review (HUM-006).

## A. MICROCOPY LEGAL rows (HO-0060)

| Key | Verdict | Reason |
|---|---|---|
| `onboarding.localOnly.title` | **Approve** | Says "records", not "data". Matches REVIEW-PM-001 row 6. |
| `onboarding.localOnly.body` | **Approve, with a condition** | "no cloud backup" is true only if MO-037 ships `dataExtractionRules` that exclude every domain (REVIEW row 8). Without them, Android Auto Backup or D2D transfer could copy files. OPS-005 verifies this before freeze. |
| `onboarding.localOnly.loss` | **Rewrite** | Losing the phone does not *delete* the records. They stay on the lost device, encrypted. The sentence is a factual inaccuracy about where the data is. |
| `onboarding.localOnly.screenLock` | **Approve** | "helps" is not absolute. |
| `onboarding.localOnly.export` | **Approve** | |
| `privacy.localOnly.chip`, `a11y.privacy.localOnly.chip`, `privacy.localOnly.sheetTitle` | **Approve** | |
| `privacy.mlkit.note` | **Rewrite** | Accurate, but it leaves out identifiers. The vendor disclosure (REVIEW S1) lists device and other identifiers, and Data safety will declare "Device or other IDs" (DEC-T-021). In-app copy must not describe less than the Data safety form. |
| `privacy.encrypted.records` | **Approve, gated** | Wording is right ("records database", REVIEW row 11b, 13). Keep it hidden behind the flag until OPS-005 exit-criterion-4 evidence exists (DB cannot be opened without the Keystore key). If MO-010 encrypts attachments too, a broader line needs a new review. |
| `permission.camera.body` | **Approve for in-app capture only** | "Photos stay on this phone" is true when the app captures with the CAMERA permission and stores in `filesDir`. If MO-030 uses the **system camera intent**, some OEM camera apps also save a copy to the gallery, which Google Photos may back up (HO-0053 asks MO to confirm). In that case this row is not shown (it is only the pre-prompt), and the new key below is required. |
| `export.warning.title`, `export.warning.body` | **Approve** | Matches REVIEW row 10 and covers uninstall survival. |
| `state.dbKeyMissing.title` | **Approve** | |
| `state.dbKeyMissing.body` | **Rewrite** | "locked to the phone that created them" is false when the key is lost on the **same** phone (Keystore reset, OS update, security change), and that screen literally says "on this phone". |
| `state.offline.note`, `receipt.source.footnote` (not marked LEGAL, checked as adjacent) | **Approve** | Neither says the app doesn't use the internet. The footnote links to the ML Kit note. |

### Exact rewrites

| Key | en | id |
|---|---|---|
| `onboarding.localOnly.loss` | If you uninstall the app or reset your phone, your records are deleted for good. If you lose your phone, you can't get them back. Export a copy to keep one. | Jika aplikasi dihapus atau ponsel di-reset, catatan Anda terhapus permanen. Jika ponsel hilang, catatan tidak bisa dikembalikan. Ekspor salinan untuk menyimpannya. |
| `privacy.mlkit.note` | Receipts are read on this phone. The text-recognition component (Google ML Kit) sends usage and diagnostic metrics to Google, such as device and app information and an identifier. Your receipt images and the text read from them are not sent. | Struk dibaca di ponsel ini. Komponen pengenal teks (Google ML Kit) mengirim metrik penggunaan dan diagnostik ke Google, seperti info perangkat dan aplikasi serta sebuah ID. Gambar struk dan teks yang terbaca darinya tidak dikirim. |
| `state.dbKeyMissing.body` | This can happen after moving to a new phone, restoring a backup, or a security change on this phone. The key that unlocks your records is no longer available, so they can't be recovered here. You can start fresh. | Ini bisa terjadi setelah pindah ke ponsel baru, memulihkan cadangan, atau ada perubahan keamanan di ponsel ini. Kunci untuk membuka catatan Anda sudah tidak tersedia, jadi catatan tidak bisa dipulihkan di sini. Anda bisa memulai dari awal. |
| **new** `receipt.camera.galleryNote` (only on the system-camera-intent path) | Your camera app may also save a copy of the photo in your gallery. | Aplikasi kamera Anda mungkin juga menyimpan salinan foto di galeri. |

## B. EVENT_TAXONOMY §1 (HO-0045, part 1)

**Verdict: Approve the rules, with three additions** before any analytics SDK ADR (v1.3+). The consent default (off, nothing queued), the random install ID that resets, the enum/bucket-only properties and the forbidden-field list are correct. Rule 5 (every new event needs a DevOps-Sec review) stays.

Add these rules to §1:

1. **No dates or times from user records.** Never send a transaction, bill or payment date, even bucketed. The event send time is enough. Combined with an install ID, record dates reveal spending patterns.
2. **Crash and error payloads.** Exception messages and stack-trace strings count as free text (rule 6). Any crash SDK must scrub messages and breadcrumbs, or send only error codes. This matches THREAT_MODEL T7.
3. **SDK configuration is part of the rules.** Whatever SDK is chosen must (a) start with collection disabled at the manifest/config level, not only in JS, (b) have advertising-ID collection and automatic screen/lifecycle events turned off, (c) not let the vendor's own instance ID be joined to any sync or account ID, and (d) either store no IP (or truncate it) or have its IP handling disclosed in Data safety. Turning analytics off should also call the vendor's delete/reset API where one exists. Release answers the Data safety "deletion request" question accordingly.

The `is_foreign_currency` boolean and the currency **count** are fine. They are not currency codes.

## C. FAQ (HO-0045, part 2)

**Verdict: approve after three rewrites.** No forbidden claim (no internet, no data collected, nothing leaves the phone, E2EE, bank-grade, encrypted). The ML Kit answer, the unencrypted-export warning and the "does not transfer money" answer are correct and match DEC-T-021.

| Q | Issue | en rewrite | id rewrite |
|---|---|---|---|
| "Does the app use the internet…" | Lists metrics but leaves out identifiers (same issue as `privacy.mlkit.note`) | Replace the parenthesis with: "(such as device and app information, an identifier and error codes)" | Ganti tanda kurung dengan: "(seperti info perangkat dan aplikasi, sebuah ID, dan kode error)" |
| "Is there a backup?…" | "losing it deletes your records" is inaccurate (same as `onboarding.localOnly.loss`) | "Not yet. In this version, uninstalling the app, clearing its data or resetting the phone deletes your records, and if you lose your phone you can't get them back. Backup is planned for a later update. Until then, export your data regularly (see below)." | "Belum ada. Di versi ini, menghapus aplikasi, menghapus data aplikasi, atau me-reset ponsel akan menghapus catatan Anda, dan jika ponsel hilang catatan tidak bisa dikembalikan. Backup direncanakan di pembaruan berikutnya. Sementara itu, ekspor data Anda secara rutin (lihat di bawah)." |
| "Who can see my data…" | "it is what protects the app's data" is absolute. The approved copy says "helps" (`onboarding.localOnly.screenLock`). | "Anyone who can unlock your phone can open the app. Use a screen lock on your phone; it helps protect the app's data if your phone is lost." | "Siapa pun yang bisa membuka kunci ponsel Anda bisa membuka aplikasi ini. Pasang kunci layar di ponsel; itu membantu melindungi data aplikasi bila ponsel hilang." |

Not a security issue, flagged for PM/Release: "Backup is planned for a later update" and "import and backup are planned" are roadmap promises in public copy. Keep them only if PM accepts that commitment.

## Follow-up

- UX applies the MICROCOPY rewrites (HO-0060 closes when they are applied). Analytics applies the FAQ and taxonomy changes (HO-0045 closes then). No second review is needed if the text is used verbatim.
- Release (HO-0061, REL-002) keeps the privacy policy's ML Kit clause at least as complete as `privacy.mlkit.note` (identifiers included).
