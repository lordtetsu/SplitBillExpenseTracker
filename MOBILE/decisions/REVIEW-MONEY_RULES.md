# Review — MONEY_RULES v1.0 (one-way door)

- **Reviewer:** lt-mobile-engineer · **Date:** 2026-11-20 · **Handoff:** HO-0053 · **Task:** MO-012
- **Reviewed:** `DOCS/TEAM/product/MONEY_RULES.md` (B1–B8, GV-15, other numeric rules), policy `LR-POS-BAL-1`, `calculation_version = 1`
- **Verdict:** **Agree on every one-way rule.** Four clarifications are listed below (C-1 to C-4). None of them changes a decided number or a golden vector. They close gaps that would otherwise be decided silently in code.

## Per-rule verdict

| Rule | Verdict | Implementation note (MO-012) |
|---|---|---|
| **B1 two-tier exponent** (store ISO `iso_exponent`, show/input/split in `app_digits`, IDR q = 100) | **Agree** | One `divide by q → allocate → multiply by q` wrapper around the engine. Input with too many fraction digits is rejected in the parser, so the engine never sees a non-multiple of q. A cheap extra multiply keeps stored facts ISO-correct for v1.1 FX/import, v1.3 sync and a future redenomination. See C-1. |
| **B2/B3 `LR-POS-BAL-1`** (largest remainder; ties by bill position; for items, the balanced tie-break comes first) | **Agree** | Deterministic and O(items × participants · log participants). Per-bill state: a `remainderUnitsReceived[participant]` counter over items, in item order. Bill components use position only. Each allocation is a single largest-remainder step, so nothing is rounded twice. See C-2 for sign handling. |
| **B4 half-up percentage** (basis × rate rounded half-up once, to the allocation unit) | **Agree** | Exact form on non-negative values in allocation units: `(2·basis·bp + 10000) / 20000` with integer `bigint` division. It reproduces 12,345 × 10 % → 1,235 and 50,005 × 11 % → 5,501 (verified below). Percent components are never negative, so half-up and half-away-from-zero cannot diverge. |
| **B5 basis points, exact 100.00 %, no normalisation** | **Agree** | The weights are integer basis points, so they plug straight into largest remainder. |
| **B6 adjustment proportional, signed** | **Agree** | See C-2. |
| **B7 People with stable IDs** | **Agree** | Matches the C1 UUIDv4 IDs (ADR-MO-002 Decision 9). Name normalisation uses `String.prototype.normalize('NFC')` plus `toLowerCase()` with no locale. See C-4. |
| **B8 single-currency amount filter, stored local date** | **Agree** | The date is stored as `YYYY-MM-DD` plus an IANA tz. The filter is a string range on the date column, with no `Date` maths. |
| **`MAX_AMOUNT_MINOR` = 10^15 − 1** | **Agree** | Validated on every entered amount, item gross (qty × unit), payment and bill grand total. See C-1 and C-3. |
| **Exact intermediates (GV-15)** | **Agree. BigInt on Hermes is feasible** (evidence below) | `bigint` stays inside `domain/money`. Values crossing a boundary (DB, JSON, React state) are `number` safe integers, except multi-row totals (C-3). |

## Clarifications requested (PM to fold into MONEY_RULES; none blocks MO-012 start)

- **C-1 · IDR maximum is in whole quanta.** 10^15 − 1 is not a multiple of q = 100. The effective IDR maximum is therefore 999,999,999,999,900 minor units (Rp9.999.999.999.999). Proposed wording: "the largest whole-quanta value ≤ `MAX_AMOUNT_MINOR`". Also: personal expense/income rows (not only confirmed bills) should store `iso_exponent` and `app_digits`. Otherwise a future registry change (redenomination) would re-render old personal rows with new digits. This matches BE S3.
- **C-2 · Sign rule for subtractive and negative components.** The rules state "allocate |x| then negate" for a negative adjustment. Please state the same for the transaction discount (allocated as a positive amount, then subtracted). The tie-break also applies on |x|. That way GV-14 and the [−2, −5] example come from one code path.
- **C-3 · Multi-row totals can exceed both `MAX_AMOUNT_MINOR` and 2^53.** Reports and Settlements sum many rows, each up to 10^15, so a total is not bounded by MAX. MO-012 types these totals as `bigint` and formats them from the digit string (the `number` path is not used). MO-010/MO-017 must not use SQL `SUM()` read into a JS `number`. They either sum in `bigint` in the domain or read the SUM as TEXT. CSV/JSON export writes totals as integer strings. I propose adding one line to GV-15: "Totals are unbounded and exact; they are displayed, never rejected."
- **C-4 · Case-fold definition.** "Locale-independent case-fold" should mean `toLowerCase()` (Unicode default, not `toLocaleLowerCase`). Turkish dotted/dotless i then folds the same on every device. Hermes supports `normalize` and `toLowerCase` without `Intl`. This needs one golden vector from QA (e.g. "İ").

## Evidence: BigInt on Hermes (RN 0.88.1)

The script exercises the exact operations MO-012 needs: largest remainder on GV-01, GV-10, GV-11 and GV-15; MAX × 10,000 bp (≈ 10^19, above int64); half-up B4 examples; a 1,000 × MAX total; `BigInt.asIntN`. It also times 10,000 splits of MAX across 20 participants. It lives in the session scratchpad and is not committed.

| Check | Result |
|---|---|
| `hermesc` from `hermes-compiler` 260318099.0.5 (the compiler RN 0.88.1 uses), `-emit-binary -O` | **exit 0**, 3,992-byte bytecode. Hermes parses and compiles `bigint` literals, `**`, `/` and `%` on bigint, and `BigInt()` conversions |
| Same script on Node 22.23.3 (V8), runtime semantics | **12/12 PASS**, including GV-15 `10000000000,9990000000000` exact, 1235 / 5501 half-up, `9999999999999990000`. A `number` sum of 1,000 × MAX loses precision, a `bigint` sum does not. 10k × 20-participant splits: **26 ms** |
| Hermes *runtime* execution | **Not run this cycle.** This `hermesc` build refuses `-exec`, no standalone `hermes` VM is installed, and the on-device debug run was held at the Android 17 local-network permission prompt (see the MO-006 notes). Hermes has documented runtime `BigInt` support since Hermes 0.12 / RN 0.70, and RN 0.88 ships the newer Hermes. **To verify in MO-012:** a `__DEV__`-only self-check runs the golden vectors in the app on the reference device and logs only PASS/FAIL. Jest runs on Node, so it does not prove Hermes behaviour. |

Known Hermes/RN boundaries we design around: `JSON.stringify` throws on `bigint`, SQLite bindings take `number`/string, and `Intl.NumberFormat#format(bigint)` support in Hermes is unverified. So `bigint` never leaves `domain/money` except as a total, and money formatting uses our own grouping on digit strings (MO-005/MO-012).

## MO-030 questions (best current knowledge; **to be verified in MO-030** on the reference device SM-S928B, API 37)

1. **Manifest without `CAMERA` + system camera intent (`ACTION_IMAGE_CAPTURE`)**: feasible. Android only throws `SecurityException` for this intent when the app *declares* `CAMERA` and does not hold it. So the merged manifest must not contain `CAMERA` from any library. MO-030 adds a merged-manifest check that fails the build if it appears. The intent also needs a `<queries>` entry for package visibility (API 30+), and the output goes to a FileProvider URI in the app's private cache.
2. **OEM camera saving a copy to the gallery**: some OEM camera apps write their own copy to DCIM even when `EXTRA_OUTPUT` is given. This is unverified for Samsung One UI on API 37. If it happens, we cannot prevent it, so UX copy must not promise "the photo is stored only in the app". The in-app CameraX path would avoid this but needs `CAMERA`. That is a product/privacy trade-off for MO-030.
3. **Limits 20 MB / 50 MP / 10 pages**: enforceable before decode. File size comes from `ContentResolver` `OpenableColumns.SIZE` or a bounded stream, pixels from `BitmapFactory.Options.inJustDecodeBounds`, pages from `PdfRenderer.pageCount`, plus magic-byte checks (HO-0024). **Note:** the reference device (Galaxy S24 Ultra) can take 200 MP photos in its hi-res mode. Under a hard 50 MP limit those are rejected, not downscaled. PM/UX should decide whether to reject them or downscale for OCR (downscaling is safe: only the bounds are decoded first, then `inSampleSize`).
