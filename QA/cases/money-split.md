# Test cases — Money, split & settlement (QA-002 / QA-007)

**Owner:** lt-qa-engineer · **Rev:** 2 (QA-007), 2026-11-20 · **Status:** Final for `calculation_version 1`, rounding policy `LR-POS-BAL-1` ([MONEY_RULES.md](../../DOCS/TEAM/product/MONEY_RULES.md) B1–B8, GV-15). Open interpretation questions Q-1 to Q-3 (§6) do not change any PM worked example.

**Versioning rule.** These vectors are frozen for `calculation_version 1`. Any change to an expected value needs a new `calculation_version` (and a PM decision), never an in-place edit. Bills confirmed under v1 must keep reproducing these results.

**Reference.** Every expected value below is recomputed by the independent BigInt script [`QA/tools/money-ref.mjs`](../tools/money-ref.mjs). It is a QA review artifact, not the product engine, and it is never shipped. MO-012 must pass these vectors with its own code (port to `MOBILE/__tests__/invariants/`, HO-0031).

```
node QA/tools/money-ref.mjs     # exit 0 = all ok; prints a vector fingerprint
```
Last run 2026-11-20, Node v20.20.1: **68 passed, 0 failed**, fingerprint `03366f5cdd61cfda`. Rerun gives the same fingerprint (stable). Mutation check: replacing the balanced tie-break with position-only makes GV-16, BT-01, BT-02 and BT-03 fail, so the script does detect a wrong rule.

**Units.** GV/BT/HY/ADJ/TX rows are in **allocation units** (B1). For every currency except IDR that is the ISO minor unit. For IDR, 1 allocation unit = Rp1 = 100 stored minor units (multiply by 100 to get `amount_minor`). PF rows give the **stored** ISO value.

**Rule summary.** Largest remainder. Ties: position in the bill ("Me" = 1). Items only: ties go first to whoever has received the fewest remainder units from earlier items, then position (B3). Bill-level components are allocated once, directly to participants (B3 step 2). Percent tax/service: half-up once (B4). Negative amounts: allocate |x| then negate (B6).

## 1. Golden vectors (allocation)

| ID | Trace | Input | Expected (position order) | Invariants |
|---|---|---|---|---|
| GV-01 | §13.3, ST-SPL-02 AC1, AC-006, B2 | 100 equal [Me, A, B] | [34, 33, 33] | I1, I5, I6 |
| GV-02 | ST-SPL-02 AC2 | 90, weights 1:2 [Me, A] | [30, 60] | I2 |
| GV-03 | ST-SPL-02 AC3, B5 | 101 at 50.00 %:50.00 % [Me, A] | [51, 50] | I3, I6 |
| GV-04 | ST-SPL-03 AC1, AC-004 | Item 100, item discount 10, equal [Me, A, B] | net 90 → [30, 30, 30] | I2 |
| GV-05 | ST-SPL-03 AC2 | Item nets 100, 300; txn discount 40 proportional | [10, 30] | I3 |
| GV-07 | ST-SPL-02 AC6, A15 | Item 0 equal [Me, A, B] | [0, 0, 0], confirm allowed | I4 |
| GV-08 | edge | 1 equal [Me, A, B] | [1, 0, 0] | I1, I6 |
| GV-09 | edge | 2 equal [Me, A, B] | [1, 1, 0] | I1, I6 |
| GV-10 | edge, B2 | 7 weights 3:3:4 | [2, 2, 3] (largest fraction wins before tie-break) | I6 |
| GV-11 | B5 | 100 at 33.33/33.33/33.34 % | [33, 33, 34] | I3 |
| GV-12 | B5 | 10000 at 33.33/33.33/33.34 % | [3333, 3333, 3334] | I3 |
| GV-13 | edge | 5 equal among 7 | [1, 1, 1, 1, 1, 0, 0] | I1 |
| GV-14 | AC-005, ST-SPL-03 AC3, B3, B4 | Me item 100, A item 300; txn discount 40 proportional; tax 10 % after discount, proportional; service fee 15 equal | discount [10, 30]; net [90, 270]; tax 36 → [9, 27]; fee [8, 7]; **totals [107, 304], grand total 411** | I1, I3 |
| GV-15 | GV-15 rule | 10,000,000,000,000 at weights 1:999 | **accepted**, exactly [10,000,000,000, 9,990,000,000,000]. amount × weight = 9.99 × 10^15 > 2^53, so the engine must compute beyond doubles | I1, I4 |
| GV-15b | GV-15 rule, PF-09 | Item of 1,000,000,000,000,000 (> MAX_AMOUNT_MINOR) | **rejected at input** (`txn.error.amountTooLarge` / DoD-5 key, see UX review F-3) | — |
| GV-15c | boundary | Item of 999,999,999,999,999 (= MAX) | accepted | — |
| GV-15d | boundary | MAX split among 20 people, weights 100..81 | sums exactly to MAX | I1 |
| GV-16 | B3, ST-SPL-02 AC8 | Items X = 1 and Y = 1, each equal [Me, A] | **[1, 1]** (position-only would give [2, 0]) | I1, I8 |
| GV-24 | three-decimal currency | 1.000 KWD (1000 minor) equal among 3 | [334, 333, 333] | I1 |
| BT-01 | B3, ST-SPL-02 AC8 | Three items of 10000, each equal [Me, A, B] | **[10000, 10000, 10000]** (position-only: [10002, 9999, 9999]) | I1, I8 |
| BT-02 | B3, Q-1 | Item 1 = 1 weights 2:1:1 [Me, A, B]; item 2 = 1 equal | [1, 1, 0] (Me's unit from item 1 was won by largest fraction and still counts) **(Q-1)** | I1 |
| BT-03 | B3 | Item 1 = 1 equal [Me, A]; item 2 = 1 equal [A, B]; item 3 = 1 equal [Me, A, B] | [1, 1, 1] | I1 |
| HY-01 | M5, ST-SPL-02 AC9 | Item 1 = 120 by item to A; item 2 = 100 equal [Me, A, B]; tax 10 % proportional | subtotals [34, 153, 33]; tax 22 → [4, 15, 3]; **totals [38, 168, 36] = 242** | I1, I3 |
| ADJ-01 | B6, ST-RCP-03 AC3 | Items Me 100, A 300; adjustment +11 proportional | [3, 8] | I1 |
| ADJ-02 | B6 | Same, adjustment −7 | [−2, −5] | I1 |
| B1-EX | B1 | Rp100.000 equal [Me, A, B] | units [33334, 33333, 33333] → stored [3333400, 3333300, 3333300] | I1 |
| B5-EX | B5 | Rp100.000 at 33.33/33.33/33.34 % | [33330, 33330, 33340] | I3 |

## 2. Tax / service vectors (B4)

| ID | Input | Expected |
|---|---|---|
| TX-01 | 10 % of 12,345 | 1,235 (1,234.5 half-up) |
| TX-02 | 11 % of 50,005 | 5,501 (5,500.55) |
| TX-03 | Items 100, 300, txn discount 40, tax 10 % **before** discount | 40, allocated on gross → [10, 30] |
| TX-04 | Same, tax 10 % **after** discount (GV-14) | 36 → [9, 27] |
| TX-05 | IDR PB1: subtotal Rp200.000, service 5 %, tax 10 % including service | service Rp10.000, tax Rp21.000, grand total Rp231.000 |
| TX-06 | 10 % of 5 (exact .5) | 1 |
| TX-07 | 0.01 % of 4,999 (0.4999) | 0 |
| TX-08 | Proportional basis sums to 0 | blocked ("Choose equal or custom") |

## 3. Settlement vectors

| ID | Trace | Input | Expected | Inv. |
|---|---|---|---|---|
| GV-06 | ST-SET-01 AC1, AC-007 | Obligation 150, payment 50 | outstanding 100, PARTIAL | I9 |
| GV-17 | ST-SET-01 AC2 | Outstanding 100, pay 100 | PAID, 0 | I9 |
| GV-18 | ST-SET-01 AC4, IDN-014 | Outstanding 100, pay 120 (confirmed) | OVERPAID 20, no credit | I9 |
| GV-19 | ST-SET-02 AC1, R4 | Obligation 150 **(Q-3)**; pay 50, correct to 40 | events [+50, −50, +40], 3 events, outstanding 110, PARTIAL | I9, I10 |
| GV-20 | ST-SPL-04 AC3, R5 | Obligation 150 paid 150, revision lowers to 100 | OVERPAID 50; revision 1 unchanged | I9, I13 |
| GV-21 | ST-EXP-04 AC2, R3 | Me paid Rp300.000 equal [Me, A, B] | Me expense 100,000; receivable 200,000 (stored ×100) | I11 |
| GV-22 | ST-EXP-04 AC3 | A paid Rp300.000 equal [Me, A, B] | Me expense 100,000; payable to A 100,000 | I11 |
| GV-23 | ST-EXP-04 AC4, R6 | Base IDR; Rp400.000 and 1000 USD-minor | separate totals IDR 400,000 and USD 10.00; USD row CONVERSION_PENDING | I11 |

GV-22 and GV-23 are reporting rules with no arithmetic beyond GV-21, so the script does not cover them; MO-014 tests them.

## 4. Parse / format vectors (ST-EXP-01 AC2, AC5; B1; A9)

Stored = ISO `amount_minor`. Registry: IDR iso 2 / app 0; USD 2 / 2; KWD 3 / 3.

| ID | Locale | Currency | Input | Expected |
|---|---|---|---|---|
| PF-01 | id | IDR | `12.500` | **stored 1250000**, shown Rp12.500 (changed from 12500 in rev 1) |
| PF-02 | en-US | USD | `12.50` | 1250 |
| PF-03 | id | USD | `12,50` | 1250 |
| PF-04 | id | USD | `1.234.567,89` | 123456789 |
| PF-05 | en-US | USD | `12.505` | rejected (never rounded) |
| PF-06 | id | IDR | `12,5` | rejected |
| PF-07 | any | any | `0`, `-5`, empty | rejected |
| PF-08 | en-US | KWD | `1.234` | 1234 |
| PF-09 | en-US | USD | `10,000,000,000,000.00` (10^15 minor) | rejected (> MAX) |
| PF-10 | en-US | IDR | `12,500` | 1250000 |
| PF-11 | en-US | USD | `  12  ` | trimmed, 1200 |
| PF-12 | any | any | `+12` | rejected |
| PF-13 | en-US | USD | `9,999,999,999,999.99` | 999999999999999 (= MAX, accepted) |
| PF-14 | id | IDR | `9.999.999.999.999` | 999999999999900 (largest IDR accepted) |
| PF-15 | id | IDR | `10.000.000.000.000` | rejected (stored 10^15 > MAX) |
| PF-16 | id | IDR | `12.50` | rejected (bad grouping, not "1250") |

## 5. Property suite and validation cases

Property suite: invariants I1–I13 and generators in [`TEST_STRATEGY.md` §4.2](../TEST_STRATEGY.md#42-property-based-random-machine-checked); 100 runs per PR, 10,000 nightly. Add generators for: multi-item bills (balanced tie-break, I1 and "Σ item shares = item net" per item), negative adjustments, amounts up to MAX with weights up to 100 and 20 people (no precision loss), and a determinism check (same input twice → identical output). A failing seed becomes a new GV row.

| ID | Trace | Given / When | Expected |
|---|---|---|---|
| VC-01 | ST-SPL-02 AC4, B5 | Percentages 50 + 49.99 | Confirm blocked, "Remaining 0.01 %" |
| VC-01b | B5 | Type 33.333 | Rejected on input |
| VC-02 | ST-SPL-02 AC5, A14 | Fixed 40 + 50 on 100 | Blocked until the 10 is assigned to one person or split equally |
| VC-03 | A14 | Fixed 60 + 50 on 100 | Over by 10, blocked |
| VC-04 | ST-SPL-03 AC5, B6 | Fee 15 assigned to nobody | Blocked until assigned or deleted (no auto adjustment) |
| VC-05 | PRD §6.5, M7 | Quantity 0, 1000, 1.5 or negative price | Blocked (qty integer 1–999) |
| VC-06 | ST-SET-01 AC5 | Payment 0, > MAX, payer to self, date after today | Blocked |
| VC-07 | ST-SPL-01 AC3 | Rename B after allocation | Allocations unchanged |
| VC-08 | ST-SPL-01 AC3 | Remove A from [Me, A, B], equal 100 | [Me 50, B 50] |
| VC-09 | ST-SPL-04 AC1 | Kill process during confirm ×20 | 20/20 all-or-nothing |
| VC-10 | ST-SPL-04 AC1 | Confirm any bill | Snapshot stores currency, iso_exponent 2 (IDR), app_digits 0, `LR-POS-BAL-1`, calculation_version 1 |
| VC-11 | A12 | 1 participant, 21 participants, name of 41 chars, same person twice | Blocked |

## 6. Open interpretation questions (to PM; no worked example changes)

- **Q-1 (B3):** Does a remainder unit won by largest fraction (not by a tie) count toward "fewest remainder units from earlier items"? QA reads B3 literally: yes, every remainder unit counts (BT-02 → [1, 1, 0]; counting only tie-won units would give [2, 0, 0]).
- **Q-2 (B4):** For a PB1 tax with "include service charge in tax base" on and proportional allocation, is each participant's basis share = net share + service share? QA assumes yes; no vector until confirmed.
- **Q-3 (GV-19):** The story gives no obligation for the correction example. QA uses 150; only the outstanding value depends on it.
