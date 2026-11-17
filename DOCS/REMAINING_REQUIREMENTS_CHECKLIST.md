# Remaining Requirements Checklist

**Status:** Audit of the current planning package after the product wizard and applied recommendation baselines. This is a gap list, not an implementation plan.  
**Baseline:** PRD v1.1.2 plus choices in [Product Wizard Decision Log](PRODUCT_WIZARD_DECISIONS.md).

## 1. Audit result

The main product direction is documented: offline-first expenses and split bills, broad currency support, six initial language families (with Mandarin Simplified and Traditional variants), assignment requiring recipient approval, full bill/receipt visibility for assignees, linked recipient expense after acceptance, mutual friends, and a global merchant/branch directory populated from receipt detections.

The remaining work is primarily policy detail, operational scope, and acceptance criteria. These gaps should be closed before the affected API/schema/UX is frozen.

## 2. Highest-priority unresolved requirements

### P0 — Financial and sharing behavior

- [x] **Accepted bill changes:** Reapproval is required from each recipient whose amount changes. Preserve immutable revisions and payment history; reverse/reallocate ledger entries without implying an external transfer was reversed. See [recommended baselines](RECOMMENDED_DECISION_BASELINES.md).
- [x] **Assignment cancellation/expiry:** Pending assignments do not expire; sender may withdraw while pending; accepted assignments change through dispute/revision. Rejection is disputed, mutual approval is required, affected recipients re-approve, and generic invites are resent manually only.
- [x] **Payment meaning:** Record external payments only, in bill currency. No payment processing, automatic refund, or credit; excess is `OVERPAID` and settled externally.
- [x] **Payment evidence:** Optional note or attachment, independently deletable and retained until deletion. Attachment formats and size limits remain technical configuration.
- [x] **Personal expense projection:** Recipient's share only, linked to bill; inherits merchant/date/category; note/category can be edited; amount/link locked; cannot delete; can hide after paid while remaining in reports. Revision updates must be idempotent.
- [x] **Guest-to-account upgrade:** Require confirmation; exact compatible matches merge automatically; ambiguous/conflicting records go to user review; merge is atomic, idempotent, and resumable.
- [ ] **Account lifecycle:** Wizard decisions: delete personal data/anonymize necessary shared history; recover Google access through Google only, with no app transfer to a new identity. Define retention periods, backup deletion, pending assignments/friend links, device revocation, support messaging, Google email changes, and legal holds.

### P0 — Global merchant directory

- [x] **Candidate publication rule:** Wizard decisions: one-time opt-in for contribution; publish after matching receipts from two different accounts with duplicate detection; user reports trigger review. Reviewer roles, fraud handling, and response targets remain open below.
- [x] **Published fields:** Global listing includes merchant name and branch address, without coordinates. Raw receipt, amounts/items, participants, and uploader identity stay private. Additional public fields are out of initial scope.
- [x] **Uploader notice/choice:** One-time opt-in before first contribution; withdrawal stops future contributions, removes unverified candidates, and leaves published entries intact. The consent notice and withdrawal UX are design deliverables.
- [x] **Catalog contribution consent:** New receipts only after opt-in; old receipts require separate backfill consent. Guest/offline queue behavior is covered by the local-first recommendation baseline.
- [ ] **Moderation and abuse:** Wizard decisions: two verified accounts reporting the same issue trigger temporary hide; all Google-verified accounts get one vote per case; decision requires 2/3 support, at least 10 votes, within 14 days; no quorum escalates to support and entry stays hidden. Define issue taxonomy, Sybil resistance, fraud/spam/defamation handling, appeals, audit, and response targets.
- [ ] **Privacy and retention:** Define location precision, source retention, data-subject correction/deletion process, and directory behavior for closed/renamed businesses.
- [ ] **Offline ingestion:** Define how candidates queue locally and merge safely into the global directory after connectivity returns.

### P0 — Identity, friends, and contacts

- [x] **Sign-in and account matching:** Google only; verified Google email for assignment matching. OAuth scopes, token/session lifecycle, email changes, account discovery, and anti-spam limits require security/provider design.
- [x] **Contacts:** Sync only selected contacts in the E2EE vault; never upload the full phonebook. Keep contact identifiers private and use explicit lookup/invite requests for matching.
- [x] **Friends and blocking:** Mutual acceptance; requests do not expire; blocking stops new invites/assignments while preserving shared history. Reporting, visibility, and operational abuse controls remain design/owner work.
- [x] **Unregistered recipient invitation:** One generic invitation, no bill details; no automatic resend; sender can resend manually. Withdrawal invalidation and rate limits remain implementation details.
- [x] **Friend voice calls:** Accepted friend profiles offer audio-only WebRTC calls using backend signaling and ICE connectivity services; direct media is preferred with TURN relay fallback. No chat, recording, transcription, or media storage. Platform implementation, provider/stack, retention, and operational controls remain open before launch.

### P0 — Global scope and availability

- [ ] **Global release:** Wizard decisions: launch in every country supported by stores, law, and providers; support latest two major Android/iOS versions at launch. Define exact country/provider matrix, OS release-date baseline, device matrix, legal/privacy review, and support coverage.
- [x] Define language launch acceptance coverage: Indonesian, English, Mandarin Simplified/Traditional, Spanish Latin American/Spain, Modern Standard Arabic RTL, Hindi; English fallback. Translation review ownership remains an operational assignment.
- [ ] Define currency registry updates, retired/redenominated code handling, and cash rounding. Wizard decisions: if FX unavailable, retain original currency/pending; no manual FX entry.
- [ ] Define FX source availability, rate date/timezone semantics, weekend/holiday fallback, and correction policy as already identified in PRD/TDD.
- [x] **Age eligibility policy:** Minimum age is 13, subject to applicable local law; determine country-specific age/parental-consent controls before launch.

## 3. P1 completeness gaps

- [ ] **Product operations:** support contact, user feedback/bug reporting, dispute escalation, account recovery support, incident communications, and service status.
- [x] **Monetization:** No ads, paid tiers, or transaction fees in the initial release. Storage/OCR/catalog quotas and graceful behavior at quota require cost estimates.
- [x] **Notifications:** Push only; one assignment reminder after three days, recipient can disable; generic lock-screen preview without merchant/amount. Quiet hours and retry policy are implementation details; invitation email is separate.
- [ ] **Reports and budgets:** validate periods, categories, shared-vs-personal inclusion, pending FX treatment, multi-currency display, exports, and recurring transaction edge cases against the final PRD.
- [x] **Attachments:** Retain receipt/payment attachments until user deletes; allow attachment-only deletion. Accepted formats, size limits, compression, recipient-copy behavior, and offline storage need technical validation.
- [x] **Email intake product behavior:** Support share/open-in and Gmail connection with explicit message/attachment selection. OAuth scope, retention, disconnect, and provider approval need security/provider validation.
- [ ] **PDF/image processing:** Select/validate local PDF text extraction, page rendering, OCR path, encrypted/corrupt PDF behavior, file/page limits, attachment size/compression, and metadata cleanup.
- [ ] **Accessibility:** supported screen readers, contrast, font scaling, RTL, reduced motion, and acceptance ownership for each launch language.
- [ ] **Merchant corrections:** user-facing flow to suggest branch edits, see match confidence, undo a correction, and see when a global record changes.
- [ ] **Data rights:** Export format baseline applied: CSV plus JSON, with an authorization/inclusion manifest. Define deletion service targets, backup/object deletion, local device copies, legal retention exceptions, and deletion audit.
- [x] **Analytics:** Opt-in only; diagnostics and analytics exclude receipt, contact, merchant identity, and financial content. Event schema and retention need privacy/engineering review before collection begins.

## 4. Existing conflicts or details to align

- [ ] Update/version TDD v1.0.0, which predates PRD v1.1.2 and the wizard decisions; do not rely on it as current sign-off.
- [ ] Reconcile the confirmed 31 December 2026 delivery target with the present scaffold, team capacity, dependency estimates, and release gates.
- [ ] Add one traceability matrix mapping each PRD/addendum requirement to UX, domain/API, data owner, acceptance evidence, and status.
- [ ] Decide whether new requirements are included in the confirmed release scope or need a formal PRD scope/date change.
- [ ] Name accountable Product, Engineering, QA, Security/Privacy, Localization, and Directory Moderation owners.

## 5. Suggested closure order

1. Assignment state machine and bill-change/payment semantics.
2. Global directory ingest/publication/privacy/moderation policy.
3. Account lifecycle, guest migration, friend/contact and invitation rules.
4. Supported countries, OS matrix, language variants, currency/FX coverage.
5. Service operations, cost/quota, analytics/privacy, release owners and acceptance traceability.

## 6. Completion criterion

These items can be considered sufficiently planned when every P0 row has an owner, an approved decision or explicit non-goal, and testable acceptance criteria; the PRD/TDD version and release forecast are aligned; and the remaining P1 items have an owner and target milestone.
