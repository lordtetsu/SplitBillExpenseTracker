# Threat model — v1.0 "Local Ledger" (Android, guest, offline)

- **Task:** OPS-002 (co-author slot for BE-003 in §7) · **Owner:** lt-devops-security · **Date:** 2026-11-20 · **Status:** Draft for G1. It will be re-verified by OPS-005 against a release build.
- **Scope:** the v1.0 Android app as defined in `DOCS/TEAM/product/RELEASE_PLAN.md` (§3 R1–R9, §4 v1.0, §6). It has no account, no backend and no sync. Cloud scope is in §7.
- **Related:** `INFRA/security/REVIEW-PM-001-privacy.md` (sources S1–S6, ML Kit egress, backup rules).
- **Task IDs** follow `DOCS/TEAM/TASK_BOARD.md`. OPS-004 is the release pipeline and OPS-005 is the privacy and egress review. RELEASE_PLAN §9 has these two swapped.

## 1. Assets and field classification

| Class | Data | Where it lives | Protection target |
|---|---|---|---|
| **C1 Financial / personal** | Amounts, currencies, bills, items, split results, ledger events, participant display names, notes, categories, merchant name, branch address and phone (R7), dates | SQLCipher DB in app-private `databases/` | Confidential at rest (encrypted DB), integrity (append-only ledger, revisions), never in logs, diagnostics, backups or notifications |
| **C1 Receipt content** | Camera images, picked images, PDFs, shared-in files, OCR text, EXIF (may include GPS) | Attachments in app-private `files/` (encryption decided in the MO-010 ADR). OCR text in the DB. Temporary decodes in `cacheDir` | Same as above. EXIF stripped. Temporary files deleted after use |
| **C0 Key material** | DB key (raw or wrapped), attachment key if any | Android Keystore (non-exportable; hardware-backed where available). Only a wrapped blob is in app storage | Never leaves the Keystore in the clear. Never logged. Excluded from backup and D2D |
| **C2 Preferences** | Language, format locale, timezone, base currency, week start, onboarding flags | DB or plain preferences | Low sensitivity, but still excluded from backup (a partial restore would break the missing-key handling) |
| **C1-out Exports** | CSV, JSON (with manifest), plain-text bill summary | Wherever the user saves or shares them through SAF or the share sheet. Temporary copies in `cacheDir` behind a FileProvider | **Outside our boundary**: plaintext. The user is warned. Temporary files are deleted |
| **D Diagnostics** | ML Kit metrics (device and app info, identifiers, performance, error codes); Android vitals (OS-level, opt-in) | Sent to Google | No C1 data inside. Disclosed in Data safety and the privacy policy |

## 2. Data flow

```mermaid
flowchart LR
  subgraph Device["Android device (trust boundary: app sandbox)"]
    subgraph App["App process (RN + Hermes, release, not debuggable)"]
      UI[Screens / forms]
      Intake[Receipt intake: validate type, size, pages]
      OCR[ML Kit text recognition, bundled model]
      Domain[Money / split / ledger domain]
      Export[Export: CSV, JSON, text summary]
    end
    KS[(Android Keystore: non-exportable key)]
    DB[(SQLCipher DB: C1)]
    Files[(files/: attachments C1)]
    Cache[(cacheDir: temp decodes, export staging)]
  end
  Cam[Camera] -->|CAMERA permission, point of use| Intake
  Picker[Photo Picker / SAF] -->|content:// URI| Intake
  Share[Other apps: ACTION_SEND / VIEW] -->|untrusted content:// URI| Intake
  Intake --> Cache --> OCR -->|draft text, R7| UI
  Intake --> Files
  UI --> Domain --> DB
  KS -. unwraps key .-> DB
  KS -. unwraps key .-> Files
  Domain --> Export --> Cache -->|FileProvider grant / SAF| Out[User-chosen location or receiving app: plaintext, outside boundary]
  OCR -. metrics only, HTTPS .-> Google[(Google: ML Kit diagnostics)]
  OS[Android OS] -. opt-in vitals .-> Play[(Play Console vitals)]
  Backup[Auto Backup / D2D / adb backup] -. must be blocked .-x DB
```

Trust boundaries:
1. **App sandbox vs other apps.** Share-in intents, picker URIs and the clipboard all cross it.
2. **Device vs network.** Only ML Kit metrics may cross it (REVIEW-PM-001 row 1).
3. **Device vs backup or transfer channels.** These must be closed (§3 T3).
4. **Device vs export destination.** The user chooses to cross it, and is warned.

## 3. Threats (STRIDE) and mitigations

Severity is likelihood × impact for a guest-only local app: **H** must be fixed before v1.0, **M** must be fixed or explicitly accepted by PM with DevOps-Sec agreement, **L** is accepted with monitoring.

| ID | Threat | STRIDE | Sev | Mitigation (requirement) | Task |
|---|---|---|---|---|---|
| **T1** | **Lost or stolen device, locked.** An attacker extracts storage. | I | M | SQLCipher DB with the key in the Keystore (never stored in plaintext in prefs or JS). Android file-based encryption covers the locked state. Attachments are encrypted (preferred) or the claim is limited (REVIEW row 11). | MO-010, MO-031 |
| T1b | **Lost or stolen device, unlocked, or a shoulder-surfer.** Full access to the app. | I | M | Residual risk for v1.0 (no app lock in scope). R8 copy says the phone lock protects the data. App lock (biometric or device credential) is proposed for v1.1. **PM to accept.** | PM decision, UX-003 |
| **T2** | **Rooted or compromised device.** Root can read memory and app files and can hook the Keystore usage. | I, T, E | L (accepted) | No defence is fully effective without a server. Root detection is not used (easy to bypass, causes false positives). The key is non-exportable, so offline copying of the DB alone is useless. The DB key is held in memory only while the DB is open. No C1 data in logs. Residual risk documented. | MO-010 |
| **T3** | **Backup extraction** through `adb backup`, Google Auto Backup, D2D transfer, or (Android 16 QPR2+) cross-platform transfer. | I | M | Keep `allowBackup="false"` (already in the manifest). Add `dataExtractionRules` that exclude **all domains** in `<cloud-backup>` and `<device-transfer>`. Release `debuggable=false`. Handle "DB present, key missing" with a reset prompt and no crash. Cross-platform transfer stays off because we declare no `<cross-platform-transfer>` params (OPS-005 confirms). | MO-037, OPS-004, OPS-005 |
| **T4** | **Malicious receipt file.** Crafted image or PDF causes a crash or OOM (decompression bomb, huge page count), a parser exploit, or a disguised type (e.g. HTML or ZIP renamed .jpg). | D, E, T | M | Sniff the type from magic bytes, not the extension or the declared MIME type. Allow only JPEG, PNG, WebP, HEIC and PDF. Hard caps: file size (e.g. 20 MB), PDF pages (e.g. 10), decoded pixels (downsample with bounds-only decode first). Render PDFs only with the system `PdfRenderer` (no WebView, no JS). Run decoding off the UI thread and catch every error. Keep the original and show "could not read" (MOBILE/AGENTS.md). Fuzz test: QA corpus with truncated or bomb files. | MO-030, MO-031, QA-004 |
| T4b | **OCR or text injection.** Receipt text contains formula, markup or control characters that later reach an export or the UI. | T | M | OCR output is plain-text data only, length-capped, and never interpreted. **CSV export neutralises formula injection**: prefix `'` when a cell starts with `=`, `+`, `-`, `@`, tab or CR. JSON is properly escaped. | MO-031, MO-017 |
| **T5** | **Share-intent injection.** A hostile app sends `ACTION_SEND` or `ACTION_VIEW` with a `file://` URI pointing at our own private files (file theft through an attachment copy and re-export), a path-traversal display name (`../../databases/x`), a huge stream, or extras that drive navigation. | T, I, E | **H** (design requirement) | Accept **`content://` only** and reject `file://` and any other scheme. Ignore the provider's display name for storage and generate a UUID filename inside `files/`. Apply the same validation as T4 (type, size). Copy, then drop the URI. Never take a persistable permission. Route only to the intake draft screen, never to arbitrary JS routes. Declare no deep links in v1.0. Prefer a dedicated non-`singleTask` intake activity, or validate in `onNewIntent`. | MO-030, MO-031 |
| **T6** | **Screenshots and the recents thumbnail** show balances and names in the task switcher, or get captured by screen-recording or accessibility malware. | I | L–M | On API 33+, `setRecentsScreenshotEnabled(false)` hides the task-switcher snapshot. A global `FLAG_SECURE` is **not** used: users need to screenshot bills to share them, and sharing is a product feature. It can be offered as an optional setting in v1.1. No sensitive data in notifications (none exist in v1.0). **PM/UX to confirm** this trade-off. | MO-037, UX-003 |
| **T7** | **Logs and crash data** carry C1 data to logcat, bug reports or Play vitals stack traces. | I | M | Release JS removes `console.*` or uses a redacting logger. Never put amounts, names, OCR text or file paths in exception messages. LogBox is dev-only. No crash or analytics SDK in v1.0 (OPS-005 checks the dependency tree). ML Kit metrics carry no content (REVIEW S2). | MO-010, MO-042, OPS-005 |
| **T8** | **Export files left in shared storage.** Plaintext CSV/JSON in Downloads or Drive survives uninstall and is readable by other apps or people. | I | M | Export only through SAF (`ACTION_CREATE_DOCUMENT`) or the share sheet. Never write silently to Downloads or MediaStore. Stage temporary files in `cacheDir/export/` with a FileProvider and a one-shot read grant, and delete them after the share returns and again on next launch. Warning copy (REVIEW row 10). Attachments are not included in v1.0 exports unless explicitly chosen. | MO-017, UX-003 |
| **T9** | **Clipboard.** Copied summaries or amounts are readable by the IME or a foreground app, and are kept in clipboard history or cloud-synced clipboards. | I | L | Copy only on an explicit user action. Never auto-copy. Mark sensitive clips with `ClipDescription.EXTRA_IS_SENSITIVE` (API 33+) so the preview is hidden. v1.0 has no account numbers or secrets to copy. | MO-017 |
| T10 | **Undisclosed or extra egress.** An SDK sends more than disclosed, or a debug or cleartext config ships. | I, R | **H** if found | Network inspection of the release build. Release has `usesCleartextTraffic=false` and no dev-server config. Dependency-tree review. The Data safety form matches the evidence. | OPS-005, OPS-004, REL-003 |
| T11 | **Supply chain.** A malicious or vulnerable npm, Gradle or Actions dependency, or a leaked signing key. | T, E | M | Dependabot (OPS-001). `npm ci` with lockfile. gitleaks in CI. Action versions pinned. Upload key only in GitHub secrets. App signing key held by Play App Signing. Release workflow restricted to tags and a protected environment. | OPS-001, OPS-004 |
| T12 | **Repackaged or tampered APK** distributed outside Play. | S, T | L (accepted) | Play App Signing. No server to protect in v1.0. The Play Integrity API is out of scope until the backend (v1.3). | OPS-004 |
| T13 | **Ledger tampering or repudiation by the user.** Edits silently change history. | T, R | M (correctness) | Append-only ledger events, reversal plus new event, revisions with snapshots (R4, R5). Property tests (NFR-006). | MO-016, MO-040, QA-002 |

## 4. Mitigation → task map

| Task | Security requirements it owns |
|---|---|
| **MO-010** | SQLCipher plus Keystore-wrapped key. Key never in JS or prefs in the clear. Decide attachment encryption (a: AEAD with Tink and a Keystore key, recommended; b: plaintext with a limited claim). Redacting logger. "DB present, key missing" handling. Evidence that the DB file cannot be opened without the key (exit criterion 4). |
| **MO-030** | Bundled ML Kit only. Spike checks magic-byte sniffing, size, page and pixel caps, PdfRenderer only, Photo Picker without permission, share-in accepting `content://` only. |
| **MO-031** | T4, T4b, T5 in production code. UUID filenames. EXIF strip. Temp-file cleanup. Attachment-only delete removes the file. |
| **MO-017** | CSV formula neutralising, JSON escaping, SAF or share only, cacheDir staging with cleanup, one-shot FileProvider grants, export warning, sensitive clipboard flag. |
| **MO-037** | `dataExtractionRules` excluding all domains (cloud and D2D), keeping `allowBackup="false"`, delete-all-data wipes the DB, files, cache and Keystore aliases, `setRecentsScreenshotEnabled(false)`, privacy and about links. |
| **OPS-005** | Verification: network capture, dependency-tree check (no crash or analytics SDK), `bmgr` and D2D tests, the DB cannot be opened without the key, logcat scan for C1 data during a scripted run, Data safety answers handed to REL-003. |
| OPS-004 | Release `debuggable=false`, `usesCleartextTraffic=false`, R8/minify on, signing secrets only in CI, tag-only release job. |
| OPS-001 | gitleaks, Dependabot, lockfile installs, least-privilege workflow token. |

## 5. Accepted residual risks (PM sign-off needed before G5)

- T1b: no app lock in v1.0.
- T2: rooted devices.
- T6: screenshots allowed in-app.
- T12: sideloaded repackaged APKs.
- No backup at all, so device loss means data loss (R8, which is a product choice).

## 6. Verification checklist (OPS-005 evidence, release build)

1. Copy `databases/*.db` off the device (debuggable test build or rooted emulator). `sqlite3` fails, and SQLCipher fails without the key.
2. `adb backup` is refused or empty. `adb shell bmgr backupnow <pkg>` reports no data or is disabled. A D2D transfer to a second device carries no app data.
3. Proxy capture over 30 minutes of scripted use (OCR, export, idle). Only Google ML Kit or telemetry hosts appear, and the payload contains no C1 data.
4. `adb logcat` during the scripted run contains none of the test amounts, names or receipt strings.
5. Share-in with `file:///data/data/<pkg>/...`, an oversized file, a renamed HTML file and a PDF bomb. Each is rejected or fails safely with no crash.
6. CSV export of a bill named `=HYPERLINK("x")` opens as text in a spreadsheet.

## 7. What changes at v1.3 (cloud) — co-author: lt-backend-engineer (BE-003)

At v1.3 the threat model must be re-done, not patched. Known deltas, for BE to expand:

- **New boundaries:** device ↔ backend API, backend ↔ Google identity, E2EE vault, multi-device sync, and (v1.4) other users through friends, assignments and push.
- **New threats:** account enumeration, token theft or replay, broken authz/RLS, malicious assignments and impersonation (v1.4), sync replay and duplicate operations, E2EE key recovery abuse, server compromise, metadata leakage, free-tier quota exhaustion (DoS), and account deletion completeness (Play web-deletion link).
- **Changes to v1.0 decisions:** Data safety must be rewritten (account info, possibly financial data if not E2EE). Backup rules are re-evaluated together with E2EE cloud backup. A crash SDK may be added only with PII scrubbing and its own disclosure. The Play Integrity API becomes useful. G4 applies in full.
- *BE-003 section, to be written by lt-backend-engineer.*
