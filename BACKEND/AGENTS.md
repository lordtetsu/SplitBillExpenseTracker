# Backend Engineering Rules

These instructions apply to all work under BACKEND/. The product and security source of truth is in ../DOCS/; read the relevant requirements before changing contracts or data behavior.

## Current state and technology choices

- Backend implementation and framework are not selected yet. Do not assume a runtime, database, cloud vendor, ORM, queue, or hosting provider.
- Before adding a framework or infrastructure dependency, write a short ADR under BACKEND/decisions/ describing the need, alternatives, security and operational impact, migration path, and owner.
- Keep these rules stack-neutral until an ADR approves the backend stack.

## Boundaries and data ownership

- Treat the backend as an identity, authorization, invitation, sync-routing, quota, and encrypted-object control plane. Do not add server-side access to plaintext bill, expense, contact, receipt, OCR, or payment details.
- Keep private financial data and shared bill payloads end-to-end encrypted as specified by the approved architecture. Backend metadata must be minimized and documented.
- Keep global merchant catalog data separate from private bill/receipt storage. Only opted-in, verified public fields may enter the catalog; never publish source receipts, amounts, line items, people, uploader identity, or coordinates.
- Model each account's private data, shared obligations, catalog contributions, and operational metadata as separate access domains.
- Keep financial revisions and ledger events auditable and append-only. Corrections use compensating events; a ledger reversal must never imply an external transfer was reversed.

## Identity and authorization

- Google is the only sign-in provider. Verify identity tokens server-side and bind actions to stable provider subject IDs, not client-supplied email strings.
- Treat email as a verified routing/matching attribute, not as authorization by itself. Re-check verification and ownership when linking or accepting an assignment.
- Authorize every read and mutation at the resource and participant role level. Deny by default and fail closed for unknown roles, revoked devices, stale grants, and malformed identifiers.
- Keep unregistered invitations generic and free of bill/merchant/amount/receipt details. Prevent account enumeration with indistinguishable responses, rate limits, and abuse monitoring.
- Enforce one pending assignment per stable obligation/recipient/revision and make retries idempotent. A pending assignment does not expire; accepted obligations change through the agreed dispute/revision flow.
- A recipient expense projection is created only after acceptance and represents that recipient's share. Do not accept client edits to its amount or canonical bill link.
- Enforce the approved notification policy server-side: push only for app events, one optional reminder after three days, and generic payloads without financial or merchant details. Generic onboarding email is a separate invitation flow.

## API and synchronization

- Define versioned API schemas and compatibility rules before exposing endpoints. Document authorization, ownership, validation, idempotency, error semantics, pagination, and rate limits for each operation.
- Use stable opaque IDs, request idempotency keys, entity revisions, and cursor-based sync. Retries and out-of-order delivery must not duplicate assignments, payments, imports, or merchant branches.
- Do not use last-write-wins for financial facts, approvals, payment events, or shared obligations. Surface conflicts as explicit versioned resolution work.
- Validate all inputs at the trust boundary, including nested payloads, sizes, enums, identifiers, and state transitions. Reject impossible state transitions on the server.
- Keep secrets, access tokens, encryption keys, and receipt contents out of logs, traces, analytics, and error messages. Redact request bodies by default.
- Apply quotas and abuse controls to account lookup, invitations, sync, attachments, catalog contribution, reports, and votes. Use server-side deduplication and one vote per verified account per case.

## Privacy, security, and lifecycle

- Collect the minimum metadata needed to authenticate, authorize, route, sync, and operate the service. Document every retained field and purpose.
- Never ingest a whole contact book or scan a Gmail inbox. Only process user-selected contacts/messages/attachments through explicit authorized flows.
- Store attachments as encrypted objects with authorization-checked access, integrity verification, size/type limits, deletion tombstones, and lifecycle cleanup. A bill deletion and attachment deletion are distinct operations.
- Implement account deletion, attachment deletion, catalog opt-in withdrawal, device revocation, and backup purge as auditable workflows. Preserve only anonymized shared history required for ledger integrity, subject to legal review.
- Protect keys and tokens with approved secret management; rotate credentials and support revocation. Never invent a crypto protocol—use an independently reviewed design and approved libraries.
- Add security review for schema/API changes that affect identity, shared access, encryption, PII, retention, public catalog fields, or age eligibility.

## Implementation workflow

- Keep handlers/controllers thin; put state transitions and validation in explicit application/domain services.
- Keep database migrations forward-compatible, reversible where practical, and safe for interrupted deployment. Do not rewrite financial history in migrations.
- Add targeted tests for financial invariants, authorization boundaries, idempotency, state transitions, and deletion behavior when implementing those areas. Do not change unrelated modules to satisfy a local test.
- Update API schemas, ADRs, threat/data-flow documents, and acceptance criteria in the same change when behavior or data contracts change.
- Do not claim security, E2EE, deletion, or compliance guarantees without verification evidence and an owner-approved review.
