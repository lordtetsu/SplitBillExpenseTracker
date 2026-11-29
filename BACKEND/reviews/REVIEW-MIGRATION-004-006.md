# Review: local migrations m004–m006 and payment ledger vs the v1.3 sync contract (BE-006)

- **Reviewer:** lt-backend-engineer · **Date:** 2026-11-29 · **Handoffs:** HO-0196 (MO-059, m004/m005), HO-0211 (F2), HO-0216 (MO-016, m006)
- **Reviewed (HEAD 405c777, working tree):** `MOBILE/src/infrastructure/db/migrations.ts` (m004–m006), `MOBILE/src/infrastructure/db/repositories/{paymentEvent,category,transaction,bill}.ts`, `MOBILE/src/domain/ledger/{paymentEvent,settlement}.ts`, `MOBILE/src/domain/bill/bill.ts` (`checkAllocation`), `MOBILE/src/application/{payments,transactions,bills}.ts`.
- **Checked against:** `BACKEND/decisions/REVIEW-MIGRATION-002.md` (F1, F2/A1–A4, E1, E2), `BACKEND/decisions/REVIEW-ADR-MO-002.md` (C1–C7, S1–S5, and the new S6–S9 added with this review), ADR-BE-001 (Workers + D1; server sees ciphertext only).

## Evidence

- `npx jest __tests__/infrastructure/migration004.test.ts __tests__/application/payments.test.ts __tests__/domain/bill.test.ts __tests__/application/bills.test.ts` on Node 22.23.3: **4 suites, 60 tests passed**.
- Constraint probe: m001–m006 applied to an in-memory `node:sqlite` DB with `PRAGMA foreign_keys = ON`, then direct inserts into `payment_event` (bypassing the use case, as a v1.3 remote apply could). Results:

| Insert | m001–m006 today | With proposed m007 (R1) |
|---|---|---|
| Original payment P | accepted | accepted |
| Reversal R_A of P + correction P'_A (device A) | accepted | accepted |
| Second reversal R_B of P (device B, offline) | **rejected** (unique index) | rejected |
| Second correction P''_B of P (device B) | **accepted** | rejected (unique index) |
| Reversal whose amount differs from its target | **accepted** | rejected `PAYMENT_LINK` |
| Reversal of a reversal | **accepted** | rejected `PAYMENT_LINK` |
| Row with both `reverses_event_id` and `corrects_event_id` | **accepted** | rejected `PAYMENT_LINK` |
| Correction whose target is a reversal | accepted | rejected `PAYMENT_LINK` |
| Reversal whose target row is missing (out of order) | rejected (FK) | rejected (FK) |
| Valid reversal / correction of P'_A | accepted | accepted |

The use case (`correctPayment`) already refuses every bad case above, so v1.0 data written through the app is correct. The gaps matter for v1.3 remote apply, and for any future write path that skips the use case. `settlement.ts#signedMinor` trusts a reversal's own `amount_minor`, so a reversal with the wrong amount would silently corrupt balances.

## Verdict

**BE-006 can close.** F1 and F2 (m004, A1/A3/A4) and E1/E2 are done and tested. m005 and m006 are sync-safe. Nothing blocks the v1.0 freeze. One **should** item for Mobile (R1, cheap, additive), and one **required** contract item on the backend side (R2, now written into the sync contract).

## Required changes and notes

Severity: **High** = financial data can be wrong after sync if missing · **Medium** = defence in depth on immutable rows; cheap now · **Note** = v1.3 work, recorded, no v1.0 change.

| # | Sev | Owner | When | Change |
|---|---|---|---|---|
| **R1** | Medium | Mobile | Before v1.0 freeze if possible; **must** exist before v1.3 remote apply | New migration **m007** (do not edit m006 if any build with it left a dev device): (a) `CREATE UNIQUE INDEX payment_event_one_correction ON payment_event (corrects_event_id) WHERE corrects_event_id IS NOT NULL`; (b) a `BEFORE INSERT` trigger `payment_event_link_shape` that aborts `PAYMENT_LINK` when both links are set, when a reversal's target is missing, is itself a reversal, or differs in bill, payer, payee, amount, currency, `iso_exponent` or `app_digits`, and when a correction's target is a reversal or differs in bill, payer, payee or money meta. SQL below; verified with the probe. Why now: rows are immutable, so a bad link written by a bug can never be fixed, and creating the unique index later fails if such a row exists. Tests: the 6 bad rows in the table above are refused; `payments.test.ts` stays green. |
| **R2** | High | Backend (contract), Mobile (v1.3 adapter) | v1.3 (BE-020, sync adapter) | **Atomic units (S6).** A correction is two `append` ops (reversal + replacement) from one UnitOfWork. If ops are applied one by one on another device, two offline corrections of the same payment give: second reversal refused, second replacement accepted → the debtor's payment is **counted twice**. Contract now: every op enqueued in one `uow.run` carries the same `unit_id`; push and pull move whole units; remote apply inserts one unit per transaction; if any op in a unit fails a constraint or guard, **no** op of the unit is applied and the unit goes to `sync_conflict` (S5). No v1.0 port change: the v1.3 adapter assigns `unit_id` per `run`. R1(a) is the database-level backstop for the same case. |
| **R3** | Medium | Mobile (v1.3) | v1.3 remote apply | **Remote-apply validation of payment events (S9).** Remote apply must run the same structural checks as `recordPayment`/`correctPayment` (`isEntityId`, `isLocalDate`, `isTimeZoneName`, note length, amount range, payer ≠ payee, link shape) in a shared domain validator, not only in the use case. It must **not** run A19 `FUTURE_DATE` or the overpay check: a payment entered in Tokyo on D+1 is valid while it is still D in Jakarta, and overpay is a local confirmation, not an invariant. |
| N1 | Note | Backend | v1.3 | **Causal order (S7).** `payment_event.reverses_event_id`/`corrects_event_id` and `txn.category_id` are FKs with `foreign_keys = ON`. Safe if: the client pushes units in commit order, the server appends in arrival order with a per-vault sequence (S2), and pull applies strictly in sequence. An op whose referenced row is still missing is **held** and retried, never dropped or applied without the FK. |
| N2 | Note | Backend / Mobile | v1.3 | **Who resolves a duplicate correction (S8).** The server cannot see `reverses_event_id` (E2EE). Baseline: the first unit in server sequence is applied; a later conflicting unit is a `sync_conflict` on every device that pulls it, resolved by the user with a new correction plus a synced dismissal of the losing unit. Option to evaluate in BE-020 with DevOps-Security: an opaque uniqueness claim per unit (keyed hash of `reverses:<target id>` under a vault key) so the server answers `409` at push time and the losing unit never enters the log. It leaks "this unit is a reversal" unless every payment unit carries a claim; needs the v1.3 crypto review. Not decided now. |
| N3 | Note | Mobile | v1.3 | **Bill tombstone vs concurrent payment.** `deleteBill` refuses a bill with payments, but only locally. Device A deletes a bill (no payments on A) while offline device B records a payment on it; the payment `append` does not touch the bill header `rev`, so the server sees no conflict. Rule: on apply, a payment for a tombstoned bill, or a bill tombstone where live local payments exist, becomes a `sync_conflict` (restore the bill or keep it deleted with the payment visible in history). Never drop or hide a payment silently. |
| N4 | Note | Mobile | v1.3 | **Default categories are per-device rows.** `seedDefaults` inserts each default with a fresh UUIDv4, so two devices (or a guest merge) produce two `food` categories with different IDs. Plan: merge by `(kind, default_key)` with a nullable redirect column `merged_into_category_id` (additive, same pattern as person K2); `txn.category_id` keeps pointing at the old ID and readers follow the redirect. No v1.0 change; do **not** switch to derived IDs (C1 stays UUIDv4). Category rename is not a financial fact; rename conflicts follow R3-6. |
| N5 | Note | Mobile | from v1.3 GA | **`schema_version` meaning.** m004–m006 added fields to `payment_event` and `txn` without bumping `SCHEMA_VERSION = 1`. That is fine: no row has been synced, so version 1 means "the shape at the first sync release". From v1.3 GA on, a new optional field needs no bump (decoder defaults it); a new required field or a change of meaning bumps that entity type's own constant. The v1.3 decoder must accept `txn.category_id = null` (pre-m005 rows). |

### m004 (HO-0196)

| Item | Result |
|---|---|
| F1 `occurred_on` + `occurred_tz` on `payment_event` | **Closed.** ADD COLUMN with `''` default plus `payment_event_local_date` insert trigger (GLOB date, zone length 1..64) gives NOT NULL semantics for every new row, local and remote. The domain additionally runs `isTimeZoneName` (R3 for remote). |
| Backfill (UTC date of `occurred_at`, zone `UTC`) | OK. Debug rows only; the date is true for the zone it names; nothing invented. Trigger lifted and recreated identically in the same migration transaction (`migrate.ts` commits migration + `user_version` together). |
| `payment_event_by_date` | OK. |
| F2 A1/A3/A4 (`checkAllocation`) | **Closed.** Typed `{items[k].split, components}`, structural check rejects `null` and wrong shape, quantum from stored `iso_exponent`/`app_digits`, `allocateBill` result must equal stored item shares, participant totals and grand total; a throwing split is a rejection, not a crash (good for remote payloads). HO-0211: missing item share read as 0 is consistent with not storing zero shares. |
| E1 (`bill_revision` append op) | **Closed** (`bill.ts` lines 239, 271). |
| E2 (`insertMany` enqueues only inserted IDs) | **Closed** (`transaction.ts` lines 100–115, also dedupes repeated IDs in one batch). |

### m005 (HO-0196)

| Item | Result |
|---|---|
| `category` table | OK: UUID id, sync cols, tombstone, `archived_at` (soft hide, mutable, non-financial). See N4. |
| `txn.category_id` (nullable FK), `txn.note` | OK: mutable fields of a mutable entity, travel in the `txn` upsert payload. `note` is private free text, E2EE only. See N1 (FK order) and N5. |
| 4 `preferences` columns | OK: device-local, never enqueued. If v1.3 makes language/locale/zone account-level, that is a new synced entity, not a change here. |

### m006 (HO-0216)

| Item | Result |
|---|---|
| `payment_event.note` | OK: immutable, private, E2EE only; the replacement copies the original's note, the reversal carries `''`. Never logged (keep it out of sync error codes too). |
| `corrects_event_id` | OK as a label, but **not constrained** (probe): add R1(a)+(b). |
| `payment_event_one_reversal` partial unique index | **Safe for the outbox** and correct (A20). It makes a second reversal fail on apply, which is what we want, **provided** the replacement in the same unit fails with it (R2). |
| Reversal rule (amount counts negative, never means money moved back) | OK in the domain. Shape not enforced in the DB (R1(b)); remote apply needs R3. |
| Idempotent retry (`reversalId` reused → returns the committed pair) | OK. Each event's `op_id` is created in the same unit; the event ID is the entity key, so a replayed remote op is `ON CONFLICT (id) DO NOTHING`. |

## R1 proposed m007 (verified with the probe; Mobile owns the final text)

```sql
CREATE UNIQUE INDEX payment_event_one_correction ON payment_event (corrects_event_id)
  WHERE corrects_event_id IS NOT NULL;

CREATE TRIGGER payment_event_link_shape BEFORE INSERT ON payment_event
  WHEN (NEW.reverses_event_id IS NOT NULL AND NEW.corrects_event_id IS NOT NULL)
    OR (NEW.reverses_event_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM payment_event o WHERE o.id = NEW.reverses_event_id AND o.reverses_event_id IS NULL
        AND o.bill_id = NEW.bill_id AND o.payer_person_id = NEW.payer_person_id
        AND o.payee_person_id = NEW.payee_person_id AND o.amount_minor = NEW.amount_minor
        AND o.currency = NEW.currency AND o.iso_exponent = NEW.iso_exponent AND o.app_digits = NEW.app_digits))
    OR (NEW.corrects_event_id IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM payment_event o WHERE o.id = NEW.corrects_event_id AND o.reverses_event_id IS NULL
        AND o.bill_id = NEW.bill_id AND o.payer_person_id = NEW.payer_person_id
        AND o.payee_person_id = NEW.payee_person_id AND o.currency = NEW.currency
        AND o.iso_exponent = NEW.iso_exponent AND o.app_digits = NEW.app_digits))
  BEGIN SELECT RAISE(ABORT, 'PAYMENT_LINK'); END;
```

The trigger checks new inserts only. The unique index reads existing rows: app-written rows cannot have two corrections of one event (`correctPayment` refuses `ALREADY_REVERSED`), so it builds on any app-written DB; a dev DB with hand-inserted duplicates would fail and should be wiped.
