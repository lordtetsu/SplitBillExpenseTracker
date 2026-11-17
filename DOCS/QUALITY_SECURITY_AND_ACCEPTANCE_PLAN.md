# Quality, Security, and Acceptance Plan (Planning Draft)

## 1. Quality goals

1. No incorrect or silently changed financial totals.
2. Offline capture remains reliable and durable.
3. Assignment/sync retries never duplicate obligations or payments.
4. Contact, account, receipt, and location data remain private by default.
5. Language/locale/currency changes do not mutate persisted financial facts.
6. OCR and entity matching are suggestions users can inspect and correct.

## 2. Test layers to plan

| Layer | Coverage |
|---|---|
| Domain unit/property | Money arithmetic, currency exponents, rounding, split policies, FX, obligation/payment invariants, merchant normalization. |
| Persistence integration | Atomic writes, encrypted DB behavior, schema migrations, restart durability, attachment references, outbox atomicity. |
| API/security integration | Authz by owner/role, account enumeration resistance, invitation scope, idempotency, RLS/access boundaries, revocation. |
| Crypto/recovery | Wrong key, passphrase path, recovery path, key rotation, ciphertext tampering, multi-device enrollment, restore drill. |
| Mobile E2E | Guest offline expense, OCR correction, bill split, assignment inbox, friend selection, payment, locale/currency settings, FX pending/resolve, backup restore. |
| Resilience | Airplane mode, intermittent network, duplicate requests, app kill during write/upload/restore, clock/timezone changes, low disk, expired auth. |
| UX/accessibility | Screen readers, font scaling, long translations, RTL, color contrast, consent clarity, currency ambiguity, dispute and recovery flows. |
| Data quality | OCR sample corpus across camera images, email-shared screenshots/images, and PDFs; multi-page extraction, merchant/branch deduplication, false-merge rate, localized receipt formats, correction audit. |

## 3. Acceptance scenarios

### Globalization and currency

- Change UI language, locale, and timezone independently; data values and stored source currency remain unchanged.
- Parse currency input across locales and currency exponents; ambiguous symbols require a code/context.
- Split a bill in zero-, two-, and three-decimal currencies; allocated minor units sum exactly to the bill total.
- No mixed-currency report total is shown without a valid labeled conversion snapshot.
- Offline FX stays pending; later rate application records source/rate date and does not rewrite original transaction values.
- Manual FX entry is unavailable; unsupported/missing provider rate remains pending and never uses an invented/user-entered conversion.

### Assignment/friends

- A guest bill with name-only participants is fully usable.
- Invite/lookup responses do not reveal account existence to unauthorized users.
- An invitation to an unregistered email contains no bill, amount, merchant, participant, or receipt detail; after signup/email verification, the pending assignment is linked and shared once.
- Generic unregistered-user invitations are not resent automatically; a sender-initiated manual resend remains generic and rate-limited.
- Blocking a friend prevents new invites/assignments while retaining existing shared financial history; access and limitations for copies already downloaded are explained.
- Assign to a verified user; after offline retry and duplicate delivery exactly one inbox obligation exists.
- On acceptance, create exactly one recipient expense for that recipient's share only; inherit bill merchant/date/category and retain a link to the shared bill.
- Recipient can edit note/category only; amount and shared bill link remain locked, and local edits do not change settlement or the shared bill.
- Recipient cannot delete the expense projection; after settlement it can be hidden from the personal list while shared obligation/payment history remains intact.
- Hidden recipient expense remains included in reports and totals; hiding does not mutate financial source data.
- Pending assignment is distinct from accepted debt; recipient can dispute according to approved policy.
- A rejected assignment becomes disputed and does not create the recipient's personal expense until an agreement/resolution is recorded.
- Sender and recipient can propose a dispute revision; no personal expense is created until both approve the same revision, with proposals and decisions auditable.
- If a revision changes obligations for other recipients, each affected recipient must approve the new version; unaffected participants are not prompted to re-approve.
- Pending assignment sends only one reminder after three days when enabled; disabling reminders prevents further assignment reminder notifications.
- Pending assignment does not expire automatically; it remains until accepted, declined/disputed, or canceled, including after app restart/device sync.
- Sender can withdraw a pending assignment; accepted assignments cannot be canceled unilaterally and must use the dispute/revision flow.
- Shared payment and reversal reconcile on both devices without duplicate ledger events.
- Record an externally completed payment with no evidence, an optional note, or an optional attachment; each variant reconciles and evidence deletion does not erase the ledger event.
- Payment proof attachment follows receipt retention (until user deletion); deleting the proof leaves payment history intact and removes the app-managed attachment copy.
- When a revision lowers the obligation below an externally recorded payment, show `OVERPAID` and do not silently create credit/refund; external resolution is recorded/audited separately.
- Contact permission is requested only on explicit action; selecting one contact does not upload the full address book.
- Selected friend/contact shortcuts sync across the user's devices only as E2EE data; unselected phonebook entries are not read/uploaded or included in sync.

### Voice calling

- An accepted friend profile offers voice calling; no chat action, text channel, or messaging history exists.
- Only authenticated accounts with an active mutual friend link can initiate or receive calls; blocked users, revoked devices, and stale sessions fail closed.
- Microphone permission is requested only when starting or answering a call. The feature does not request camera access.
- Call setup works through backend signaling and generic incoming-call push. WebRTC prefers direct media; TURN relay is allowed as a connectivity fallback and is documented as a relay path.
- Audio is not recorded, transcribed, or stored by the service. Diagnostics contain no audio, bill/receipt data, or unnecessary contact identifiers.
- End, decline, timeout, network loss, duplicate invite, and simultaneous-call cases reach a clear terminal state without leaving a live session or permitting replay.

### Merchant/branch

- Upload a receipt and correct OCR merchant/branch values before save.
- Import image from gallery/email share and a multi-page PDF; select relevant page(s), extract text/OCR offline where supported, and correct the draft before saving.
- Connect an approved email provider, select only an individual message/receipt, import its chosen image/attachment, then revoke access; unselected inbox messages are not ingested.
- Reject/report unsupported, encrypted, corrupted, oversized, or page-limit-exceeding documents without losing the original local bill draft.
- Same chain with different branch addresses remains separate.
- Same branch with common alias variation is suggested, not blindly merged when ambiguous.
- Re-import and sync do not create duplicate records.
- User correction is auditable; raw receipt wording is retained separately from canonical catalogue values.
- Receipt-derived candidates remain local until the user opts in once to global catalog contribution; after opt-in, only approved public fields can be published after verification, with clear notice/retention policy and no source bill exposure.
- A merchant is not publicly canonical after one receipt; publish only after the two-independent-receipt rule and create review work when users report a record.
- Reports from two distinct Google-verified accounts with the same issue category temporarily hide a public entry until review. Dismissal restores visibility with an audit trail.
- Community vote outcomes for catalog corrections/hide/restore are auditable and protected against duplicate-account/Sybil voting according to the approved eligibility/quorum policy.
- Only Google-verified accounts can vote and each account is accepted once per case; repeated submissions cannot add votes.
- A catalog decision requires at least 10 votes, 2/3 support, and closes within 14 days; a no-quorum case is escalated to app support and audited.
- A public catalog entry under no-quorum support review remains hidden until support decides and the result is audited.
- The two receipts must come from different accounts; duplicate/recompressed uploads of one receipt do not count twice.
- Global catalog shows merchant name and branch address only; no coordinates or receipt/transaction/uploader data is exposed.

### Core financial security

- Tampered ciphertext, wrong key, revoked device, expired token, and unauthorized recipient access fail closed.
- Diagnostics contain no amount, merchant, participant, contact identifier, OCR text, attachment, or key.
- Push previews are generic and contain no merchant, amount, participant, or transaction details; assignment details appear only in the authenticated app.
- Backup restore is verified on a clean device through both approved recovery paths.

## 4. Privacy/security review gates

- Data-flow diagram and field classification for local, account metadata, encrypted cloud, shared bill, contacts, merchant directory, logs, push/email.
- Threat model for account enumeration, malicious assignment, impersonation, duplicate/replay operations, friend abuse, contact leakage, OCR injection, malicious PDF/image payloads, compromised device, E2EE recovery, and catalog poisoning.
- Consent copy and purpose-specific retention for contacts, account linking, receipt sharing, location, and shared merchant catalog.
- Authorization review: sender, recipient, group member, device, and revoked-user cases.
- Independent crypto review before production cloud backup/sync.
- Data deletion/export/restore drill and support process.
- Account deletion removes private profile/contact data and anonymizes retained shared bill history; verify effects on other participants, backups, pending assignments, and already-downloaded device copies.
- Receipt attachment stays until user deletion; deleting it removes the app-managed attachment/backup while retaining bill amounts and ledger. UX explains limits for recipient copies already downloaded/exported.

## 5. Release gates

- PRD requirement-to-acceptance traceability is complete for the release scope.
- Core calculations and all cross-currency/payment invariants pass agreed verification.
- Offline persistence, migration, interrupted writes, and restore behavior are evidenced on supported iOS/Android matrix.
- No critical/high open security or privacy findings; exception process requires explicit sign-off.
- E2EE recovery and multi-device restore drill succeeds.
- Sync duplicate/retry/conflict scenarios are accepted by QA and Product.
- Localization has reviewed translations for all release languages and no missing critical strings.
- Localization QA covers Spanish Latin American and Spain variants as separate choices, Mandarin Simplified/Traditional, and Modern Standard Arabic with RTL.
- Missing translations and unsupported device languages fall back to English consistently per screen, without exposing translation keys.
- Merchant false-merge and OCR correction behavior meets agreed quality thresholds on an approved sample set.
- Store policies, accessibility, support documentation, staged rollout, monitoring, and rollback are ready.

## 6. Metrics (privacy-preserving)

Potential aggregate metrics: crash-free sessions, OCR correction rate, split completion/error rate, pending FX age, sync retry/conflict counts, assignment delivery/accept/dispute rates, restore success, merchant candidate confirmation/merge correction rates, and translation fallback counts. Collect only with consent and do not attach transaction content or identifiers.

## 7. Thresholds and ownership to decide

Product/QA/Security must set measurable targets for OCR quality, sync latency expectations, availability, crash-free sessions, false merchant merges, translation coverage, restore success, and supported device coverage. Targets must be achievable and must not compromise financial correctness or privacy.
