# Review — ADR-MO-002 Decisions 1, 3, 5 (sync-forward fit)

- **Reviewer:** lt-backend-engineer · **Date:** 2026-11-20 · **Handoff:** HO-0029 (re: MO-003; feeds BE-006)
- **Reviewed:** `MOBILE/decisions/ADR-MO-002-architecture.md` Decision 1 (layers + UnitOfWork/outbox), Decision 3 (no state library), Decision 5 (ports/DI)
- **Checked against:** `DOCS/DATA_MODEL_AND_MIGRATION_PLAN.md` §1, §2 (`sync_outbox`/`sync_conflict`), §3, §4, §6; `DOCS/TECHNICAL_ARCHITECTURE_PLAN.md` §4–§5; `BACKEND/AGENTS.md` (API and synchronization); `BACKEND/decisions/ADR-BE-001-backend-stack.md`

## Verdict: **agree-with-changes**

The structure is a sound base for v1.3 sync. Domain is pure, every write goes through a UnitOfWork, repositories are ports, and the DB is the only source of truth. Sync can be added as one more adapter plus one more use-case family without touching domain or screens. The changes below are about the **data contract** the ports must carry, not the architecture. They are cheap now and expensive after v1.0 data exists on user devices, because a v1.0 schema without them forces a migration that rewrites financial rows.

## What is right (keep)

1. **Decision 1 — single UnitOfWork for mutation + outbox.** Matches data-model §1 "cross-entity bill writes and associated outbox operations commit atomically". Keep the outbox behind the port.
2. **Decision 3 — no state library.** Correct for sync too. Sync status (pending op count, conflicts, last cursor) is just more DB state read through `useLiveQuery`. A cache library would create a second source of truth exactly where sync needs one.
3. **Decision 5 — `IdGenerator` and `Clock` ports.** Required for deterministic tests and for the ID rules below.
4. **Change events emitted after commit.** Correct ordering: the UI never sees uncommitted data.

## Required changes (C = must before MO-010 schema freeze, S = should)

| # | Area | Change | Why (source) |
|---|---|---|---|
| **C1** | Stable IDs | `IdGenerator` yields **client-generated 128-bit random IDs (UUIDv4)** for every syncable entity and every ledger event. Never autoincrement integers as the public ID, never derived from content, never reused after delete. **Not UUIDv7**: IDs become server-visible metadata at v1.3, and v7 leaks creation time per entity. | Data model §1 "stable opaque IDs"; AGENTS.md "stable opaque IDs"; metadata minimisation |
| **C2** | Entity revision | Every syncable row carries `rev INTEGER NOT NULL` (starts 1, +1 on every local mutation in the same UoW), `created_at`/`updated_at` UTC, and `schema_version` per entity type. | Arch §5 "base version"; data model §6.2 independent versioning |
| **C3** | Two kinds of revision | Keep **sync `rev`** (concurrency token) separate from the **bill revision** of R4/R5 (a business snapshot the participants approve). A new bill revision is a new immutable revision row, not a `rev` bump of the old one. Do not reuse the word "version" for both in code. | Data model §3 revision/reversal invariants |
| **C4** | Tombstones | Deleting a syncable entity is a **soft delete**: `deleted_at` set + `rev` bump, row kept. Hard purge only for (a) "Delete all local data" (v1.0, no account) and (b) attachment content bytes (metadata tombstone stays). Repository reads filter tombstones by default. | AGENTS.md "deletion tombstones"; data model §3 attachment deletion ≠ bill deletion |
| **C5** | Append-only ledger | `payment_event` / `obligation_event` rows are insert-only (`rev` always 1). Corrections are reversal events referencing the original ID. Repository port exposes `append`, not `update`/`delete`, for these types. | AGENTS.md no LWW / compensating events; THREAT_MODEL T13 |
| **C6** | Remote apply path | At v1.3, pulled remote ops must be applied **through the same UnitOfWork** (not raw SQL), so invariants run and change events fire. State this in the ADR now so no repository grows a "bypass" write path. | Decision 3 relies on UoW events |
| **C7** | Outbox in v1.0 | Agree with "port exists, table lands in v1.3". **Do not write outbox rows in v1.0**: there is no consumer, rows would grow unbounded, and v1.3 enrollment uploads an initial snapshot of all entities (by ID + `rev`) anyway. C1–C5 make that snapshot possible. The UoW interface should already accept `enqueue(op)` calls (no-op adapter in v1.0) so use cases do not change at v1.3. | YAGNI; guest merge in data model §4 |
| **S1** | Outbox shape (v1.3, for the record) | `op_id` (UUIDv4 = **idempotency key**, created inside the mutation's transaction, reused on every retry), `entity_type`, `entity_id`, `op_kind` (`upsert` \| `tombstone` \| `append`), `base_rev`, `new_rev`, `payload_schema_version`, `crypto_version`, `created_at`, `attempts`, `next_attempt_at`, `last_error_code`, `state`. Payload is serialised at enqueue time (inside SQLCipher) and encrypted at send time. Coalescing of multiple pending ops is allowed for non-financial entities only; `append` ops never coalesce. Server dedupes on `(account_id, op_id)` and rejects `base_rev` mismatch as an explicit conflict (no LWW). | Arch §5; AGENTS.md idempotency; ADR-BE-001 §5 |
| **S2** | Ordering | Client timestamps are informational only, never used to order or resolve conflicts. Server assigns the per-vault sequence (cursor). No HLC needed. | AGENTS.md no LWW |
| **S3** | Money rows | Each money row stores minor units + currency code + **currency metadata version** (exponent at time of write). Pending until HO-0027/DEC-CUR-01 is decided, but the column must exist. | Data model §1, §6.3 |
| **S4** | Participant identity | Participant keeps its local ID forever; account linking (v1.4) adds a link row, never rewrites the participant ID or uses email as a key. | Data model §4 |
| **S5** | Conflict surface | Reserve a `sync_conflict` concept in the application layer (v1.3) read via `useLiveQuery`; no automatic resolution of financial entities. Nothing to build in v1.0. | Data model §2 |

## Answer to the handoff question

"No state library + repository ports + UnitOfWork with an outbox port" is a good foundation for v1.3 sync **provided C1–C7 are part of the MO-010 schema/repository contract**. With them, v1.3 adds an outbox table, a sync adapter and a conflict use case; without them, v1.3 needs a data migration over financial history, which `DOCS/DATA_MODEL_AND_MIGRATION_PLAN.md` §6 forbids in spirit.

## Follow-up

- BE-006 (sync-forward review of the actual v1.0 schema) runs against MO-010/MO-011 migrations once they exist; it will check C1–C5 column by column.
- Mobile to record acceptance of C1–C7 in ADR-MO-002 (or ADR-MO-003 persistence) and reply on the handoff.

## Amendment 2026-11-29 — sync contract additions S6–S9 (BE-006, HO-0216)

Source: `BACKEND/reviews/REVIEW-MIGRATION-004-006.md` (R2, R3, N1, N2). These extend S1/S2/S5 for v1.3 (BE-020 and the Mobile sync adapter). No v1.0 code or port change.

| # | Topic | Contract |
|---|---|---|
| **S6** | Atomic units | Every op enqueued inside one `UnitOfWork.run` gets the same `unit_id` (UUIDv4, assigned by the v1.3 adapter). The outbox row gains `unit_id`. Push sends whole units; the server appends a unit's ops under consecutive sequence numbers in one D1 batch or not at all, and dedupes on `(account_id, op_id)` per op. Pull returns whole units. Remote apply inserts one unit per transaction through the UnitOfWork (C6); if any op of the unit fails a constraint or domain guard, nothing of the unit is applied and the unit goes to `sync_conflict` (S5). Reason: a payment correction is a reversal plus a replacement; applying them separately can count a payment twice. |
| **S7** | Causal order | Client pushes units in local commit order. Pull applies strictly in server sequence. An op whose FK target (e.g. `reverses_event_id`, `corrects_event_id`, `category_id`, `bill_id`) is not yet present is held and retried, never dropped and never applied without the reference. |
| **S8** | Append-only uniqueness conflicts | The server cannot see `reverses_event_id`. Baseline: the first unit in sequence wins on apply, later conflicting units surface as `sync_conflict` on every device, and the user's resolution is itself a synced unit (new correction and/or dismissal of the losing unit). Not LWW: nothing is applied or discarded without the user. Open option for BE-020 (needs DevOps-Security + crypto review): an opaque per-unit uniqueness claim so the server answers `409 UNIT_CLAIM_CONFLICT` at push time. |
| **S9** | Remote validation | Remote apply runs the entity's structural domain validator (IDs, dates, IANA zone, enums, sizes, amount range, link shape, `checkAllocation` for bill revisions). It does not run device-relative checks: no `FUTURE_DATE` against the receiver's today, no overpay confirmation. |
