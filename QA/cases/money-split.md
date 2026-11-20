# Test cases — Money, split & settlement (QA-002 prep)

**Owner:** lt-qa-engineer · **Date:** 2026-11-20 · **Status:** Draft. Expected values marked **(spec)** depend on the open decisions B1–B6 in [`reviews/PM-003-testability.md`](../reviews/PM-003-testability.md). Each one becomes final when PM/MO-012 records the rule.

**Assumed rule for the vectors below (proposal B2):** largest remainder (PRD §6.4). Ties go to the **lower participant position** (the order added, "Me" first). Amounts are integer minor units.

Cross-check: every expected value in GV-01 to GV-16 was recomputed by an independent BigInt reference script (scratchpad, not shipped). Result on 2026-11-20: all `ok`. The script is not the product engine. MO-012 must pass these vectors on its own.

## 1. Golden vectors

| ID | Trace | Input | Expected (per participant, in position order) | Invariants |
|---|---|---|---|---|
| GV-01 | PRD §13.3 equal, ST-SPL-02 AC1, AC-006 | 100 equal among [Me, A, B] | [34, 33, 33] **(spec B2)** | I1, I5, I6 |
| GV-02 | §13.3 multi-share, ST-SPL-02 AC2 | 90, weights 1:2 [Me, A] | [30, 60] | I2 |
| GV-03 | §13.3 percentage, ST-SPL-02 AC3 | 101 at 50.00 %:50.00 % [Me, A] | [51, 50] **(spec B2, B5)** | I3, I6 |
| GV-04 | §13.3 item discount, ST-SPL-03 AC1, AC-004 | Item 100, item discount 10, equal [Me, A, B] | net 90 → [30, 30, 30] | I2 |
| GV-05 | §13.3 txn discount, ST-SPL-03 AC2 | Item nets 100, 300; txn discount 40 proportional | discount split [10, 30] | I3 |
| GV-06 | §13.3 partial payment, ST-SET-01 AC1, AC-007 | Obligation 150, payment 50 | outstanding 100, status PARTIAL | I9 |
| GV-07 | §13.3 zero price, ST-SPL-02 AC6 | Item 0 equal [Me, A, B] | [0, 0, 0], no NaN, confirm allowed **(spec A15)** | I4 |
| GV-08 | edge | 1 equal [Me, A, B] | [1, 0, 0] | I1, I6 |
| GV-09 | edge | 2 equal [Me, A, B] | [1, 1, 0] | I1, I6 |
| GV-10 | edge, LR (not "first gets it") | 7 weights 3:3:4 | [2, 2, 3] (largest fraction .8 wins) | I6 |
| GV-11 | percentage, B5 | 100 at 33.33/33.33/33.34 % | [33, 33, 34] | I3 |
| GV-12 | percentage, B5 | 10000 at 33.33/33.33/33.34 % | [3333, 3333, 3334] | I3 |
| GV-13 | many participants | 5 equal among 7 | [1, 1, 1, 1, 1, 0, 0] | I1 |
| GV-14 | AC-005, ST-SPL-03 AC3 (composite) | Me item 100, A item 300; txn discount 40 proportional; tax 10 % after discount, proportional; service fee 15 equal | discount [10, 30]; net [90, 270]; tax 36 → [9, 27]; fee [8, 7]; **totals [107, 304], grand total 411** **(spec B3, B4)** | I1, I3 |
| GV-15 | overflow | 10,000,000,000,000 at weights 1:999 | [10,000,000,000, 9,990,000,000,000]. The intermediate product (amount × weight) exceeds 2^53. ADR-MO-002 says "bigint-free, safe integers", so the engine must either compute exactly anyway or reject inputs where amount × weight-sum > 2^53 (then GV-15 expects **rejection**). MO-012 decides | I1, I4 |
| GV-16 | **B3 stage demo** | Items X=1 and Y=1, each equal [Me, A] | Per-item rounding gives [2, 0]. Per-participant (one-stage) rounding gives [1, 1]. **PM/MO must choose one.** QA recommends one-stage (fairer, and matches PRD §6.4 "avoid bias") | I1, I8 |
| GV-17 | ST-SET-01 AC2 | Outstanding 100, pay 100 | PAID, outstanding 0 | I9 |
| GV-18 | ST-SET-01 AC4, IDN-014 | Outstanding 100, pay 120 (confirmed) | OVERPAID 20, no credit created | I9 |
| GV-19 | ST-SET-02, R4 | Pay 50, correct to 40 | events [+50, −50 reversal, +40]; outstanding uses 40; event count 3 | I9, I10 |
| GV-20 | ST-SPL-04 AC3, R5 | Obligation 150, paid 150, revision lowers to 100 | OVERPAID 50; revision 1 snapshot unchanged | I9, I13 |
| GV-21 | ST-EXP-04 AC2, R3 | Me paid 300,000 IDR, equal [Me, A, B] | Me expense 100,000; receivable 200,000; payable 0 | I11 |
| GV-22 | ST-EXP-04 AC3, R3 | A paid 300,000 IDR, equal [Me, A, B] | Me expense 100,000; payable to A 100,000 | I11 |
| GV-23 | ST-EXP-04 AC4, R6 | Base IDR; expenses 400,000 IDR and 1000 USD-minor | Totals: IDR 400,000 and USD 10.00 shown separately; USD row CONVERSION_PENDING; no combined total | I11 |
| GV-24 | three-decimal currency | 1.000 KWD (1000 minor) equal among 3 | [334, 333, 333] | I1 |

## 2. Parse / format vectors (ST-EXP-01 AC5; spec B1, A9)

| ID | Locale | Currency (exponent) | Input | Expected |
|---|---|---|---|---|
| PF-01 | id | IDR (0, spec B1) | `12.500` | 12500 |
| PF-02 | en-US | USD (2) | `12.50` | 1250 |
| PF-03 | id | USD (2) | `12,50` | 1250 |
| PF-04 | id | USD (2) | `1.234.567,89` | 123456789 |
| PF-05 | en-US | USD (2) | `12.505` | **rejected** (too many decimals, never rounded) |
| PF-06 | id | IDR (0) | `12,5` | rejected |
| PF-07 | any | any | `0`, `-5`, empty | rejected (amount must be > 0) |
| PF-08 | en-US | KWD (3) | `1.234` | 1234 |
| PF-09 | any | any | value > max (MO-012 constant) | rejected |

## 3. Property suite (fast-check; pending MO ADR)
Invariants I1–I13 and generators are defined in [`TEST_STRATEGY.md` §4.2](../TEST_STRATEGY.md#42-property-based-random-machine-checked). Run counts are 100 per PR and 10,000 nightly. A failure seed and counterexample become a new GV row.

## 4. Validation cases (UI + domain)

| ID | Trace | Given / When | Expected |
|---|---|---|---|
| VC-01 | ST-SPL-02 AC4 | Percentages 50 + 49.99 | Confirm blocked, "Remaining 0.01 %" |
| VC-02 | ST-SPL-02 AC5 | Fixed 40 + 50 on component 100 | Confirm blocked until 10 is assigned explicitly (spec A14) |
| VC-03 | A14 | Fixed 60 + 50 on component 100 | Over-allocation of 10 shown, confirm blocked |
| VC-04 | ST-SPL-03 AC4 | Fee 15 allocated to nobody | Confirm blocked, or a visible adjustment line after explicit confirm (spec B6) |
| VC-05 | PRD §6.5 | Quantity 0 or negative price | Blocked |
| VC-06 | A19 | Payment 0, or the payer paying themselves | Blocked |
| VC-07 | ST-SPL-01 AC2 | Rename participant B after allocation | Allocations unchanged (tie-break uses position, not name) |
| VC-08 | ST-SPL-01 AC2 | Remove A from [Me, A, B] on equal 100 | [Me 50, B 50] |
| VC-09 | ST-SPL-04 AC1 | Kill process during confirm (fault injection) ×20 | 20/20 all-or-nothing |
