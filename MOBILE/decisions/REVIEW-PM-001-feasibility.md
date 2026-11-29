# REVIEW-PM-001 — Mobile feasibility review of the v1.0 release plan

- **Handoff:** HO-0012 (lt-product-manager → lt-mobile-engineer, review, re PM-001)
- **Reviewer:** lt-mobile-engineer · **Date:** 2026-11-20
- **Reviewed:** `DOCS/TEAM/product/RELEASE_PLAN.md` §3 (R1–R9), §4 v1.0 (scope, cut line, exit criteria), §6; `DOCS/TEAM/product/stories/v1.0_stories.md`
- **Verdict:** **Agree, with 1 decision needed before MO-012 starts and 4 conditions.** No library claim blocks v1.0. One plan claim needs correcting: the existing RN ML Kit wrapper is not usable as is (see §3.2), so we use a thin custom module instead, which the plan already allows.

## 1. Blocking / must-decide items

| # | Item | Why | Who | Blocks |
|---|---|---|---|---|
| B1 | **IDR minor-unit exponent.** The stories say "IDR has exponent 0" (`12.500` → 12500 minor units). ISO 4217 lists IDR with **2** minor units (as does CLDR; CLDR only uses 0 for *cash* digits). CUR-001 says "bundled ISO 4217 registry". The two can't both hold. | Exponent is part of every stored amount; changing it after data exists is a migration of financial facts (one-way). | PM via **DEC-CUR-01** (MO recommends: store with the ISO exponent = 2, display with 0 fraction digits for IDR via a per-currency *display* override; or an explicit, documented app override to 0 for IDR. Either is fine; it must be written down.) | Start of MO-012 (not the v1.0 date) |
| B2 | **Play 16 KB page-size requirement.** Apps targeting Android 15+ must ship native libraries aligned for 16 KB pages. op-sqlite (+ its OpenSSL), ML Kit and every other native lib must pass this. | Play rejects non-compliant uploads. | MO in MO-010 / MO-030 spike exit criteria (check with `zipalign -c -P 16` / APK Analyzer) | Spike sign-off only |

Nothing else blocks v1.0.

## 2. Rules R1–R9

| Rule | Verdict | Reason / condition |
|---|---|---|
| R1 "Me" default participant | **Agree** | Required to compute own share (R3). Model "Me" as a participant row with a stable local ID so v1.3 can bind it to the account without remodel. |
| R2 One payer per bill | **Agree** | Keeps obligations a simple star (everyone → payer). Model `payerParticipantId` as a field now; v1.1 multi-payer becomes a separate payer-share table, not a rewrite. |
| R3 No double counting | **Agree, + 1 clarification** | Domain rule is clear. Clarify for reports: a **recorded settlement payment is neither income nor expense** (it only moves the receivable/payable). Without this, "A paid me back 100k" might be booked as income. PM to add one line to R3 / ST-EXP-04. |
| R4 Append-only ledger, reversal, OVERPAID | **Agree** | Cheap to build correctly from day one; much more expensive to retrofit. Reversal must reference the original event ID; balance = sum of non-reversed events (pure function, property-tested). |
| R5 New revision on edit, payments re-applied | **Agree, + 1 edge case** | Need a rule for **removing a participant who already paid** in a new revision. MO proposes: removal is allowed, the participant keeps their payments and shows OVERPAID by the full paid amount (consistent with R4). PM to confirm. |
| R6 Foreign currency = CONVERSION_PENDING, per-currency totals | **Agree** | Correct by construction; reports group by currency code. Only cost is UI for multiple totals. |
| R7 OCR/PDF/share-in output is always a draft | **Agree** | Matches AGENTS.md. Provenance fields (source type, page, OCR confidence) are stored on the draft and on the confirmed bill. |
| R8 Data only on device + export + delete all | **Agree, with condition** | Auto Backup / device-transfer exclusion of the DB, key blob and attachments is mandatory (Keystore key is not backed up → a restored DB is unreadable). Condition: the Data safety target "no data collected" depends on HO-0013 — ML Kit's own disclosure page says bundled ML Kit sends diagnostics/usage data (device info, app package/version, per-installation ID, performance metrics) to Google over HTTPS. OPS-005 must confirm; the R8 copy must not promise "nothing ever leaves the device" unless that is verified. |
| R9 QA matrix ≠ minSdk; minSdk 24 | **Agree** | Checked: op-sqlite Android minSdk 24, ML Kit Text Recognition v2 needs API 23, Photo Picker backport covers API 19–29 via Play services, `react-native-image-picker` / `react-native-pdf-thumbnail` minSdk 24. **No candidate forces minSdk above 24.** (Keystore AES-GCM wrapping works from API 23.) |

## 3. v1.0 scope items (§4)

| Area | Verdict | Notes |
|---|---|---|
| Onboarding & prefs | **Agree** | Plain RN + SQLite prefs table. Locale/timezone detection: Hermes `Intl` covers formatting; device locale list needs a tiny native read or `react-native-localize` (ADR in MO-005). |
| Localization (en + id, RTL-ready) | **Agree** | i18n library choice is an MO-005 ADR. Pseudo-RTL check = `I18nManager.forceRTL` in a debug build. |
| Currency (bundled ISO 4217) | **Agree, subject to B1** | Registry is a generated JSON (ISO list + exponent), versioned in the DB. |
| Expense & income | **Agree** | |
| Receipt intake | **Agree, with corrections** | See §3.2. ML Kit **Latin bundled** covers Indonesian/English receipts. Camera via the system camera intent likely means **no CAMERA permission at all** (see §3.2) — better than the plan. |
| Split bill (all FR-023 methods, tax/discount/fees) | **Agree** | Largest single task (MO-015). Pure domain + property tests first, UI second. |
| Settlement | **Agree** | |
| Export & share | **Agree** | Text share uses RN core `Share` (no dependency). File save via Storage Access Framework. |
| Local security (SQLCipher, Keystore) | **Agree** | op-sqlite `sqlcipher: true` verified in package source (OpenSSL linked). Attachments are **not** covered by SQLCipher; at-rest design for attachment files is OPS-005's call (app-private storage + file-based encryption of the device as baseline). |
| Data lifecycle | **Agree** | |
| NFR (NFR-004 ≤ 45 MB) | **Agree, with condition** | Must use **Latin-only** ML Kit (~4 MB per ABI) — see §3.2. SQLCipher + OpenSSL adds roughly 3–5 MB per ABI (to be measured in MO-010). AAB delivers one ABI per device, so download size stays well under 45 MB. |

### 3.1 Cut line

**Agree** with the order PDF intake → FR-011 preprocessing → hybrid split. Approximate savings: PDF ~2 d, preprocessing ~1.5 d, hybrid split ~1.5 d (≈5 d total). One clarification: ST-RCP-01 asks for crop/rotate/retake, which is FR-011 preprocessing. If FR-011 is cut, PM should state that "retake" stays and crop/rotate go, so QA does not test a cut feature.

### 3.2 Library claims vs RN 0.88.1 New Architecture

Checked 2026-11-20 against the npm registry (`npm view`, published tarballs inspected with `npm pack`) and vendor docs. "Codegen" = package ships a `codegenConfig` (TurboModule/Fabric spec), i.e. native New Architecture support.

| Need | Candidate | Version / last publish | New Arch | Finding | Verdict |
|---|---|---|---|---|---|
| SQLite + SQLCipher | **@op-engineering/op-sqlite** | 19.0.5 / 2026-11-05, MIT | JSI + codegen (`OPSQLiteSpec`) | `"op-sqlite": {"sqlcipher": true}` in package.json switches the build to bundled SQLCipher (SQLite 3.53.4 amalgamation) linked against `io.github.ronickg:openssl:3.6.2-3`. Android minSdk 24. | **Primary candidate** for MO-010. The third-party repackaged OpenSSL Maven artifact needs a supply-chain review by DevOps-Sec. |
| | react-native-quick-sqlite | 8.2.8 | — | **Deprecated** on npm ("no longer maintained. Switch to NitroSQLite"). | Reject |
| | react-native-nitro-sqlite | 10.4.0 / 2026-11-17 | Nitro | No SQLCipher in the package (grep of published tarball). | Reject (no encryption) |
| | expo-sqlite | 58.0.18 | Expo Modules | Has a SQLCipher build option but requires adopting Expo Modules core in a bare RN CLI app. | Fallback only |
| OCR | ML Kit Text Recognition v2, **bundled** `com.google.mlkit:text-recognition:16.0.1` | Google docs | n/a (native SDK) | Bundled ≈ 4 MB per script per ABI; requires API 23+. | **Agree** with ML Kit |
| | @react-native-ml-kit/text-recognition | 2.0.0 / 2025-09-01, MIT | **No codegen** (legacy module, runs only via interop layer) | Its `build.gradle` hard-links **all five** scripts (Latin, Chinese, Devanagari, Japanese, Korean) → ≈ 20 MB per ABI. Last release > 14 months ago. | **Reject**: breaks NFR-004 budget, no New Arch spec |
| | @infinitered/react-native-mlkit-text-recognition | 5.0.1 / 2025-11-25 | Expo Modules | Needs Expo Modules core. | Reject for bare RN |
| | **Thin custom TurboModule** (Kotlin, Latin bundled only) | — | codegen | ~150 LOC: `recognize(uri) → blocks/lines/boxes/confidence`. Same pattern serves iOS (Vision or ML Kit) in v1.2. | **Recommended** (plan already allows thin adapters) |
| PDF → bitmap | Android `PdfRenderer` (platform, API 21+) | platform | n/a | Throws on password-protected PDFs → maps to the "encrypted file" rejection in ST-RCP-01. | **Agree** |
| | react-native-pdf-thumbnail | 2.0.0 / 2026-10-03, MIT | codegen (`PdfThumbnailSpec`) | Uses `PdfRenderer`, minSdk 24. Must confirm it renders at OCR-grade resolution (≥ 2× page size). | Candidate; else ~80 LOC custom |
| Gallery | Android Photo Picker via **react-native-image-picker** | 8.3.0 / 2026-10-13, MIT | codegen (`RNImagePickerSpec`) | Uses `PickVisualMedia` (verified in source), no storage permission. Backport to API < 30 needs the `ModuleDependencies` manifest service (Android docs). | **Agree** |
| Camera | `launchCamera` of the same library (system camera intent) | — | — | If the app does **not** declare `CAMERA` in the manifest, the system camera intent needs no permission. Then v1.0 has **zero dangerous permissions**. ST-RCP-01's permission criterion becomes "no permission prompt". | Recommend; confirm in MO-030 |
| PDF pick / export save | @react-native-documents/picker | 12.1.0 / 2026-11-16, MIT | codegen | SAF open + save, no storage permission. | Candidate |
| Share-in (image/PDF from other apps) | react-native-share-menu / react-native-receive-sharing-intent | last publish 2022 | none | Unmaintained. | Reject → intent-filter + ~60 LOC native module |
| DB key wrap | react-native-keychain | 11.0.0 / 2026-11-06, MIT | codegen | Keystore-backed. Alternative: ~100 LOC custom Keystore AES-GCM wrapper. | Decide in MO-010 |
| Crop/rotate (FR-011) | react-native-image-crop-picker | 0.52.0 / 2026-09-29, MIT | codegen | Includes its own picker; only use its cropper. | Decide in MO-030 (cut-line 2) |

**Conclusion:** SQLCipher ✔ (op-sqlite), ML Kit ✔ (custom thin module, Latin only), PdfRenderer ✔, Photo Picker ✔ — all compatible with RN 0.88 New Architecture and minSdk 24, pending build proof in MO-010/MO-030.

Sources checked: npm registry metadata and tarballs for each package above; https://op-engineering.github.io/op-sqlite/docs/installation ; https://developers.google.com/ml-kit/vision/text-recognition/v2/android ; https://developers.google.com/ml-kit/android-data-disclosure ; https://developer.android.com/training/data-storage/shared/photo-picker ; https://github.com/react-native-image-picker/react-native-image-picker .

## 4. Estimates per v1.0 MO task

Ideal engineer-days (focused days, one senior mobile engineer, no meetings/review latency). Confidence: H ±20 %, M ±35 %, L ±50 %.

| Task | Estimate (d) | Range | Conf. | Main driver |
|---|---|---|---|---|
| MO-003 Architecture ADR | 1.5 | 1–2 | H | Done this cycle |
| MO-010 Encrypted persistence spike | 4 | 3–6 | M | SQLCipher build, Keystore wrap, kill-during-write, migration, 16 KB check |
| MO-030 Receipt/OCR spike | 5 | 4–8 | M | Custom ML Kit module, PdfRenderer quality, Photo Picker backport, share-in, size |
| MO-012 Money & currency | 4 | 3–5 | H | Registry generation, parse/format per locale, largest remainder; needs B1 |
| MO-011 Domain model & repositories | 5 | 4–7 | M | Schema, migrations, revisions, tombstones, repository interfaces |
| MO-004 Design system & navigation | 6 | 5–8 | M | Tokens → theme, 8 fonts, ~15 components, nav skeleton |
| MO-005 i18n/a11y (en+id, pseudo-RTL) | 4 | 3–5 | M | Library ADR, resource extraction, RTL/fontScale checks |
| MO-013 Onboarding & preferences | 3 | 2–4 | H | 5 prefs, disclosure, currency search |
| MO-014 Expense/income + dashboard + reports | 7 | 5–9 | M | CRUD, categories, filter, per-currency reports (R3/R6) |
| MO-015 Bill split | 10 | 8–14 | L | All FR-023 methods, fee allocation bases, revisions (R5), UI on small screens |
| MO-016 Settlement ledger | 5 | 4–7 | M | Events, reversal, OVERPAID, balances |
| MO-040 Domain & persistence verification | 4 | 3–5 | M | With QA-002 property suite |
| MO-031 Receipt review flow | 8 | 6–11 | L | Camera/picker/PDF/share-in → draft → reconcile → bill, attachments |
| MO-017 Export CSV/JSON + text share | 3 | 2–4 | H | SAF save, manifest |
| MO-037 Settings & local data lifecycle | 2 | 1.5–3 | H | Delete-all, backup rules |
| MO-041 Platform & UX verification | 4 | 3–6 | L | Depends on bug volume from matrix |
| MO-042 Privacy/security release review (local) | 2 | 1.5–3 | M | Log/egress inspection fixes |
| MO-043 Store-ready release build | 2 | 1–3 | M | R8/minify, signing with REL/OPS |
| **Total** | **≈ 80** | **≈ 60–110** | | |

Planning guidance for PM: with one mobile engineer, convert ideal days to calendar with a factor of ~1.4 (review, handoff latency, QA bug loops) → 80 × 1.4 ≈ 112 working days ≈ **~22 weeks of mobile work** (range ~17–31 weeks) after today, before the Play closed test (14 days if personal account) and store review. The cut line saves about 5 days. The critical path is MO-010 → MO-011 → MO-014 → MO-015 → MO-016 → MO-040; MO-030/031 can run in parallel only if a second engineer exists.
