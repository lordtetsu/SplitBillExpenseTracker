# Technical Architecture Plan (Planning Draft)

## 1. Status and alignment

This plan expands the proposed TDD v1.0.0 to cover the new global language/currency, account assignment, friend/contact, and merchant/branch requirements. It is not an implementation decision. PRD v1.1.2 remains the approved baseline; new requirements in the v1.2 addendum require approval. All crypto, database, provider, and server choices need evidence before commitment.

## 2. Proposed system boundaries

```text
React Native application
  Presentation / navigation / localized UX
  Application services and use cases
  Domain packages: money, split, obligations, merchant resolution, FX
  Local repositories: encrypted DB, files, outbox, translation resources
  Native adapters: secure storage, camera/files, on-device OCR
             | opt-in, encrypted payloads only
             v
Identity + API control plane -- encrypted object store
  account/device, invitations, opaque revisions, quotas, cursors
  E2EE ciphertext objects, encrypted backup/attachments
  FX provider adapter (rate metadata only to client)
  call signaling + short-lived session state -- STUN/TURN connectivity services
```

Domain packages remain independent of React Native, database, network SDK, and UI. The client owns plaintext financial calculations and encryption/decryption. Cloud stores only the minimum metadata needed for authorization, routing, quota, and encrypted object synchronization, consistent with the PRD threat model.

## 3. Logical modules

| Module | Responsibility | Main boundary |
|---|---|---|
| Localization | UI language resources, locale formatting, fallback diagnostics | No mutation of financial source data |
| Onboarding/settings | Guest mode, language/locale/timezone/base currency, privacy preferences | Preferences repository |
| Money/currency | Minor-unit arithmetic, currency registry, deterministic rounding | Pure domain API |
| Transactions | Income/expense creation, attachment references, categories | Atomic local repository commits |
| Receipt/OCR | Camera/gallery/share import, Gmail connector with explicit message selection, PDF text extraction/page rendering, on-device OCR, parser, draft review | Candidate extraction only; never scan all inbox content by default |
| Merchant resolver | Global merchant/branch candidate matching, alias, two-independent-receipt verification, report/review queue, provenance | Ingest candidates; only verified entries become public |
| Split engine | Items, charges, discounts, shares, obligations | Deterministic versioned calculation |
| Groups/identity | Local participants, account linkage, friends and invitations | Consent, verified identity, anti-enumeration |
| Voice calling | WebRTC voice calls from an accepted friend's profile; backend authenticates and routes signaling, manages short-lived call state, and provisions ICE connectivity | Audio only; direct media preferred, TURN relay fallback; no chat, recording, or stored media |
| Shared obligations | Assignment inbox, acceptance/dispute, status projection | Stable shared IDs and audit events |
| Payment ledger | Full/partial external payment recording in bill currency, reversal, settlement | Append-only ledger; app does not move money |
| FX/reporting | Daily average rate snapshots, pending conversions, reports | Original amount immutable |
| Crypto/backup | Vault lifecycle, envelopes, encrypted backup/restore | Plaintext/key material client-side only |
| Sync | Outbox, push/pull cursor, idempotency, conflict records | No silent financial overwrite |
| Backend control plane | Auth, device registry, invitation routing, opaque sync metadata, push notification dispatch | No plaintext financial payload access; push payloads use generic text without merchant, amount, participant, or transaction detail |

## 4. Data flow and transaction boundaries

### Local write

Validate input -> calculate domain result -> persist entities + audit/version metadata + outbox operation in one local DB transaction -> update UI from local state -> attempt sync only if account/cloud opt-in is active.

### Bill/receipt

Capture locally -> OCR draft -> user corrects merchant/branch/items/charges -> deterministic split preview -> user confirms -> atomically persist bill, allocations, participant obligations, merchant association, and pending sync operation.

### Account assignment

Create local participant assignment -> resolve/invite verified account through privacy-preserving API -> create encrypted shared-bill/obligation operation with stable IDs -> recipient inbox shows pending assignment with full bill and receipt -> recipient approval creates a linked expense for that recipient's share -> response/payment produces new ledger events. The wizard-defined expiry, reminder, withdrawal, revision and dispute state machine is authoritative; every affected recipient approves revised obligations before projection updates.

### FX

Persist original transaction first -> request/cache rate for stored transaction date and timezone -> if unavailable leave pending -> apply immutable snapshot and converted amount when a valid daily rate arrives, following approved policy.

### Merchant catalogue

Extract candidate from OCR/PDF/email-selected content -> save source privately and enqueue a catalog candidate -> deduplicate globally -> publish after the selected two-independent-receipt verification threshold -> require user confirmation for uncertain bill association. Raw bill/receipt remains private; candidate upload and offline queuing follow the catalog contribution policy.

## 5. Offline-first and sync

- Every primary capture, expense, split, assignment draft, and payment journey must work locally as appropriate.
- Outbox operations have schema/crypto version, operation ID/idempotency key, entity ID, base version, creation time, and retry state.
- Sync uses cursor/revision-based pull; notifications can prompt pull but do not provide consistency by themselves.
- Cloud retries must be safe; idempotency prevents duplicate assignments, payments, branches, and imports.
- Financial conflicts create explicit conflict records and user-visible resolution; preferences may use last-write-wins only where safe.
- Cross-account shared obligations require authorization checks for every participant/role. Shared payloads are E2EE and access scopes are minimized.
- Local DB and files remain usable when auth/session/network is unavailable. Do not block offline flows on account lookup.

## 6. Security and privacy boundaries

- Classify fields as public/catalog, account metadata, private financial, contact identifier, attachment/OCR, or operational telemetry.
- E2EE covers private financial payloads, bill details, selected friend/contact records synced across the user's devices, and receipt attachments according to final product policy. Full address books are never uploaded.
- Server-side identifier matching should use verified identifiers, rate limiting, generic responses, and minimal retention; design against account enumeration.
- Logs/analytics exclude amount, merchant, participant names/emails, receipt/OCR text, precise location, tokens, and keys.
- Contact permission is requested only during an explicit contact-picking action.
- Voice calling is available only between authenticated app accounts with an active mutual friend link. The backend authorizes call setup, relays transient signaling, and supports push delivery for incoming call alerts. WebRTC attempts direct media; TURN is a relay fallback when NAT/firewall conditions prevent it. TURN may carry encrypted media but must not record it. Keep call signaling ephemeral and logs limited to operational metadata; never include bill, receipt, or financial data.
- Request microphone permission only when the user starts or answers a voice call. Do not request camera permission for this audio-only feature. Use generic incoming-call notifications and platform call UI; reject calls from blocked friends, revoked devices, stale sessions, and unknown states.
- No P2P chat, messaging/data-channel product, voicemail, call recording, or server-side transcription is in scope.
- The approved global merchant directory must use a separate ingestion and publication path from private bill storage; only approved catalog fields are exposed, never the raw bill or receipt by default.

## 7. Architectural spikes and sequencing

1. Encrypted local database, ORM/driver, migration, and key storage on both platforms.
2. On-device OCR and Gmail OAuth scopes, local PDF text extraction/page rendering, offline behavior, accuracy, file limits, and binary-size assessment.
3. Crypto library, DEK envelopes, passphrase/recovery paths, and secure device enrollment review.
4. Currency metadata and FX provider coverage/license/calendar evaluation.
5. Account lookup/invitation API threat model and shared obligation consistency proof.
6. Merchant matching quality using a consented, redacted receipt sample set.

No production architecture decision should be marked resolved solely because a package is listed in an old TDD. Record evidence, decision owner, alternatives, security impact, and migration cost.

## 8. Observability and operations

Use aggregate counts, operation ID, latency, error class, retry count, and sync cursor status. Do not log decrypted entity content. Plan schema/API compatibility, key rotation, deletion jobs, backup quota, provider outages, FX staleness, abuse handling, and customer support diagnostics before release.

## 9. Technical decisions still open

- Local persistence driver/ORM and SQLCipher integration.
- Client-side crypto suite, library, nonce rules, envelope format, and device key sharing.
- Backend/auth/API deployment and object store; RLS/authorization structure.
- Initial UI localization library/resource format and translation pipeline.
- FX provider, currency registry source, timezone/calendar/fallback rules.
- Global catalog verification: opt-in contribution, two distinct accounts with duplicate detection before publication, Google-verified one-vote community review, 2/3 + 10-vote + 14-day threshold, and support escalation if quorum is missed; anti-fraud/operations details remain open.
- Notification delivery and privacy-safe email/push templates.
- Gmail OAuth minimum scopes, per-message selection UX, message/attachment retention, and revoke flow. Recommended baseline: request read access only when connecting, process only user-selected messages/attachments, never scan the inbox, discard unrelated body content, and clear tokens on disconnect.
- Minimum Android/iOS versions and background sync behavior.
- WebRTC implementation/library, signaling transport, push-to-call lifecycle, TURN provider/operations, call metadata retention, and abuse/rate-limit policy need ADR and platform/security review before implementation.
