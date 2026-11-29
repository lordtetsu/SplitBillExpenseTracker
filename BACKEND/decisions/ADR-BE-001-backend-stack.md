# ADR-BE-001 — Backend stack (free tier first, v1.1 → v1.4)

- **Status:** **Accepted** (2026-11-20, cycle 3 wave B) **with binding conditions S1–S10** (§10). One-way door, reviewed by lt-devops-security (`INFRA/security/REVIEW-ADR-BE-001.md`, HO-0048/HO-0084: accept with conditions, no veto) and lt-mobile-engineer (HO-0049: agree with questions, answered in §11). S1–S3 are **G4 blockers**.
- **Date:** 2026-11-20 · **Owner:** lt-backend-engineer · **Task:** BE-002 (HO-0018)
- **Related:** `BACKEND/AGENTS.md`, `DOCS/TEAM/product/RELEASE_PLAN.md` §4 (v1.1, v1.3, v1.4), `DOCS/TECHNICAL_ARCHITECTURE_PLAN.md`, `DOCS/DATA_MODEL_AND_MIGRATION_PLAN.md`, `BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`, `BACKEND/decisions/REVIEW-ADR-MO-002.md`, `INFRA/security/REVIEW-ADR-BE-001.md`, `INFRA/ENVIRONMENTS.md` §4
- **Provisioned / dependencies added:** none. No account, project, key or package is created by this ADR.

## 1. Context

v1.0 has no backend. The backend is needed in three steps:

| Train | Backend need | Data the server sees |
|---|---|---|
| **v1.1** | FX proxy (BE-032): hides the provider API key, fetches daily rates on a schedule, caches them and serves an immutable daily table. Anonymous, no user data. | Currency codes and dates requested, client IP (platform level) |
| **v1.3** | Google identity verification (BE-010), device and session lifecycle (BE-011), deny-by-default authz (BE-012), encrypted object sync with cursors, revisions and idempotency (BE-020), encrypted attachments (BE-031), append-only op log, account deletion. | Opaque IDs, ciphertext, sizes, timestamps, Google `sub`, verified email (for matching only) |
| **v1.4** | Invitations and friends (BE-021), assignment state machine (BE-022), payment/revision events (BE-023), generic FCM push and one 3-day reminder (BE-024). | Plus: relationships between accounts, assignment state, FCM tokens |

The server never holds plaintext financial data (AGENTS.md). Under E2EE the backend is mostly an **authenticated, quota-limited ciphertext router with a small relational state machine**. That shrinks the value of server-side query features and makes storage/egress cost, no-pausing and portability more important.

## 2. Free-tier facts (verified on vendor pages, **checked 2026-11-20**)

Limits change; re-check before each train. Numbers below were read from the URLs given.

### Supabase Free — https://supabase.com/pricing , https://supabase.com/docs/guides/platform/regions , https://supabase.com/docs/guides/functions/schedule-functions
- 50,000 MAU (Auth); database 500 MB per project; egress 5 GB (+5 GB cached); file storage 1 GB; Edge Functions 500,000 invocations; Realtime 200 concurrent connections, 2 M messages/month.
- **"Free projects are paused after 1 week of inactivity."** 2 active projects. **No automatic backups** on Free.
- Pro: from USD 25/month; 100,000 MAU then USD 0.00325/MAU; 8 GB disk then USD 0.125/GB; 250 GB egress then USD 0.09/GB; daily backups kept 7 days. Pro projects are not paused.
- Cron: `pg_cron` + `pg_net` can call Edge Functions on a schedule (the page does not state plan restrictions).
- Regions: specific AWS regions including `ap-southeast-1` (Singapore), `ap-south-1`, `ap-northeast-1/2`, `ap-southeast-2`.

### Firebase Spark — https://firebase.google.com/pricing
- Auth (Identity Platform): no cost up to 50K MAU.
- Firestore: 1 GiB stored, 10 GiB/month egress, 50K reads/day, 20K writes/day, 20K deletes/day.
- **Cloud Functions: not available on Spark. Cloud Storage: not available on Spark.** Both need Blaze (billing account).
- FCM: no cost. Hosting: 10 GB storage, 360 MB/day transfer.
- Blaze: Functions free to 2M invocations/month then USD 0.40/million; Storage free to 5 GB-months only in us-central1 / us-west1 / us-east1; Firestore and Identity Platform beyond free are billed at Google Cloud rates (unit prices not listed on that page; not verified here).

### Cloudflare Workers + D1 + R2 (+ Durable Objects) — https://developers.cloudflare.com/workers/platform/pricing/ , .../workers/platform/limits/ , .../d1/platform/limits/ , .../d1/configuration/data-location/ , .../r2/pricing/
- Workers Free: 100,000 requests/day, 10 ms CPU per invocation, 50 subrequests/request, 128 MB memory, **5 Cron Triggers per account**. Free-plan daily limits reset 00:00 UTC; over-limit operations fail with an error (no surprise bill).
- Workers Paid: USD 5/month minimum; 10 M requests then USD 0.30/M; 30 M CPU-ms then USD 0.02/M CPU-ms.
- D1 Free: 5 M rows read/day, 100,000 rows written/day, 5 GB total, 10 databases, **500 MB max per database**, 50 queries per invocation, 2 MB max row/BLOB, Time Travel (PITR) 7 days. Paid: 10 GB per DB, 25 B rows read/month and 50 M rows written/month included, then USD 0.001/M reads, USD 1.00/M writes, USD 0.75/GB-month above 5 GB; Time Travel 30 days.
- D1 location: hints `apac`, `weur`, `enam` etc. (best-effort, not guaranteed); jurisdictions `eu`, `us`, `fedramp` (set at creation only).
- R2 Free: 10 GB-month storage, 1 M Class A, 10 M Class B ops/month; **egress free**. Paid: USD 0.015/GB-month, USD 4.50/M Class A, USD 0.36/M Class B.
- Durable Objects: on Free with SQLite backend only — 100,000 requests/day, 13,000 GB-s/day, 5 M rows read/day, 100,000 rows written/day, 5 GB.
- KV Free: 100,000 reads/day, 1,000 writes/day, 1 GB.
- **No inactivity pausing** is documented for Workers/D1/R2.

## 3. Comparison against our needs

| Criterion | Supabase Free | Firebase Spark | Cloudflare Workers + D1 + R2 |
|---|---|---|---|
| v1.1 FX proxy (hidden key, cron, cache) | Edge Function + pg_cron. Works, but **pauses after 7 days idle**; an FX endpoint used by a few beta users may go idle and a paused project fails requests. | **Not possible on Spark** (no Functions → no server to hold the provider key). Needs Blaze = billing account = owner gate. | Worker + Cron Trigger + D1 snapshot + Cache API (no KV, see §10 S6). Natural fit, free, no pausing. |
| Google identity verification | Built in (`signInWithIdToken`), binds to Google `sub`. Best of the three. | Built in (Firebase Auth). | We verify the Google ID token ourselves (JWKS + RS256 via WebCrypto or the `jose` library, ADR'd at v1.3) and issue our own revocable device session. More code, but full control of session/device revocation (BE-011). |
| Authz model | **Postgres RLS**, deny by default when RLS is enabled with no policy. Strongest declarative story. | Security Rules (declarative, testable with emulator), but server logic needs Blaze. | **No RLS.** Authz in code: one authz module, every query scoped by `account_id`, deny by default, authz-matrix tests. Weakest by construction; mitigated by tests + small surface (see §6). |
| E2EE fit (ciphertext only) | Good: `bytea`/Storage objects; RLS on metadata. | Workable for documents ≤ 1 MiB; blobs need Storage → Blaze. | Good: ciphertext in R2, metadata/op log in D1 (2 MB row cap is fine for envelopes). |
| Append-only op log / idempotency | Postgres constraints, triggers can forbid UPDATE/DELETE. | Rules can forbid update; no transactions across many docs cheaply. | D1 `batch()` is an atomic transaction; UNIQUE(account, op_id) gives idempotency; "no UPDATE" enforced in the data-access module + tests (SQLite triggers also available). Per-vault ordering via D1 autoincrement seq, or a Durable Object if contention appears. |
| Storage + egress at scale | 1 GB storage / 5 GB egress Free; egress USD 0.09/GB on Pro. Encrypted blob sync is egress-heavy. | Storage needs Blaze, US regions only for free quota. | R2 10 GB free, **egress free**. Best for encrypted backup/attachments. |
| Cron (FX fetch, 3-day reminder, deletion jobs) | pg_cron | Needs Blaze (scheduled functions) | 5 Cron Triggers on Free |
| Push via FCM (v1.4) | Edge Function calls FCM HTTP v1 | Native | Worker calls FCM HTTP v1 (service-account JWT signed with WebCrypto). Needs a GCP/Firebase project for FCM only (HUM-004, free). |
| Pausing / cold start | **Pauses after 1 week idle (Free)**; no backups on Free. | No pausing. | No pausing; isolate cold start is negligible. |
| Region / residency | Choose exact region (e.g. Singapore). | Firestore region selectable; free Storage quota US-only. | D1 `apac` hint (best-effort) or `eu`/`us` jurisdiction; R2 location hints/jurisdictions; Workers run at the edge globally. Only ciphertext + minimal metadata, so residency risk is lower. |
| Lock-in | Low–medium: standard Postgres, SQL migrations portable; Auth/Storage APIs proprietary but replaceable. | **High**: Firestore data model and Rules are proprietary. | Medium: D1 is SQLite (portable SQL), R2 is S3-compatible, Workers use standard `fetch`/WebCrypto. Platform bindings (D1/R2/Cron) live in one thin adapter layer. |
| Local dev in one command | `supabase start` (Docker) | Firebase Emulator Suite (Java) | `wrangler dev` (workerd + local D1/R2/KV, no Docker) |

### Cost at 10k MAU (estimate, steady state at v1.3/v1.4)

Assumptions: 40% DAU (4,000), 30 API requests per active user per day (sync push/pull, FX, auth refresh) = 120,000 req/day ≈ 3.6 M/month; ~50 rows read and ~20 rows written per active user per day; 20 MB ciphertext per user (records + backups + attachments) = 200 GB; 10 uploads/user/day; 50 GB/month download.

| Stack | Plan forced | Estimate / month | Notes |
|---|---|---|---|
| Cloudflare | Workers Paid (requests exceed 100k/day free) | **≈ USD 9**: 5 base + R2 storage (190 GB × 0.015 ≈ 2.85) + Class A (≈0.2 M over × 4.50 ≈ 0.90). D1 reads/writes and requests within included quotas. | Egress free. |
| Supabase | Pro (DB/storage/egress exceed Free; pausing unacceptable in production) | **≈ USD 25 + storage overage** (Pro storage quota/price not verified this cycle) | MAU well inside 100k. |
| Firebase | Blaze (Functions + Storage required) | **Not computed** — Firestore read/write and Identity Platform unit prices are on Google Cloud pages not verified this cycle. Read volume ≈ 6 M/day vs 50K/day free makes it the most usage-sensitive. | |

## 4. Decision

**Cloudflare Workers + D1 + R2 (Durable Objects only if needed), on the Workers Free plan until the upgrade trigger.**

Reasons, in order:
1. It is the only candidate that runs the **v1.1 FX proxy at zero cost with no billing account and no pausing**. Firebase Spark cannot host server code; Supabase Free pauses idle projects and has no backups.
2. E2EE makes the server a ciphertext router: R2's free egress and S3 compatibility matter more than server-side query power.
3. Over-limit on Free fails closed (errors), it never generates a bill — fits "free first, money = owner gate".
4. Portability: SQLite SQL + S3 API + standard Web APIs; the platform-specific part stays in a thin adapter.

**Accepted trade-off:** no RLS. We compensate with code-level deny-by-default (§6) and a mandatory authz-matrix test suite. **Runner-up: Supabase** (Pro, Singapore region) — revisit if the v1.3 security review (G4) decides declarative RLS is required, or if we need server-side relational queries beyond the op log. Firebase is rejected (Spark cannot host server code; highest lock-in).

## 5. What we build per train

| Train | Build | Not built |
|---|---|---|
| **v1.1** | One Worker `fx-proxy`: `GET /v1/fx/daily?base=XXX&date=YYYY-MM-DD` returns the whole immutable daily table (not one pair, to avoid per-transaction metadata). Cron Trigger fetches the licensed provider once/day; results stored as append-only snapshot rows in D1 (one per date × base × revision) and served through the Cache API. **No KV.** Provider key in Workers secrets per environment (set by DevOps via `wrangler secret put --env`, never committed). Generous per-IP rate limit (§11.1), no request-body logging, no accounts. Contract decisions in §11.1. OpenAPI contract in `BACKEND/api/` shared with Mobile first. Minimum BE-004/005 for this one endpoint. | Auth, D1 user tables, R2, sync. |
| **v1.3** | `api` Worker: Google ID token verification → device-bound opaque session (hashed in D1, revocable); devices; vault metadata; op log (`ops`: account_id, op_id UNIQUE, entity_id, base_rev, seq, envelope_ref, size); cursor pull; R2 ciphertext objects + attachments with size/type caps and tombstones; quotas; account deletion workflow + Play web-deletion endpoint; migrations in `BACKEND/migrations/`; one-command `wrangler dev` setup. | Social. |
| **v1.4** | Friends/invitations (anti-enumeration), assignment state machine, payment/revision events, FCM push dispatcher + daily reminder cron. Durable Object per shared obligation if serialization is needed. | — |

## 6. Security and operations impact

- **Authz without RLS:** every handler goes through `authorize(principal, action, resource)`; unknown action/role → deny. Data access only through a repository that requires `account_id` (no raw SQL in handlers). Tests per endpoint: owner / other user / anonymous / revoked device, idempotent retry, invalid transition, malformed input.
- **Secrets:** runtime secrets (FX provider key, later FCM service-account key) are Workers secrets per environment. The deploy credential is a **repository** secret `CLOUDFLARE_API_TOKEN` (scoped: Workers Scripts Edit + D1 Edit, this account only) plus repository variable `CLOUDFLARE_ACCOUNT_ID`, read only by the tag-triggered deploy workflow. GitHub environment secrets are not available (GitHub Free, private repo; `INFRA/ENVIRONMENTS.md` §3–§4). DevOps-Sec owns. The Cloudflare account and API token are an **owner gate** (new HUM task) — free, but it is an account.
- **Logs:** per S5. We store no IP addresses ourselves; Cloudflare processes request metadata for security and delivery under its own retention. Disclosure must say exactly that, never "we don't keep IP addresses".
- **Backups:** D1 Time Travel 7 days (Free) / 30 days (Paid). R2 has no versioning-based backup on Free by default; E2EE backups are client-owned copies, so R2 loss = re-upload from devices (documented risk for BE-041).
- **Abuse/DoS on Free:** the 100k/day account-wide request cap is shared by all users → one abuser can exhaust it. Mitigated by rate limits (S6, §11.1); it is also an upgrade trigger.

## 7. Upgrade trigger (to Workers Paid, USD 5/month — owner gate)

Upgrade when **any** of these is true:
1. Sustained > 60,000 requests/day (60% of the free cap) for 3 consecutive days, or any day hitting the cap.
2. D1 database approaching 400 MB (80% of the 500 MB Free cap) or > 70,000 rows written/day.
3. v1.3 public launch of cloud accounts — **hard requirement (S7): Workers Paid before v1.3 GA**, owner gate. Alert at 60% of the daily cap (OPS-003).
4. CPU-time errors (10 ms limit) on token verification or envelope handling.

Re-open this ADR (switch to Supabase Pro) if: G4 requires declarative RLS, or Cloudflare changes free-tier terms materially.

## 8. Migration path / exit

D1 → Postgres or SQLite elsewhere via SQL dump; R2 → any S3-compatible store (same API); Worker handlers are standard `Request → Response` functions portable to Node/Deno/Bun. Client contracts are versioned OpenAPI, so a backend move is invisible to the app except the base URL.

## 9. Open items

- Verify Supabase Pro storage quota/price and Google Cloud Firestore/Identity Platform unit prices if the runner-up is reconsidered.
- ~~Rate Limiting binding on Free~~: resolved in §11.1 (checked 2026-11-20; docs do not state plan availability, so the fallback is decided now).
- JOSE library choice + supply-chain review: v1.3 ADR (S3).
- Privacy-law assessment of global processing (S8): owner/legal HUM task before v1.3.
- FX provider and licence: DEC-FX-01 / BE-032 spike.

## 10. Binding conditions from the security review (S1–S10)

Source: `INFRA/security/REVIEW-ADR-BE-001.md`. These are part of this decision. Changing one needs a new DevOps-Sec review.

| # | Condition (summary; review text is authoritative) | Due | Blocks |
|---|---|---|---|
| **S1** | Authz matrix (owner / other account / anonymous / revoked device / expired session) covers 100% of routes; a route-table test fails CI on a missing entry. Handlers never import the D1/R2 env binding (lint/test). Repository API takes a required `account_id`. Below 100% at G4 → DevOps-Sec may require switching to Supabase Pro + RLS. | v1.3 code | **G4** |
| **S2** | Cloudflare account: owner-held hardware key or TOTP MFA + offline recovery codes. CI deploys with the scoped token (repository secret, §6), never the Global API Key. Production deploys only from CI on a tag; no `wrangler deploy` to prod from laptops. | first prod deploy (v1.1) | **G4** |
| **S3** | Google ID token: verify signature against cached, rotating JWKS plus `iss`, `aud`, `exp`, `iat`; bind to `sub` only. Session tokens opaque, stored hashed, never logged. JOSE library picked in a v1.3 ADR with supply-chain review. | v1.3 | **G4** |
| S4 | Separate Workers, D1 databases and R2 buckets per environment (`[env.staging]`, `[env.production]`); no prod data in staging; secrets per env. | v1.1 | v1.1 release |
| S5 | Observability off, or head-sampled; never log bodies, `Authorization`, cookies or token-bearing query strings; no Tail Workers/Logpush without review. FX logs status + latency only. | v1.1 | v1.1 release |
| S6 | **No KV as a rate-limit counter** (KV Free = 1,000 writes/day). Use the Rate Limiting binding or a SQLite Durable Object (§11.1). Client backs off: FX 429/5xx = "rates unavailable", rows stay `CONVERSION_PENDING`, max 1 attempt per date per hour. | v1.1 | v1.1 release |
| S7 | Workers Paid before v1.3 GA (owner gate); 60% daily-cap alert. | v1.3 | v1.3 GA |
| S8 | Privacy policy discloses global processing by Cloudflare of C3 data (`sub`, email, devices); owner/legal HUM task on Indonesian PDP requirements. | v1.3 | REL-002 |
| S9 | Disclose D1 Time Travel (7/30 days) as backup retention of deleted rows; R2 objects are deleted, not versioned. | v1.3 | REL-003 |
| S10 | `package-lock.json` + `npm ci`, Dependabot on `/BACKEND`, gitleaks; no secrets in `wrangler.toml`; local secrets in git-ignored `BACKEND/.dev.vars`. | v1.1 | v1.1 release |

Deploy-secret model: repository secrets per `INFRA/ENVIRONMENTS.md` §4 (GitHub Free, private repo). Residual risk accepted by DevOps-Sec: any workflow on any pushed branch can read repository secrets; only the owner and the orchestrator can push. Re-decide with HUM-016 (GitHub Pro or public repo) before G6.

## 11. Client contract decisions (answers to Mobile, HO-0049)

Decisions only. The OpenAPI text is written in BE-034 (FX) and the v1.3 auth task, and must match this section. Error bodies everywhere use RFC 9457 `application/problem+json` with a stable machine `code`, a non-localized developer `title`, and `request_id`. The client branches on `code` only, never on `title`. No error body ever carries amounts, names, tokens or emails.

### 11.1 FX daily table (v1.1, BE-034 / BE-032)

> **Note (2026-11-23, HO-0131):** the rate-date rule is now decided in MONEY_RULES **R3-7**: the client sends the row's stored local date (`occurred_on`) unchanged, the server serves the provider's table for that date in `date_tz`, and an unpublished or not-yet-reached date stays `CONVERSION_PENDING` (never another date). Details and one contract refinement are in [`BE-032-fx-spike-notes.md`](BE-032-fx-spike-notes.md) §2: a date up to `today(date_tz) + 1` returns 404 `FX_NOT_YET_PUBLISHED` (users ahead of `date_tz`); 400 `FX_DATE_IN_FUTURE` is only for later dates. BE-034 writes the OpenAPI to match.

`GET /v1/fx/daily?base=XXX&date=YYYY-MM-DD` → 200:

| Field | Decision |
|---|---|
| `base` | ISO 4217 code. Unsupported → 400 `FX_UNSUPPORTED_CURRENCY`. |
| `date` | Calendar date of the table, **interpreted in `date_tz`**. |
| `date_tz` | IANA zone the provider's "day" is defined in. Fixed per provider and sent on every response (expected `UTC` for most providers; BE-032 confirms). The client sends the transaction's stored local date string unchanged and never converts it; which date a transaction uses is a product rule that BE-032 / PM confirm. |
| `rates` | Map ISO code → **decimal string**: `1 base = rate quote`. No floats, no exponent notation, `> 0`, exactly `scale` fractional digits (regex `^[0-9]{1,20}\.[0-9]{scale}$`). |
| `scale` | Integer, one per table, 0–18 (expected 10 so that IDR-based rates keep ≥ 6 significant digits). Client parses as integer mantissa × 10^-scale into `bigint`; conversion rounding is a MONEY_RULES matter, not the server's. |
| `as_of` | RFC 3339 UTC instant when the provider published the rates we stored. |
| `fallback` | `true` when the provider published nothing for `date` (weekend/holiday) and the table carries the latest earlier publication; then `fallback_from` = that earlier date. `false` otherwise. |
| `revision` | Integer, starts at 1. A provider correction creates a new append-only snapshot with `revision + 1`; earlier revisions are never rewritten. A client keeps the rate it already applied to a row (stored on the row), so a correction never silently changes a past conversion. |
| `source` | Provider identifier (for attribution/licence). |

Caching: strong `ETag` = hash of the canonical body; `If-None-Match` → 304. `Cache-Control: public, max-age=86400`. Not `immutable`, because a correction can bump `revision`.

Errors: 404 `FX_NOT_YET_PUBLISHED` (date is today or yesterday in `date_tz` and the provider has not published yet; carries `Retry-After`, client keeps `CONVERSION_PENDING`); 400 `FX_DATE_IN_FUTURE`; 404 `FX_DATE_OUT_OF_RANGE` (before coverage); 400 `FX_UNSUPPORTED_CURRENCY`; 400 `VALIDATION_FAILED`; 429 `RATE_LIMITED` + `Retry-After`; 503 `FX_UPSTREAM_UNAVAILABLE`. Client rule (S6): every non-200/304 keeps rows `CONVERSION_PENDING`; at most one attempt per date per hour with exponential backoff; never a tight loop.

Rate limiting (S6), verified 2026-11-20 at developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/: the binding counts **per Cloudflare location**, is eventually consistent, and allows `period` 10 or 60 s only; the docs do not state Free-plan availability. Decision: (1) use the Rate Limiting binding keyed by client IP, **generous** (start at 60 req/60 s per IP, because Indonesian CGNAT shares IPs; it protects the shared daily cap, not individual users); (2) if the first staging deploy shows the binding is not available on Free, fall back to a SQLite-backed Durable Object counter keyed by HMAC(IP) per minute bucket, rows deleted by alarm after 2 minutes. **Not KV** (1,000 writes/day). **Not D1** (counter writes would burn the 100,000 rows/day write quota that sync needs). From v1.3, limits are keyed per account/session, not per IP. The limiter runs **before** the Cache API lookup (a cache hit still invokes the Worker and counts toward the 100,000 requests/day cap). Snapshots live in D1 and are served from the Cache API, so most FX requests do not touch D1.

### 11.2 Device-bound session (v1.3, BE-010/BE-011)

**"Device-bound" means proof of possession of a hardware-backed key, not a device ID.** A device ID (ANDROID_ID, install ID, FCM token) is not a secret and can be copied, so it is never an authenticator.

- **Enrollment:** the app creates a non-exportable **EC P-256 keypair in Android Keystore** (StrongBox when present, else TEE; iOS later: Secure Enclave). Sign-in sends the Google ID token (verified per S3) + the public key (SPKI) + a signature over a server-issued one-time challenge. The server creates a `device` row with a **server-generated opaque `device_id`** (UUIDv4) and stores the public key. Key attestation / Play Integrity is not required in v1.3 (optional later, own ADR).
- **Tokens:** `access_token` opaque, random 256-bit, stored as SHA-256 hash, **TTL 15 min**, sent as `Authorization: Bearer`. `refresh_token` opaque, random 256-bit, hashed, single use, **idle TTL 30 days, absolute 180 days** (then Google sign-in again). Neither is ever logged (S3, S5). Stored on device in Keystore-wrapped storage only.
- **Proof of possession:** required on `POST /v1/auth/refresh` and on sensitive operations (device revoke, account deletion, key/vault re-wrap). The client signs `"lt-pop-v1\n" + METHOD + "\n" + path + "\n" + device_id + "\n" + unix_ts + "\n" + base64url(SHA-256(body))` with the device key; server accepts ±300 s skew. Ordinary data requests use the short-lived bearer only (keeps ECDSA verification off the 10 ms CPU budget of hot paths).

### 11.3 Refresh and rotation

- Every successful refresh returns a **new** access + refresh pair and invalidates the presented refresh token (rotation). All refresh tokens of one device form a family.
- **Reuse of a rotated refresh token** → revoke the whole family (device session) → 401 `auth.session_revoked`. Exception for a lost response: if the reused token was rotated **≤ 60 s ago** and the request carries a valid device-key signature, the server treats it as a retry, issues a fresh pair and invalidates the unused child. Without a valid signature there is no grace.
- Client: refresh proactively at ~80% of access TTL; a single in-flight refresh at a time (mutex); on 401 `auth.token_expired` refresh once then retry the request once; never loop.
- Sign-out revokes the family server-side. Device revoke (from another device) revokes that device's family and its public key.

### 11.4 401/403 codes and client action

| HTTP | `code` | Meaning | Client action |
|---|---|---|---|
| 401 | `auth.token_missing` | No bearer | Bug; attach token or go to sign-in |
| 401 | `auth.token_invalid` | Unknown/malformed token | Refresh once; if that fails → sign-in |
| 401 | `auth.token_expired` | Access TTL passed | Refresh, retry once |
| 401 | `auth.pop_invalid` | Missing/bad device signature or skew > 300 s | Check clock; if repeated → re-enroll (sign-in) |
| 401 | `auth.session_revoked` | Family revoked (reuse, sign-out elsewhere, absolute TTL) | Clear cloud credentials, sign-in; **local data stays** |
| 401 | `auth.device_revoked` | Device removed from another device | Clear cloud credentials and the device key; local-data handling is a PM rule (v1.3 story) |
| 401 | `auth.google_token_invalid` | Sign-in only: ID token failed S3 checks | Retry Google sign-in |
| 401 | `auth.reauth_required` | Sensitive op needs a fresh Google sign-in | Prompt Google sign-in, then retry |
| 403 | `authz.forbidden` | Authenticated, action not allowed on own-domain resource | Show error, no retry |
| 404 | `not_found` | Missing **or not yours** (anti-enumeration: other accounts' resources are 404, never 403) | Treat as absent |

Unknown codes are handled as `auth.token_invalid` (401) or a generic error (other status), i.e. fail closed.
