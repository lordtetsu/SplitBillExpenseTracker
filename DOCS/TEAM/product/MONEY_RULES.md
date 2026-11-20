# Money Rules v1.0 — split, rounding, tax, filters

**Task:** PM-003 (blocking items B1–B8 from [QA review](../../../QA/reviews/PM-003-testability.md)) · **Owner:** lt-product-manager · **Date:** 2026-11-20 · **Status:** Decided by PM. DEC-CUR-01 and the rounding policy are one-way doors (they fix stored financial facts), so the review is lt-mobile-engineer (MO-012) and the QA check is the golden-vector recomputation (QA-002).
**Answers:** HO-0027 (B1), HO-0032 (B1–B8), HO-0034 item 3 (GV-15 product rule).
**Rounding policy ID** (stored on every confirmed bill per PRD §6.1): `LR-POS-BAL-1`. `calculation_version = 1`.

How to read this: each rule gives the **decision**, the **options** considered, **why**, and a **worked example**. All examples were recomputed with an independent BigInt reference script (PM scratchpad, not shipped). They match QA's [golden vectors](../../../QA/cases/money-split.md) GV-01, 03, 10, 11, 14, 15 and 16. Engine examples are in **allocation units** (see B1). For every currency except IDR, an allocation unit is the same as the ISO minor unit.

The yardstick for every choice: *could I explain this number to an angry user in one sentence, and would a friend reading the breakdown agree it is fair?*

---

## B1 · DEC-CUR-01 — IDR exponent: two tiers (store ISO, show and split in practical units)

**Decision.** Every currency has two values in the bundled registry:
- `iso_exponent`: from ISO 4217. **All stored amounts use it** (`amount_minor`). IDR = 2.
- `app_digits`: the fraction digits the app shows, accepts on input, and **splits in**. It equals `iso_exponent` unless the versioned **override list** says otherwise. v1.0 override list: **IDR → 0**. Nothing else.
- Allocation quantum `q = 10^(iso_exponent − app_digits)`. For IDR q = 100. For all other currencies q = 1.
- Every amount a user enters is a whole number of quanta. Input with more fraction digits than `app_digits` is **rejected, never rounded**. The engine divides by q, allocates in whole quanta, and multiplies back. A stored IDR amount is therefore always a multiple of 100.
- Each confirmed bill snapshot stores `currency`, `iso_exponent`, `app_digits`, the rounding policy ID and `calculation_version` (PRD §6.1). The registry version is stored in the DB.
- JSON export writes `amount_minor` (ISO) with `currency` and `iso_exponent`. CSV and the UI show the amount with `app_digits`.

**Options.** (a) Two tiers as above. (b) App-wide override: store IDR with exponent 0. (c) Pure ISO everywhere: users see and type "Rp12.500,00".
**Why (a).** Option (c) is wrong for users: nobody in Indonesia types or pays sen. Option (b) works today, but it bakes a non-ISO fact into every stored amount. Three things then need a data migration: v1.1 FX providers and bank/CSV imports (they speak ISO), v1.3 sync and backend (ISO), and Indonesia's planned rupiah **redenomination** (Rp1.000 → Rp1, which brings real sen back). With (a), each of those is a registry change (`app_digits` 0 → 2). Stored facts never change. Option (a) costs one extra multiply/divide in MO-012. That is cheap insurance on a one-way door.
**Example.** id locale, input `12.500` IDR → stored `amount_minor = 1250000`, shown "Rp12.500". Input `12,5` IDR → rejected (IDR accepts 0 fraction digits). Rp100.000 split equally among [Me, A, B] → allocation units [33334, 33333, 33333] → stored [3333400, 3333300, 3333300] → shown Rp33.334 / Rp33.333 / Rp33.333. The shown values add up to Rp100.000. USD: `12.50` → 1250 (q = 1).
**Impact on QA vectors.** GV-* stay as written (they are in allocation units). **PF-01 changes**: `12.500` IDR → stored **1250000**, shown 12.500. PF-06 is unchanged (rejected).

## B2 — Tie-break key for remainder units

**Decision.** Largest remainder (PRD §6.4). When remainders are equal, the unit goes to the participant with the **lower position in the bill**. Position is the order of adding, and "Me" is position 1 when included (R1 adds Me first). A rename never changes position. Removing a participant closes the gap. For **item** allocation only, one tie-break step comes before position (see B3).
**Options.** Sort by `participant_id` (PRD's example), by name, random with a seed, or by position.
**Why.** Random UUIDs make the extra unit land on an unpredictable person, so nobody can check it. A name sort changes when someone is renamed. Position is visible on screen and stable. When Me is in the bill, the person splitting the bill absorbs the odd unit, never a friend. That is the socially safe default.
**Example.** 100 equal among [Me, A, B] → [34, 33, 33] (GV-01). Fee 101 at 50 %:50 % between [Me, A] → [51, 50] (GV-03). 7 with weights 3:3:4 → [2, 2, 3]: the largest fraction wins before any tie-break (GV-10).

## B3 — Rounding stages: one rounding per allocation, no rounding of rounded values

**Decision.**
1. **Items.** Each item's net is allocated to its eligible participants in one largest-remainder step. This gives integer `item_share` values, so PRD §6.6 "Σ item shares = item net" holds per item. Items are processed in item order. **Balanced tie-break:** on equal remainders, the unit goes first to the participant who has received **the fewest remainder units from earlier items in this bill**, then by position (B2).
2. **Bill-level components** (transaction discount, tax, service charge, other fees, adjustment). Each one is allocated **directly to participants** in one largest-remainder step, on its basis (B4/B6). Tax and fees are never allocated per item first. Ties go by position.
3. A participant's obligation = Σ item shares − discount share + tax share + fee shares ± adjustment share. Nothing is rounded twice.

**Options.** (a) Two stages: bill components per item, then per participant. (b) QA's proposal: one stage per participant for bill components. (c) For items too, one rounding of each participant's total item subtotal.
**Why.** For bill components we accept QA's one-stage rule (b). It is the fairest, and it is what GV-14 assumes. For items, a pure per-participant rounding (c) cannot also give integer per-item shares, which PRD §6.6 and the per-item breakdown need. Plain per-item rounding gives the odd unit of every item to position 1, and that is the bias PRD §6.4 warns against. The balanced tie-break removes that bias while keeping integer item shares. It is deterministic and simple to explain: "the extra rupiah goes to whoever hasn't had one yet".
**Examples.**
- GV-16: items X = 1 and Y = 1, each equal [Me, A] → **[1, 1]** (plain per-item would give [2, 0]).
- Three items of 10000, each equal [Me, A, B] → **[10000, 10000, 10000]**. Plain per-item would charge Me 10002 and the others 9999 each.
- GV-14 (composite, B4/B6 basis): Me item 100, A item 300. Transaction discount 40 proportional → [10, 30]. Net [90, 270]. Tax 10 % after discount = 36 → proportional [9, 27]. Service fee 15 equal → [8, 7]. **Totals [107, 304], grand total 411.**
**QA action.** Add vectors for the balanced tie-break (the two examples above) to QA-002, and recompute any multi-item vector.

## B4 — Tax and service charge: input, basis, rounding

**Decision.**
- Tax and service charge are each entered as **an amount** or as **a percentage with up to 2 decimals** (stored as basis points, 0–100.00 %).
- **When the receipt prints the amount, the amount wins.** OCR prefills amount mode. Percentage mode exists for manual entry.
- Percentage basis, default: **net subtotal after the transaction discount**. Per component, the user can switch to "before discount". A tax component also has an "include service charge in tax base" switch (default **off**). It covers Indonesian PB1 receipts, where tax is charged on subtotal + service.
- The component amount = basis × rate, **rounded half-up once** to the allocation unit. Then it is allocated (B3 step 2). The default allocation basis for tax and service charge is proportional to each participant's share of that same basis. Users may change it to equal, by item or custom.
- If the proportional basis sums to 0 (every share is 0), confirmation is blocked: "Choose equal or custom for this charge."

**Options.** Rounding: half-up, half-even (banker's), truncate. Basis: always after discount, always before, or user choice.
**Why.** Half-up is what a calculator and a cashier show, so the user can check it by hand. Banker's rounding gives "wrong-looking" answers to non-accountants. The printed receipt is the legal amount, so amount mode always wins. The basis switch exists because both practices happen on real receipts.
**Examples.** 10 % of 12,345 = 1,234.5 → **1,235**. 11 % of 50,005 = 5,500.55 → **5,501**. Items 100 and 300 with a transaction discount of 40: tax 10 % before discount = **40**, allocated on gross [100, 300] → [10, 30]. GV-14 uses after discount: **36** → [9, 27]. PB1 case, IDR: subtotal Rp200.000, service 5 % = Rp10.000, tax 10 % including service = **Rp21.000**, grand total Rp231.000.

## B5 — Percentage precision and normalisation

**Decision.** Percentages have **up to 2 decimals** (basis points). Each is 0.00–100.00 %. They must sum to **exactly 100.00 %**. There is **no auto-normalisation**: confirmation is blocked and the gap is shown signed ("Remaining 0.01 %" / "Over by 0.01 %"). A third decimal (33.333) is rejected on input. A participant at 0 % gets 0. The amount is then split by largest remainder with weights = basis points. Multi-share weights are integers 1–100.
**Options.** Free precision with normalisation, 2 decimals with normalisation, 2 decimals exact.
**Why.** Silent normalisation changes what the user typed, and users read that as the app "cheating". An exact 100 % is checkable. Two decimals are enough: 0.01 % of Rp10 juta is Rp1.000.
**Example.** 100 at 33.33/33.33/33.34 → [33, 33, 34] (GV-11). Rp100.000 at the same split → [33.330, 33.330, 33.340]. 50 + 49.99 → blocked, "Remaining 0.01 %" (VC-01).

## B6 — Where adjustments and unallocated amounts go

**Decision.**
- An **Adjustment** is a signed bill-level component. It is created only when the user confirms a discrepancy: OCR total ≠ computed total (ST-RCP-03), or the user types a printed total that differs. It appears as a visible "Adjustment" line in the breakdown, the share text and the export. Grand total = items − transaction discount + tax + fees + adjustment, so Σ obligations = grand total (I1).
- **Default allocation: proportional to each participant's net item subtotal**, like an unlisted charge. The user can switch to equal or assign it to one person. A negative adjustment allocates |amount| and then negates it.
- A **fee or tax with no participants** is not an adjustment. Confirmation is blocked until it is assigned or deleted.
- **Fixed amounts that do not add up** (A14): under-allocation requires assigning the rest to one participant or splitting it equally (user's choice). Over-allocation blocks confirmation.

**Options.** Payer absorbs it, equal, proportional, user must choose every time.
**Why.** A receipt discrepancy usually comes from an unlisted or misread charge, and those scale with what each person ordered. Putting it all on the payer punishes the person who paid. Equal splitting overcharges the person who had only a drink. A fixed default keeps it testable, and the override keeps it fair.
**Examples.** Items Me 100, A 300; receipt total 411 vs computed 400 → adjustment +11 → [3, 8]. Adjustment −7 → [−2, −5].

## B7 — Matching people across bills

**Decision.** v1.0 keeps a **local People list**. Each person has a stable local ID. "Me" is a fixed person.
- When a participant is added, the app normalises the typed name: trim, collapse internal spaces, Unicode NFC, locale-independent case-fold, no accent folding. If **exactly one** saved person matches, the participant is **linked to that person**, and the chip offers "Not the same person", which creates a new person. No match → a new person is created. Suggestions appear while typing.
- A person cannot be in the same bill twice. Two different people may share a name. They are then shown as "Budi" and "Budi (2)" in pickers and Settlements.
- Renaming a person changes the name everywhere and never changes positions or amounts. A person who appears in any bill cannot be deleted in v1.0, only renamed. "Delete all data" removes everyone.
- Settlements (ST-SET-03) groups balances **by person ID, per currency**.

**Options.** Per-bill names only. Match by name only (trim + case-fold) without IDs. Saved people with IDs.
**Why.** Name-only matching merges two different "Budi"s silently, and splitting them later is impossible. That is a money correctness bug. Per-bill only makes ST-SET-03 useless. Stable person IDs are also what v1.3 merge and v1.4 friend linking need, so this avoids a remodel (BE-006 to confirm).
**Example.** Saved "Budi". Typed " budi " → linked to Budi. Typed "Budí" → new person (no accent folding). Me paid bills 1 and 2, both linked to Budi, with Budi owing 50.000 and 20.000 IDR → Settlements shows "Budi owes Me Rp70.000".

## B8 — Report and list filters

**Decision.**
- **Amount filter:** the user must pick **one currency** when setting bounds. Bounds are in that currency, inclusive on both ends, with `app_digits` precision. Rows in other currencies are excluded while the amount filter is on. The filter applies to the amount shown in the list. For a bill row, that is **Me's share** (R3, see ST-EXP-04).
- **Date filter:** inclusive on both ends, on the transaction's **stored local date**. The date is stored as a calendar date with the timezone at entry. It is never shifted by the device's current timezone.
- With no currency picked, only date, category and type filters apply.

**Options.** Convert bounds (impossible in v1.0, there is no FX). Apply bounds to raw numbers across currencies (meaningless: 100 IDR ≠ 100 USD). Use one currency (chosen).
**Why.** Comparing numbers across currencies without a rate is a correctness error. The stored local date is what the user typed and saw on the receipt. A trip abroad must not move a dinner to the next day.
**Example.** Rows: 50.000 IDR, 150.000 IDR, 20.00 USD. Filter IDR 50.000–150.000 → both IDR rows (inclusive), no USD row. A dinner stored as 2026-12-31 (Asia/Jakarta), viewed in Tokyo → filter "Dec 2026" includes it.

## GV-15 — Maximum amount and overflow

**Decision (product rule).**
- `MAX_AMOUNT_MINOR = 999,999,999,999,999` (10^15 − 1 ISO minor units, below 2^53). It applies to every entered amount, item gross (qty × unit price), payment and bill grand total. Larger input is **rejected** with a message and never truncated. That is about Rp10 triliun for IDR (stored at exponent 2) and about USD 10 trillion.
- **Every calculation inside those bounds is exact.** Intermediate products such as amount × weight or amount × basis share can exceed 2^53, and the engine must still compute them exactly. Report and settlement totals over many rows are exact too. Rejecting a valid bill because of an internal overflow is not allowed. How (BigInt or equivalent) is MO-012's choice, and the ADR-MO-002 "safe integers" note applies to stored values only.
**Why.** A limit a user can see is explainable ("amount too large"). An internal limit that rejects a legitimate bill is not.
**Example.** GV-15: 10,000,000,000,000 at weights 1:999 → **accepted**, [10,000,000,000, 9,990,000,000,000] exactly. QA adds GV-15b: an item of 1,000,000,000,000,000 → rejected at input (PF-09).

## Other numeric rules (from QA A/M items)

| Rule | Decision |
|---|---|
| Quantity (M7) | Integer 1–999 in v1.0. Weighed items are entered as qty 1 with the line total. Decimal quantity → v1.1 backlog (MO-015) |
| Participants (A12) | 2–20 per bill including Me. Name 1–40 characters after trim. Payer must be a participant |
| Parsing (A9) | Leading/trailing spaces trimmed. Leading `+` or `-` rejected. Group separators only as the format locale uses them. Fraction digits > `app_digits` rejected |
| Zero-price item (A15) | Any or no participants. All shares 0. Never blocks confirmation |
| Proportional basis = 0 | Blocked with a prompt to pick equal or custom (B4) |

## Traceability
PRD §6.1–6.6, §13.3 · CUR-001, CUR-004, CUR-005 · FR-023–FR-027, FR-033 · AC-004, AC-005, AC-006 · Stories ST-SPL-01–04, ST-EXP-01, ST-EXP-03, ST-SET-03, ST-RCP-03 · Tasks MO-012, MO-015, QA-002, BE-006.
