# Testability re-check — PM-003 stories rev 2

**Reviewer:** lt-qa-engineer · **Date:** 2026-11-20 · **Re:** HO-0054, PM-003, QA-007 · **Reviewed:** [`v1.0_stories.md`](../../DOCS/TEAM/product/stories/v1.0_stories.md) rev 2, [`MONEY_RULES.md`](../../DOCS/TEAM/product/MONEY_RULES.md), rev 1 review [`PM-003-testability.md`](PM-003-testability.md)

**Verdict: Criteria-Ready confirmed for all six epics.** B1–B8 are decided, and every money example in the stories matches QA's independent recomputation ([`QA/tools/money-ref.mjs`](../tools/money-ref.mjs): 68 passed, 0 failed; see [money-split.md](../cases/money-split.md)). No disagreement between PM numbers and QA numbers was found, so no S1 is raised. The remaining items below are non-blocking: they must be closed before the affected test is executed, not before engineering starts.

## 1. Criteria-Ready per epic

| Epic | PM claim | QA verdict | Condition before test execution |
|---|---|---|---|
| ONB | Yes | **Confirmed** | AC2 registry version `<v>` and count N filled in by MO-012 (G-1) |
| EXP | Yes | **Confirmed** | Error key name aligned (G-2) |
| SPL | Yes | **Confirmed** | Q-1 answered before BT-02 is made a blocking test (G-4) |
| SET | Yes | **Confirmed** | GV-19 obligation stated (G-5) |
| RCP | Yes, 2 provisional | **Confirmed, provisional** | X = 80 % (PM-005), file limits and camera variant (MO-030). Tests are written against both camera variants; only the confirmed one runs |
| DAT | Yes | **Confirmed** | CSV `-` prefix rule vs the `amount` column (G-3) |

"Ready" (with UX reference) is now possible too: UX-002 maps all 20 stories ([flows/README §4](../../DESIGN/specs/flows/README.md)). UX automation hooks are tracked separately in [UX-002-testability.md](UX-002-testability.md).

## 2. Rev 1 items: all applied

| Items | Status |
|---|---|
| B1–B8 | Decided in MONEY_RULES; reflected in stories (EXP-01 AC5, EXP-03, SPL-02/03, SET-03, RCP-03 AC3) |
| A1–A30 | All present in rev 2 text. A21 is kept as the conditional camera variant (acceptable). A26 now references OPS-005 |
| M1–M4 | Story-level DoD-1 to DoD-4 |
| M5 hybrid | ST-SPL-02 AC9, recomputed as HY-01: **match** |
| M6 by item | ST-SPL-02 AC7 |
| M7 quantity | ST-SPL-02 AC11 (integer 1–999) |

## 3. Worked examples recomputed (no mismatch)

| Source | PM value | QA value |
|---|---|---|
| B1 / EXP-01 AC5 | `12.500` IDR → 1250000; Rp100.000 / 3 → stored [3333400, 3333300, 3333300] | same |
| B3 / SPL-02 AC8 | 3 × 10000 → [10000, 10000, 10000]; GV-16 → [1, 1] | same |
| SPL-02 AC9 (M5) | [34, 153, 33], tax 22 → [4, 15, 3], totals [38, 168, 36] = 242 | same |
| GV-14 / SPL-03 AC3 | [107, 304], 411 | same |
| B4 / SPL-03 AC4 | 1235; 5501; 40 → [10, 30]; PB1 Rp21.000, grand Rp231.000 | same |
| B5 | Rp100.000 at 33.33/33.33/33.34 → [33330, 33330, 33340] | same |
| B6 / RCP-03 AC3 | +11 → [3, 8]; −7 → [−2, −5] | same |
| GV-15 | accepted, [10,000,000,000, 9,990,000,000,000] | same |

## 4. Remaining gaps (non-blocking)

| # | Where | Gap | Suggested fix | Owner |
|---|---|---|---|---|
| G-1 | ST-ONB-02 AC2 | `<v>` and N are placeholders, so the currency list test has no expected count | MO-012 fills both when the registry is bundled | MO → PM |
| G-2 | DoD-5 | Story names `error.amount.tooLarge`; MICROCOPY has `txn.error.amountTooLarge` and no generic key. Bill item and payment amounts also need the message | Pick one key (QA suggests a shared `money.error.tooLarge`) and use it in DoD-5 and MICROCOPY | PM + UX |
| G-3 | ST-DAT-01 AC1 | The CSV injection rule prefixes any cell starting with `-` with `'`. If an `amount` cell can ever be negative (an adjustment-only share, a future refund), the number becomes text in spreadsheets | State that `amount` is never negative in CSV (direction comes from `type`), or exempt numeric columns that match `^-?\d+(\.\d+)?$` | PM + MO-017 |
| G-4 | B3 | Q-1: does a remainder unit won by largest fraction count toward "fewest remainder units"? | Confirm "yes, every remainder unit counts" (BT-02 → [1, 1, 0]) | PM + MO-012 |
| G-5 | ST-SET-02 AC1 | The obligation behind the 50 → 40 correction is not stated | Add "A owes 150" (outstanding 110) | PM |
| G-6 | B4 | Q-2: PB1 tax with service in base, proportional allocation basis per participant not stated | "Basis share = net share + service share" | PM |
| G-7 | ST-SET-01 AC5 | "Cannot be after today": today in which timezone? | "today in the bill's stored timezone" or "device timezone" | PM |

None of these changes an expected number already in the stories.
