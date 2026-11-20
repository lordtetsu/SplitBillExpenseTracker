# ADR-BE-001 — Backend stack (free tier first, v1.1 → v1.4)

- **Status:** **Proposed.** Vendor choice is a one-way door. It needs review by lt-devops-security and lt-mobile-engineer (handoffs in the cycle 2 report) before it becomes Accepted and is logged as a DEC-T entry.
- **Date:** 2026-11-20 · **Owner:** lt-backend-engineer · **Task:** BE-002 (HO-0018)
- **Related:** `BACKEND/AGENTS.md`, `DOCS/TEAM/product/RELEASE_PLAN.md` §4 (v1.1, v1.3, v1.4), `DOCS/TECHNICAL_ARCHITECTURE_PLAN.md`, `DOCS/DATA_MODEL_AND_MIGRATION_PLAN.md`, `BACKEND/decisions/THREAT_MODEL_v1.3_DELTAS.md`, `BACKEND/decisions/REVIEW-ADR-MO-002.md`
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
| v1.1 FX proxy (hidden key, cron, cache) | Edge Function + pg_cron. Works, but **pauses after 7 days idle**; an FX endpoint used by a few beta users may go idle and a paused project fails requests. | **Not possible on Spark** (no Functions → no server to hold the provider key). Needs Blaze = billing account = owner gate. | Worker + Cron Trigger + KV/Cache API. Natural fit, free, no pausing. |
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
| **v1.1** | One Worker `fx-proxy`: `GET /v1/fx/daily?base=XXX&date=YYYY-MM-DD` returns the whole immutable daily table (not one pair, to avoid per-transaction metadata). Cron Trigger fetches the licensed provider once/day; results cached in KV/Cache API and stored as immutable snapshots. Provider key in Workers secrets (set by DevOps via `wrangler secret`, never committed). Per-IP rate limit, no request-body logging, no accounts. OpenAPI contract in `BACKEND/api/` shared with Mobile first. Minimum BE-004/005 for this one endpoint. | Auth, D1 user tables, R2, sync. |
| **v1.3** | `api` Worker: Google ID token verification → device-bound opaque session (hashed in D1, revocable); devices; vault metadata; op log (`ops`: account_id, op_id UNIQUE, entity_id, base_rev, seq, envelope_ref, size); cursor pull; R2 ciphertext objects + attachments with size/type caps and tombstones; quotas; account deletion workflow + Play web-deletion endpoint; migrations in `BACKEND/migrations/`; one-command `wrangler dev` setup. | Social. |
| **v1.4** | Friends/invitations (anti-enumeration), assignment state machine, payment/revision events, FCM push dispatcher + daily reminder cron. Durable Object per shared obligation if serialization is needed. | — |

## 6. Security and operations impact

- **Authz without RLS:** every handler goes through `authorize(principal, action, resource)`; unknown action/role → deny. Data access only through a repository that requires `account_id` (no raw SQL in handlers). Tests per endpoint: owner / other user / anonymous / revoked device, idempotent retry, invalid transition, malformed input.
- **Secrets:** Workers secrets / GitHub Actions environment secrets only (DevOps-Sec owns). The Cloudflare account and API token are an **owner gate** (new HUM task) — free, but it is an account.
- **Logs:** Workers logs/observability off or sampled with request bodies never logged; no IP retention beyond platform defaults (documented in Data safety).
- **Backups:** D1 Time Travel 7 days (Free) / 30 days (Paid). R2 has no versioning-based backup on Free by default; E2EE backups are client-owned copies, so R2 loss = re-upload from devices (documented risk for BE-041).
- **Abuse/DoS on Free:** the 100k/day account-wide request cap is shared by all users → one abuser can exhaust it. Mitigated by rate limits; it is also an upgrade trigger.

## 7. Upgrade trigger (to Workers Paid, USD 5/month — owner gate)

Upgrade when **any** of these is true:
1. Sustained > 60,000 requests/day (60% of the free cap) for 3 consecutive days, or any day hitting the cap.
2. D1 database approaching 400 MB (80% of the 500 MB Free cap) or > 70,000 rows written/day.
3. v1.3 public launch of cloud accounts (production sync should not run on a cap that fails requests for everyone) — **default: upgrade before v1.3 GA**.
4. CPU-time errors (10 ms limit) on token verification or envelope handling.

Re-open this ADR (switch to Supabase Pro) if: G4 requires declarative RLS, or Cloudflare changes free-tier terms materially.

## 8. Migration path / exit

D1 → Postgres or SQLite elsewhere via SQL dump; R2 → any S3-compatible store (same API); Worker handlers are standard `Request → Response` functions portable to Node/Deno/Bun. Client contracts are versioned OpenAPI, so a backend move is invisible to the app except the base URL.

## 9. Open items

- Verify Supabase Pro storage quota/price and Google Cloud Firestore/Identity Platform unit prices if the runner-up is reconsidered.
- Confirm with Cloudflare docs whether Workers Rate Limiting binding is available on Free (otherwise a D1/DO counter).
- FX provider and licence: DEC-FX-01 / BE-032 spike.
