# Data Model and Migration Plan (Planning Draft)

## 1. Modeling principles

- Use stable opaque IDs and schema versions for syncable entities.
- Preserve source facts separately from derived/display data.
- Store money as integer minor units plus currency code and the applicable exponent/metadata version.
- Store timestamps in UTC and transaction local date/timezone where required for reports and daily FX.
- Keep financial history auditable: append events/reversals instead of silently overwriting payments or accepted obligations.
- All cross-entity bill writes and associated outbox operations commit atomically in the local DB.
- Apply E2EE to private cloud payloads; avoid exposing merchant, participant, and financial content in server metadata.

## 2. Proposed logical entities

| Entity | Key relationships / purpose |
|---|---|
| `user_preferences` | UI language, format locale, timezone, base currency, privacy/consent settings. |
| `currency_metadata_snapshot` | Code, exponent, localized names/symbol data version, status/effective date. |
| `transaction` | Income/expense; original amount/currency, local date/timezone, optional FX snapshot, category, version. |
| `recipient_expense_projection` | Recipient-only obligation amount, inherited merchant/date/category, editable personal note/category overrides, personal transaction ID, shared bill/obligation ID, projection version; amount/link are locked and it never duplicates the full bill total. |
| `receipt` | Local encrypted source reference, source type (camera/image/PDF/email-shared/email-connector selected message), MIME/size/hash, provider/message reference only as needed, page references, OCR/text-extraction status and version; raw OCR remains private. |
| `merchant` | Canonical organization/brand, status, source/provenance, optional owner scope. |
| `merchant_alias` | Merchant name variants and locale/country context. |
| `merchant_branch` | Branch under merchant, address/phone/optional imprecise location and provenance. |
| `merchant_catalog_candidate` | Opted-in contribution with candidate fields, privacy-preserving receipt duplicate fingerprint, source account pseudonymous ID, verification status, distinct-account match count, report/review state, and minimal non-public provenance. |
| `merchant_catalog_review` / `catalog_vote` | Report/correction case, proposed action, Google-verified voter account ID (one unique vote/case), vote state, 2/3 decision threshold, 10-vote minimum, 14-day deadline, no-quorum state, appeal, and audit events. |
| `receipt_merchant_association` | Bill/receipt-to-merchant/branch link, printed raw labels, confidence, resolver version, confirmation state. |
| `bill` | Group/split event, bill currency, totals, tax/discount/fee policies, calculation and rounding versions. |
| `bill_item` | Quantity/price/gross/discount/net in bill currency. |
| `bill_charge` | Tax/fee/discount, basis, policy, allocated amounts. |
| `participant` | Local display name, optional account link; remains valid without account. |
| `friend_link` | Owner account, linked account or invite reference, selected-contact alias/identifier encrypted in the owner's vault, state, consent and timestamps. Full phonebook is never uploaded. |
| `bill_share` | Item-to-participant allocation in minor units and method/weight. |
| `obligation` | Participant amount due on a bill, assignment state, recipient account when verified. |
| `obligation_event` | Created, invited, delivered, accepted, disputed, declined, changed, settled events. |
| `payment_event` | Payer/receiver, amount in bill currency, timestamp, optional private note/attachment evidence retained until user deletion, external payment reference metadata as policy permits, idempotency key, optional reversal reference. |
| `fx_rate_snapshot` | Currency pair, rate date, source, retrieval timestamp, precision, normalized rate, status. |
| `account_device` | Device identity/status/revocation metadata; no raw DEK. |
| `sync_outbox` / `sync_conflict` | Encrypted pending operations, idempotency, version metadata, visible conflicts. |
| `consent_record` | Purpose, scope, notice version, user action/time; separate contact and catalogue sharing consents. |

These are logical entities, not a final physical schema. Relationship cardinality, local-vs-cloud ownership, and fields encrypted at rest/in transit need TDD review.

## 3. Important invariants

- Sum of item shares equals item net amount in the bill currency.
- Sum of participant obligations equals the confirmed bill grand total.
- A single shared bill/obligation ID is referenced by all authorized participants; assignment retry cannot create a second obligation.
- Payments and reversals reconcile to outstanding balances in bill currency; payment currency must match bill currency under the wizard decision.
- On accepted bill revision, reverse the prior ledger allocation and re-record/relink actual external payment evidence against the approved revision; never represent ledger reversal as a money transfer reversal.
- If actual payment exceeds the revised obligation, set `OVERPAID` and record the excess for visibility; any refund/settlement occurs outside the app and must be separately reflected through an auditable event.
- Original transaction/bill amount is immutable under display locale or base currency change.
- Converted amount references one immutable FX snapshot and a conversion/calculation version.
- Branch has a parent merchant; a receipt may have merchant but no branch.
- Raw receipt text and canonical merchant identity are distinct values with provenance.
- Removing a friend link does not silently delete shared bill/payment history.
- Account deletion removes personal profile/contact data and anonymizes retained shared history needed for ledger integrity; explicit retention and backup-deletion policy is required.
- Receipt attachment remains until user deletion; attachment tombstone/deletion does not delete the bill or payment ledger. Remote deletion cannot remove copies already downloaded/exported by recipients.
- Only explicit consent can move private merchant data into a shared/public directory.
- Merchant candidates are stored locally by default. Only after one-time opt-in are they submitted globally; verified records (matching receipts from two distinct accounts, deduplicated) become public. Branch address may be public; coordinates are excluded by the current choice.

## 4. Identity and sharing model

Keep local participant IDs stable. Linking a participant to an account adds a verified relationship; do not replace participant IDs with email strings. Emails are identifiers requiring verification and should not become foreign keys or visible global IDs. Assignment records refer to account IDs after secure matching. The recipient sees an obligation projection/inbox record tied to the shared bill; after acceptance, the wizard decision requires a recipient-owned expense linked to that same shared obligation.

Guest-to-account upgrade follows the wizard decision: after login, offer to merge local guest data and perform the merge only after explicit confirmation. Recommended baseline: retain stable IDs; auto-merge only exact ID matches with compatible versions; use deterministic exact-match keys for other entity types; route any field/version disagreement or fuzzy match to a user review queue. Commit the merge atomically/idempotently, preserve source history, and never overwrite cloud data silently. Global merchant contribution remains subject to separate opt-in.

## 5. Merchant/catalog model

Merchant and branch records feed the selected global directory, while receipt associations and source bills remain private. Model alias and address history so normalization changes do not rewrite receipt evidence. Duplicate merge should preserve old IDs as redirects/aliases and emit audit events. Never use an OCR fuzzy name alone as a uniqueness constraint.

## 6. Migrations and versioning

1. Establish migration tooling before the first persistent production release.
2. Version local schema, sync payload schema, crypto envelope, currency metadata, and financial calculation policy independently.
3. Migrations preserve original amounts, currency code, transaction date/timezone, source OCR, and audit history.
4. Test upgrade from every supported released schema, interrupted migration, low disk, encrypted DB migration, and rollback/recovery strategy.
5. Unknown mandatory sync/crypto versions fail closed with actionable upgrade messaging; do not partially apply financial changes.
6. Avoid destructive down migrations for financial records; use backups and forward-compatible migrations.
7. Any merge/rekey/reclassification of merchant or account-linked records produces audit evidence.

## 7. Decisions required before schema freeze

- Local/cloud split and exact server-visible metadata.
- Guest merge duplicate/conflict matching, interrupted-merge recovery, and local/cloud collision behavior (merge after user confirmation; exact matches automatic, ambiguous matches user-selected).
- Assignment revision adjustment after re-approval when partial payments exist.
- Friend/contact identity fields and deletion/retention rules.
- Global merchant candidate verification, source fingerprinting, moderation and address publication/removal details.
- Refund/overpayment/credit handling for externally recorded payments in bill currency.
- Currency registry versioning/redenomination and historical exponent handling.
