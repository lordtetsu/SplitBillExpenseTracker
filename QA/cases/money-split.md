# Test cases — Money, split & settlement (QA-002 / QA-007)

**Owner:** lt-qa-engineer · **Rev:** 4 (QA-012), 2026-11-23 · **Status:** Final for `calculation_version 1`, rounding policy `LR-POS-BAL-1` ([MONEY_RULES.md](../../DOCS/TEAM/product/MONEY_RULES.md) B1–B8, GV-15, rev 2 clarifications C-2..C-4, Q-2, G-3). Rev 3 only **adds** rows (§7); rev 4 only adds rows (§7b, MONEY_RULES rev 3 R3-1, R3-2, R3-8). No earlier row changed. Open interpretation questions Q-1 to Q-3 (§6) do not change any PM worked example.

**Versioning rule.** These vectors are frozen for `calculation_version 1`. Any change to an expected value needs a new `calculation_version` (and a PM decision), never an in-place edit. Bills confirmed under v1 must keep reproducing these results.

**Reference.** Every expected value below is recomputed by the independent BigInt script [`QA/tools/money-ref.mjs`](../tools/money-ref.mjs). It is a QA review artifact, not the product engine, and it is never shipped. MO-012 must pass these vectors with its own code (port to `MOBILE/__tests__/invariants/`, HO-0031).

```
node QA/tools/money-ref.mjs     # exit 0 = all ok; prints a vector fingerprint
```
**Fingerprints (traceability).**

| Rev | Rows fingerprinted | Fingerprint | Status |
|---|---|---|---|
| 2 (QA-007) | the 61 vector rows of §1–§4 | `03366f5cdd61cfda` | Frozen. The script recomputes it on every run and **fails if it changes**, so the rev 2 rows keep their individual results |
| 3 (QA-010) | the same 61 rows + 13 rows of §7 = 74 | `d2afb79b70ae43b7` | Frozen since rev 4. The script recomputes it and fails if it changes |
| 4 (QA-012) | the same 74 rows + 9 rows of §7b = 83 | **`79edfd8d633cacc4`** | Current suite fingerprint |

Last run 2026-11-23, Node v20.20.1: **92 passed, 0 failed** (83 vector rows + 7 I1 sum checks + rev 2 and rev 3 fingerprint checks). Output tail:
```
ok   frozen rev-2 fingerprint (first 61 rows): 03366f5cdd61cfda
ok   suite rev-3 fingerprint (first 74 rows): d2afb79b70ae43b7
suite fingerprint rev 4 (sha256 of id|result lines, 83 rows, calc v1): 79edfd8d633cacc4
92 passed, 0 failed
```
Mutation checks. Rev 2: replacing the balanced tie-break with position-only makes GV-16, BT-01, BT-02 and BT-03 fail. Rev 3 (each run on a scratch copy of the script):

| Mutation | Rows that fail |
|---|---|
| `toLocaleLowerCase('tr')` instead of `toLowerCase()` | C-4a, C-4b, C-4c |
| Negative amounts by plain largest remainder (no "allocate \|x\| then negate") | ADJ-02, C-2b (`[1, 1]`), C-2c, I1#6, frozen fingerprint |
| Tax basis = items only (ignores service share) | TX-09 (`[11, 33]`) |
| Negative totals allowed | NEG-01, frozen fingerprint |
| Running sum through JS `number` | C-3 (`999999999999999872`), C-3b |
| Rev 4: old strict I8 ("any item order gives identical obligations") on the I8a generator | violated in 252 of 2000 seeded bills (measured 2026-11-23), so the strict form is false, as R3-8 says |
| Rev 4: position-only tie-break on the I8b generator | differs from the balanced result in 914 of 2000 equal-same-set bills (measured), so I8b can fail |
| Rev 4: adjustment basis before the discount; grand-total-only MAX check | ADJ-03 gives `[9, 27]` (the contrast row); GV-15e gives `ok`. Both follow by construction and were not run as separate mutants |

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
| GV-16 | B3, ST-SPL-02 AC8 | Items X = 1 and Y = 1, each equal [Me, A] | **[1, 1]** (position-only would give [2, 0]) | I1, I8b |
| GV-24 | three-decimal currency | 1.000 KWD (1000 minor) equal among 3 | [334, 333, 333] | I1 |
| BT-01 | B3, ST-SPL-02 AC8 | Three items of 10000, each equal [Me, A, B] | **[10000, 10000, 10000]** (position-only: [10002, 9999, 9999]) | I1, I8b |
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

**MO-016 L1 (HO-0218):** `QA/tests/jest/mo016.qa.test.ts` runs GV-06/17/18/19 through `recordPayment`/`correctPayment` against the QA reference `status()`, a 300-step seeded payment/correction history (I9 at every step, A20 one reversal per event, no event deleted), a fault injected between reversal and new payment (both roll back), and B7/IDN-014 (an overpaid bill never reduces another bill's debt; IDR and USD never netted).

### TC-SET-16-01 · Device: payment, correction, overpay (ST-SET-01, ST-SET-02, ST-SET-03, ST-EXP-04 AC5)
USD bill 4.50 equal [Me (payer), A, B] → each owes 1.50 (GV vectors in cents).

| Step | Action | Expected (testIDs) |
|---|---|---|
| 1 | Bill detail → `bill-detail-person-row-1-record` | `record-payment-disclaimer` (records only, no transfer); currency fixed to USD; `record-payment-amount-outstanding` 1.50 |
| 2 | Amount 0 → save; date tomorrow → save | `record-payment-field-amount-error` "> 0"; `record-payment-field-date-error` (no future date); nothing written |
| 3 | 0.50 today, note → save | A PARTIAL, paid 0.50, outstanding 1.00 (GV-06) |
| 4 | `bill-detail-event-row-0-correct` → 0.40 | history: correction 0.40, reversal −0.50, original 0.50 "reversed"; A outstanding 1.10 (GV-19); `payment_event` +2; no correct button on the reversal or the reversed original (A20) |
| 5 | A record → `record-payment-pay-full` | amount = 1.10; A PAID 0 (GV-17) |
| 6 | B 1.70 → save → `dialog-payment-overpay` → cancel; save again → confirm | cancel writes nothing; confirm → B OVERPAID 0.20, outstanding 0.00 (GV-18) |
| 7 | Settlements tab, per person and per bill | owed-to-you USD 0.00 (no credit, never negative); B badge "Overpaid 0.20"; bill chip shows status **with** amount |
| 8 | Home | income unchanged (payments are never income/expense) |
| 9 | `kill -9`, relaunch | `[launch] db OK`; all values in steps 3–7 unchanged |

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

## 7. Rev 3 vectors (QA-010; MONEY_RULES rev 2; HO-0078, HO-0095)

Still `calculation_version 1`: these rows pin down rules that rev 2 wrote down, they do not change any number. Units as in §1.

| ID | Trace | Input | Expected | Inv. |
|---|---|---|---|---|
| C-2a | rev 2 C-2, B3 | Items Me 50, A 50; txn discount 1, proportional | discount allocated as **+1** → [1, 0], then subtracted → net [49, 50]. On a tie the lower position gets the larger credit | I1 |
| C-2b | rev 2 C-2, B6 | Items Me 50, A 50; adjustment −1, proportional | **[−1, 0]** (allocate 1, negate). Plain LR on −1 would give [1, 1] or [0, −1]: wrong | I1 |
| C-2c | rev 2 C-2 | x = 7, 8, 9 equal among 3 | LR(−x) = −LR(x) for each | I1 |
| C-3 | rev 2 C-3, GV-15 | Report/Settlements total of 1,000 rows, each = MAX (999,999,999,999,999) | **999,999,999,999,999,000 exact**, displayed, never rejected. In the app: summed as `bigint` or SQL `SUM` read as TEXT; formatted from the digit string; export writes the integer string | I1 |
| C-3b | rev 2 C-3 | Same total converted through a JS `number` | Not equal to the exact total (999,999,999,999,998,976 as a double). Any code path that does this is a defect | — |
| C-4a | rev 2 C-4, B7 | fold("İstanbul") vs fold("istanbul") | **Not equal**. No match suggestion; a new person is offered | — |
| C-4b | rev 2 C-4, B7 | fold("ISTANBUL") vs fold("istanbul") | **Equal**. Match suggestion shown | — |
| C-4c | rev 2 C-4 | fold("İstanbul") | `i\u0307stanbul` (U+0069 U+0307 …): same on every device locale, including `tr` | — |
| C-4d | rev 2 C-4 | "␠␠Jose\u0301␠␠␠Rizal␠" vs "josé rizal" | Equal (trim, inner spaces collapsed, NFC) | — |
| TX-09 | rev 2 Q-2, B4 | Me item 100, A item 300; service 40 equal → [20, 20]; tax 10 % with "include service" on, proportional | tax = 10 % of 440 = **44**; basis [120, 320] → **[12, 32]** (net-only basis [11, 33] is wrong) | I1, I3 |
| NEG-01 | rev 2 G-3, ST-SPL-03 AC6 | Me item 0, A item 100; adjustment −10 assigned to Me | totals [−10, 100] → **confirm blocked** (`bill.split.negativeTotal`) | — |
| NEG-01b | rev 2 G-3 | Me item 10, A item 100; adjustment −10 assigned to Me | totals [0, 100] → **allowed** (exactly 0 is fine) | — |

**Device check for C-4 (MO-012, HO-0078):** Jest runs on V8, not Hermes. MO-012's `__DEV__` Hermes self-check must include C-4a/b/c and C-3; QA re-runs it on D1 (DEC-T-107; was D3) with the device locale set to Türkçe (`adb shell am start -a android.settings.LOCALE_SETTINGS`) and on D2. Expected: same results as here.

## 7b. Rev 4 vectors (QA-012; MONEY_RULES rev 3 R3-1, R3-2, R3-8; HO-0115, HO-0129)

Still `calculation_version 1`. Units as in §1. The property rows use a fixed seed (mulberry32), so they are deterministic and part of the fingerprint. The Jest port uses fast-check with random seeds (I8a, I8b in TEST_STRATEGY §4.2).

| ID | Trace | Input | Expected | Inv. |
|---|---|---|---|---|
| I8-CX | R3-8, HO-0115 (MO's counter-example) | [Me, A, B, C]; items in order: 1 equal {Me, B}; 2 to Me; 5 equal all | **[4, 2, 1, 1]** | I1 |
| I8-CX rev | R3-8 | The same three items in reverse order | **[4, 1, 2, 1]**. Item order is part of the input, so this is correct and not a defect | I1, I8a |
| I8-CX I8a | R3-8 | Compare the two orders | Each participant moves by ≤ 1 unit: `true` | I8a |
| ADJ-03 | R3-1, B6, HO-0116 | Me item 100, A item 300; txn discount 40 assigned to A; adjustment +36 proportional | net [100, 260]; adjustment **[10, 26]**; totals [110, 286]; grand total **396** | I1, I3 |
| ADJ-03 contrast | R3-1 | The same adjustment on the before-discount basis [100, 300] | [9, 27]: the wrong rule. The app must not produce this | — |
| GV-15e | R3-2, GV-15, HO-0117 | Two items of 600,000,000,000,000; txn discount 300,000,000,000,000 | grand total 900,000,000,000,000 ≤ MAX, but subtotal 1,200,000,000,000,000 > MAX → **`BILL_TOO_LARGE`** (same string key as a grand total above MAX) | — |
| GV-15e control | R3-2, GV-15c | One item = MAX (999,999,999,999,999); txn discount 1 | **accepted** (grand total 999,999,999,999,998) | — |
| I8a | R3-8 | 2,000 seeded random bills (1–6 people, 1–8 items, mixed weights 0–5 and eligibility), each against one random permutation | **0 violations** of: subtotal and total unchanged; every per-item share = floor or ceil of the exact share; each person's item subtotal moves by ≤ the number of items where their exact share is fractional; Σ = total | I8a, I1, I2 |
| I8b | R3-8 | 2,000 seeded bills where every item is split equally among the same participant set, each against one random permutation | **0 violations**: identical totals for every order | I8b |

**For MO (Jest port):** I8-CX, I8-CX rev, ADJ-03 and GV-15e must be added to `MOBILE/__tests__/invariants/` with exactly these values, and I8a/I8b replace any test of the old I8. Note: on QA's generator the old strict I8 fails in about 13 % of bills, and PM's scratch generator saw about 74 %. Both say the same thing: the strict form is false.

## 8. Story test cases (QA-010)

### TC-SPL-03-06 · No negative total (ST-SPL-03 AC6, NEG-01)

| Step | Action | Expected | Hook |
|---|---|---|---|
| 1 | Manual bill, people [Me, A], IDR. Item "X" price 0 by item to Me; item "Y" price 100 by item to A | Split shows Me 0, A 100 | `bill-split-amount-person-0/1` |
| 2 | Add adjustment −10, basis "one person" → Me | Me's row shows error marker + `bill.split.negativeTotal` ("Me's total is below zero…"); footer lists it; `bill-split-continue` disabled with reason | `bill-split-person-row-0-error` (UX G-1 fixed), `bill-split-footer-message`, `bill-split-blocked-reason` |
| 3 | Tap the footer message | Focus/scroll moves to the adjustment row; TalkBack announces the message (D3, manual) | `bill-items-component-row-<i>` / adjustment row |
| 4 | Change the adjustment to −10 split proportional | Shares [0, −10] → totals [0, 90]; block clears, continue enabled | `bill-split-amount-person-0` = 0 |
| 5 | Variant NEG-01b: item X = 10 to Me, adjustment −10 to Me | Total 0 → allowed, confirm succeeds | `bill-review-confirm` |
| 6 | Variant: a txn discount larger than Me's items, assigned to Me only | Blocked the same way (G-3 covers discounts too) | — |
| 7 | Kill the app at step 2, relaunch | Draft restored, still blocked; nothing confirmed | `home-state-draft` |

Also: en + id strings, 200 % font (message not truncated), pseudo-RTL (marker on the start side). No name or amount in logcat while blocked.

### TC-SPL-02-07 · Rounding marker only for a positive remainder; C-2a credit shows nothing (HO-0118, HO-0127)

Rule (bill-split.md "Rounding marker rule"): `remainderMinor[i]` is signed. **> 0:** marker on the row and the name in the note. **< 0 (credit):** no marker, not in the note. **= 0:** nothing. Use USD so allocation units = stored minor units.

| Step | Action | Expected | Hook |
|---|---|---|---|
| 1 | Manual bill, people [Me, A], USD. Item X 0.50 by item to Me; item Y 0.50 by item to A. Transaction discount 0.01, proportional | Engine (C-2a): discount [1, 0] → net Me 0.49, A 0.50; `remainderMinor` **[−1, 0]** | `bill-split-amount-person-0` = 0.49, `-1` = 0.50 |
| 2 | Look at both person rows on Split | **No** rounding marker on either row: `bill-split-person-row-0-rounding` and `bill-split-person-row-1-rounding` are **not visible**. **No** rounding note: `bill-split-rounding-note` not visible. No new or "minus rounding" string | `assertNotVisible` on the three IDs |
| 3 | Continue to Review | Same: `bill-review-person-row-0-rounding`, `-1-rounding` and `bill-review-rounding-note` not visible. The 0.01 shows only as Me's discount line in the breakdown (`bill.review.row.discount`) | `bill-review-person-row-0` expanded |
| 4 | Control (positive): new bill [Me, A, B], USD, one item 1.00 equal | [0.34, 0.33, 0.33]; `remainderMinor` [1, 0, 0] → marker on row 0 only; note visible and names only "Me" | `bill-split-person-row-0-rounding` visible; `-1-rounding`, `-2-rounding` not visible; `bill-split-rounding-note` visible |
| 5 | Control (zero): bill [Me, A], one item 1.00 equal | [0.50, 0.50]; `remainderMinor` [0, 0] → no marker, no note | as step 2 |

Also: TalkBack does not announce any rounding text for a credit row (step 2); en + id; pseudo-RTL (marker on the start side in step 4). Automate steps 1–5 as Maestro flow `QA/e2e/maestro/spl-rounding-marker.yaml` once the Split screen ships (MO-016).

### TC-SPL-15-01 · MO-015 emulator vector: mixed split + discount + service (HO-0210)

Source: MO-015 synthetic emulator vector, hand-checked by QA (largest remainder, IDR app_digits 0, quantum 100). L1: `QA/tests/jest/mo015.qa.test.ts`. Device: D1 debug, run 2026-11-24 (`QA/reports/2026-11-23-cycle7-verification.md` §2).

| Step | Action | Expected | Hook |
|---|---|---|---|
| 1 | Onboard IDR. Home → manual split. Item "Nasi goreng" qty 2 × 25.000 | Item total 50.000 | `item-sheet-amount-total` |
| 2 | Item "Es teh" qty 3 × 5.000 | 15.000; subtotal 65.000 | `bill-items-amount-subtotal` |
| 3 | Bill discount 5.000 (amount); Service 10 %, basis after discount | Discount −5.000; service computes 6.000; grand total 66.000 | `component-sheet-amount-computed`, `bill-items-amount-grand-total` |
| 4 | People: Me (payer), Budi, Sari | 3 rows | `bill-people-person-row-0..2` |
| 5 | Split: Nasi goreng equal (everyone); Es teh by item → Budi + Sari (uncheck Me) | Me **16.923**, Budi **24.539**, Sari **24.538**; "Everything is assigned" | `bill-split-person-row-0..2` |
| 6 | Review | Per person: items 16.667 / 24.167 / 24.166; discount −1.282 / −1.859 / −1.859; fees 1.538 / 2.231 / 2.231; totals as step 5; "Shares add up to IDR 66,000" | `bill-review-person-row-<i>-amount-*`, `bill-review-sum-check` |
| 7 | Confirm | Bill detail: 66.000, shares as step 5, "Confirmed". DB: +1 bill, +1 revision, +3 participants, +2 items, +5 item shares, `bill_draft` 0 | `bill-detail-*`, `ltdebug://db/counts` |

Rounding marker (engine `remainderMinor`, units won): Me +1, Budi +2, Sari 0. Budi's discount share 24.167 × 5.000 / 65.000 = 1.859 is exact, so he wins no discount unit.

**VC-09 driver:** `QA/tools/persistence/vc09-kill-confirm.sh <serial> 20 300 8` (debug, `ui.sh` testID driver). Pass per iteration: KEPT (no bill-table change, `bill_draft` = 1) or COMPLETE (+1 bill with all its rows, draft cleared). Anything else is S1.

### TC-SPL-04-05 · Delete a bill without payments (ST-SPL-04 AC5)

Pre: debug build of `com.lord.expenseTracker` on D2 or D3 (`run-as` needs a debuggable build). Bill B1 confirmed, people [Me, A, B], with a receipt attachment; no payments. Bill B2 confirmed with one payment that was then corrected.

| Step | Action | Expected | Hook / tool |
|---|---|---|---|
| 1 | Record the attachment file list: `adb shell run-as com.lord.expenseTracker find files cache no_backup -type f` | B1's attachment present | adb |
| 2 | Bill detail B1 → More → Delete bill | ConfirmDialog names: the bill, all revisions, items, shares and the receipt attachment; says it cannot be undone | `bill-detail-delete`, `dialog-bill-delete` |
| 3 | Cancel | Nothing changed | `dialog-bill-delete-cancel` |
| 4 | Delete again → Confirm | Back to the list; B1 gone from Transactions (Me's share row), Report/Home totals, Settlements | `transactions-list-row-*`, `settlements-*` |
| 5 | Repeat step 1 | B1's attachment file is gone; no new orphan file; app cache has no copy | adb diff |
| 6 | People list | A and B still listed | `bill-people-suggestion-row-*` in a new bill |
| 7 | Bill detail B2 → More | Delete is disabled with `bill.delete.blockedPayments` text | `bill-detail-delete`, `bill-detail-delete-reason` |
| 8 | Atomicity: debug failing-write hook on, delete B1' | Save-failed state; bill, revisions, shares **and** attachment all still present (all or nothing) | §2.2 failing write |
| 9 | Kill the process during delete ×20 (debug hook / `adb shell am kill` right after confirm) | 20/20 either fully present or fully gone; never a bill without its attachment or an attachment without its bill | adb |
| 10 | DB check (debug): row counts for B1's bill, revisions, items, shares, attachment = 0 | 0 rows; payment tables untouched | MO debug query hook |

### TC-RCP-01-06 · 200 MP photo → one working copy (ST-RCP-01 AC6)

Fixtures (QA-004, kept outside git; they contain EXIF): `S24U-200MP-camera.jpg` (D3, 200 MP mode, GPS on) and the same file pushed to the gallery for the Photo Picker path. Record size and megapixels with `exiftool -ImageSize -Megapixels -FileSize -GPSPosition <file>`.

| Step | Action | Expected | Tool |
|---|---|---|---|
| 1 | Camera path on D3, 200 MP mode | Accepted, no error. While caps are not raised (provisional AC5: 20 MB / 50 MP), the size rejection message is the expected result: record which one applies and the cap in force | app |
| 2 | Pull the stored attachment: `adb shell run-as com.lord.expenseTracker find files -type f -newer <marker>` then `adb exec-out run-as com.lord.expenseTracker cat <path> > wc.jpg` | Exactly **one** new image file | adb |
| 3 | `exiftool -a -G1 wc.jpg`; `file wc.jpg` | JPEG; longest side ≤ 4096 px, aspect = source ±1 px; **no EXIF/XMP/GPS** (only JFIF/File groups); orientation applied (portrait source looks upright with no Orientation tag) | exiftool |
| 4 | Cache: `adb shell run-as com.lord.expenseTracker find cache -type f` | Camera temp full-size file is **gone** after the working copy is saved | adb |
| 5 | Photo Picker path with the same fixture | Same as 2–3; the gallery original is untouched (`adb shell ls -l` on the MediaStore path; checksum unchanged) | adb, `sha256sum` |
| 6 | Small image (e.g. 1200×1600) | Same path: re-encoded, EXIF stripped, never upscaled (still 1600 longest) | exiftool |
| 7 | Corrupt JPEG (truncated fixture) | AC5 rejection, nothing saved (step 2 finds no new file) | adb |
| 8 | OCR finds nothing (blank 200 MP photo) | Working copy kept; manual entry opens | `bill-items-state-ocr-failed` |
| 9 | Memory: `adb shell dumpsys meminfo com.lord.expenseTracker` during step 1 | No OOM/crash; record peak PSS (perf note, not a pass/fail until PM-005 sets the reference device) | adb |
| 10 | Logcat during 1–8 (`adb logcat -d --pid=$(adb shell pidof com.lord.expenseTracker)`) | No file paths with user content, no OCR text, no EXIF/GPS values | adb |
