# Backend Backlog

**Status:** Initial, dependency-ordered backlog. No backend runtime, provider, team capacity, estimates, or delivery dates have been selected. All work is **Not started** unless explicitly updated.

**Sources of truth:** [Backend rules](AGENTS.md), [technical architecture](../DOCS/TECHNICAL_ARCHITECTURE_PLAN.md), [security and acceptance plan](../DOCS/QUALITY_SECURITY_AND_ACCEPTANCE_PLAN.md), [product addendum](../DOCS/PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md), and [remaining requirements](../DOCS/REMAINING_REQUIREMENTS_CHECKLIST.md). Do not treat this backlog as approval to choose a stack or weaken product/security requirements.

## Priority and status

- **P0:** Required to build a secure, usable first release or a dependency for that release.
- **P1:** Confirmed product scope that follows the core backend path; do not silently drop it from release scope.
- **P2:** Operational refinement or follow-up with an owner and target milestone to be assigned.
- Status values: `Not started`, `In progress`, `Blocked`, `Done`. No dates or estimates are implied.

## P0 — Decisions and service foundation

- [ ] **BE-001 — Confirm scope and ownership** (`Not started`): reconcile PRD v1.1.2 with addendum v1.2; identify Product, Backend, Mobile, Security/Privacy, QA, and Operations owners; agree estimates and release forecast.
- [ ] **BE-002 — Select backend architecture** (`Not started`; depends on BE-001): record ADRs for runtime/framework, API transport, database, encrypted object storage, queue/background work, deployment, identity integration, and operational ownership. Compare alternatives, security/privacy impact, cost, support, and migration path before adding dependencies.
- [ ] **BE-003 — Define trust boundaries and threat model** (`Not started`; depends on BE-001): data-flow diagram and field classification; account enumeration, token theft, IDOR, replay, malicious assignments, device revocation, attachment abuse, catalog poisoning, call abuse, compromised client, and deletion/backup scenarios.
- [ ] **BE-004 — Define API contract conventions** (`Not started`; depends on BE-002): versioning, opaque IDs, validation, authn/authz, idempotency, pagination/cursors, error semantics, quotas, rate limits, audit fields, compatibility and deprecation.
- [ ] **BE-005 — Establish service delivery foundation** (`Not started`; depends on BE-002–004): environment separation, configuration/secrets management, migrations, CI/deployment/rollback, health checks, dependency updates, and access controls. Never place production secrets in source control.

## P0 — Identity, authorization, and privacy

- [ ] **BE-010 — Google identity verification** (`Not started`; depends on BE-004–005): verify Google tokens server-side; bind accounts to stable provider subject IDs; define session expiry/refresh/revocation and verified-email change handling.
- [ ] **BE-011 — Account and device lifecycle** (`Not started`; depends on BE-010): device enrollment, revocation, stale-session rejection, account deletion, private-data deletion, backup purge, and audited/anonymized shared-history handling.
- [ ] **BE-012 — Resource/role authorization** (`Not started`; depends on BE-010–011): deny by default; authorize each read/write against account, resource, participant role, device and revision; fail closed for unknown roles and malformed IDs.
- [ ] **BE-013 — Privacy-safe operational telemetry** (`Not started`; depends on BE-003–005): redact bodies by default; exclude secrets, tokens, keys, financial content, contacts, OCR, receipts, and media; define minimal metadata retention and access audit.
- [ ] **BE-014 — Abuse controls** (`Not started`; depends on BE-004, BE-010): quotas/rate limits for lookup, invitation, sync, uploads, catalog and calls; generic lookup/invitation responses; monitoring and response workflow.

## P0 — Sync and shared obligations

- [ ] **BE-020 — Encrypted object and sync control plane** (`Not started`; depends on BE-010–013): accept/store opaque encrypted payloads only; implement stable IDs, entity revisions, cursor sync, idempotency keys, retry safety, quota, integrity metadata, and revoked-device handling. Must follow the sync contract S1–S9 in `decisions/REVIEW-ADR-MO-002.md` (S6 atomic units, S7 causal order, S8 append-only uniqueness conflicts, S9 remote validation).
- [ ] **BE-021 — Invitation and friend lifecycle** (`Not started`; depends on BE-010, BE-012, BE-014): mutual friend acceptance, explicit selected-identifier lookup, generic unregistered invitations, block/unlink/report, anti-enumeration, and minimal retention. Never ingest a full address book.
- [ ] **BE-022 — Assignment state machine** (`Not started`; depends on BE-020–021): pending/accepted/disputed/revision/settled/withdrawn transitions; recipient approval before projection; one pending assignment per obligation/recipient/revision; idempotent retries; server-side validation and audit.
- [ ] **BE-023 — Payment/revision event consistency** (`Not started`; depends on BE-022): append-only ledger events and compensating reversals; no last-write-wins; recipient-specific reapproval and overpayment behavior; never imply that a ledger reversal reversed an external transfer.
- [ ] **BE-024 — Generic push and invitation delivery** (`Not started`; depends on BE-010, BE-014, BE-021–022): authenticated app-event push only, generic payloads, one optional three-day assignment reminder, and separate generic onboarding email; delivery retry and quiet-hour policy.

## P1 — Backend product services

- [ ] **BE-030 — Audio-only friend calling** (`Not started`; depends on BE-010–014 and BE-024): implement [ADR-VOICE-CALLING-001](decisions/ADR-VOICE-CALLING-001.md). Authenticated signaling and short-lived session state; active mutual-friend/block/device checks; generic incoming-call push; STUN/TURN connectivity with direct media preferred and TURN relay fallback; call timeout/end/reject/replay handling and rate limits. No chat, video, recording, transcription, or media storage. Select WebRTC/signaling/push/TURN providers through implementation ADRs before coding.
- [ ] **BE-031 — Encrypted attachment service** (`Not started`; depends on BE-020): authorization-checked encrypted object upload/download, size/type limits, integrity checks, deletion tombstones and lifecycle cleanup. Never inspect plaintext receipt/payment content server-side.
- [ ] **BE-032 — FX rate service** (`Not started`; depends on BE-002, BE-004): choose licensed source and define supported currencies, date/timezone, daily-average, holiday/weekend fallback, freshness, correction and outage behavior. Client retains original amounts; missing rates remain pending.
- [ ] **BE-033 — Merchant catalog service** (`Not started`; depends on BE-010, BE-014): separate public catalog domain; explicit opt-in; deduplicate independent receipts; publish only approved merchant name/branch address; moderation/report/vote rules, withdrawal, audit and privacy-safe deletion.

## P0 — Verification and release readiness

- [ ] **BE-040 — Security-focused verification** (`Not started`; depends on implemented P0 services): authorization matrix, IDOR, token/session expiry, revoked device, enumeration, replay/idempotency, malformed/nested payloads, abuse limits, encrypted-object integrity, deletion behavior, and generic push/invites.
- [ ] **BE-041 — Resilience and operations** (`Not started`; depends on BE-005 and services): backup/restore and purge drills, interrupted migrations, provider outage, retries, alerting, on-call/incident ownership, capacity/quota, rollback and service status.
- [ ] **BE-042 — Release gate and sign-off** (`Not started`; depends on BE-040–041): traceability to PRD/addendum; no unresolved critical/high security findings; API compatibility, privacy, legal/provider review, and operational owners recorded.

## P2 — Follow-up operations

- [ ] **BE-050 — Retention and support playbooks** (`Not started`): finalize per-field retention, support escalation, abuse appeals, catalog disputes, user deletion response targets, and legal-hold handling.
- [ ] **BE-051 — Cost and capacity review** (`Not started`): model sync/object, push, FX, catalog, STUN/TURN and call-relay usage; define quotas and alert thresholds before public rollout.

## Backlog maintenance

- Keep tasks small enough to estimate and assign; add owner, estimate, status, and linked PR/API/ADR when work is scheduled.
- Add new scope with its product requirement and acceptance evidence. Record decisions in ADRs before selecting infrastructure or adding dependencies.
- Keep this list aligned with the shared roadmap and release forecast; do not mark an item done without implementation and evidence.
