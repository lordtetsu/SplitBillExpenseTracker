# Recommended Decision Baselines

**Purpose:** Apply straightforward implementation recommendations to the planning baseline so user-facing decisions are not reopened unnecessarily. These are planning defaults, not proof that a vendor, library, or legal policy is production-ready.

## 1. Financial revisions and payments

- Keep each accepted bill as an immutable, versioned revision with an audit trail.
- After a revision, reverse the old ledger allocation and re-record the actual external payment against the approved revision. A ledger reversal never claims that money moved back.
- A revised obligation remains pending until each recipient whose amount changed approves the new version. Only then update the recipient's expense projection.
- Preserve actual payment evidence and stable payment IDs through reallocation so sync/retry cannot create a second payment.
- If actual payment exceeds the approved obligation, mark `OVERPAID`; do not create automatic credit/refund. Resolution is outside the app and is recorded as an auditable event.
- Recipient expense projection records only that recipient's share, links to the canonical obligation, inherits merchant/date/category, permits note/category override only, cannot be deleted, and may be hidden after settlement while remaining in reports.

## 2. Guest-to-account merge

- Ask for explicit confirmation after Google sign-in before merging guest data.
- Auto-merge only stable-ID exact matches with compatible versions. Use deterministic unique-key matches only when all source facts agree.
- Route any field disagreement, fuzzy match, or uncertain identity to a user review list; never choose the newest value silently.
- Make the merge atomic and idempotent, preserve source IDs/history where possible, and retain a recovery checkpoint so interrupted merges can resume or roll back safely.
- Do not submit historical merchant candidates to the global catalog as a side effect; backfill requires the separate consent already selected.

## 3. Global merchant catalog

- Every receipt-derived candidate is saved locally. Submit future candidates only after one-time opt-in; old receipts require separate backfill selection.
- Publish only merchant name and branch address; exclude coordinates, receipt images, items/amounts, uploader identity, and participant data.
- Require matches from two distinct Google-verified accounts and duplicate detection before public listing. Duplicate detection must handle exact/recompressed copies and must not expose source receipts.
- Use one vote per Google-verified account; require 2/3 support, at least 10 votes, within 14 days. Escalate no-quorum cases to app support and keep the entry hidden until decision.
- Two verified accounts reporting the same issue category can temporarily hide a listing. Community outcome, support decision, merge/split, and restoration are auditable.
- Withdrawal stops future submissions and deletes unverified submissions; published entries remain in the shared directory per the user's decision.

## 4. Gmail receipt import

- Use explicit Google authorization and request the narrowest feasible read-only access. No inbox-wide scanning or automatic receipt discovery.
- The user selects each message or attachment to import. Process only selected receipt content; avoid retaining unrelated email body, headers, or thread history.
- Offer disconnect/revoke controls and clear stored tokens on disconnect. Do not include bill details in invitation email or push preview.
- Validate final OAuth scope/provider requirements through a security review before integration; if the provider's available scope is broader than the UX implies, explain it before consent.

## 5. Currency and FX

- Use ISO currency codes and versioned currency metadata; store all financial amounts as integer minor units with currency and exponent metadata.
- Keep bill calculation in bill currency; payment events must use that currency.
- Use a provider adapter for daily average FX. Store immutable rate snapshots including source and rate date. If no rate is available, retain original currency and `CONVERSION_PENDING`; manual rates remain disabled.
- Do not choose an FX vendor until coverage, historical rates, licensing, date semantics, rate limits, and global availability are compared in a technical spike.

## 6. Data lifecycle, privacy, and recovery

- Keep receipt/payment attachments until user deletion; support attachment-only deletion with tombstones while retaining bill/payment ledger data.
- Deleting an account removes personal identifiers and anonymizes shared history required for ledger integrity. Purge app-managed private attachments and backups according to a documented deletion workflow; copies already downloaded by recipients cannot be remotely erased.
- Keep only selected contacts in the user's E2EE vault; never upload the full address book. Send identifiers for matching only in an explicit lookup/invite flow.
- Treat Google account recovery and E2EE key recovery as separate. Do not transfer a vault to a new identity without a newly approved recovery design.
- Keep analytics/diagnostics free of financial/contact/receipt content.
- Do not collect product analytics unless the user opts in. Diagnostics must exclude receipt contents, contacts, merchant identities, and financial amounts.
- Keep the approved PRD's CSV export and add a documented JSON export for machine-readable portability; export only data the requesting account is authorized to access.

## 7. Defaults that require technical evidence, not another product wizard

- PDF/image limits, local extraction/OCR implementation, database/SQLCipher compatibility, crypto suite/key sharing, FX vendor, Gmail OAuth scope, notification delivery, and global app-store/OS matrix require engineering/security/provider validation.
- Exact retention periods, country-specific availability, data-rights workflows, product age policy, legal holds, support response targets, abuse moderation staffing, budget/quotas, and service pricing require named operational/legal owners and capacity estimates.
- Until those reviews are complete, keep the current user-selected product behavior and label operational/service availability as conditional on legal, provider, security, and store readiness.

## 8. Product defaults applied during the gap review

- Analytics are opt-in and contain no sensitive financial or contact payloads.
- Data export supports the existing CSV requirement plus JSON for portability, with authorization checks and a clear inclusion manifest.
- Features requiring an external support or moderation team are not considered globally available until staffing and response ownership are assigned.
- Keep monetization, advertising, and paid tiers out of the initial release until the core product and operating costs are validated; do not add financial transaction fees because the app does not process payments.
