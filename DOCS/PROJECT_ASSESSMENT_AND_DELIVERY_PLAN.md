# Project Assessment and Delivery Plan

**Project:** Split Bill & Expense Tracker  
**Assessment date:** 10 November 2026  
**Purpose:** Planning and project understanding only. No application code was changed or executed for this document.

For the expanded planning package and new global, assignment, contact, and merchant requirements, see the [documentation index](README.md) and [Product Requirements Addendum v1.2](PRODUCT_REQUIREMENTS_ADDENDUM_v1.2.md).

## 1. Executive assessment

The repository is at an early scaffold stage. The mobile shell is a React Native 0.88.1 / TypeScript application with five bottom-tab routes; each route currently renders placeholder content. The visible implementation does not yet include the product workflows, domain logic, storage, OCR, authentication, networking, or synchronization described in the product and technical documents.

The approved product scope is broad: an offline-first personal expense and income tracker, receipt OCR, configurable bill splitting, participant obligations and payment ledger, reports and export, foreign-currency conversion, encrypted backup and recovery, optional cloud sync across multiple devices, and operational/security readiness. The PRD targets all confirmed scope for release before 31 December 2026. From the assessment date that is a short and high-risk delivery window; feasibility cannot be established without team capacity, platform support matrix, and estimates.

**Planning implication:** establish a tested vertical slice and resolve architecture/security decisions before expanding into the full feature set. Track release scope and schedule risk explicitly with the Product Owner; do not treat the P0/P1 labels as permission to silently defer confirmed scope.

## 2. Repository snapshot

| Area | Observed state | Planning implication |
|---|---|---|
| App entry | `MOBILE/App.tsx` sets safe-area and status-bar behavior and loads `RootNavigator`. | Basic app shell exists. |
| Navigation | `MOBILE/src/navigation/RootNavigator.tsx` defines Dashboard, Expenses, Split Bill, Settlements, and Settings tabs. All five screens are placeholders. | Navigation names align with PRD, but journeys and screen states remain to be designed and built. |
| Runtime/dependencies | React Native 0.88.1, React 19.3, TypeScript 6; React Navigation 7. Node engine >=22.11. | Confirm toolchain and platform compatibility in the team setup plan. No database, OCR, crypto, networking, state-management, or form dependencies are currently declared. |
| Native projects | Android and iOS project shells are present. | Native capability choices (database encryption, OCR, secure storage, camera/files) need platform spikes. |
| Tests | Jest configuration and a starter `App.test.tsx` exist. | Product acceptance and financial-invariant coverage have not yet been mapped to test suites. |
| Backend/services | No service, API, schema migration, or infrastructure source is present in the listed project files. | Cloud sync, auth, FX, and encrypted object storage need a separately planned backend/infrastructure workstream. |
| Product documentation | PRD v1.1.2 final and PRD v1.1.1 decisions docx are in `DOCS`. TDD v1.0.0 is proposed engineering baseline and refers to PRD v1.1.1. | Reconcile TDD with final PRD v1.1.2 before treating it as implementation-ready. |

## 3. Product baseline to preserve

Use [PRD v1.1.2](PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md) as the product authority. Its confirmed decisions include:

- Guest use and core local operation without internet; base currency is selected on first launch.
- Manual income/expense, receipt capture with on-device OCR and mandatory user correction/confirmation.
- Equal, item-based, multi-share, and custom split methods with deterministic financial calculations.
- Full and partial payments, outstanding balances, settlement tracking, and auditable corrections.
- Foreign-currency transactions use a daily-average rate for the transaction date; pending conversion remains explicit when offline.
- Cloud use is optional. Synced private/financial data and attachments must be end-to-end encrypted.
- Passphrase and recovery-key recovery paths are both required; one account can sync across multiple devices.
- No silent last-write-wins for financial records, split allocations, or payment ledger entries.
- Confirmed scope is targeted before 31 December 2026; scope/date changes require Product Owner approval.

The existing [TDD v1.0.0](TDD_Split_Bill_Expense_Tracker_v1.0.0.docx) contains useful proposed architecture and data invariants, but remains a proposal. It should not be treated as proof that SQLCipher/ORM compatibility, crypto design, provider choices, sync protocol, or schedule have been validated.

## 4. Main gaps and risks

### Product and design

- No screen-level designs, component system, interaction states, or accessibility/localization plan were found in the inspected source.
- The PRD has extensive requirements; map each functional requirement to a screen/journey, domain behavior, and acceptance evidence before implementation.

### Domain correctness

- Monetary representation, currency precision, rounding policy, split remainder ordering, tax/discount basis, overpayment handling, and FX conversion need one reviewed set of deterministic rules.
- Core calculations should be isolated from UI and persistence. Required invariants include allocated shares equaling item net amounts, obligations equaling the bill total, and outstanding balances reconciling with valid payments and reversals.

### Local data and privacy

- No persistence or migrations currently exist. Choose and validate the local database, encryption integration, key storage, atomic-write behavior, and migration/restore approach on both platforms.
- Define guest data lifecycle, export/deletion behavior, attachment storage, and safe diagnostics before collecting real financial data.

### OCR and device capabilities

- OCR accuracy and offline model availability/size are unvalidated. Confirm camera/photo permissions, image preprocessing, supported receipt formats, parser review UX, and a licensed test corpus.
- OCR must create an editable draft, never silently finalize financial values.

### Cloud, sync, and encryption

- No backend exists in the observed project. Auth, API contracts, authorization, encrypted storage, object lifecycle, quotas, migrations, monitoring, and account/device lifecycle need explicit owners and delivery estimates.
- E2EE and multi-device key sharing are high-risk dependencies. Threat model and cryptographic library review must precede production data-flow decisions.
- Conflict behavior must be specified for each financial entity and demonstrated with concurrent edits, retries, duplicate delivery, and device revocation.

### Schedule and release

- The remaining calendar window is short relative to the breadth of the confirmed scope. No team size, staffing, estimates, or operational readiness evidence is present in the repository snapshot.
- Treat the December 31 target as a planning constraint, not a verified forecast. Surface forecast changes early to the Product Owner rather than hiding risk by reducing security or correctness criteria.

## 5. Recommended delivery sequence

This is a dependency-based plan, not a claim that dates or capacity are committed. The TDD's indicative schedule should be recalibrated after engineering estimates and spike results.

### Stage A — Align and de-risk

1. Confirm owners, team capacity, platform minimums, release target, and decision-making cadence.
2. Reconcile PRD v1.1.2 against TDD v1.0.0; publish a version-aligned technical design and traceability matrix.
3. Decide the canonical financial rules: integer minor units, currency exponent handling, rounding, tax/discount/fee bases, stable tie-breaks, and correction/reversal semantics.
4. Run focused spikes for encrypted local storage on iOS/Android, on-device OCR behavior, crypto/key-envelope approach, and FX provider suitability.
5. Produce threat model, data-flow map, local/cloud data classification, and recovery/device enrollment UX before cloud implementation.

**Exit:** major architecture blockers have evidence, owners, and documented decisions; unresolved items have explicit impact and fallback options.

### Stage B — Local-first financial vertical slice

1. Build onboarding with required base-currency selection and guest use.
2. Implement local persistence, schema migrations, and a small domain/application-service boundary.
3. Implement manual expense/income and dashboard/expense list flows.
4. Implement split calculation as pure deterministic domain logic, then bill creation, participants, obligations, payment and reversal ledger.
5. Add receipt capture/OCR draft review only after the manual bill path and calculation rules are stable.
6. Add CSV export and local reporting from persisted data.

**Exit:** primary expense and split/payment journeys work offline and survive restart; financial invariants and core acceptance criteria have evidence on both platforms.

### Stage C — Currency, backup, and cloud foundation

1. Implement FX provider adapter, pending conversion, immutable rate snapshots, and historical date/timezone behavior.
2. Implement client-side vault setup, two independent recovery envelopes, encrypted export/backup, and restore verification.
3. Establish auth/device enrollment, metadata/API contracts, encrypted attachment flow, idempotent outbox, cursor-based pull, and conflict UI.
4. Validate multi-device enrollment/key sharing, conflict/retry behavior, device revocation, and account deletion.

**Exit:** clean-device restore succeeds through both recovery methods; sync is idempotent; financial conflicts are visible and no cloud service receives plaintext financial payloads or keys.

### Stage D — Release readiness

1. Complete reports, budgets/recurring items, sharing/PDF, contact linking, and settings according to the final PRD traceability plan.
2. Run accessibility, localization, performance, compatibility, privacy, security, migration, and resilience reviews.
3. Complete restore drill, store compliance/review preparation, crash/operational monitoring, support guidance, rollback plan, and staged rollout criteria.

**Exit:** PRD acceptance evidence is complete, no unresolved release-blocking security/data integrity issues remain, and Product/Engineering/QA sign-offs are recorded.

## 6. Workstreams and dependencies

| Workstream | Primary outputs | Depends on |
|---|---|---|
| Product/design | Requirement traceability, screen flows, edge states, UX for consent/recovery/conflicts | PRD v1.1.2 baseline and Product Owner decisions |
| Mobile foundation | App architecture, navigation flows, local database, migrations, secure storage | Local storage/SQLCipher spike and platform support matrix |
| Financial domain | Money, FX rules, split engine, obligations, payment ledger | Business-rule sign-off; deterministic test vectors |
| Receipt/OCR | Capture/import, preprocessing, on-device OCR, editable parser draft | Platform spike, licensed receipt dataset, correction UX |
| Cloud/backend | Auth, device registry, sync API, authorization, encrypted objects, FX service | API contract, security model, provider/object-store decisions |
| Crypto/security | E2EE envelopes, recovery, device key sharing, threat model, review | Crypto library evaluation and data-flow design |
| Quality/release | Requirement-based test plan, cross-platform QA, resilience/security/release gates | Stable vertical slices and minimum OS/device matrix |

## 7. Decision and investigation register

| Item | Type | Proposed owner | Required evidence / resolution |
|---|---|---|---|
| SQLCipher + database/ORM selection | Technical spike | Mobile/Platform | Working encrypted persistence and migration proof on Android and iOS; key handling reviewed. |
| OCR engine/model behavior | Technical spike | Mobile | Offline availability, supported devices/languages, app-size impact, accuracy sample, privacy review. |
| FX provider and calendar rules | Technical/vendor decision | Product + Backend | Historical daily-average coverage, license/cost, timezone, weekend/holiday behavior, fallback and freshness documented. |
| Rounding and allocation policies | Product/finance confirmation | Product Owner + Engineering | Approved examples and deterministic expected results for split, tax, discount, FX, and settlement. |
| E2EE primitives/library and envelope format | Security decision | Security + Engineering | Threat model, reviewed maintained library, POC, key lifecycle and recovery review. |
| Multi-device key sharing and revocation | Security/product decision | Security + Product | Enrollment UX, compromised/lost-device behavior, revocation limits, recovery tested. |
| Minimum supported OS/device matrix | Product/platform decision | Product + Mobile | Compatibility evidence and store listing requirements. |
| Scope/date forecast | Delivery decision | Product Owner + leads | Capacity-based estimate, dependency-aware critical path, explicit change approval if needed. |

## 8. Suggested planning artifacts in DOCS

Keep product and technical decisions discoverable in `DOCS`. As planning proceeds, maintain:

- This project assessment and delivery plan.
- A PRD-to-screen/domain/API/test traceability matrix.
- A versioned technical design aligned to PRD v1.1.2.
- A decision log for confirmed policy and technical choices.
- A risk/dependency register with owner, due date, status, and mitigation.
- Release acceptance checklist and sign-off record.

## 9. Immediate planning actions

1. Review this assessment with Product, Engineering, QA, and Security owners; correct repository assumptions if there are untracked components or services.
2. Establish capacity and platform support assumptions, then produce an evidence-based delivery forecast.
3. Prioritize Stage A spikes by critical-path risk: encrypted local storage, crypto/recovery, OCR offline behavior, and FX provider/calendar.
4. Create the requirement traceability matrix from PRD v1.1.2 and identify acceptance criteria without a design or owner.
5. Freeze financial examples and calculation policies before implementing split, payment, and FX domain behavior.

## 10. Source files reviewed

- `DOCS/PRD_Split_Bill_Expense_Tracker_v1.1.2_Final.md` — final product baseline.
- `DOCS/PRD_Split_Bill_Expense_Tracker_v1.1.1_Final_Decisions.docx` — prior confirmed decisions.
- `DOCS/TDD_Split_Bill_Expense_Tracker_v1.0.0.docx` — proposed engineering baseline.
- `MOBILE/package.json`, `MOBILE/App.tsx`, `MOBILE/src/navigation/RootNavigator.tsx`, and `MOBILE/README.md` — current app scaffold and declared dependencies.
- Native project shells and starter Jest configuration were noted from the file tree; no application was launched and no code or tests were run.
