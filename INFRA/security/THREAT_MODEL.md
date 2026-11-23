# Threat model — v1.0 "Local Ledger" (Android, guest, offline)

- **Task:** OPS-002 (§7 co-authored by lt-backend-engineer, BE-003) · **Owner:** lt-devops-security · **Date:** 2026-11-20 (rev 2: §7 merged from `BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`, HO-0051; §5 residual risks accepted, HO-0057; rev 3: T4 image caps HO-0093, §7.5 HO-0092) · **Status:** Draft for G1. It will be re-verified by OPS-005 against a release build.
- **Scope:** the v1.0 Android app as defined in `DOCS/TEAM/product/RELEASE_PLAN.md` (§3 R1–R9, §4 v1.0, §6). It has no account, no backend and no sync. Cloud scope is in §7.
- **Related:** `INFRA/security/REVIEW-PM-001-privacy.md` (sources S1–S6, ML Kit egress, backup rules).
- **Task IDs** follow `DOCS/TEAM/TASK_BOARD.md`. OPS-004 is the release pipeline and OPS-005 is the privacy and egress review. RELEASE_PLAN §9 has these two swapped.

## 1. Assets and field classification

| Class | Data | Where it lives | Protection target |
|---|---|---|---|
| **C1 Financial / personal** | Amounts, currencies, bills, items, split results, ledger events, participant display names, notes, categories, merchant name, branch address and phone (R7), dates | SQLCipher DB in app-private `databases/` | Confidential at rest (encrypted DB), integrity (append-only ledger, revisions, **stable opaque IDs (UUIDv4), entity `rev`, tombstones**: these make v1.3 sync safe, see `BACKEND/decisions/REVIEW-ADR-MO-002.md` C1–C5), never in logs, diagnostics, backups or notifications |
| **C1 Receipt content** | Camera images, picked images, PDFs, shared-in files, OCR text, EXIF (may include GPS) | Attachments in app-private `files/` (encryption decided in the MO-010 ADR). OCR text in the DB. Temporary decodes in `cacheDir` | Same as above. EXIF stripped. Temporary files deleted after use |
| **C0 Key material** | DB key (raw or wrapped), attachment key if any | Android Keystore (non-exportable; hardware-backed where available). Only a wrapped blob is in app storage | Never leaves the Keystore in the clear. Never logged. Excluded from backup and D2D. The DB key stays device-local forever and is **never** reused as, or used to derive, a vault/sync key (v1.3 keys are separate, DEC-SEC-01) |
| **C2 Preferences** | Language, format locale, timezone, base currency, week start, onboarding flags | DB or plain preferences | Low sensitivity, but still excluded from backup (a partial restore would break the missing-key handling). Prefer the DB: at v1.3 some preferences sync and must go through the UnitOfWork and outbox |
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

At v1.3 the `Domain → DB` write also writes an **outbox** row in the same transaction; nothing leaves the device except through the outbox (§7).

Trust boundaries:
1. **App sandbox vs other apps.** Share-in intents, picker URIs and the clipboard all cross it.
2. **Device vs network.** In **v1.0 only**, ML Kit metrics are the only thing that may cross it (REVIEW-PM-001 row 1). v1.1 adds the FX proxy (§7.0), v1.3 the backend API (§7.1).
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
| **T4** | **Malicious receipt file.** Crafted image or PDF causes a crash or OOM (decompression bomb, huge page count), a parser exploit, or a disguised type (e.g. HTML or ZIP renamed .jpg). | D, E, T | M | Rev 3 (HO-0093, `INFRA/security/REVIEW-image-caps.md` I1–I11): sniff the type from magic bytes and require the decoder-reported MIME to match. Allow only JPEG, PNG, WebP, HEIC (API ≥ 28) and PDF; **reject AVIF** in v1.0. Bounded read that aborts at the cap, whatever size the provider declares. Caps: **images 64 MiB; JPEG/HEIC ≤ 256 MP, PNG/WebP ≤ 50 MP; each side ≤ 32,768 px; PDF 20 MiB and ≤ 10 pages**. Bounds-only decode first, then decode straight to the working size (`ImageDecoder.setTargetSampleSize` on API ≥ 28 per `REVIEW-ADR-MO-005.md` §2, `inSampleSize` below). Decoded bitmap ≤ `min(64 MiB, maxMemory/4)`, peak ≤ 2×. Truncated files throw on API ≥ 28 (partial-image listener); a partial decode on API 24–27 is an accepted Low residual. One serial decoder, with 15 s for decode and 30 s for OCR. Stored copy: a ≤ 4096 px JPEG with no EXIF; the original is not kept and staging files are deleted in `finally`. Render PDFs only with the system `PdfRenderer` (no WebView, no JS), one page at a time, within the same budget. Catch every error and show "could not read". In-process codec exploits are a Low–Medium residual; an isolated decoder process is not required in v1.0. QA-004 fuzz corpus per I11. | MO-030, MO-031, QA-004 |
| T4b | **OCR or text injection.** Receipt text contains formula, markup or control characters that later reach an export or the UI. | T | M | OCR output is plain-text data only, length-capped, and never interpreted. **CSV export neutralises formula injection**: prefix `'` when a cell starts with `=`, `+`, `-`, `@`, tab or CR. JSON is properly escaped. | MO-031, MO-017 |
| **T5** | **Share-intent injection.** A hostile app sends `ACTION_SEND` or `ACTION_VIEW` with a `file://` URI pointing at our own private files (file theft through an attachment copy and re-export), a path-traversal display name (`../../databases/x`), a huge stream, or extras that drive navigation. | T, I, E | **H** (design requirement) | Accept **`content://` only** and reject `file://` and any other scheme. Ignore the provider's display name for storage and generate a UUID filename inside `files/`. Apply the same validation as T4 (type, size). Copy, then drop the URI. Never take a persistable permission. Route only to the intake draft screen, never to arbitrary JS routes. Declare no deep links in v1.0 (v1.4 invitations need verified App Links, §7.3 C15). Prefer a dedicated non-`singleTask` intake activity, or validate in `onNewIntent`. | MO-030, MO-031 |
| **T6** | **Screenshots and the recents thumbnail** show balances and names in the task switcher, or get captured by screen-recording or accessibility malware. | I | L–M | On API 33+, `setRecentsScreenshotEnabled(false)` hides the task-switcher snapshot. A global `FLAG_SECURE` is **not** used: users need to screenshot bills to share them, and sharing is a product feature. It can be offered as an optional setting in v1.1. No sensitive data in notifications (none exist in v1.0). **PM/UX to confirm** this trade-off. | MO-037, UX-003 |
| **T7** | **Logs and crash data** carry C1 data to logcat, bug reports or Play vitals stack traces. | I | M | Release JS removes `console.*` or uses a redacting logger. Never put amounts, names, OCR text or file paths in exception messages. LogBox is dev-only. No crash or analytics SDK in v1.0 (OPS-005 checks the dependency tree). ML Kit metrics carry no content (REVIEW S2). v1.3 adds server logs (§7.3 C16). | MO-010, MO-042, OPS-005 |
| **T8** | **Export files left in shared storage.** Plaintext CSV/JSON in Downloads or Drive survives uninstall and is readable by other apps or people. | I | M | Export only through SAF (`ACTION_CREATE_DOCUMENT`) or the share sheet. Never write silently to Downloads or MediaStore. Stage temporary files in `cacheDir/export/` with a FileProvider and a one-shot read grant, and delete them after the share returns and again on next launch. Warning copy (REVIEW row 10). Attachments are not included in v1.0 exports unless explicitly chosen. | MO-017, UX-003 |
| **T9** | **Clipboard.** Copied summaries or amounts are readable by the IME or a foreground app, and are kept in clipboard history or cloud-synced clipboards. | I | L | Copy only on an explicit user action. Never auto-copy. Mark sensitive clips with `ClipDescription.EXTRA_IS_SENSITIVE` (API 33+) so the preview is hidden. v1.0 has no account numbers or secrets to copy. | MO-017 |
| T10 | **Undisclosed or extra egress.** An SDK sends more than disclosed, or a debug or cleartext config ships. | I, R | **H** if found | Network inspection of the release build. Release has `usesCleartextTraffic=false` and no dev-server config. Dependency-tree review. The Data safety form matches the evidence. | OPS-005, OPS-004, REL-003 |
| T11 | **Supply chain.** A malicious or vulnerable npm, Gradle or Actions dependency, or a leaked signing key. | T, E | M | Dependabot (OPS-001). `npm ci` with lockfile. gitleaks in CI. Action versions pinned. Upload key only in GitHub secrets. App signing key held by Play App Signing. Release workflow runs on tags only. **Gap (2026-11-20):** on GitHub Free, a private repo cannot use environment secrets, required reviewers or tag protection, so the release secrets are repo-wide (`INFRA/ENVIRONMENTS.md` §3). Compensating controls: secrets are read only by the tag-only `release.yml` (a CI guard enforces this), tags must be on `main`/`release/*`, the Play service account may release to testing tracks only, the upload key can be reset, and only the owner and the orchestrator can push. | OPS-001, OPS-004 |
| T12 | **Repackaged or tampered APK** distributed outside Play. | S, T | L (accepted) | Play App Signing. No server to protect in v1.0. The Play Integrity API is out of scope until the backend; at v1.3 it may be used as an abuse **signal** only, never as authorization (§7.4). | OPS-004 |
| T13 | **Ledger tampering or repudiation by the user.** Edits silently change history. | T, R | M (correctness) | Append-only ledger events, reversal plus new event, revisions with snapshots (R4, R5). Property tests (NFR-006). **v1.4 open design item:** the ledger becomes shared across accounts and the server cannot read amounts, so cross-account integrity relies on recipient approval and immutable (possibly signed) events; DEC-SEC-01 decides event signing. | MO-016, MO-040, QA-002 |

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

## 5. Accepted residual risks (accepted by PM 2026-11-20: DEC-T-047; app lock and optional FLAG_SECURE moved to v1.1: DEC-T-048; HO-0057)

- T1b: no app lock in v1.0.
- T2: rooted devices.
- T6: screenshots allowed in-app.
- T12: sideloaded repackaged APKs.
- No backup at all, so device loss means data loss (R8, which is a product choice).
- D-3 (Low, DevOps-Sec ruling 2026-11-23, HO-0165; PM to log): op-sqlite enables the SQLite `load_extension()` SQL function on every connection. It is unreachable because all SQL is constant or bound (S1 guard), and the function is DIRECTONLY, so schema objects cannot call it. Reopen on any dynamic SQL, any release SQL console, or any op-sqlite bump (`REVIEW-cycle5.md` §2.3).
- K1 flip side (Low, 2026-11-23): a permanent non-tag Keystore failure keeps the user on DbOpenFailed with no in-app reset. This avoids data loss; the FAQ covers it (`REVIEW-cycle5.md` §1).

## 6. Verification checklist (OPS-005 evidence, release build)

1. Copy `databases/*.db` off the device (debuggable test build or rooted emulator). `sqlite3` fails, and SQLCipher fails without the key.
2. `adb backup` is refused or empty. `adb shell bmgr backupnow <pkg>` reports no data or is disabled. A D2D transfer to a second device carries no app data.
3. Proxy capture over 30 minutes of scripted use (OCR, export, idle). Only Google ML Kit or telemetry hosts appear, and the payload contains no C1 data.
4. `adb logcat` during the scripted run contains none of the test amounts, names or receipt strings.
5. Share-in with `file:///data/data/<pkg>/...`, an oversized file, a renamed HTML file and a PDF bomb. Each is rejected or fails safely with no crash.
6. CSV export of a bill named `=HYPERLINK("x")` opens as text in a spreadsheet.

## 7. Cloud deltas: v1.1 FX, v1.3 cloud, v1.4 social (co-author: lt-backend-engineer, BE-003)

Merged 2026-11-20 from `BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md` Part A (HO-0051). Assumes ADR-BE-001 (Cloudflare Workers + D1 + R2; security review `INFRA/security/REVIEW-ADR-BE-001.md`, conditions S1–S10). At v1.3 the model is **re-done** against the implemented contracts (BE-003 full), not patched. Nothing here claims that E2EE or authz is achieved.

### 7.0 v1.1 delta (FX proxy only, no accounts)

The first network call beyond ML Kit. New boundary: **device ↔ FX proxy ↔ FX provider**.

| ID | Threat | STRIDE | Sev | Mitigation | Task |
|---|---|---|---|---|---|
| F1 | **Metadata leak from FX requests**: per-transaction pair/date requests reveal travel and spending dates, linked by IP. | I | M | Client requests the **whole daily table** for a base currency and date, never one pair per transaction; caches locally; no auth, no device ID, no request-body logging; platform IP logs not exported. Data safety: disclose (REL). | BE-032, MO-032, REL-003 |
| F2 | **Provider key theft** from the app or repo. | I | M | Key only in Workers secrets; app never holds it; gitleaks in CI. | BE-032, OPS-001 |
| F3 | **Tampered or wrong rates** (provider error, MITM). | T | M | HTTPS only; server validates shape/ranges; snapshots immutable with source + retrieval time; corrections are new snapshots, never edits of applied ones; client keeps original amounts (CUR-006). | BE-032, MO-032 |
| F4 | **Quota exhaustion** of the shared free cap (100k req/day) or provider quota. | D | M | Edge cache + per-IP rate limit; client caches per date; FX unavailability leaves rows `CONVERSION_PENDING` (never blocks local use). | BE-032 |

### 7.1 New trust boundaries (v1.3 / v1.4)

1. **Device ↔ backend API** (HTTPS, Google-verified identity, device-bound session).
2. **Backend ↔ Google** (ID token JWKS; FCM at v1.4).
3. **Backend ↔ object store** (ciphertext only).
4. **Device ↔ device of the same account** (vault keys; enrollment).
5. **Account ↔ other account** (v1.4: friends, invitations, assignments, push).
6. **Operator ↔ production** (Cloudflare account, CI deploy token).

### 7.2 New assets and classification

| Class | Data | Where | Server can read? |
|---|---|---|---|
| C1-E | All C1 data as sync ops, backups, attachments | R2/D1 as **ciphertext envelopes** | **No** (target; to be proven at G4) |
| C0-V | Vault keys (DEK/KEK), recovery key material | Device only; wrapped key blobs may be stored server-side | No (wrapped only) |
| C3 Account | Google `sub`, verified email, device list, session hashes, FCM tokens | D1 | Yes — minimised, per-field retention (BE-050) |
| C4 Relationship (v1.4) | Friend links, invitation state, assignment state, which accounts share an obligation | D1 | Yes — this is the main unavoidable metadata |
| M Operational | Op IDs, entity IDs, sizes, timestamps, cursors, IPs at the platform | D1, platform logs | Yes — no content; sizes/timing are a residual leak |

### 7.3 Threats

| ID | Threat | STRIDE | Sev | Mitigation (requirement) | Task |
|---|---|---|---|---|---|
| C1 | **Forged or replayed Google ID token**; token for another app (audience confusion). | S | H | Verify signature (Google JWKS, cached with rotation), `iss`, `aud` = our client ID(s), `exp`, `iat` skew, `email_verified`; bind to `sub`, never to email. One-time exchange for a device session; nonce where the SDK supports it. | BE-010 |
| C2 | **Session token theft** (device compromise, logs). | S, I | H | Opaque random token, stored hashed server-side, short-lived access + rotating refresh, bound to device ID; revocation list checked per request; never logged; stored in Keystore on device. | BE-010, BE-011, MO-020 |
| C3 | **Broken authz / IDOR** — reading or writing another account's ops, objects or devices by guessing/reusing IDs. **No RLS on D1 (ADR-BE-001)**, so this is the top server risk. | E, I | **H** | Single `authorize()` gate, deny by default; data access only via repositories that require `account_id`; R2 keys namespaced by account and only reachable through the API (no public bucket, no long-lived presigned URLs); authz-matrix tests (owner / other / anonymous / revoked device) per endpoint in CI. | BE-012, BE-040, QA |
| C4 | **Sync replay / duplicate ops** (retries, network races, malicious resend). | T | M | Idempotency on `(account_id, op_id)`; `base_rev` check → explicit conflict, never LWW; append-only op log; server-assigned sequence; request size caps. | BE-020 |
| C5 | **Malicious own-client writes** (compromised or modified app pushes junk or huge objects). | T, D | M | Server cannot validate plaintext (E2EE). Validate envelope format/version/size, quotas per account, rate limits; client validates decrypted ops before applying (fail closed on unknown schema/crypto version, data model §6.5). | BE-020, BE-014, MO-022 |
| C6 | **E2EE key recovery abuse**: attacker with the Google account restores the vault; or recovery path weakens E2EE. | S, I | H | Google login alone never yields the vault key (DEC-AUTH-02 / account doc). Recovery key + device enrollment approval per DEC-SEC-01; independent crypto review before any E2EE claim. | DEC-SEC-01, MO-021 |
| C7 | **Revoked or lost device keeps access.** | E | H | Revocation invalidates sessions immediately; revoked device cannot pull; key rotation for future data after revocation (DEC-SEC-01 defines; past data already on the device is a documented residual). | BE-011 |
| C8 | **Server or operator compromise** (Cloudflare account takeover, leaked deploy token). | I, T | H | Ciphertext-only storage limits disclosure to C3/C4/M; MFA on the Cloudflare account, scoped API token in a protected GitHub environment, owner-held recovery; deploy only from CI. Attacker could still serve a malicious backend → client must not trust server for key material (keys never sent unwrapped). | OPS, HUM |
| C9 | **Metadata leakage** (who syncs when, object sizes, relationship graph). | I | M | Minimise fields (BE-013), no plaintext names/emails in logs, document every retained field; padding of envelope sizes considered in DEC-SEC-01; relationship graph is accepted residual (needed for routing). | BE-013 |
| C10 | **Free-tier quota exhaustion (DoS)**: Workers Free cap is account-wide, so one abuser can deny all users. | D | M | Per-account and per-IP rate limits, quotas on ops/objects; alerting at 60% of caps; upgrade trigger in ADR-BE-001 §7 (Paid before v1.3 GA). | BE-014, BE-051 |
| C11 | **Incomplete account deletion** (Play requires in-app + web link). | I, R | H (compliance) | Auditable deletion workflow: sessions, devices, C3 fields, R2 objects, D1 rows; shared history anonymised (v1.4); D1 Time Travel window (7/30 days) disclosed as backup retention; web deletion endpoint authenticated with Google. | BE-011, MO-035, REL |
| C12 | **Account enumeration** via lookup/invite (v1.4). | I | H | Indistinguishable responses, rate limits, generic invitation email, no "user exists" signal. | BE-021, BE-014 |
| C13 | **Malicious or impersonated assignments** (spam debt, social pressure) (v1.4). | S, T | H | Mutual-friend requirement, recipient approval before any projection, one pending per obligation/recipient/revision, block stops new ones, server-side state machine rejects impossible transitions. | BE-022 |
| C14 | **Push content leak** (lock screen, FCM provider) (v1.4). | I | M | Generic payloads only (no amount, merchant, names); data fetched after unlock through the API; FCM token is C3 and deleted on revoke. | BE-024 |
| C15 | **Invitation link hijack / deep-link injection** (v1.4). | S, T | M | Verified Android App Links only; invite token single-purpose, high entropy, not tied to bill content; token treated as untrusted input and only routes to the invite screen. | BE-021, MO |
| C16 | **Logs/telemetry leak on the server.** | I | M | Body logging off; error messages carry codes; tokens/keys redacted; Workers log retention minimal. | BE-013 |

### 7.4 Changes to v1.0 decisions

- **Data safety** rewritten: account info (email, user ID), device IDs, possibly IP; whether E2EE financial data counts as "collected" must be checked by REL against current Play guidance — do not claim the exemption without that check.
- **Backup rules (T3)** stay closed: cloud backup is the app's own E2EE backup, not Android Auto Backup.
- **Play Integrity** may be added as an abuse **signal**, never as authorization.
- **G4** applies in full with C1, C2, C3, C6, C7, C8, C11, C12, C13 as must-fix-before-release.

### 7.5 Input to the v1.3 JOSE / S3 review (HO-0092, recorded 2026-11-20)

ADR-BE-001 is Accepted with S1–S10 in its §10, and no change of S1–S10 was found. KV has been removed and the deploy token is a repository secret (ENVIRONMENTS §4). The device-bound session in ADR §11.2–11.3 (P-256 Keystore key, opaque hashed 15-minute access token, rotating single-use refresh token with a 30-day idle and 180-day absolute limit, family revocation on reuse, a 60 s grace period only with a valid device signature) is **recorded as input** to the v1.3 JOSE ADR review under S3. It is not approved here. **No objection now.** The review must settle these points:

1. **PoP replay window.** The signed string has no nonce or `jti`, and ±300 s skew is accepted. For refresh, rotation limits replay. For sensitive operations (device revoke, account delete, vault re-wrap), require a server nonce or a short-lived replay cache keyed on the signature hash.
2. **Bind the signature to its context.** Add the host or an environment tag (staging ≠ production) and the canonical query string to `lt-pop-v1`. For refresh, add a hash of the presented refresh token.
3. **Signature encoding.** Android Keystore emits DER ECDSA signatures; WebCrypto `verify` expects raw `r||s` (IEEE P1363). Specify the wire format and add test vectors in both directions.
4. **Enrollment without attestation.** A stolen Google ID token, valid until it expires, plus an attacker-made key pair can enroll a new device. Required: a nonce bound to the challenge in the ID token where Credential Manager supports one, a short maximum token age, a "new device signed in" notice to the other devices, and no vault key without approval by an existing device (C6).
5. **Bearer access token.** A stolen access token is usable for 15 minutes without PoP. Accept this explicitly, or shorten the TTL for C4 relationship endpoints.
6. **Supply chain.** WebCrypto only, if possible. If `jose` is used, it gets a review like `REVIEW-op-sqlite-openssl.md` (S3, S10).

