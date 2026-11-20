# Mobile Backlog

**Status:** Initial, dependency-ordered backlog. Current application is an early React Native/TypeScript scaffold; product workflows, local persistence, domain logic, authentication, networking, and sync are not yet implemented. All work is **Not started** unless explicitly updated.

**Sources of truth:** [Mobile rules](AGENTS.md), [PRD v1.1.2](../DOCS/PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md), [technical architecture](../DOCS/TECHNICAL_ARCHITECTURE_PLAN.md), [security and acceptance plan](../DOCS/QUALITY_SECURITY_AND_ACCEPTANCE_PLAN.md), [product addendum](../DOCS/PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md), and [remaining requirements](../DOCS/REMAINING_REQUIREMENTS_CHECKLIST.md).

## Priority and status

- **P0:** Required for a correct and safe first release or a dependency for it.
- **P1:** Confirmed product scope that follows the core delivery path; do not silently drop it from release scope.
- **P2:** Refinement or operational follow-up requiring an owner and target milestone.
- Status values: `Not started`, `In progress`, `Blocked`, `Done`. No dates or estimates are implied.

## P0 — Decisions and app foundation

- [ ] **MO-001 — Align requirements and owners** (`Not started`): map PRD/addendum requirements to screens, domain rules, data ownership, APIs, and acceptance evidence; name Product, Mobile, Backend, QA, and Security/Privacy owners.
- [ ] **MO-002 — Platform/toolchain baseline** (`Not started`; depends on MO-001): confirm Node/native toolchain, supported OS/device matrix, build variants, signing/release process, and reproducible Android/iOS development setup.
- [ ] **MO-003 — Architecture and dependency decisions** (`Not started`; depends on MO-001): define presentation/application/domain/infrastructure boundaries; ADRs for persistence, database encryption, secure storage, networking/state, localization, OCR, crypto, and WebRTC before adding libraries.
- [ ] **MO-004 — Design system and navigation** (`Not started`; depends on MO-001–003): replace placeholders with accessible user journeys, loading/empty/offline/error states, settings/profile/friend surfaces, reusable components, and translated strings.
- [ ] **MO-005 — Localization/accessibility foundation** (`Not started`; depends on MO-004): resource-based strings, English fallback, Indonesian/English/Chinese Simplified+Traditional/Spanish Latin America+Spain/Arabic RTL/Hindi, locale/currency/timezone separation, dynamic type, screen readers, contrast and RTL.

## P0 — Local-first financial core

- [ ] **MO-010 — Encrypted local persistence spike** (`Review` — ADR-MO-004 awaiting DevOps-Sec; Android evidence done, iOS v1.2; depends on MO-003): validate database/encryption, key storage, atomic transactions, attachments, migration, offline durability and restore on both platforms; document evidence and key lifecycle before adopting a driver.
- [ ] **MO-011 — Domain model and repository boundaries** (`Not started`; depends on MO-003, MO-010): typed domain entities, repository interfaces, stable IDs, revisions, outbox boundaries, validation and explicit state transitions independent from React/native SDKs.
- [ ] **MO-012 — Money and currency domain** (`Not started`; depends on MO-001): integer minor units, explicit ISO currency metadata/exponents, deterministic rounding/split remainder rules, immutable original amounts and reviewed calculation examples.
- [ ] **MO-013 — Guest onboarding and preferences** (`Not started`; depends on MO-004–005, MO-010): guest use, base-currency selection, language/format locale/timezone preferences and privacy settings, usable offline.
- [ ] **MO-014 — Expense/income vertical slice** (`Not started`; depends on MO-010–013): create/edit/list/delete personal transactions, persist across restart, dashboard totals and local reports; preserve drafts through recoverable failures.
- [ ] **MO-015 — Bill split and obligations** (`Not started`; depends on MO-012, MO-014): equal/item/multi-share/custom split, taxes/discounts/fees, participant allocation, exact total reconciliation and bill review/confirmation.
- [ ] **MO-016 — Settlement ledger** (`Not started`; depends on MO-015): full/partial external payments, append-only events, reversals, outstanding balances, overpayment and evidence behavior; never imply the app transferred or reversed money.
- [ ] **MO-017 — Financial export and reporting** (`Not started`; depends on MO-014–016): CSV and JSON export, report filters, shared-vs-personal inclusion, pending FX and currency labeling.

## P0 — Privacy, identity, and sync

- [ ] **MO-020 — Credential and key lifecycle** (`Not started`; depends on MO-003, MO-010): reviewed secure storage on iOS/Android; no secrets in AsyncStorage, preferences, source, logs, snapshots or analytics; rotation/revocation/recovery behavior.
- [ ] **MO-021 — Auth and device enrollment** (`Not started`; depends on backend identity/API decisions): Google sign-in, server-verified identity, session expiry, account upgrade from guest with confirmation, device enrollment/revocation and clear offline behavior.
- [ ] **MO-022 — E2EE vault and recovery** (`Not started`; depends on MO-010, MO-020): independently reviewed crypto library/protocol, envelope and key-sharing design, passphrase/recovery-key paths, encrypted backup/attachments, and clean-device restore drill; do not claim E2EE until reviewed.
- [ ] **MO-023 — Sync/outbox/conflicts** (`Not started`; depends on MO-011, MO-021–022 and backend contract): atomic local mutation plus outbox, idempotent retries, cursor pull, revisions, duplicate/replay protection and explicit financial conflict UI; no last-write-wins for financial facts.
- [ ] **MO-024 — Friend/contact linking** (`Not started`; depends on MO-021, backend identity/privacy contract): explicit contact selection/permission, no full address-book read/upload, mutual friend request, block/unlink/report, consent and account discovery privacy.
- [ ] **MO-025 — Shared assignment inbox** (`Not started`; depends on MO-015–016, MO-023–024 and backend assignment contract): pending/accepted/disputed/revision/settled/withdrawal flows; recipient approval before personal expense projection; projection is recipient share only and amount/link are locked.
- [ ] **MO-026 — Notifications** (`Not started`; depends on MO-021, backend push contract): generic lock-screen previews, user controls, assignment reminder policy, localized content and platform permission behavior; no transaction/contact content in payloads or diagnostics.

## P1 — Receipt, catalog, global support, and calling

- [ ] **MO-030 — Receipt capture and OCR spike** (`Not started`; depends on MO-003, MO-010): camera/gallery/share/PDF input, local OCR options, platform support, licensed sample set, file limits, privacy, app-size and offline behavior. OCR output remains a correctable suggestion.
- [ ] **MO-031 — Unified receipt review flow** (`Not started`; depends on MO-030, MO-014–015): preserve source/provenance; draft merchant/branch/items/charges; support image/PDF/user-selected email content; confirm before saving; retain original if extraction fails.
- [ ] **MO-032 — FX and multi-currency reports** (`Not started`; depends on MO-012, backend FX contract): daily-rate snapshots, transaction date/timezone handling, pending state when unavailable, explicit converted projection and immutable source values.
- [ ] **MO-033 — Merchant/branch association** (`Not started`; depends on MO-031 and backend catalog contract): local candidates by default, user correction/undo/provenance, no blind fuzzy merge, separate private bill association from opt-in public contribution.
- [ ] **MO-034 — Audio-only friend calls** (`Not started`; depends on MO-024, backend call signaling and push contract): add **Panggilan suara** to an eligible friend profile; WebRTC audio only; request microphone at point of use; incoming, outgoing, decline, end, timeout, permission-denied and network-failure states; direct media preferred with TURN fallback. No chat, video, recording, transcription or call-history content. Complete iOS/Android background and native call UI review before selecting a dependency.
- [ ] **MO-035 — Settings and data lifecycle** (`Not started`; depends on MO-013, MO-021–023): export/delete account data, attachment-only deletion, backup cleanup, consent withdrawal, device revocation, guest merge and clear explanation of recipient copies already downloaded.
- [ ] **MO-036 — Permission and privacy review** (`Not started`; depends on MO-024, MO-026, MO-030, MO-034): request contacts/camera/files/microphone/notifications only at point of use; generic notifications; no sensitive screenshots/logs/crash reports/analytics.

## P0 — Quality and release gates

- [ ] **MO-040 — Domain and persistence verification** (`Not started`; depends on MO-010–017): focused tests for money, allocation, obligations, payments/reversals, migrations, atomic outbox, offline/retry/idempotency and data recovery.
- [ ] **MO-041 — Platform and UX verification** (`Not started`; depends on feature implementation): iOS/Android permission behavior, offline/low-disk/app-kill recovery, accessibility, localization/RTL, font scaling, screen reader, reduced motion, performance and supported-device matrix.
- [ ] **MO-042 — Privacy/security release review** (`Not started`; depends on MO-020–026, MO-030–036): threat/data-flow review; inspect logs/diagnostics; validate ciphertext/key recovery, device revocation, unauthorized access, deletion and notification privacy; resolve critical/high findings.
- [ ] **MO-043 — Store-ready release** (`Not started`; depends on MO-002 and MO-040–042): production signing, release build configuration, privacy disclosures/permissions, staged rollout, crash monitoring without sensitive payloads, support and rollback plan.

## P2 — Product completeness and follow-up

- [ ] **MO-050 — Budgets and recurring transactions** (`Not started`; depends on MO-014, MO-017): complete PRD behavior, schedules, edits, missed/duplicate handling and reporting.
- [ ] **MO-051 — Advanced import/export and PDF sharing** (`Not started`; depends on MO-017, MO-031, MO-035): validate file formats, size limits, redaction/consent, sharing and deletion lifecycle.
- [ ] **MO-052 — Post-release quality improvements** (`Not started`): review opt-in aggregate metrics only; exclude transaction, merchant, contact, receipt, audio, and other financial content.

## Backlog maintenance

- Keep task status, owner, estimate, dependency, PR, and acceptance evidence current when scheduling work.
- Break epics into reviewable vertical slices; update PRD traceability and security/privacy requirements in the same change as behavior or data contracts.
- Add dependencies only after a relevant ADR; keep this backlog aligned with the shared roadmap and approved scope/date forecast.
- Do not mark work done because a screen or stub exists; require offline, persistence, financial-invariant, privacy, accessibility and platform evidence appropriate to that item.
