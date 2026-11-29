# Security/privacy review — Privacy policy v1.0 (REL-002, HO-0073 policy part, HO-0100)

- **Reviewer:** lt-devops-security · **Date:** 2026-11-20 · **Type:** one-way door (public legal text)
- **Reviewed:** `RELEASE/site/privacy/index.html` (en), `RELEASE/site/privacy/id/index.html` (id), `DESIGN/specs/MICROCOPY.md` (`privacy.mlkit.note`, `permission.camera.body`, `dataDelete.*`), `RELEASE/play/DATA_SAFETY.md`, DEC-T-015/021/046/055, `MOBILE/decisions/REVIEW-PM-001-feasibility.md` §3.2, ADR-MO-002 (OCR shortlist).
- **Vendor source re-checked 2026-11-20:** https://developers.google.com/ml-kit/android-data-disclosure (last modified 2025-05-14). It says bundled features collect "Per-installation identifiers that are not intended to uniquely identify a user or physical device"; **thin (Play services) features also collect a device identifier**; data is encrypted in transit using HTTPS; ML Kit does not transfer it to third parties; the purpose is diagnostics and usage analytics.

## Verdict: **PASS** (publish allowed)

There are no blocking findings. Publication may proceed once the pre-publish steps in §3 are done. The conditions in §4 do not block publishing the page. They block uploading the first build to any track: if one of them fails, the policy must change before that build ships.

## 1. Checklist

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Claims match the v1.0 design | Pass | Local-only storage, no account/server/cloud backup (§2). Backup and device transfer off (§2, MO-037). ML Kit egress with identifiers; images and OCR text not sent (§3, DEC-T-021/046). Camera via the camera app's intent, with a note that the camera app may keep a gallery copy (§5). Picker sees only the chosen file (§5). Export not encrypted (§6). Delete one record or file, plus `Settings → Delete all data`, which matches `dataDelete.cta` (§7). No encryption-at-rest claim, only the app sandbox (§8). 13+ (§9). Package `com.lord.expenseTracker` matches `build.gradle`. No Firebase/analytics/ads SDK (DEC-T-015/055). |
| 2 | No forbidden absolute claims | Pass | No "no internet", "nothing leaves the device", "encrypted at rest" or E2EE wording in either file (grep). "The app makes no other network connections" is a design claim; OPS-005 must verify it (§4 C1). |
| 3 | ML Kit clause names identifiers; hosting note covers IPs | Pass | en §3 "identifiers for this installation of the app" and id §3 "pengenal untuk instalasi aplikasi ini". The summary names them too. §11 says GitHub may record the IP address. |
| 4 | Developer identity | Pass | "LordTetsu … individual developer based in Indonesia … not a company", contact tetsulord@gmail.com. No legal name is required or added. |
| 5 | en/id consistency | Pass | Same 13 sections, same claims and same links. The id version links `policies.google.com/privacy?hl=id`, which is fine. Only cosmetic difference: O1. |
| 6 | Safe for static hosting | Pass | No `<script>`, `<form>`, `<iframe>`, `<img>`, inline event handlers, `@import`/`url()` or `http://`. Links go only to developers.google.com, policies.google.com, docs.github.com and `mailto:`. No secrets or tokens. |
| 7 | Matches Data safety | Pass | The policy has the same types (device/app info, IDs, performance), purpose, not shared, HTTPS, and no deletion by the developer, so DATA_SAFETY.md §5 item "policy names ML Kit…" is satisfied. |

## 2. Fixes

None are required. Optional, non-blocking (Release may apply or skip):

- **O1 (id `<title>` vs body name).** `<title>` uses `Split Bill &amp; Catat Pengeluaran` (`app.name` id), while the meta description and body use `Split Bill &amp; Expense Tracker`. Either keep it as is (the body names the Play package, which is the unambiguous identifier) or make the meta description match the title:
  - id, replace `content="Kebijakan privasi aplikasi Android Split Bill &amp; Expense Tracker oleh LordTetsu."` with `content="Kebijakan privasi aplikasi Android Split Bill &amp; Catat Pengeluaran (Split Bill &amp; Expense Tracker) oleh LordTetsu."`
- **O2 (`settings.developer`, HO-0101).** In-app "Made by lordtetsu" should use the same spelling as the policy, `LordTetsu`. This is a UX/Release item and needs no policy change.

## 3. Pre-publish steps (Release, before pushing to `lordtetsu.github.io`)

1. Remove the DRAFT `<p class="draft">` **and the HTML comment above it** in both files. The comment exposes internal process IDs on a public page.
2. Replace every `{{EFFECTIVE_DATE}}` (2 per file) with the same ISO date in both files.
3. Gate check, which must print nothing: `grep -nE '\{\{|DRAFT|DRAF|<script|<form|<iframe' privacy/index.html privacy/id/index.html`
4. Add an empty `.nojekyll` at the site repo root, so Pages serves the files byte-for-byte with no Liquid processing.
5. Push only `privacy/` (plus `.nojekyll`) to the public repo, using the `github-push` skill so its secret scan runs. Copy nothing else from this monorepo.
6. Evidence: both URLs return HTTP 200 (`https://lordtetsu.github.io/privacy/` and `/privacy/id/`). Record this on REL-002.

## 4. Conditions on the app build (verified under OPS-005 / G5; a failure means updating the policy first)

| ID | Policy statement relied on | Must hold | Owner / evidence |
|---|---|---|---|
| C1 | "The app makes no other network connections"; Internet is used only by ML Kit | Traffic capture of a release build shows egress only to ML Kit/Google endpoints, and `usesCleartextTraffic` is false | OPS-005, HO-0076 (QA G5) |
| C2 | "identifiers for this installation" (no device identifier) | OCR uses the **bundled** `com.google.mlkit:text-recognition` (ADR-MO-002), not `play-services-mlkit-text-recognition`. If MO switches to the thin variant, the policy §3, `privacy.mlkit.note` and Data safety must add "a device identifier" before that build ships | MO-030; REL-008 dependency check |
| C3 | "turns off Android backup and device-to-device transfer" | `dataExtractionRules` (API 31+) and `fullBackupContent`/`allowBackup` (API ≤30) exclude every domain | MO-037, merged-manifest dump |
| C4 | Camera via intent; no location/contacts/mic/advertising ID | Merged manifest has no CAMERA or AD_ID (`tools:node="remove"`) and no other dangerous permission | HO-0074, REL-008 `bundletool dump manifest` |
| C5 | Delete one record/receipt file and Delete all data | Both work and leave no files behind | MO-031, MO-037, QA G5 |

## 5. HO-0100: microcopy re-confirmation

- **`privacy.mlkit.note`: approved.** The en and id text equals my HO-0082 rewrite word for word, plus "for this app installation" / "untuk instalasi aplikasi ini". The addition is accurate for the bundled variant (vendor: per-installation identifiers) and matches policy §3. It is still no narrower than Data safety. It depends on C2: under the thin variant it would describe less than what is sent and must add the device identifier.
- **`permission.camera.body` (Release rewrite, fallback only): approved.** "The app keeps receipt photos on this phone" claims only the app's own copy, so it stays true even when an OEM camera app keeps a gallery copy. My earlier "approve for in-app capture only" condition no longer applies because the wording is narrower. With CAMERA removed (C4), the pre-prompt is not shown in v1.0. On the intent path, `receipt.camera.galleryNote` remains required.
- The veto under DEC-T-021 is satisfied.
