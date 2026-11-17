# Mobile Engineering Rules

These instructions apply to all work under MOBILE/. The product and architecture source of truth is in ../DOCS/; read the relevant requirements before changing behavior.

## Project baseline

- This is a React Native CLI application using TypeScript. Preserve the existing React Native, React, navigation, and native build setup unless an ADR justifies a change.
- Do not add a dependency for a small helper or choose a storage, networking, localization, OCR, crypto, or state-management library without first documenting an ADR: use case, alternatives, platform support, maintenance, privacy/security impact, bundle/build impact, and migration path.
- Keep platform-specific code behind small adapters. Verify iOS and Android behavior for native permissions, files, secure storage, camera, notifications, and background work.
- Keep domain code independent from React components, navigation, native modules, storage drivers, and network SDKs.

## App structure and data flow

- Keep presentation, application/use-case, domain, and infrastructure/native adapter responsibilities separate. Components render state and dispatch user intent; they do not own financial rules or persistence policy.
- Use repository interfaces for local persistence and sync. Screens must not issue ad hoc database or network requests.
- Treat local storage as the source of truth for the user's own financial records. A successful local transaction must remain usable offline and must not wait for cloud availability.
- Persist a financial mutation and its outbox/sync operation atomically. Use stable IDs, entity revisions, and idempotency keys; retrying must never create another expense, obligation, payment, import, or branch.
- Keep financial calculations in pure, deterministic domain functions using integer minor units and explicit ISO currency metadata. Never use floating-point arithmetic for money.
- Keep original amount/currency immutable. FX is a labeled report projection with an immutable rate snapshot; missing rates remain pending and cannot be entered manually.
- Do not silently overwrite financial facts or shared obligations. Present version conflicts, disputes, and revised approvals as explicit user-visible states.

## Product behavior to preserve

- Require recipient approval before creating that recipient's expense projection. The projection contains only the recipient share, links to the canonical shared bill, and does not permit editing amount/link or deletion.
- Render the shared obligation state machine exactly as documented: pending, accepted, disputed/revision, settled, and withdrawal rules. Do not infer that tagging is debt acceptance.
- Keep all receipt sources in the same reviewable draft flow: camera, device image, PDF, and user-selected email content. Never scan email or import messages without explicit selection.
- Show OCR/PDF output as suggestions until the user reviews and confirms it. Preserve source/provenance and provide correction paths.
- Keep receipt-derived merchant candidates local until the user opts in. Separate private bill merchant association from the public catalog submission and review state.
- Use generic push previews without merchant, amount, participant, or transaction details. Do not expose sensitive data in OS notifications, logs, crash reports, screenshots, or analytics.
- Request OS permissions only at the point of use with a clear purpose. Contact selection must be explicit; never read or sync the entire address book.

## Localization, accessibility, and UI

- Do not hard-code user-facing strings. Use translation resources and the approved locale fallback (English); keep language, formatting locale, timezone, and base currency as separate preferences.
- Support Indonesian, English, Mandarin Simplified and Traditional, Spanish Latin American and Spain, Modern Standard Arabic with RTL, and Hindi. Avoid assumptions that text direction, number formatting, currency, or calendar are globally uniform.
- Build layouts for text expansion, dynamic type/font scaling, screen readers, contrast, reduced motion, keyboard navigation, and RTL. Do not encode meaning by color alone.
- Keep forms and money displays explicit about currency code where symbols are ambiguous. Never combine different currencies without a valid labeled conversion.
- Follow the approved age policy: 13+ subject to local law. Build age/guardian gating from reviewed country policy; do not hard-code a global bypass or collect unnecessary birth-date precision.

## Security and privacy

- Keep tokens, encryption keys, contact identifiers, receipts, OCR text, and financial payloads out of source control, logs, diagnostics, analytics, and test snapshots.
- Store credentials and key material only through an approved secure-storage/key-management design. Never store secrets in AsyncStorage, plain preferences, or bundled configuration.
- Encrypt private databases, attachments, backups, and synced private data only through the approved reviewed design. Do not invent cryptography or claim E2EE before the full protocol and recovery path are reviewed.
- Treat imported files and email content as untrusted input. Validate MIME/type, size, page count, decoding, and errors; retain the original local source when extraction fails.
- Make attachment deletion distinct from bill deletion and explain that copies already downloaded by another participant may remain on their device.
- Minimize permissions and data collection. Analytics are opt-in and must exclude receipt, contact, merchant identity, and financial content.

## Code quality and change workflow

- Prefer small, typed modules and explicit state transitions. Avoid untyped escape hatches, hidden global mutable state, duplicated domain rules, and catch-and-ignore error handling.
- Model loading, empty, offline, permission-denied, pending, disputed, failed, and retry states explicitly; preserve drafts when a recoverable operation fails.
- Keep accessibility labels, translated strings, and privacy behavior in the feature change rather than adding them as later cleanup.
- Add or update focused tests for domain calculations, state transitions, offline/retry idempotency, localization/RTL, accessibility, and platform adapters when implementing those behaviors.
- Update documentation and acceptance criteria whenever product behavior, persistence, API contracts, or permissions change.
- Do not run broad formatting, dependency upgrades, native project regeneration, or unrelated cleanup as part of a focused feature change.
