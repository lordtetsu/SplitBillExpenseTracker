# Delivery Roadmap and Decision Register (Planning Draft)

## 1. Planning context

The confirmed PRD target is before 31 December 2026. As of 10 November 2026, the repository inspection shows a mobile scaffold and no visible backend/domain implementation. No team size, estimates, or release platform matrix were provided. Therefore this plan describes order and gates; it does not claim schedule feasibility.

## 2. Dependency-led roadmap

| Stage | Focus | Outputs / exit gate |
|---|---|---|
| 0. Align and decide | Scope, owners, capacity, decisions, traceability | PRD v1.2 addendum disposition; owners and estimates; technical decision log; risk-based forecast. |
| 1. De-risk platform | Encrypted local DB, OCR, crypto/recovery, currency/FX, account matching spikes | Evidence on Android/iOS, threat model, provider/library decisions or documented blockers. |
| 2. Local-first core | Guest onboarding, base currency, localized shell, expense/income, local persistence, split/payment domain | Offline vertical slice, durable data, deterministic financial invariants. |
| 3. Bill and merchant | Camera/gallery/email-shared image and PDF intake, multi-page receipt draft/correction, merchant/branch catalogue, export/report basics | User-confirmed extraction flow across source types; PDF/OCR limits and merchant/branch deduplication evidence. |
| 4. FX and friend assignment | Multi-currency pending conversion, friends/contacts, verified assignment inbox | Cross-currency reporting and idempotent obligation flow with consent/privacy review. |
| 5. Cloud vault and sync | Auth/device enrollment, E2EE backup/recovery, attachment backup, multi-device sync/conflicts | Restore drill via both recovery routes; secure device enrollment; no silent financial conflict resolution. |
| 6. Complete and release | Remaining PRD scope, hardening, localization, accessibility, compliance, beta/store readiness | Acceptance traceability complete; release gates and sign-offs satisfied. |

Stages may overlap only after dependencies are understood and owners/capacity support parallel work. A date-based sprint plan should be created after estimates; do not fabricate dates from the TDD's indicative schedule.

## 3. Critical path

1. Business rules and PRD/TDD reconciliation.
2. Local encrypted persistence and money/split invariants.
3. Offline receipt-to-confirmed-bill vertical slice.
4. FX provider/calendar and currency arithmetic.
5. E2EE vault/recovery plus multi-device key sharing.
6. Shared assignment identity/authorization and conflict semantics.
7. Cross-platform QA, restore/security review, store release.

High-risk integrations (OCR, encrypted local storage, E2EE, identity/assignment) should be spiked before dependent interfaces become expensive to change.

## 4. Decision register

| ID | Decision | Owner(s) | Status / needed by |
|---|---|---|---|
| DEC-PRD-01 | Approve or revise v1.2 addendum; define whether these requirements join 2026 release scope. | Product Owner | Open; wizard choices recorded, formal PRD sign-off needed before scope forecast. |
| DEC-LOC-01 | Initial languages: Indonesian, English, Mandarin Simplified + Traditional, Spanish Latin American + Spain, Modern Standard Arabic RTL, and Hindi; English fallback for missing strings/device locales. | Product + Localization | Languages, variants and fallback decided; translation coverage/review process open before localized UX freeze. |
| DEC-CUR-01 | Target all active ISO 4217 currencies; missing FX remains pending in original currency and manual FX entry is not allowed. Choose registry/FX source, metadata update, and redenomination behavior. | Product + Engineering | Product policy decided; technical source/registry open before storage/API schema freeze. |
| DEC-FX-01 | Provider, license, daily average calendar/timezone/fallback semantics. | Product + Backend | Open; before FX implementation. |
| DEC-ASSIGN-01 | Assignment waits for recipient approval; define expiry, dispute, cancel, and edit-after-accept behavior. | Product + Legal/Privacy | Acceptance choice decided; lifecycle details open before account assignment. |
| DEC-ASSIGN-02 | Share full bill and receipt; after acceptance create linked personal expense. Define exact fields, source changes, and retention. | Product + Privacy | Core choice decided; projection details open before API/data model freeze. |
| DEC-ASSIGN-09 | Recipient expense records only the assigned share and inherits bill merchant/date/category, linked to the canonical shared bill. Define local edit behavior and source-revision sync. | Product + Engineering | Projection shape decided; edit/sync details open before API/data model freeze. |
| DEC-ASSIGN-03 | Accepted bill changes require re-approval; reverse old ledger entries and re-record against the approved revision; excess external payments are marked OVERPAID and resolved outside the app. Preserve audit/evidence. | Product + Engineering | Behavior decided; exact ledger representation remains for technical design. |
| DEC-ASSIGN-04 | Unregistered recipient gets a generic invitation without bill details; share assignment only after account creation and email verification. | Product + Security | Sharing rule decided; invitation abuse/expiry/retry controls remain open. |
| DEC-ASSIGN-05 | Rejected assignment becomes DISPUTED; do not create recipient personal expense until resolved/agreed. Define resolution actions and actor permissions. | Product + Engineering | Dispute effect decided; resolution workflow open before assignment UI/API freeze. |
| DEC-ASSIGN-06 | Sender and disputed recipient may propose revisions; both must approve the same version. Define behavior when a proposal affects other bill participants. | Product + Engineering | Bilateral resolution rule decided; cross-participant effects open before split/assignment freeze. |
| DEC-ASSIGN-07 | Re-approval is required from each recipient whose obligation changes; unaffected participants do not re-approve. | Product + Engineering | Participant re-approval scope decided; versioned obligation implementation required. |
| DEC-ASSIGN-08 | Pending assignment has no automatic expiry; sender may withdraw while pending. Accepted assignment cannot be canceled unilaterally and must use dispute/revision. | Product + Engineering | Expiry/cancel actor decided; cancellation effects/audit state open before assignment freeze. |
| DEC-ASSIGN-10 | Generic invitation to an unregistered assignee is sent once; no automatic resend, sender may manually resend. Define rate limits and invite abuse controls. | Product + Security | Resend policy decided; rate-limit details open before invite implementation. |
| DEC-NOTIF-01 | Push only; one assignment reminder after three days, recipient can disable; lock-screen preview generic without financial details. Define quiet hours, delivery retry, other event preferences, and localized content. Generic unregistered-user email invite is separate. | Product + Mobile | Channel/cadence/privacy decided; preferences/content open before notification implementation. |
| DEC-AUTH-01 | Google only is the account sign-in provider; use its verified email for assignment matching. Define OAuth/OIDC scopes, token/session policy, recovery, email change, MFA and account deletion. | Product + Security | Provider choice decided; security/lifecycle details open before auth implementation. |
| DEC-FRIEND-01 | Friendship is mutual; define invite, discovery, block/unlink, and contact identifier policy. | Product + Security | Mutual acceptance decided; lifecycle details open before contacts/account lookup. |
| DEC-FRIEND-02 | Block stops new friend invitations and assignments but preserves existing shared bill/payment history. Define notification/sync access and already-downloaded data behavior. | Product + Security | Core block behavior decided; access details open before contacts launch. |
| DEC-FRIEND-03 | Friend requests do not expire automatically; they end on accept/decline/withdraw/block. Define reminder frequency and notification controls. | Product + Product Design | Expiration behavior decided; notification policy open before friend launch. |
| DEC-FRIEND-04 | Sync only explicitly selected contacts across the owner's devices as E2EE vault data; never upload the full address book. Define retained fields and unlink/revoke behavior. | Product + Security | Sync/privacy boundary decided; field/permission details open before contacts launch. |
| DEC-ACCOUNT-02 | Delete personal data and anonymize shared history required for ledger integrity. Define retention periods, backup deletion, pending assignment handling, and legal holds. | Product + Privacy/Legal | Policy direction decided; exact retention/deletion workflow open before account launch. |
| DEC-ATTACH-01 | Keep receipt images/PDFs until user deletion; allow attachment-only delete while retaining bill/ledger. Explain downloaded recipient copies. | Product + Privacy | Retention behavior decided; sync/delete propagation and storage details open before attachment sharing. |
| DEC-AUTH-02 | Lost Google access is recovered through Google; app does not transfer account/vault to a new Google identity. Clarify support UX and distinction from E2EE key recovery. | Product + Security | Direction decided; recovery messaging open before account launch. |
| DEC-MER-01 | Global merchant/branch directory; candidates are ingested and visible to all only after verification. Define allowed fields, consent/notice, moderation and deletion. | Product + Privacy | Scope and verification gate decided; publication/privacy controls open before catalog sync. |
| DEC-ACCOUNT-01 | Guest data is offered for account merge after login; perform only after user confirmation. Define duplicate/conflict and recovery behavior. | Product + Mobile | User-facing confirmation decided; merge policy open before auth upgrade flow. |
| DEC-PAY-01 | App records externally completed payments only; it does not process transfers. Define proof/reference, overpayment, credit, and refund behavior. | Product + Engineering | Processing boundary decided; settlement edge cases open before ledger freeze. |
| DEC-PAY-02 | Settlement payments use bill currency only. Define overpayment/refund/credit and proof/reference fields. | Product + Engineering | Currency rule decided; edge cases open before settlement schema. |
| DEC-PAY-03 | External payment evidence is optional note or attachment; deletion of evidence does not delete payment event. Define file limits and evidence visibility. | Product + Privacy | Evidence optionality decided; details open before payment UI/schema freeze. |
| DEC-MER-03 | Candidate becomes public after receipts from two distinct user accounts, with duplicate detection; reports trigger review. Define anti-fraud and moderation operations. | Product + Directory Operations | Independence rule selected; anti-fraud/moderation detail open before global catalog launch. |
| DEC-MER-04 | Global contribution uses one-time opt-in for new receipts; older local candidates require separate backfill choice. Define notice, guest/offline behavior, and withdrawal/deletion. | Product + Privacy | Consent/backfill scope decided; detailed lifecycle open before candidate sync is enabled. |
| DEC-MER-06 | Opt-in withdrawal stops future contributions, deletes unverified candidates, and leaves published shared directory entries intact. | Product + Privacy | Withdrawal policy decided; propagation and confirmation UX open before catalog sync. |
| DEC-MER-05 | Two Google-verified accounts reporting the same issue temporarily hide a public entry. Community voting determines correction/merge/split/hide/restore; one vote per verified account, 2/3 support, minimum 10 votes within 14 days; no quorum escalates to support and entry stays hidden. Define issue taxonomy, response target, Sybil resistance, notice/appeal, and restore process. | Product + Directory Operations | Rules selected; operational criteria open before catalog launch. |
| DEC-EMAIL-01 | Support share/import and direct Gmail connection with explicit message selection. Define minimum OAuth scopes, retention, and revoke. | Product + Security | Gmail selected; connector details open before integration. |
| DEC-GLOBAL-01 | Launch in all countries supported by app stores, law, and providers; support latest two major Android/iOS versions at launch. Define exact OS baseline/device matrix, country/provider availability matrix, and localization/legal readiness. | Product + Release | Availability policy decided; exact launch matrix and readiness open before release planning. |
| DEC-MER-02 | OCR confidence, matching threshold, catalog correction/moderation authority. | Product + Engineering | Open; before auto-resolution. |
| DEC-ARCH-01 | Local DB/ORM/SQLCipher integration and migration approach. | Mobile Lead | Open; before persistence implementation. |
| DEC-SEC-01 | Crypto suite/library/envelope/device-key sharing and recovery review. | Security + Engineering | Open; before cloud E2EE implementation. |
| DEC-PLAT-01 | Latest two major Android/iOS versions at launch; define release-date baseline/device matrix and app size/performance constraints. | Product + Mobile | Support policy decided; exact matrix open before release estimate. |
| DEC-PLAN-01 | Capacity forecast, release gates, and date/scope changes if required. | Product Owner + Leads | Open; continuous. |

## 5. Risk register

| Risk | Impact | Mitigation / trigger |
|---|---|---|
| Scope far exceeds visible implementation | Schedule or quality failure | Capacity-based estimate and evidence gates; escalate scope/date forecast early. |
| Assignment treated as debt without recipient consent | Financial/social harm and disputes | Wizard selected pending approval; implement visible pending/accepted states, source attribution, and dispute path. |
| Account lookup reveals registered email | Privacy/account enumeration | Generic responses, verification, throttling, security testing. |
| Currency formatting/rounding mismatch | Incorrect display or allocation | Currency metadata versions, integer minor units, deterministic tests and reviewed rules. |
| OCR merchant/branch false merge | Corrupted catalogue and history | Suggest-only fuzzy matching, user confirmation, provenance and undo/merge audit. |
| Global catalog leaks receipt/location data | Privacy exposure | Separate catalog candidates from receipts; publish only approved catalog fields, with provenance, consent/notice, moderation, and deletion controls. |
| E2EE/key sharing too complex or unvalidated | Data loss or confidentiality failure | Early POC, independent security review, recovery drill. |
| Translation coverage incomplete | Misleading/error-prone UX | Explicit supported-language list, fallback, critical-string QA. |
| Cross-currency payment semantics undefined | Wrong balances | Define whether payment currency differs and snapshot/fee rules before ledger schema. |

## 6. Planning cadence and artifacts

- Weekly cross-functional review of critical path, blockers, estimate confidence, and risks.
- Decision log records decision, options, rationale, owner, date, impacted docs/schema, and follow-up.
- Traceability matrix maps each PRD ID to UX flow, domain/API/data ownership, acceptance criteria, and evidence.
- Release forecast distinguishes committed scope, uncertainty, dependency status, and explicit approved changes.
- Security/privacy review is part of design gates, not a final-only checklist.

## 7. Sign-off checklist

- Product Owner approves scope changes and assignment semantics.
- Engineering Lead approves architecture and migration plan after spikes.
- Security/Privacy approves identity, contacts, E2EE, data sharing, and merchant directory policy.
- QA Lead approves acceptance coverage and device/localization matrix.
- Release owner confirms restore drill, store readiness, support and rollback plan.
