# Money Rules v1.0 — split, rounding, tax, filters

**Task:** PM-003 (blocking items B1–B8 from [QA review](../../../QA/reviews/PM-003-testability.md)) · **Owner:** lt-product-manager · **Date:** 2026-11-20 · **Status:** Decided by PM. DEC-CUR-01 and the rounding policy are one-way doors (they fix stored financial facts), so the review is lt-mobile-engineer (MO-012) and the QA check is the golden-vector recomputation (QA-002).
**Answers:** HO-0027 (B1), HO-0032 (B1–B8), HO-0034 item 3 (GV-15 product rule).
**Rounding policy ID** (stored on every confirmed bill per PRD §6.1): `LR-POS-BAL-1`. `calculation_version = 1`.
**Rev 2 (2026-11-20, cycle 3B):** clarifications C-1..C-4 from the [MO review](../../../MOBILE/decisions/REVIEW-MONEY_RULES.md) and answers to QA Q-1, Q-2, G-3, G-7 are in [§ Rev 2 clarifications](#rev-2-clarifications-2026-11-20). **No expected value in QA's frozen vectors changes. `calculation_version` stays 1 and the policy ID stays `LR-POS-BAL-1`.**
**Rev 3 (2026-11-20, cycle 4B):** answers to MO (HO-0116, HO-0117, HO-0115/I8), QA (HO-0109) and BE (HO-0091) are in [§ Rev 3 clarifications](#rev-3-clarifications-2026-11-20-cycle-4b). **No frozen vector changes. `calculation_version` stays 1.**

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
- **Default allocation: proportional to each participant's net item subtotal**, like an unlisted charge. "Net" means **after item discounts and after the participant's share of the transaction discount**, with no tax or fees in the basis (rev 3, R3-1). The user can switch to equal or assign it to one person. A negative adjustment allocates |amount| and then negates it.
- A **fee or tax with no participants** is not an adjustment. Confirmation is blocked until it is assigned or deleted.
- **Fixed amounts that do not add up** (A14): under-allocation requires assigning the rest to one participant or splitting it equally (user's choice). Over-allocation blocks confirmation.

**Options.** Payer absorbs it, equal, proportional, user must choose every time.
**Why.** A receipt discrepancy usually comes from an unlisted or misread charge, and those scale with what each person ordered. Putting it all on the payer punishes the person who paid. Equal splitting overcharges the person who had only a drink. A fixed default keeps it testable, and the override keeps it fair.
**Examples.** Items Me 100, A 300; receipt total 411 vs computed 400 → adjustment +11 → [3, 8]. Adjustment −7 → [−2, −5].

## B7 — Matching people across bills

**Decision.** v1.0 keeps a **local People list**. Each person has a stable local ID. "Me" is a fixed person. **Me is one person per vault, marked by a flag, not a fixed ID** (a random UUID like any person, with `is_self`; it cannot be deleted or un-flagged; BE K1, rev 3 R3-4).
- When a participant is added, the app normalises the typed name: trim, collapse internal spaces, Unicode NFC, locale-independent case-fold, no accent folding. If **exactly one** saved person matches, the participant is **linked to that person**, and the chip offers "Not the same person", which creates a new person. No match → a new person is created. Suggestions appear while typing.
- A person cannot be in the same bill twice. Two different people may share a name. They are then shown as "Budi" and "Budi (2)" in pickers and Settlements.
- Renaming a person changes the name everywhere and never changes positions or amounts. A person who appears in any bill cannot be deleted in v1.0, only renamed. "Delete all data" removes everyone.
- Settlements (ST-SET-03) groups balances **by person ID, per currency**.
- v1.3 rules decided now so v1.0 data fits them: merging two people (R3-5, RELEASE_PLAN v1.3) and the rename sync conflict (R3-6).

**Options.** Per-bill names only. Match by name only (trim + case-fold) without IDs. Saved people with IDs.
**Why.** Name-only matching merges two different "Budi"s silently, and splitting them later is impossible. That is a money correctness bug. Per-bill only makes ST-SET-03 useless. Stable person IDs are also what v1.3 merge and v1.4 friend linking need, so this avoids a remodel (BE-006 to confirm).
**Example.** Saved "Budi". Typed " budi " → linked to Budi. Typed "Budí" → new person (no accent folding). Me paid bills 1 and 2, both linked to Budi, with Budi owing 50.000 and 20.000 IDR → Settlements shows "Budi owes Me Rp70.000".

## B8 — Report and list filters

**Decision.**
- **Amount filter:** the user must pick **one currency** when setting bounds. Bounds are in that currency, inclusive on both ends, with `app_digits` precision. Rows in other currencies are excluded while the amount filter is on. The filter applies to the amount shown in the list. For a bill row, that is **Me's share** (R3, see ST-EXP-04).
- **Date filter:** inclusive on both ends, on the transaction's **stored local date**. The date is stored as a calendar date with the timezone at entry. It is never shifted by the device's current timezone.
- With no currency picked, only date, category and type filters apply.
- The same stored local date is the date used for the v1.1 FX rate lookup (R3-7).

**Options.** Convert bounds (impossible in v1.0, there is no FX). Apply bounds to raw numbers across currencies (meaningless: 100 IDR ≠ 100 USD). Use one currency (chosen).
**Why.** Comparing numbers across currencies without a rate is a correctness error. The stored local date is what the user typed and saw on the receipt. A trip abroad must not move a dinner to the next day.
**Example.** Rows: 50.000 IDR, 150.000 IDR, 20.00 USD. Filter IDR 50.000–150.000 → both IDR rows (inclusive), no USD row. A dinner stored as 2026-12-31 (Asia/Jakarta), viewed in Tokyo → filter "Dec 2026" includes it.

## GV-15 — Maximum amount and overflow

**Decision (product rule).**
- `MAX_AMOUNT_MINOR = 999,999,999,999,999` (10^15 − 1 ISO minor units, below 2^53). It applies to every entered amount, item gross (qty × unit price), payment, **bill item subtotal (Σ item nets)** and bill grand total (rev 3, R3-2). Larger input is **rejected** with a message and never truncated. That is about Rp10 triliun for IDR (stored at exponent 2) and about USD 10 trillion.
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

## Rev 2 clarifications (2026-11-20)

**Answers:** HO-0077 (MO C-1..C-4), HO-0070 (QA Q-1, Q-2, G-3, G-7). Each item says whether it changes a frozen vector. Checked against `node QA/tools/money-ref.mjs` (68 passed, fingerprint `03366f5cdd61cfda`) and a PM scratch run that imports the same functions.

**Version rule.** `calculation_version` changes only when an **existing expected value** in QA's vectors would change. None does below. QA may **add** vectors for these rules. That changes the suite fingerprint (it hashes every line), not `calculation_version`.

| # | Rule | Decision | Frozen vectors |
|---|---|---|---|
| C-1 | IDR maximum (GV-15, B1) | The effective maximum per currency is **the largest whole number of quanta ≤ `MAX_AMOUNT_MINOR`**. IDR (q = 100): **999,999,999,999,900** minor units = Rp9.999.999.999.999. Other v1.0 currencies (q = 1): 999,999,999,999,999. | **Unchanged.** Already encoded as PF-13, PF-14, PF-15. |
| C-1b | Digits on personal rows (B1) | **Every stored money row** (personal expense/income, bill snapshot, payment event) stores `currency`, `iso_exponent` and `app_digits` as they were when the row was saved. Display uses the row's stored `app_digits`, never today's registry. A later registry change (e.g. IDR redenomination) never re-renders old rows. Matches BE S3. | Unchanged (schema rule, MO-010/MO-011). |
| C-2 | Sign of subtractive and negative components (B3, B6) | One code path: **allocate the absolute value as a positive amount by largest remainder, then apply the sign.** The transaction discount is allocated as +x and subtracted. A negative adjustment allocates \|x\| and negates each share. Ties are broken on \|x\| (position, B2). So on a tie the participant at the lower position gets the larger magnitude, i.e. the larger credit. | **Unchanged.** GV-05/GV-14 (discount [10, 30] subtracted) and ADJ-02 ([−2, −5]) already compute it this way. |
| C-3 | Totals across rows (GV-15) | **Totals are unbounded and exact. They are displayed, never rejected.** `MAX_AMOUNT_MINOR` limits single entered or stored amounts and a bill's grand total only. Report, Settlements and per-person totals across many rows can exceed both MAX and 2^53: they are computed in `bigint` (or as SQL `SUM` read as TEXT), never through a JS `number`, and formatted from the digit string. Any aggregate amount written to an export is an integer string. | Unchanged. QA adds a vector: a total of 1,000 × MAX = 999,999,999,999,999,000 exact. |
| C-4 | Case-fold for People matching (B7) | "Locale-independent case-fold" = `name.trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase()` (Unicode default lowercasing, never `toLocaleLowerCase`). Same result on every device and locale. Consequence: "ISTANBUL" matches "istanbul"; **"İstanbul" does not** (it folds to "i̇stanbul" with a combining dot). Accepted: a missed match only offers a new person, which the user can fix by picking the suggestion; a false merge would be a money bug. | Unchanged (not a money calculation). QA adds the "İ" vector above. |
| Q-1 | Balanced tie-break counter (B3) | **Every remainder unit a participant receives in an earlier item counts**, whether it was won by the largest fraction or by a tie. The counter is "how many items gave this participant more than their floor share". | **Matches frozen BT-02 → [1, 1, 0].** QA's assumption is confirmed. The other reading (count tie-won units only) would give [2, 0, 0] and is rejected: it charges the same person twice. |
| Q-2 | Proportional basis of a tax whose base includes service (B4) | The proportional basis for a percentage component is **each participant's share of exactly the amounts in that component's percentage base**. For tax with "include service charge" on: basis_i = item share_i (net after discount, or gross if that tax is set "before discount") + service share_i. Example: Me item 100, A item 300; service 40 split equal → [20, 20]; tax 10 % of 440 = **44**; basis [120, 320] → **[12, 32]** (net-only basis would give [11, 33], which ignores that the service was split equally). | No frozen vector covers it (TX-05 checks amounts only). QA adds TX-09 = 44 → [12, 32]. |
| G-3 | Negative obligations (B6) | **No participant's bill total (obligation) may be negative.** Confirmation is blocked if a discount or negative adjustment is assigned or split in a way that makes anyone's total < 0: "{name}'s total is below zero. Change how the discount or adjustment is split." A total of 0 is allowed. Reason: with one payer (R2), a negative obligation would mean the payer owes a participant for a meal, which no user would agree is fair. Consequence for CSV: `amount` and `bill_total` are never negative, so they never start with `-` and the injection prefix never touches them. Direction comes from `type`. The CSV prefix rule stays as written for every cell. | Unchanged. ADJ-02's shares are negative **components**, not negative totals. QA adds NEG-01: Me item 0, A item 100, adjustment −10 assigned to Me → blocked. |
| G-7 | "Today" for payment dates (ST-SET-01 AC5) | "Today" = **the device's current local date at the moment of entry**. The payment stores that date with the device's IANA timezone at entry (same as B8). The bill's own timezone is not used: on a trip, the user's clock is what they see. | Unchanged (date rule). |

## Rev 3 clarifications (2026-11-20, cycle 4B)

**Answers:** HO-0116 and HO-0117 (MO), HO-0109 (QA), HO-0091 (BE), and the I8 finding in HO-0115 (MO → QA). Checked against `node QA/tools/money-ref.mjs` after this edit: **82 passed, frozen rev 2 fingerprint `03366f5cdd61cfda` OK, suite rev 3 `d2afb79b70ae43b7`**. No rule below changes an existing expected value, so `calculation_version` stays 1 (version rule above).

| # | Rule | Decision | Frozen vectors |
|---|---|---|---|
| R3-1 | Adjustment proportional basis (B6, HO-0116) | **After the transaction discount.** basis_i = participant's item shares (after item discounts) − their transaction-discount share. No tax or fees in the basis. This is what MO-012 does and matches the B4 default. **Options:** before discount (gross item shares); after (chosen); a user switch. **Why:** an adjustment stands for an unlisted or misread charge on what was actually due. If the discount is assigned to one person, a before-discount basis charges that person as if they had paid full price. v1.0 shows **no "before discount" switch for the adjustment**. The user can still pick equal, one person or custom. The engine's `beforeDiscount` flag stays for tax and service only (B4). If the after-discount basis sums to 0 (a 100 % discount), confirmation is blocked with the B4 prompt. **Example:** Me 100, A 300; transaction discount 40 assigned to A → net [100, 260]; adjustment +36 proportional → **[10, 26]** (a before-discount basis would give [9, 27]). Totals [110, 286], grand total 396. | **Unchanged.** ADJ-01/ADJ-02 have no discount. QA adds ADJ-03 = [10, 26]. |
| R3-2 | Item subtotal above MAX (GV-15, HO-0117) | **Confirmed: `BILL_TOO_LARGE` when Σ item nets > the currency's effective MAX (C-1), even if a discount brings the grand total under MAX.** **Options:** check the grand total only; check the item subtotal too (chosen). **Why:** the item subtotal is a single amount that the breakdown shows, the snapshot stores and the export writes. GV-15 says every single shown or stored amount is ≤ MAX, so the limit stays visible and explainable, and every engine output stays exact. No real bill gets near Rp10 triliun, so this costs users nothing. The message uses the same string key as a grand total above MAX: **`bill.error.totalTooLarge`** (MICROCOPY rev 4; confirmed by PM in cycle 5, HO-0163). It is not `money.error.tooLarge`, which stays on typed amounts only. | **Unchanged.** GV-15c/GV-15d (subtotal = MAX) stay accepted. QA adds GV-15e: two items of 600,000,000,000,000 and a transaction discount of 300,000,000,000,000 → grand total 900,000,000,000,000 ≤ MAX, but subtotal 1,200,000,000,000,000 > MAX → **`BILL_TOO_LARGE`**. |
| R3-3 | QA derived vectors (HO-0109) | **Confirmed, recomputed by hand.** **C-2a:** discount 1 on [50, 50], proportional. The fractions tie at 0.5, so position decides: +1 → [1, 0]. Subtracted → net **[49, 50]**. **C-2b:** adjustment −1: allocate 1 → [1, 0], negate → **[−1, 0]**. **NEG-01b:** Me 10, A 100, adjustment −10 to Me → totals **[0, 100], allowed** (G-3: exactly 0 is fine). **Suite fingerprint rev 3 `d2afb79b70ae43b7` (74 rows) is the current QA reference.** The frozen rev 2 fingerprint `03366f5cdd61cfda` (61 rows) is unchanged. | Unchanged. The rows QA adds for R3-1, R3-2 and R3-8 make a rev 4 suite fingerprint. The frozen rev 2 rows must still print `03366f5cdd61cfda`. |
| R3-4 | Me (B7, HO-0091 item 1, BE K1) | **Me is one person per vault, marked by a flag, not a fixed ID.** Me is a random UUIDv4 with `is_self = 1`. Only one live Me is allowed per vault. Me cannot be deleted or un-flagged. | Unchanged (schema rule; MO-010/MO-011, checked by BE-006). |
| R3-5 | Merge two people (v1.3, HO-0091 item 2, BE K2) | **v1.3 story ST-PPL-13-01 in [RELEASE_PLAN v1.3](RELEASE_PLAN.md#v13--cloud-account).** A merge adds a redirect (`merged_into_person_id`) and a tombstone. It never rewrites history: bill revisions and payment events keep the old person ID, and reads resolve to the canonical ID. Settlements then group by the canonical ID. The merge is **refused when both people appear in the same bill revision**. Same-name pairs are only suggestions, never merged automatically. The incoming guest Me merges into the account's Me automatically and is listed in the merge summary. There is no unmerge in v1.3. | Unchanged. Not in v1.0. |
| R3-6 | Rename sync conflict (v1.3, HO-0091 item 3, BE K3) | **Confirmed.** A person's display name is not a financial fact. On a sync conflict it resolves per field: **higher `rev` wins, then later `updated_at`, then the higher device ID** (byte order). Every device gets the same result. The losing name is not kept, and the user can simply rename again. This never applies to money facts (bill revisions, payments, amounts), which keep the no-last-write-wins rule. A v1.4 sent display-name snapshot never changes on a local rename. | Unchanged. |
| R3-7 | FX lookup date (v1.1, BE-032, HO-0091 item 4) | **The rate date is the transaction's stored local calendar date (B8), sent unchanged.** The app uses the provider's table for that calendar date as the provider defines it in `date_tz`. The app never converts the stored date into the provider's zone. **Options:** (a) the stored local date as is (chosen); (b) convert the local date and timezone to a `date_tz` date; (c) the date of entry or sync. **Why:** the user expects "the rate on the receipt's day", and it is the same date that filters and reports use. The app stores no time of day, so (b) would have to invent a time. The difference is at most one daily table, which is within normal daily-rate spread. **Edge cases:** if the date is in the future in `date_tz` or not yet published, the row stays `CONVERSION_PENDING` and is retried (ADR-BE-001 S6). The app never substitutes another date for a day that will still be published. The weekend or holiday fallback (the last table the provider published before that date) is BE-032's documented rule. The table date actually used is stored with the rate snapshot and shown next to the converted amount. The original amount is always kept (CUR-006). | Unchanged. Not in v1.0. |
| R3-8 | **I8 restated** (QA TEST_STRATEGY §4.2, HO-0115) | The original I8 ("permuting items changes no obligation") **is false under LR-POS-BAL-1** and is withdrawn. The B3 balanced tie-break depends on item order. MO's example: with [Me, A, B, C], items [1 equal {Me, B}], [2 Me], [5 equal all] give **[4, 2, 1, 1]**; in reverse order they give **[4, 1, 2, 1]**. **Item order is part of the bill input.** The snapshot stores it, so recomputation is identical (I5). It replaces I8 with two properties. **I8a (always):** for any permutation of the items, the item subtotal, the grand total and every component amount are unchanged. Each participant's share of each item is the floor or the ceiling of their exact share. So **each participant's item subtotal moves by at most 1 allocation unit per item where their exact share is fractional**. Component shares may move with it, and Σ obligations stay equal to the grand total (I1). **I8b (exact):** if **every item is split equally among the same participant set**, every participant's item subtotal and obligation are identical for every item order. The remainder units then go round-robin by position, whatever the order (covers GV-16, BT-01). **Options:** drop I8; make the engine order-independent by sorting items canonically before allocation (rejected: the extra unit would no longer follow the visible list, it would change who gets units in mixed-set vectors, which risks `calculation_version` 2, and it would break the explanation "the extra rupiah goes to whoever hasn't had one yet, in list order"); restate I8 (chosen). **Product consequence:** reordering items in a draft (ST-RCP-03 AC2) can move at most 1 unit per item between people. This is accepted. | **Unchanged.** PM scratch check with QA's reference `allocItems`: 20,000 random cases each, **0 violations** of I8a and I8b; the general case differs in about 74 % of cases, as expected. QA updates TEST_STRATEGY I8 (handoff). |

## Traceability
PRD §6.1–6.6, §13.3 · CUR-001, CUR-004, CUR-005 · FR-023–FR-027, FR-033 · AC-004, AC-005, AC-006 · Stories ST-SPL-01–04, ST-EXP-01, ST-EXP-03, ST-SET-03, ST-RCP-03 · Tasks MO-010, MO-011, MO-012, MO-015, MO-016, MO-017, QA-002, QA-007, BE-006. Rev 2 answers HO-0070 and HO-0077. Rev 3 answers HO-0091, HO-0109, HO-0115 (I8), HO-0116, HO-0117; adds BE-032 (FX date) and ST-PPL-13-01 (v1.3).
