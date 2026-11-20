# Threat model contribution — §7 cloud deltas (v1.1 FX, v1.3 cloud, v1.4 social)

- **Author:** lt-backend-engineer · **Date:** 2026-11-20 · **Handoff:** HO-0026 (re: BE-003, OPS-002)
- **Target:** `INFRA/security/THREAT_MODEL.md` §7. DevOps-Security merges this text; this file is not edited into INFRA by Backend.
- **Assumes:** `BACKEND/decisions/ADR-BE-001-backend-stack.md` (Proposed: Cloudflare Workers + D1 + R2). Where a threat is vendor-specific it says so.
- **Status:** Draft. A full re-model is still required at v1.3 against the implemented contracts (BE-003 full). Nothing here is a claim that E2EE or authz is achieved.

## Part A — Proposed §7 text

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

## Part B — Review of THREAT_MODEL §1–§3 for sync-forward impact

| Section | Finding | Recommendation |
|---|---|---|
| §1 C0 | DB key and future vault keys are different keys with different lifecycles. | Add one line: the SQLCipher DB key is device-local forever and is **never** reused as or derived into a vault/sync key. |
| §1 C1 | Ledger integrity is listed, but not identity of rows. | Add "stable opaque IDs (UUIDv4), entity `rev`, tombstones" as integrity requirements now (see `BACKEND/decisions/REVIEW-ADR-MO-002.md` C1–C5); they are what makes v1.3 sync safe. |
| §1 C2 | Preferences in "DB or plain preferences". | Fine for v1.0. At v1.3 some preferences sync; keep them in the DB so they go through the UnitOfWork and outbox. |
| §2 diagram | `Domain → DB` path has no outbox. | Add a note: at v1.3 the same transaction also writes an outbox row; nothing leaves the device except through it. |
| §2 boundary 2 | "Only ML Kit metrics may cross" is true for v1.0 only. | Mark as v1.0-only; v1.1 adds the FX proxy (7.0). |
| §3 T5 | "No deep links in v1.0" is right. | Note that v1.4 invitations need App Links (C15). |
| §3 T7 | Client-side only. | v1.3 adds server logs (C16). |
| §3 T12 | Play Integrity out of scope until backend. | Confirm: v1.3 may use it as a signal only (7.4). |
| §3 T13 | Append-only ledger on one device. | At v1.4 the ledger is shared across accounts; server cannot read amounts. Cross-account integrity relies on recipient approval and signed/immutable events (DEC-SEC-01 to decide event signing). Flag as an open design item. |
| §3 T3 | Correct and still valid with cloud backup. | No change. |
