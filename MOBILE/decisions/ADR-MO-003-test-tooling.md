# ADR-MO-003 — Test tooling: property-based testing with fast-check

- **Status:** Accepted (two-way door: a dev dependency that never ships in the app).
- **Date:** 2026-11-20 · **Owner:** lt-mobile-engineer · **Task:** MO-012 / QA-002 · **Handoff:** HO-0034
- **Related:** QA/TEST_STRATEGY.md §4, §9 · ADR-MO-002 Decision 7 · DOCS/TEAM/product/MONEY_RULES.md
- **Dependencies added this cycle:** none. This ADR only approves the addition. QA or MO installs it in the cycle where the first property test lands (QA-002 / MO-012).

## Context

QA-002 needs property-based tests for the split and ledger invariants (I1–I8, PRD §6.6, §13.3). Hand-written examples cannot cover random participant counts, weights, eligibility subsets and amounts above 2^53 in intermediate products (GV-15). Jest is already installed and has no built-in property testing.

## Options

| Option | Notes |
|---|---|
| **fast-check 4.10.2** | MIT. One runtime dependency (`pure-rand` ^8.0.0, MIT). Node ≥ 12.17. Works inside plain Jest (`fc.assert(fc.property(...))`), no plugin needed. Shrinks failures to a minimal counterexample. Supports `fc.bigInt()`, which we need for GV-15. Actively maintained: 4.10.0 to 4.10.3 were released between 2026-09 and 2026-11. |
| `@fast-check/jest` | Thin wrapper. It adds a second package for syntax sugar we don't need. |
| jsverify / testcheck-js | Unmaintained. |
| Hand-rolled random loops | No shrinking, so failures are hard to read, and we would have to maintain a generator library ourselves. |

## Decision

- Add **`"fast-check": "4.10.2"`** to `MOBILE/package.json` `devDependencies`, **pinned exactly** (no `^`). We skip 4.10.3 because it was published on 2026-11-18, less than two weeks ago (supply-chain cooling rule). `pure-rand` is resolved and locked through `package-lock.json`.
- Property tests live in `MOBILE/__tests__/domain/*.property.test.ts` and run in the normal `npm test` (no separate runner).
- Default run: `numRuns` 100 locally and in CI, with a fixed `seed` logged on failure so it can be replayed. The deep run (`numRuns` ≥ 10,000) is opt-in through the env var `FC_NUM_RUNS` and is not part of the PR gate.
- `@testing-library/react-native` (optional in TEST_STRATEGY §9.6) is **not** approved here. Raise it in MO-004 when the first component tests need it. `react-test-renderer` is already installed.

## Security and privacy

- It is a dev dependency only, so it is excluded from the JS bundle and from the APK/AAB. Metro only bundles what `index.js` imports, and the app code never imports it.
- Generated data is synthetic. Tests must not log generated amounts or names to CI output beyond fast-check's counterexample, which is synthetic.
- Supply chain: an exact pin plus the lockfile. Dependabot or `npm audit` (OPS) covers it like the other dev dependencies.

## Bundle impact

None in the app. About 1.5 MB unpacked in `node_modules`.

## Migration path

Removal means deleting the `*.property.test.ts` files and the devDependency. The golden vectors (QA/cases/money-split.md) stay as plain Jest examples either way.

## Testability hooks (TEST_STRATEGY §9), accepted and mapped

| §9 item | Accepted as | Task |
|---|---|---|
| 1. Pure TS domain in `src/domain/**`, no RN imports | ADR-MO-002 Decision 1. Enforced with ESLint `no-restricted-imports` when the first domain code lands | MO-012 (money), MO-011 (entities) |
| 2. Stable `testID` on interactive elements and amounts (`amount.<context>.<participantIndex>`) | The convention is adopted. Every component built from MO-004 onward follows it. testIDs carry indexes, never names or amounts | MO-004, MO-014, MO-015 |
| 3. Debug-only fault injection that kills the process between the DB writes of a bill confirm | Implemented as a `__DEV__`-only hook in the `UnitOfWork` adapter. The release build is stripped of it, and OPS verifies that | MO-010 (hook), MO-015 (bill confirm) |
| 4. Debug-only JS pseudo-locale and forced-RTL toggle | Part of the i18n foundation | MO-005 |
| 5. Rounding spec | MONEY_RULES `LR-POS-BAL-1` is the spec. See `REVIEW-MONEY_RULES.md` | MO-012 |
| 6. fast-check ADR | This document | — |

## GV-15 rule (answer to HO-0034 item 3)

Stored and entered amounts are integers within `MAX_AMOUNT_MINOR` = 10^15 − 1, which is below 2^53. **Every intermediate product and every multi-row total is computed exactly in `bigint`**: amount × weight, amount × basis points, Σ weights, and report/settlement sums. The engine never rejects a valid bill because of an internal overflow. It never uses floats. Generators must therefore exercise amounts up to `MAX_AMOUNT_MINOR` together with weights up to 10,000 bp, which gives products near 10^19, above both 2^53 and 2^63.

## Native JVM tests (addendum 2026-11-23, HO-0167)

**Context.** Some native intake rules cannot be exercised on an emulator, e.g. a content provider that declares `OpenableColumns.SIZE = 1024` but streams more (`ReceiptIntake.copyBounded`, I1).
**Decision.** `android/app/src/test` runs plain JVM unit tests with `testImplementation("junit:junit:4.13.2")`. It is the JUnit 4 version the React Native template and AndroidX test artifacts already use (it was already in the Gradle cache). No Robolectric and no mocking library: tests cover pure-Kotlin code (`java.io` only).
**Security and privacy.** Test scope only: it is never packaged into the APK/AAB and has no runtime or permission effect. Fixtures are synthetic byte streams.
**Bundle impact.** None (testImplementation). Run with `cd android && ./gradlew :app:testDebugUnitTest` (JDK 17).
**Migration path.** If DevOps adds CI for it, the task is `:app:testDebugUnitTest`. Moving to JUnit 5 later is a test-only change.
