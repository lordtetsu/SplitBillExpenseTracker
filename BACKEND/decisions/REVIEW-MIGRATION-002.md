# Review — local schema migrations 001–003 for v1.3 sync compatibility (BE-006)

- **Reviewer:** lt-backend-engineer · **Date:** 2026-11-23 · **Handoff:** HO-0155 (re: BE-006, MO-011)
- **Reviewed (working tree, HEAD a9469ee + uncommitted MO changes):** `MOBILE/src/infrastructure/db/migrations.ts` (m001, m002, and m003 `preferences` which landed during this review), `MOBILE/src/infrastructure/db/repositories/{common,person,transaction,bill,paymentEvent,billDraft}.ts`, `MOBILE/src/application/ports/{repositories,persistence}.ts`, `MOBILE/src/domain/{bill/bill,split/engine,shared/sync,shared/entityId,money/currency}.ts`.
- **Checked against:** `REVIEW-ADR-MO-002.md` (C1–C7, S1–S5), `REVIEW-MONEY_RULES-B7.md` (K1–K3), `DOCS/TEAM/product/MONEY_RULES.md` (B1, B2, B8, G-7, R3-4..R3-8), `QA/TEST_STRATEGY.md` I5, `ADR-BE-001` §11.1.

## Verdict: **agree-with-changes — 2 items block the v1.0 freeze**

The schema follows C1–C5 and K1/K3 closely. IDs, sync `rev` vs business revision, tombstones, immutability triggers and money metadata are right. Two items must be fixed before v1.0 data exists on user devices, because the rows they touch are immutable and can never be backfilled:

| # | Blocks freeze | Change |
|---|---|---|
| **F1** | **Yes (schema)** | `payment_event` has only `occurred_at` (UTC instant). MONEY_RULES G-7 says a payment stores **the local date and the device's IANA timezone at entry**, like B8. Add `occurred_on TEXT NOT NULL` (same GLOB check as `txn`) and `occurred_tz TEXT NOT NULL` in the next migration (m004). Keep `occurred_at` as informational. Without it, a payment entered at 23:30 in Jakarta shows on the next day in Tokyo, and date filters (B8) and any later FX lookup (R3-7) would have to invent a date. |
| **F2** | **Yes (data contract, no schema change)** | `allocation_input` is typed `unknown` and never checked. The column is the right home (see §3), but before v1.0 the code must (a) type it, (b) refuse `null` on new revisions, and (c) prove on save that recomputing from it gives the stored share rows. Details in §3 A1–A4. |

Everything else is OK for v1.0. Items marked **V** are v1.3 work, recorded now so v1.3 needs only additive migrations or code.

## 1. Table by table, column by column

Legend: **OK** · **F** = blocks freeze · **S** = should, before v1.0, non-blocking · **V** = v1.3 work, nothing to do now.

### Shared column groups

| Column | Verdict | Note |
|---|---|---|
| `id TEXT PK CHECK (length(id) = 36)` | OK (C1) | `makeIdGenerator` lowercases and rejects anything that is not UUIDv4. **V:** at v1.3 the remote-apply decoder must run `isEntityId` on every incoming ID (the DB check only tests length). |
| `rev INTEGER NOT NULL DEFAULT 1 CHECK (rev >= 1)` | OK (C2) | Bumped +1 in the same statement as every update/tombstone, guarded by `WHERE rev = ?`. |
| `schema_version` | OK (C2) | One constant `SCHEMA_VERSION = 1` for all entity types in 001–003. Fine. When one entity type changes shape, that type gets its own constant. `bill_revision.schema_version` is also the format version of `allocation_input` (§3 A2). |
| `created_at` / `updated_at` / `deleted_at` | OK | UTC epoch ms, integer-checked. Informational only, never used to order or resolve conflicts (S2), except the R3-6 rename tie-break, which is allowed. On immutable rows `updated_at = created_at` always; harmless. |
| `MONEY_META`: `currency`, `iso_exponent`, `app_digits` | OK (S3, B1) | On every row that owns an amount whose currency could differ: `txn`, `bill_revision`, `payment_event`. See child rows below. |
| `amount(...)` | OK | Integer, 0..10^15−1 (GV-15), below 2^53. |

### `app_meta` (m001, m002)

| Column / row | Verdict | Note |
|---|---|---|
| `key`, `value` | OK | Device-local, not synced. |
| `currency_registry_version = 'iso4217-2026-09-17+app-1'` | OK | Its integer twin `CURRENCY_REGISTRY_REVISION = 1` is what `bill_revision.registry_version` stores. Both constants sit next to each other in `currency.ts`; keep them bumped together. |

### `person` (m001)

| Column | Verdict | Note |
|---|---|---|
| `id` | OK (C1, K1) | Me is a random UUID, not a constant. |
| `is_self` + `person_single_self` partial unique + `person_self_keep` trigger | OK (K1, R3-4) | One live Me, cannot be un-flagged or tombstoned. **V:** guest merge (R3-5) must insert the incoming guest Me **already tombstoned with its redirect**; the trigger only fires on UPDATE and the unique index ignores tombstones, so this works without changing the trigger. Merging an existing local Me row would need the trigger changed (triggers are droppable, cheap). |
| `display_name` 1..200 | OK (K3) | Names live only here; participants reference `person_id`. Rename conflict per R3-6. |
| `deleted_at` + `person_no_delete` trigger | OK (C4) | `get()` includes tombstoned people so old bills keep names. |
| (missing) `merged_into_person_id` | OK | **V:** nullable column added in v1.3 (K2). Not needed now. |

### `txn` (m001)

| Column | Verdict | Note |
|---|---|---|
| `kind`, `amount_minor`, money meta | OK | |
| `occurred_on` (YYYY-MM-DD) | OK (B8, R3-7) | Stored local date, never shifted. It is the FX lookup date sent unchanged in v1.1. |
| `occurred_tz` | OK, **S** | IANA zone at entry. Only `NOT NULL` in SQL; validate it is an IANA name (or `UTC`) in the domain before save, because it is permanent on immutable bill revisions. Not used for FX (R3-7). |
| `deleted_at`, `txn_live_by_date` | OK (C4) | |

### `bill` (m001) — mutable header

| Column | Verdict | Note |
|---|---|---|
| `id`, `rev`, `deleted_at` | OK (C3, C4) | `rev` bumps on every new business revision and on tombstone. This is useful at v1.3: two devices adding a revision to the same bill conflict on the header's `base_rev`, so the server sees it as an explicit conflict (no LWW). |

### `bill_revision` (m001 + m002) — immutable business revision

| Column | Verdict | Note |
|---|---|---|
| `id` | OK (C1, C3) | New row per business revision; immutability triggers in place. |
| `bill_id`, `bill_revision`, `UNIQUE (bill_id, bill_revision)` | OK for v1.0, **V** | `bill_revision` is the business number (R4/R5), separate from sync `rev` (C3). **V:** after a concurrent-revision conflict at v1.3, the losing device holds a local revision *n+1* that clashes with the remote *n+1*. Because the row is immutable and the UNIQUE is a table constraint, v1.3 needs a table rebuild that copies rows unchanged (not a history rewrite) to scope the uniqueness to confirmed revisions, or keeps unconfirmed revisions out of this table. Not fixable more cheaply now; record only. |
| `payer_person_id` | OK | FK to person; checked as a participant by `checkRevision`. |
| `total_minor` + money meta | OK | |
| `rounding_policy_id`, `calculation_version` | OK (PRD §6.1, I5) | See §3 A3 on keeping every engine version. |
| `registry_version` | OK, **V** | **V:** `checkRevision` compares the row's `iso_exponent`/`app_digits` with the **current** registry. At v1.3, a revision written under an older registry (or by a newer app) would be rejected on remote apply. For stored and remote revisions, the stored metadata is authoritative; only new local revisions are checked against the current registry. |
| `merchant` ≤200, `note` ≤2000 | OK | Private free text. Travels only inside the E2EE payload; never enters the merchant catalog without explicit opt-in (AGENTS.md). |
| `occurred_on`, `occurred_tz` | OK (B8, R3-7) | Same rules as `txn`. FX for a bill converts per revision (a new revision with a new date gets a new lookup). Defaults `1970-01-01` / `UTC` fill pre-002 debug rows only. |
| `allocation_input` | **F2** | See §3. |
| `bill_revision_by_date` | OK | |
| (no `deleted_at`) | OK (C4) | Revisions are never deleted on their own; the bill header's tombstone covers them. |

### `bill_participant` (m001 + m002) — immutable child

| Column | Verdict | Note |
|---|---|---|
| `bill_revision_id`, `person_id`, `UNIQUE (bill_revision_id, person_id)` | OK (K3, B7) | Person by FK, no name copy. |
| `share_minor` | OK | Inherits currency/exponent/digits from its revision. Safe because parent and child are both immutable, written in one transaction, and (at v1.3) travel as one aggregate (§2 E1). |
| `position` CHECK 0..19 + `bill_participant_position` UNIQUE `(bill_revision_id, position)` | OK (B2) | Together with `checkRevision` (positions exactly 0..n−1) this is unique and contiguous. Backfill (rowid order, trigger dropped and recreated identically inside the migration transaction) touches pre-002 debug rows only; acceptable because no user data exists. **S:** the upper bound 19 hard-codes `MAX_PARTICIPANTS = 20`; raising it later needs a table rebuild. Fine if PM treats 20 as fixed. |
| `bill_participant_by_person` | OK | Needed for "no delete if referenced" (B7) and settlements. |

### `bill_item` (m002) — immutable child

| Column | Verdict | Note |
|---|---|---|
| `bill_revision_id`, `position`, `UNIQUE (bill_revision_id, position)` | OK (R3-8) | Item order is part of the bill input and is stored. |
| `label` ≤200 | OK | Private, E2EE only. |
| `quantity` 1..999 | OK (M7) | |
| `gross_minor`, `discount_minor`, `CHECK (discount_minor <= gross_minor)` | OK | No own money meta: inherits from the revision (same reasoning as participants). |

### `bill_item_share` (m002) — immutable child

| Column | Verdict | Note |
|---|---|---|
| `bill_item_id`, `person_id`, `UNIQUE (bill_item_id, person_id)` | OK | That the person is a participant of the same revision is enforced by `checkRevision`, not by an FK. Acceptable because every write, including v1.3 remote apply (C6), goes through it. |
| `share_minor` | OK | Inherits revision money meta. |

### `payment_event` (m001) — append-only ledger

| Column | Verdict | Note |
|---|---|---|
| `id`, `CHECK (rev = 1)`, immutability triggers | OK (C5) | Port exposes `append` only. |
| `bill_id`, `payer_person_id`, `payee_person_id`, `CHECK (payer <> payee)` | OK | |
| `amount_minor` + money meta | OK | |
| `reverses_event_id` | OK (C5) | Corrections are reversal events. |
| `occurred_at` (UTC ms) | **F1** | Keep, but add `occurred_on` + `occurred_tz` (G-7). |
| `payment_event_by_bill` | OK | `listByBill` breaks ties by `rowid`, which differs per device after sync. Display order only; balances are order-independent. OK. |

### `bill_draft` (m001)

| Column | Verdict | Note |
|---|---|---|
| all | OK | Device-local, never synced, no `rev` by design (HO-0062). v1.3 enrollment snapshot must skip it. |

### `preferences` (m003, landed during this review)

| Column | Verdict | Note |
|---|---|---|
| all | OK | Device-local single row, no `id`/`rev`, never enqueued. If v1.3 decides `base_currency` is account-level and synced, that is an additive new entity, not a change to this table. |

## 2. `enqueue` call shape (C7)

`common.ts#enqueue` creates `opId` with `IdGenerator` inside the mutation's unit, sets `baseRev = newRev − 1`, and the v1.0 adapter drops the op. Shape matches S1 (the remaining S1 fields are filled by the v1.3 adapter). Every syncable write calls it; `bill_draft` and `preferences` correctly do not.

| # | Verdict | Finding |
|---|---|---|
| E1 | **S** (2 lines) | `bill.create` / `addRevision` enqueue only `('bill', billId, 'upsert')`. The new immutable revision is not named in the op. Add `enqueue(tx, ids, 'bill_revision', revisionId, 'append', 1)` next to the header op, so v1.3 sends the revision aggregate (revision + participants + items + shares, one E2EE payload) as an `append` that is never coalesced. Child rows are never separate ops. |
| E2 | **S** | `transaction.insertMany` enqueues an `upsert` with `newRev = 1` for every input row, including rows skipped by `ON CONFLICT DO NOTHING` (which may be at `rev` 3). At v1.3 that is a false op with a wrong `base_rev`. Enqueue only for IDs actually inserted (read existing IDs first, inside the unit). No data impact in v1.0. |
| E3 | OK | `opId` is a fresh UUIDv4 per mutation. The same op is reused on every *send* retry once v1.3 persists it in the same transaction (S1). A retried *mutation* is already idempotent by entity ID (`ALREADY_EXISTS`). |

## 3. `allocation_input` as the only home of component allocations

**Is it sync-safe? Yes**, with A1–A4. It sits in an immutable revision row, travels inside the same E2EE revision payload, and refers to participants by **position**, never by person ID or name. Positions are immutable within a revision, so a v1.3 person merge (K2 redirect) or a rename (R3-6) can never make it stale. The server never sees it. The engine input is integers only (minor units, basis points, positions), so JSON round-trips exactly (all values < 2^53).

**Is it reproducible with `calculation_version`? Only once A1–A4 hold.** Today a revision can be saved with `null` or any shape, and nothing checks that it produces the stored shares. A bad row saved in v1.0 is permanent.

| # | Blocks freeze | Requirement |
|---|---|---|
| A1 | **Yes** | Type it as the part of `BillInput` that rows do not hold: `{ items: { split: Split }[]` (index = `bill_item.position`), `components: ComponentInput[] }`. `participantCount` comes from participant rows, item `net` from `gross_minor − discount_minor`, and `quantum` from the **stored** `iso_exponent`/`app_digits` (10^(iso − digits)), never from the current registry. |
| A2 | No (already true) | Format version = `bill_revision.schema_version`; meaning = `calculation_version` + `rounding_policy_id`. No new column. A shape change bumps `schema_version` for `bill_revision`. |
| A3 | **Yes** | Save guard (in `checkRevision` or the save use case): rebuild `BillInput`, run `allocateBill`, and require `itemShares` = `bill_item_share` rows, `totals` = `bill_participant.share_minor`, `grandTotal` = `total_minor`. Reject otherwise. This is what makes I5 hold for stored data, and v1.3 remote apply runs the same guard (C6). |
| A4 | **Yes** | `null` is refused for new revisions (a bill without an item list still has the split of its total to store, however the editor models it). `'null'` is allowed only on pre-002 debug rows. |
| A5 | No | Keep every engine version forever. **V:** a device that receives a revision with an unknown `calculation_version` (from a newer app) shows the stored rows and does not recompute. **v1.4:** a hash or signature over shared bills needs canonical JSON (RFC 8785); not needed for v1.3. |

Component shares per participant are not stored as rows; they are recomputed from A1 for the breakdown and export. That is acceptable **because** A3 guarantees recomputation equals the stored totals. If Mobile prefers not to depend on recomputation for export, storing per-component shares as more immutable child rows is the alternative; not required.

## 4. Timestamps, local dates and the FX rule R3-7

- UTC epoch ms for `created_at`/`updated_at`/`deleted_at`/`occurred_at`: OK, informational only.
- `occurred_on` + `occurred_tz` on `txn` and `bill_revision`: OK. v1.1 sends `occurred_on` **unchanged** to `GET /v1/fx/daily?date=` and never converts it with `occurred_tz` (R3-7, `BE-032-fx-spike-notes.md`). v1.0 rows therefore need no migration for FX.
- **V (v1.1):** the rate snapshot (`rate` mantissa + `scale`, table date actually used, `fallback_from`, table `revision`, `source`, state `CONVERSION_PENDING`/converted) **must be a separate append-only table** keyed by `(entity_type, entity_id)`, not new columns. `bill_revision` is immutable and cannot be updated when a pending conversion completes. Use the same table for `txn` so there is one rule.
- `payment_event`: F1. Payments are in the bill's currency and are not FX-converted on their own; they still need the local date for display and filters (G-7, B8).

## 5. Answers to the HO-0155 check list

| Check | Result |
|---|---|
| Stable UUIDv4 IDs | OK (C1). v1.3 decoder validates format. |
| `rev` vs bill revision separation | OK (C3). Header `rev` bumps per revision; `bill_revision` rows immutable with their own number. |
| Tombstones | OK (C4) on `person`, `txn`, `bill`; immutable children use the header tombstone. |
| Immutability of child rows | OK. Triggers on `bill_revision`, `bill_participant`, `bill_item`, `bill_item_share`, `payment_event`. The m002 backfill lifts the trigger only inside its own transaction and recreates it identically. |
| `iso_exponent`/`app_digits` on every money row | OK. Present on every owning row; children inherit from their immutable revision. |
| `allocation_input` sync-safe and reproducible | Sync-safe yes; reproducible only after A1, A3, A4 (**F2**). |
| `enqueue` shape (C7) | OK, with E1/E2 (should, non-blocking). |
| `bill_participant.position` uniqueness | OK. |
| UTC vs local dates, R3-7 | OK on `txn`/`bill_revision`; **F1** on `payment_event`; v1.1 FX snapshot goes in its own table. |

## 6. Asks

1. **Mobile (MO-011):** F1 as m004; F2 (A1, A3, A4) in domain/use case with tests: save rejected when shares differ from recomputation; `null` refused; round-trip recompute equals stored rows for the golden vectors. E1/E2 when convenient. Reply on the handoff; BE re-checks m004 and closes BE-006.
2. **PM:** confirm `MAX_PARTICIPANTS = 20` is fixed for the life of the schema (the CHECK is permanent without a rebuild).
