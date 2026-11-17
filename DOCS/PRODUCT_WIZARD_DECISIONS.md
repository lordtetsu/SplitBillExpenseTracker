# Product Wizard Decision Log

**Captured:** 10 November 2026  
**Status:** Choices selected by the user; detailed policy/technical design remains open.  
**Scope:** Planning decisions only. This log does not itself authorize implementation or replace approval of PRD v1.1.2.

## Confirmed choices

| ID | Wizard question | Selected choice | Product implication |
|---|---|---|---|
| WIZ-01 | What happens when someone is assigned a bill share? | **Wait for recipient approval.** | Assignment first appears as pending; tagging alone does not confirm debt. |
| WIZ-02 | What bill information is shared? | **Full bill details and receipt photo.** | Recipient can review the complete shared bill and source image; E2EE, access control, and retention apply. |
| WIZ-03 | How is it recorded in recipient account? | **Automatically create a personal expense after recipient approves.** | Expense links to canonical shared bill/obligation; retries or edits must not create duplicates. |
| WIZ-04 | How broad is merchant/branch database? | **Global directory for all users.** | Receipt detections contribute to the global merchant/branch catalog. Raw receipts, amounts, people, and uploader identity are not assumed public. |
| WIZ-05 | How does friendship work? | **Both people must accept.** | Friend relationship becomes active only after mutual acceptance. |
| WIZ-06 | Which UI languages launch initially? | **Indonesian, English, Mandarin, Spanish, Arabic, Hindi.** | Localization covers six language families; Mandarin has Simplified and Traditional variants, Arabic requires RTL. |

## Follow-up wizard choices

| ID | Wizard question | Selected choice | Product implication |
|---|---|---|---|
| WIZ-07 | What happens when an accepted bill changes? | **Ask recipients to approve again; preserve revisions and payment history.** | A bill revision does not erase prior approvals/payments; pending re-approval and adjustment behavior must be visible. |
| WIZ-08 | Does the app process payments? | **Record payments made outside the app.** | No transfer/payment rail in current scope; payment events record settlement evidence/status only. |
| WIZ-09 | When do global merchant candidates become visible? | **Ingest as catalog candidates; publish to everyone after verification.** | Every detected candidate can be queued for global processing; unverified entries are not public canonical results. |
| WIZ-10 | What happens to guest data at signup? | **Offer to merge local data into the account after login and confirmation.** | Merge is user-confirmed, idempotent, and must deduplicate entities without losing history. |
| WIZ-11 | Which Mandarin variants launch? | **Simplified and Traditional Chinese.** | Translation, font, input, search, and locale QA cover both variants. |
| WIZ-12 | What if a transaction currency has no FX rate? | **Save original currency and mark conversion pending.** | No fabricated/manual rate by default; reports exclude unknown converted amount and show pending status. |

## Second follow-up wizard choices

| ID | Wizard question | Selected choice | Product implication |
|---|---|---|---|
| WIZ-13 | What currency can a payment use? | **The bill currency only.** | Payment amount reconciles directly against the obligation; multi-currency settlement is outside current behavior. |
| WIZ-14 | Which branch fields are global? | **Merchant name and branch address; no coordinates.** | Directory may show address data; exact address normalization, public display, and sensitive address removal need policy. |
| WIZ-15 | When does a merchant candidate become public? | **After matching two independent receipts; reports trigger review.** | After one-time opt-in, candidate ingestion is automatic; threshold requires two distinct accounts and duplicate detection. Operational staffing/anti-fraud details remain open. |
| WIZ-16 | How are guest/account duplicates merged? | **Automatically merge certain matches; ask user about ambiguous matches.** | Merge must be idempotent, preserve history, and provide a review UI for uncertain entity matching. |
| WIZ-17 | How can email receipts be imported? | **Support both share/import and direct email connection.** | Direct connection needs provider OAuth, explicit mailbox/message selection, and narrow scopes; no silent inbox-wide processing. |
| WIZ-18 | Where does the app launch? | **Global release from the start.** | Country, legal, store, language, support, FX and catalog operations need a global launch plan. |
| WIZ-19 | Which OS versions are supported? | **The latest two major Android and iOS versions at launch.** | Define the release-date baseline and device matrix; reassess at each major app release. |
| WIZ-20 | How is global catalog contribution authorized? | **One-time opt-in before the first contribution.** | No receipt-derived candidate is sent globally before opt-in; after opt-in, eligible receipts may contribute candidates. |
| WIZ-21 | What counts as two independent receipts? | **Receipts from two different user accounts, with duplicate detection.** | Repeated uploads by one account cannot satisfy the publication threshold; duplicate detection must consider altered/recompressed copies. |
| WIZ-22 | How are recorded payments handled when a bill changes? | **Reverse old ledger entries and record them again against the revised bill.** | Keep an immutable audit trail; ledger reversal does not claim an external transfer was reversed. Re-entry must refer to the real payment and not create a duplicate transfer/payment. |
| WIZ-23 | What if the actual external payment exceeds the revised obligation? | **Mark overpaid; resolve outside the app.** | Do not silently convert excess into credit or initiate a refund; show excess and let users settle it externally. |
| WIZ-24 | What if the assigned email has no account? | **Send an invitation without bill details; share the bill only after account verification.** | Invitations must not expose financial data or reveal account existence; pending assignment can be linked after signup/verification. |
| WIZ-25 | Which account sign-in method launches? | **Google only.** | Google is the sole sign-in provider; use a verified Google account email for assignment matching. Email/Apple sign-in and email-passwordless flow are out of scope. |
| WIZ-26 | Which direct email import provider launches? | **Gmail only.** | Gmail receipt import is a separate, user-authorized connector; select messages explicitly and do not scan the inbox. |
| WIZ-27 | What does blocking a friend do? | **Stop new invites/assignments; retain shared bill history.** | Blocking does not erase existing shared financial records; previously downloaded data cannot be retroactively erased from another device. |
| WIZ-28 | Do friend requests expire? | **No automatic expiration.** | A request stays pending until accepted, declined, withdrawn, or blocked; notification frequency still needs a policy. |
| WIZ-29 | What happens to data when an account is deleted? | **Delete personal data; anonymize shared history that must remain.** | Shared bill integrity may be retained with identifying fields removed; exact retention and legally required exceptions must be defined. |
| WIZ-30 | What if the user loses access to Google? | **Recover Google access through Google; the app does not move the account.** | E2EE recovery keys recover vault content only when account/device access is available; account identity transfer is not supported in current scope. |
| WIZ-31 | How long are receipt attachments retained? | **Until the user deletes them; provide a separate attachment-delete action.** | Deleting a receipt image/PDF does not delete the bill; copies already downloaded by recipients may remain on their devices. |
| WIZ-32 | What reminder is sent for a pending assignment? | **One reminder after three days; recipient can disable it.** | Reminder is one-time, localized, and controlled by notification preferences. |
| WIZ-33 | Which notification channels are used? | **Push notifications only.** | App event/reminder notifications use push; generic email invitation to an unregistered assignee remains a separate onboarding flow. |
| WIZ-34 | What appears in push previews? | **Generic text without merchant or amount.** | Lock-screen content does not reveal financial details; full context is shown after opening the authenticated app. |
| WIZ-35 | Where is the app available at global launch? | **All countries supported by app stores, law, and providers.** | Availability follows country/legal/provider support; unsupported services need clear availability messaging and graceful degradation. |
| WIZ-36 | Does catalog opt-in include existing receipts? | **New receipts only; offer a separate choice for older receipts.** | Historical local candidates are not uploaded automatically when opting in; user may separately choose a backfill. |
| WIZ-37 | What happens when a merchant record is reported? | **Flag for review; temporarily hide when the report is credible.** | Define evidence/threshold for “credible,” reviewer authority, notice, appeal, and restoration if the report is rejected. |
| WIZ-38 | Who moderates the global catalog? | **The user community through voting.** | Corrections/hide/restore decisions use community votes; define quorum, vote eligibility, Sybil/fraud resistance, appeals, and audit rules. |
| WIZ-39 | Who may vote on a catalog review? | **Any Google-verified account; one vote per account per case.** | Enforce unique account vote, rate limits, and anti-abuse controls; quorum and outcome threshold remain open. |
| WIZ-40 | What threshold resolves a catalog vote? | **Two-thirds of votes cast; at least 10 votes; 14-day deadline.** | A decision needs at least 10 eligible votes and 2/3 support within 14 days; outcome if quorum is missed remains open. |
| WIZ-41 | What happens if a catalog vote misses quorum? | **Escalate the case to app support.** | Support handles unresolved catalog cases under a documented review process; interim visibility and response targets must be defined. |
| WIZ-42 | What is the catalog entry state during support escalation? | **Keep it hidden until support decides.** | Escalated cases remain non-public during review; define service response targets and appeal/restoration messaging. |
| WIZ-43 | What makes a report credible enough to temporarily hide a catalog entry? | **Two verified accounts report the same issue.** | Require distinct verified accounts and matching issue category before temporary hide; vote still determines the final community decision. |
| WIZ-44 | Which Spanish variant launches? | **Offer Latin American and Spain Spanish.** | Both locale variants are translated and reviewed; user can choose either. |
| WIZ-45 | Which Arabic variant launches? | **Modern Standard Arabic.** | Arabic uses MSA with RTL layout; regional dialect variants are not in the initial language scope. |
| WIZ-46 | What is the missing-language fallback? | **English.** | Use English for missing translations and as initial fallback if the device language is unsupported; keep each screen's language consistent. |
| WIZ-47 | What happens when an assignee rejects a bill share? | **Mark disputed; do not create the recipient's personal expense until agreement.** | Pending/disputed obligation remains visible to the sender but is excluded from the recipient's confirmed personal expense until resolved. |
| WIZ-48 | Who can propose a dispute resolution? | **Both parties may propose revisions; both must approve the resolution.** | Resolution is bilateral and versioned; define how changes affecting other bill participants are handled. |
| WIZ-49 | Who must re-approve a dispute revision? | **Every recipient whose obligation changes.** | Unaffected participants do not need to re-approve; each affected recipient must accept the new obligation version. |
| WIZ-50 | Do pending assignments expire? | **No automatic expiration; remain pending until accepted, declined, or canceled.** | Keep pending state indefinitely unless a participant takes an action; reminder policy remains one-time after three days. |
| WIZ-51 | Who can cancel an assignment? | **Sender may withdraw while pending; accepted assignment requires dispute.** | No unilateral cancellation of an accepted obligation; use the revision/dispute workflow after acceptance. |
| WIZ-52 | What evidence is stored for external payments? | **Optional note or attachment.** | Users can record a payment without proof; optional evidence is private, encrypted, and retained until separately deleted. |
| WIZ-53 | How long are payment proof attachments retained? | **Same as receipts: until the user deletes them.** | Payment proof can be deleted independently; deleting proof does not delete the payment ledger event. |
| WIZ-54 | What happens when catalog contribution opt-in is withdrawn? | **Stop future contributions; keep published entries; delete unverified candidates.** | Withdrawal does not remove already published shared directory records; unverified submissions are removed where possible. |
| WIZ-55 | What is recorded as the recipient's personal expense? | **Only the recipient's share; inherit merchant/date/category and link to the shared bill.** | The expense represents the assignee's own obligation, not the full bill total. |
| WIZ-56 | Which fields can the recipient edit on the personal expense? | **Notes and category only; amount and bill link are locked.** | Local metadata edits do not alter the shared obligation or calculation. |
| WIZ-57 | Can the recipient delete or hide the personal expense? | **Cannot delete; may hide it after settlement is paid.** | Hiding affects the recipient's personal list only; canonical obligation/payment history remains retained. |
| WIZ-58 | Are hidden recipient expenses included in reports? | **Yes; hide only from the personal transaction list.** | Hidden status is a presentation filter and does not change personal financial reports or shared ledger history. |
| WIZ-59 | Are unregistered-recipient invitations resent automatically? | **No; sender may resend manually.** | Avoid repeated unsolicited email; pending assignment remains until accepted/declined/canceled. |
| WIZ-60 | Can the user enter a manual FX rate when none is available? | **No; keep conversion pending until a rate is available.** | Preserve original amount/currency and do not invent or accept a user-entered rate. |
| WIZ-61 | How are selected phone contacts synced? | **Sync selected contacts encrypted; never upload the full address book.** | Only contacts the user explicitly selects are retained/synced, using the user's encrypted vault. |
| WIZ-62 | What is the minimum account age at global launch? | **13 years, subject to local law.** | Enforce country-specific age restrictions and parental-consent requirements where applicable; do not assume 13+ is permitted in every launch country. |

**Correction:** WIZ-25 supersedes the earlier wizard selection of Email + Apple + Google. The user explicitly changed the decision to Google only.

## Additional receipt-source requirement

The user specified that bills/receipts can come from **camera photos, imported images, PDF documents, and screenshots/images in email**. A follow-up wizard selected both share/import and direct email connection. Process only messages/content explicitly selected by the user; do not scan the whole inbox by default. Provider, OAuth scope, retention, and disconnect details remain open in the [Product Requirements Addendum](PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md).

## Remaining work after product choices

No further product wizard choice is required for the decisions captured above. The remaining items are implementation design, operational ownership, or legal/provider verification; they should not be treated as unanswered product preferences:

1. **Engineering:** define the exact versioned ledger/revision schema, idempotency keys, payment reallocation behavior, conflict recovery, and shared attachment access controls. Recommended defaults are in [Recommended Decision Baselines](RECOMMENDED_DECISION_BASELINES.md).
2. **Security/provider review:** verify Google sign-in and Gmail OAuth scopes, token/session lifecycle, E2EE key handling, selected-contact lookup, notification delivery, and revocation behavior.
3. **Data lifecycle:** set deletion and backup purge service targets, export format, legal holds, recipient-device copy limitations, and account deletion audit.
4. **Merchant operations:** implement issue taxonomy, duplicate/forgery detection, merge/split and correction paths, vote audit/appeals, support escalation, and moderation staffing/response targets.
5. **Global launch readiness:** produce country-by-country law/store/provider availability, currency/FX source coverage, OS device matrix, localization review coverage, accessibility criteria, and support plan.
6. **Product operations:** assign support, incident, analytics/privacy, budget/quota, and release scope/date owners. The existing approved PRD's delivery target must be reconciled against estimates and these dependencies.

Recommended initial privacy defaults: do not collect product analytics unless the user opts in; exclude receipt, contact, merchant, and financial content from diagnostics; use the CSV export already specified by the approved PRD and add a machine-readable JSON export for portability. These defaults are recorded in the recommendation baseline and remain subject to privacy review.

## Documents updated to reflect the wizard

- [Product Requirements Addendum v1.2](PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md)
- [Localization and Currency Specification](LOCALIZATION_AND_CURRENCY_SPEC.md)
- [Accounts, Friends, Contacts, and Assignment](ACCOUNTS_FRIENDS_CONTACTS_ASSIGNMENT.md)
- [Merchant and Branch Recognition](MERCHANT_AND_BRANCH_RECOGNITION.md)
- [Delivery Roadmap and Decision Register](DELIVERY_ROADMAP_AND_DECISIONS.md)
- [Remaining Requirements Checklist](REMAINING_REQUIREMENTS_CHECKLIST.md)
- [Recommended Decision Baselines](RECOMMENDED_DECISION_BASELINES.md)

## Approval note

The selected choices are treated as user requirements for planning. The global catalog, contact/account linking, and receipt sharing still need Privacy/Security review and final policy design before implementation. Keep PRD v1.1.2 labeled as the approved baseline until the addendum is formally versioned and signed off.
