# ADR-MO-002 — Mobile application architecture (v1.0 Local Ledger)

- **Status:** Accepted for structure, DI, errors, navigation and tests (two-way). **State architecture is one-way-ish → review requested** from lt-backend-engineer (sync-forward fit, with BE-006). Persistence / OCR / crypto **libraries are not chosen here**; this ADR fixes the shortlist and criteria, and MO-010 / MO-030 decide with evidence.
- **Date:** 2026-11-20 · **Owner:** lt-mobile-engineer · **Task:** MO-003
- **Related:** ADR-MO-001, RELEASE_PLAN §3–§4 (R1–R9), REVIEW-PM-001-feasibility, `MOBILE/AGENTS.md`, DEC-ARCH-01, DESIGN/specs/TOKENS.md
- **Dependencies added:** none.
- **Amended 2026-11-20 (cycle 3):** Decision 9 added (BE C1–C7, HO-0050). Bigint intermediates are allowed in `domain/money` (GV-15). ADR slots renumbered: 003 = test tooling, 004 = persistence, 005 = OCR.

## Context

v1.0 is Android, guest-only, fully offline. The encrypted local database is the source of truth. v1.3 adds sync and v1.4 adds social flows, so v1.0 must keep domain logic independent of UI, storage and native SDKs (AGENTS.md), and IDs/revisions must be sync-ready. The repo currently has one placeholder navigator (`src/navigation/RootNavigator.tsx`) and React Navigation 7 (bottom tabs + native stack) already installed.

## Decision 1 — Layers and dependency rule

```
presentation ──▶ application ──▶ domain
      │                ▲
      └──▶ app (composition root) ──▶ infrastructure ──implements──▶ application/ports
```

| Layer | Contains | May import | Must not import |
|---|---|---|---|
| `domain` | Pure TS: money, currency registry types, split/allocation, bill, ledger, transaction, state machines, `Result`, IDs as branded types | nothing outside `domain` | React, RN, navigation, storage, native modules, `Date.now()`/`Math.random()` (inject `Clock`/`IdGenerator`) |
| `application` | Use cases (one function per user intent), **ports** (interfaces: repositories, `KeyStore`, `OcrEngine`, `MediaSource`, `PdfRasterizer`, `FileStore`, `Exporter`, `Clock`, `IdGenerator`), unit-of-work | `domain` | React, RN, infrastructure |
| `infrastructure` | Adapters implementing ports: SQLite/SQLCipher repositories + migrations, Keystore, ML Kit, Photo Picker, PdfRenderer, SAF, share-in | `application` (ports), `domain` | `presentation` |
| `presentation` | Screens, components, theme, i18n hooks, view-models (hooks) | `application` (use cases via DI), `domain` types/formatters | `infrastructure` directly, SQL, native modules |
| `app` | Composition root, providers, navigation container | everything (wiring only, no logic) | — |

Enforced later with ESLint `no-restricted-imports` per folder (built into ESLint, no new dependency) when the first code lands in MO-011/MO-004.

Rules carried from AGENTS.md: integer minor units only. **Stored and displayed** amounts are safe integers (`Number.isSafeInteger`, ≤ `MAX_AMOUNT_MINOR` = 10^15 − 1). **Intermediate products and multi-row totals** (amount × weight, amount × basis points, report/settlement sums) are computed in `bigint` inside `domain/money`, per MONEY_RULES GV-15 (amended 2026-11-20, see REVIEW-MONEY_RULES). A financial mutation and its future outbox op go through **one** `UnitOfWork` transaction. In v1.0 the outbox port is a no-op (Decision 9, C7).

## Decision 2 — Folder structure under `MOBILE/src`

```
src/
  app/                 composition root (container.ts), providers, navigation/ (moved from src/navigation in MO-004)
  domain/
    shared/            result.ts, ids.ts, errors.ts
    money/             Money, currency registry types, parse/format-free arithmetic, largest remainder
    transaction/       expense/income, category
    bill/              bill, item, participant, allocation methods, revision snapshot
    ledger/            payment events, reversal, balances, OVERPAID
    receipt/           draft, provenance, reconciliation
  application/
    ports/             repository + device interfaces
    usecases/<epic>/   onboarding, transactions, bills, settlement, receipts, export, data
  infrastructure/
    db/                driver adapter, migrations/, repositories/
    security/          key store adapter
    ocr/  media/  pdf/  files/  share/
  presentation/
    theme/             tokens from DESIGN/specs/TOKENS.md (MO-004)
    i18n/              resources en, id (MO-005)
    components/
    screens/<epic>/    onb, home, txn, bill, receipt, settle, settings
```

No scaffolding folders are created now (empty folders add review noise and Git doesn't track them); each folder appears with its first file in the owning task.

## Decision 3 — State management

**Options considered:** Redux Toolkit; Zustand; TanStack Query over the local DB; **no global store** (DB as source of truth + use cases + small reactive read hook).

**Decision: no state-management library in v1.0.**
- Persistent state lives in SQLite (source of truth). Screens read through use cases exposed as hooks; a ~40-line in-house `useLiveQuery(useCase, deps)` re-runs the read when the repository emits a change event for the touched tables (event emitted by the unit-of-work after commit).
- App-wide, rarely-changing state (preferences, theme, locale) is a React context fed from the preferences repository.
- Screen/form state (bill editor, receipt draft) is local `useReducer` with an explicit, typed state machine; drafts are persisted to the DB on recoverable failure (AGENTS.md).

**Why:** v1.0 has one user, one device, no network cache to manage. A store would duplicate the DB and invite a second source of truth for money. Zero bundle and zero dependency cost. **Migration path:** for v1.3 sync, TanStack Query or Zustand can wrap the same use cases without touching domain or repositories; that change gets its own ADR.

## Decision 4 — Navigation (React Navigation 7, already installed)

```
RootStack (native-stack)
├─ OnboardingStack            shown until onboarding complete (ST-ONB-01/02)
│   Welcome → DataNotice (R8 ack) → Preferences (base currency, language, format locale, timezone, week start)
├─ MainTabs (bottom-tabs)     tab names kept from the current placeholder
│   Dashboard   (ST-EXP-04 reports summary)
│   Expenses    (list, search/filter ST-EXP-01..03)
│   SplitBill   (bill list)
│   Settlements (balances ST-SET-03)
│   Settings    (prefs, categories, export, delete all, about/privacy)
└─ Modal / pushed screens
    TransactionEditor · CategoryManager
    ReceiptSource (camera | picker | PDF) → ReceiptReview (OCR draft, ST-RCP-03) → BillEditor
    BillEditor (manual, ST-SPL-01) → Allocation (ST-SPL-02/03) → BillReview/Confirm (ST-SPL-04)
    BillDetail → RecordPayment / CorrectPayment (ST-SET-01/02) · ShareSummary (ST-DAT-02)
    Export (ST-DAT-01) · DeleteAllData (ST-DAT-03)
```

- Share-in (ST-RCP-02): the Android intent opens the app; the share-in adapter yields a file URI and the root navigates to `ReceiptReview` with a new draft. Onboarding gate still applies first.
- Typed param lists per navigator; params carry IDs only, never amounts or receipt content (privacy and state restoration).
- Whether allocation is one screen or a stepper is UX's call (open question in stories); the route split above supports both.

## Decision 5 — DI and native adapter pattern

- **Ports** are TypeScript interfaces in `application/ports`. **Adapters** in `infrastructure/*` implement them; each native module sits behind exactly one adapter (AGENTS.md "small adapters").
- **Composition root** `app/container.ts` builds adapters once at startup and passes them to use-case factories (`makeAddExpense({txRepo, uow, clock, ids})`). Presentation gets use cases from a `ServicesContext`. No DI framework, no service locator, no singletons imported by screens.
- **Tests** build the same use cases with in-memory fakes (`FakeTxRepo`, `FixedClock`, `SeqIds`).
- **Native modules we write ourselves** (likely: ML Kit Latin OCR, share-in, possibly Keystore wrap) are **TurboModules with a codegen spec** in `MOBILE/android/app/src/main/java/.../` + `src/infrastructure/*/Native*.ts`. No legacy bridge modules. iOS counterparts arrive in v1.2 behind the same port.
- Adapters translate native errors into typed port errors (Decision 6) and never log payloads.

## Decision 6 — Error and result typing

- Expected failures return `Result<T, E>`:
  ```ts
  type Result<T, E> = {ok: true; value: T} | {ok: false; error: E};
  ```
  `E` is a discriminated union with a `code` (e.g. `{code: 'ALLOCATION_REMAINDER', remainder: number}`, `{code: 'FILE_TOO_LARGE'}`, `{code: 'DB_LOCKED'}`). Presentation maps `code` → translated message; error objects never carry user text, names, amounts beyond what the screen already shows, or file content.
- Programming errors / invariant violations **throw** and are caught by a top-level error boundary that shows a generic recoverable screen. No catch-and-ignore.
- Domain functions are total and pure; validation returns `Result`, never throws for user input.
- No logging of financial/contact/receipt data; in release builds `console.*` is limited to codes.

## Decision 7 — Test strategy (split with QA)

| Level | Owner | Where | Tooling |
|---|---|---|---|
| Domain unit tests (money, split, ledger, state machines, reconciliation) | MO | `MOBILE/__tests__/domain/**` | Jest (installed) |
| Use-case tests with fakes (atomicity, idempotent retry, draft preservation) | MO | `MOBILE/__tests__/application/**` | Jest |
| Repository/migration tests against a real SQLCipher DB | MO | Android instrumented test or on-device debug harness from MO-010 | decided in MO-010 |
| Golden vectors + property-based invariants (PRD §6.6, §13.3, R1–R5) | QA (QA-002) | `MOBILE/__tests__/invariants/**` | property-testing devDependency → QA proposes, ADR before adding |
| Component/a11y/RTL/fontScale render tests | MO for components it builds; QA extends | `MOBILE/__tests__/presentation/**` | Jest + react-test-renderer (installed); no snapshots containing financial data |
| E2E flows, airplane mode, force-close, device matrix | QA | `QA/` | QA decides (e.g. Maestro CLI) |
| Egress/privacy inspection | DevOps-Sec (OPS-005) | — | — |

MO hands QA each risky domain area (split, ledger, revisions) with a list of invariants as a handoff when the code lands.

## Decision 8 — How persistence, OCR and crypto get chosen (MO-010, MO-030)

### Shared evaluation criteria (all must pass unless marked)
1. Builds and runs on RN 0.88.1 **New Architecture** (codegen/JSI; no legacy-bridge-only module), AGP 9.2.1 / Gradle 9.4.1 / NDK 27, Hermes.
2. minSdk ≤ 24; runs on an API 24 emulator and an API 36 device/emulator.
3. Native libs **16 KB page-size aligned** (Play requirement for Android 15+ targets).
4. License compatible with closed-source Play distribution (MIT/BSD/Apache); attribution captured for the About screen.
5. Maintained: release within the last ~6 months, not deprecated.
6. APK/AAB size delta per ABI measured (`apkanalyzer`), within NFR-004 budget.
7. **No network egress** from the library during use (or documented exactly for OPS-005/Data safety).
8. iOS path exists for v1.2 (same lib or same port with a different adapter).

### Persistence + encryption (MO-010)
- **Shortlist:** 1) `@op-engineering/op-sqlite` with `sqlcipher: true` (primary); 2) `expo-sqlite` SQLCipher build (fallback, costs Expo Modules core). Excluded: react-native-quick-sqlite (deprecated), react-native-nitro-sqlite (no SQLCipher), Realm (vendor SDK deprecated), AsyncStorage/MMKV for financial data.
- **Key management shortlist:** random 256-bit DB key from a CSPRNG, wrapped by a non-exportable **Android Keystore AES-256-GCM** key; wrapped blob in app-private `noBackupFilesDir`. Adapter: `react-native-keychain` 11 vs a ~100-LOC custom TurboModule — pick the one with less surface after the spike.
- **Spike exit evidence:** DB file does not start with `SQLite format 3` and cannot be opened without the key; atomic multi-table transaction survives `kill -9` mid-write (NFR-007); migration v1→v2 runs; key-loss behaviour defined (unreadable DB → explicit reset path, never silent); Auto Backup / device-transfer exclusion rules verified; 10k-row insert and filtered query timings recorded; size delta; supply-chain note on op-sqlite's OpenSSL artifact → **review handoff to lt-devops-security**.
- Persistence driver and key design are **one-way** → ADR-MO-004 (persistence) after the spike, reviewed by DevOps-Sec, logged as DEC-ARCH-01. It must satisfy Decision 9. (ADR-MO-003 is now test tooling.)

### OCR and intake (MO-030)
- **OCR shortlist:** 1) thin custom TurboModule over **bundled ML Kit Text Recognition v2, Latin only** (`com.google.mlkit:text-recognition`); 2) existing wrappers rejected (see REVIEW-PM-001 §3.2: all-scripts bundling, no codegen, or Expo-only).
- **Intake:** Photo Picker via `react-native-image-picker` (+ backport manifest entry); camera via system camera intent (aim: no `CAMERA` permission); PDF via `PdfRenderer` (`react-native-pdf-thumbnail` or ~80 LOC custom); PDF open + export save via `@react-native-documents/picker` (SAF); share-in via intent filter + tiny custom module; crop/rotate library only if FR-011 survives the cut line.
- **Spike exit evidence:** recognition on a self-made id/en receipt set (no third-party PII), latency on the reference device, works in airplane mode, egress capture for OPS-005, size delta, file validation (MIME, size, page count, encrypted PDF) behaviour.
- OCR library choice is two-way behind the `OcrEngine` port → ADR-MO-005 after the spike.

### Crypto
- v1.0 uses **no application-level cryptography**: only SQLCipher (inside the DB driver) and Keystore key wrapping. We do not write cipher code. Backup encryption (v1.1, DEC-SEC-01) gets its own ADR and DevOps-Sec review.

## Decision 9 — Sync-readiness contract (adopts REVIEW-ADR-MO-002 C1–C7, HO-0050)

Accepted 2026-11-20 without changes. Binding on the MO-010 schema, MO-011 repository ports and every later migration. BE-006 checks it column by column.

| # | Rule MO-010/MO-011 must follow |
|---|---|
| C1 | `IdGenerator` returns a client-generated UUIDv4 (CSPRNG) for every syncable entity and every ledger event. Never autoincrement as public ID, never content-derived, never reused. Not UUIDv7 (it leaks creation time). Branded `EntityId` type in `domain`. |
| C2 | Every syncable row has `rev INTEGER NOT NULL` (starts 1, +1 per local mutation in the same UoW), `created_at`/`updated_at` (UTC), and a per-entity-type `schema_version`. |
| C3 | Sync `rev` (concurrency token) is separate from the business **bill revision** (R4/R5). A bill revision is a new immutable row. Naming in code: `rev` vs `billRevision`. The bare word `version` is not used for either. |
| C4 | Deletes are soft: `deleted_at` + `rev` bump, row kept. Repository reads filter tombstones by default. Hard purge only for "Delete all data" and attachment bytes. The attachment metadata tombstone stays. |
| C5 | `payment_event` / `obligation_event` are insert-only (`rev` = 1). Corrections are reversal events that reference the original ID. Their ports expose `append` only. |
| C6 | All writes, including the v1.3 remote apply, go through the same `UnitOfWork`. No repository gets a bypass/raw-SQL write path. |
| C7 | No outbox rows in v1.0. `UnitOfWork.enqueue(op)` exists, and the v1.0 adapter is a no-op, so use cases do not change at v1.3. |

S1–S5 are noted for v1.3 (MO-023). S3 is already covered by MONEY_RULES B1: each money row stores `currency`, `iso_exponent` and `app_digits`, and the DB stores the registry version.

## Security and privacy

- No dependencies or permissions change with this ADR.
- Privacy rules are structural: params carry IDs, errors carry codes, adapters never log payloads, snapshots never contain financial data.

## Bundle impact

None now. Expected later: SQLCipher+OpenSSL and ML Kit Latin, measured in the spikes.

## Migration path

Layering, DI and `Result` are internal and reversible. Adding a state library in v1.3 wraps use cases without changing domain or repositories. Persistence driver swap is contained by repository ports but requires a data migration, hence its own one-way ADR.
