# Event taxonomy — opt-in analytics — DRAFT for v1.3+

**Owner:** lt-analytics-support · **Date:** 2026-11-20 · **Status:** Draft. **Not implemented in v1.0** (DEC-T-015). Shipping any SDK needs a Mobile ADR; collection scope needs DevOps-Security review; Data safety must be updated by Release before the build ships.

## 1. Rules (apply to every event)

1. **Consent:** collection is **off by default**. Nothing is queued or sent before the user turns it on in Settings. Turning it off stops sending immediately and deletes the local queue.
2. **Identity:** a random install ID, reset when analytics is turned off or data is deleted. Never the Google account ID, email, Android ID, advertising ID, or the sync user ID.
3. **Allowed property types only:** enum (from a fixed list in this file), boolean, small integer **bucket** (`0`, `1`, `2-3`, `4-6`, `7+`), app version, OS API level, app locale (`en`/`id`/…), currency **count** (not codes).
4. **Forbidden fields — never, in any event, property, user property, crash breadcrumb or log:**
   - amounts, totals, balances, prices, tax/tip values, or anything derived from them (ranges included)
   - currency codes tied to a transaction
   - merchant, branch or store names; item names; categories typed by the user
   - participant/friend names, contacts, phone numbers, emails
   - receipt images, OCR text, notes, free text of any kind
   - precise or coarse location, IP-derived location beyond country
   - file names or export contents
5. Any new event or property is a change to this file, reviewed by DevOps-Security (PII review = none) before code.
6. Free-text fields are **not allowed** as property values, even if "sanitised".

## 2. Events

All events: **PII review = none · consent required = yes**.

| Event | Trigger | Properties (type) |
|---|---|---|
| `analytics_enabled` | User turns analytics on (first event sent) | `source` enum: `settings`, `onboarding_prompt` |
| `onboarding_completed` | Onboarding finished | `locale` enum |
| `expense_saved` | A personal expense/income is committed | `kind` enum: `expense`, `income` · `source` enum: `manual`, `receipt`, `share_intent` · `is_foreign_currency` bool |
| `split_started` | User opens the split flow for a bill | `entry` enum: `new_bill`, `receipt`, `existing_bill` |
| `split_completed` | Split bill committed | `method` enum: `equal`, `item`, `shares`, `percentage`, `fixed`, `hybrid` · `participant_bucket` bucket · `payer_is_me` bool |
| `split_abandoned` | Split flow left without saving | `last_step` enum: `participants`, `method`, `review` |
| `receipt_scan_completed` | OCR draft shown to the user | `outcome` enum: `ok`, `no_text`, `error` · `capture` enum: `camera`, `gallery`, `pdf` |
| `receipt_review_confirmed` | User confirms OCR draft | `fields_edited_bucket` bucket · `lines_edited_bucket` bucket |
| `payment_recorded` | A settlement/payment is recorded | `direction` enum: `paid`, `received` |
| `export_completed` | Export file produced or shared | `format` enum: `csv`, `json`, `text_summary` |
| `backup_completed` (v1.1+) | Backup file created | `destination` enum: `local_file`, `cloud` |
| `sync_result` (v1.3+) | A sync cycle ends | `outcome` enum: `ok`, `conflict`, `offline`, `error` |
| `local_data_deleted` | "Delete all local data" done | none (then the install ID resets) |

`analytics_disabled` is **not** an event: when the user turns analytics off we stop sending, not report it.

## 3. Mapping to KPIs

| KPI (ANALYTICS/KPI.md) | Events |
|---|---|
| North star: weekly bills split per active user | `split_completed` / weekly active install IDs |
| Split completion rate (PRD §12.1 ≥ 95%) | `split_completed` / `split_started` |
| OCR correction rate (baseline) | `receipt_review_confirmed.fields_edited_bucket` |
| D1/D7/D30 retention | any event per install ID by day since `analytics_enabled` |
| Sync success ≥ 99% | `sync_result` |

Retention measured this way covers only users who opted in; report it as such, never as the whole user base.
