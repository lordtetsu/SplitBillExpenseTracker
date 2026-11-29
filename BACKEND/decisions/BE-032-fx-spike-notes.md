# BE-032 — FX source spike: notes

- **Owner:** lt-backend-engineer · **Status:** Todo (rules recorded; vendor research not started) · **Train:** v1.1
- **Started:** 2026-11-23 (HO-0131) · **Related:** `DOCS/TEAM/product/MONEY_RULES.md` R3-7 and B8, `ADR-BE-001` §11.1 and S6, `REVIEW-MIGRATION-002.md` §4, BE-034 (OpenAPI for `GET /v1/fx/daily`).

Vendor research (licensed source, coverage, `date_tz`, publication time, weekend/holiday behaviour, corrections, licence, cost) has **not** started. This file collects the product rules the chosen source must satisfy.

## 1. Rate date — MONEY_RULES R3-7 (PM decision, 2026-11-20)

1. **The rate date is the row's stored local calendar date** (`txn.occurred_on`, `bill_revision.occurred_on`; B8), **sent unchanged** as `date=YYYY-MM-DD`.
2. The server answers with **the provider's table for that calendar date as the provider defines its day in `date_tz`**. Neither the client nor the server converts the stored date into `date_tz`. `occurred_tz` is never used for FX.
3. **Pending, never substituted.** If the date is in the future in `date_tz`, or its table is not published yet, the row stays `CONVERSION_PENDING` and is retried (S6: at most one attempt per date per hour, backoff). The app never uses another date for a day that will still be published.
4. **Weekend/holiday fallback:** when the provider never publishes a table for that date, the server returns the last table the provider published before it (`fallback: true`, `fallback_from`). Exact rule per provider: to be confirmed in this spike.
5. The table date actually used (`date`, or `fallback_from`), `revision`, `source` and `as_of` are stored with the client's rate snapshot and shown next to the converted amount. The original amount is always kept (CUR-006). A later provider correction (`revision + 1`) never changes a conversion already applied.
6. A bill converts per **revision**: a new revision with a different date makes a new lookup. Payments are in the bill's currency and are not converted on their own.

**Why (PM):** the user expects "the rate on the receipt's day", it is the date filters and reports already use, and the app stores no time of day, so converting would invent one. The error is at most one daily table.

## 2. Consequences for the server contract (BE-034)

- `date` is a plain calendar date validated as `YYYY-MM-DD`; the server never shifts it.
- **Date ahead of `date_tz` (refines ADR-BE-001 §11.1, two-way door, BE-034 not yet published):** a user east of `date_tz` can legitimately send a date that is already "today" for them but still "tomorrow" in `date_tz` (up to UTC+14). That day *will* be published, so the server returns **404 `FX_NOT_YET_PUBLISHED` + `Retry-After`** for any `date ≤ today(date_tz) + 1`. **400 `FX_DATE_IN_FUTURE`** is only for `date > today(date_tz) + 1`, which no real timezone can produce. The client keeps every non-200/304 as `CONVERSION_PENDING` anyway (S6).
- `FX_NOT_YET_PUBLISHED` also covers "today or yesterday in `date_tz`, provider not published yet".
- Snapshots stay append-only per `(date, base, revision)` (§11.1).

## 3. Consequences for the client schema (v1.1, Mobile)

- v1.0 rows need **no migration** for FX: `occurred_on` is already stored as entered.
- The rate snapshot lives in a **separate append-only table** keyed by `(entity_type, entity_id)`, because `bill_revision` is immutable (REVIEW-MIGRATION-002 §4).

## 4. Open for the spike (not started)

- Candidate licensed providers, their `date_tz`, publication time, weekend/holiday behaviour, correction policy, licence terms for redistribution to app clients, free-tier limits and cost. Verify on vendor pages at research time.
- Supported currency set vs the app's currency registry.
- Coverage start date (`FX_DATE_OUT_OF_RANGE`).
