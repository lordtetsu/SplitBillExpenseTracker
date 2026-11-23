# QA-004 OCR evaluation set (ST-RCP-03 AC1, HO-0171)

Synthetic, fictitious receipts only: merchants such as "WARUNG CONTOH", addresses "Jl. Contoh …, Kota Fiktif", phones `021-555-01xx`. No person names, card numbers or member IDs. Images are written without EXIF. No real receipts, none from testers.

| File | What |
|---|---|
| `gen_ocr_set.py` | Generator. Pillow only. `python -I gen_ocr_set.py --seed <int> --n <≥30> --out <dir> [--font <ttf>]` (default font: macOS `Courier New.ttf`; the font name is recorded in the manifest, because a different font gives different pixels) |
| `score.py` | Scorer. `python -I score.py <set dir> <predictions.json> [--x 85]`, and `python -I score.py --selftest` |

## Composition (asserted by the generator for every run)

~40 % clean / ~60 % degraded (shuffled); ≥ 1/3 two-column (1600 px wide, labels ~1000 px from amounts, so ML Kit returns them as separate blocks); ≥ 2 long receipts (> 25 lines); ≥ 2 single-page PDFs; IDR (no decimals, `.` thousands, ~70 %), USD and SGD (2 decimals); en and id labels; `qty x price` lines; discount, service 5 % and tax 10 % lines at random; total labels `TOTAL`, `GRAND TOTAL`, `JUMLAH`, `TOTAL BAYAR`.

Degraded = rendered, then paper texture, faded contrast (0.45–0.75), crumple (jittered mesh warp 0–6 px), perspective skew (2–8 %, padded so no text is cut), rotation ±3–15°, shadow gradient from one side, sensor noise, Gaussian blur 0.6–1.8, JPEG quality 40–60. Every parameter is stored per receipt in the manifest.

## Ground truth

`<id>.json` per receipt and `manifest.json` per set: `total_minor`, `subtotal_minor`, `discount_minor`, `service_minor`, `tax_minor` in **ISO minor units** (the same unit the app stores: IDR exponent 2 with app_digits 0, so Rp 98.753 = `9875300`; USD/SGD cents), plus `currency`, `exponent`, `app_digits`, `quantum`, `merchant`, `address`, `phone`, `date` (ISO), `date_printed`, `items[]` (name, qty, unit, amount), `tier`, `layout`, `total_label`, `degradations`. The generator asserts Σ items = subtotal and total = subtotal − discount + service + tax, with every amount on the currency quantum.

## Scoring rule (gating at G3, X = 85 provisional)

A receipt is correct only if the parser put the value in the **total** field (not subtotal), it is an **integer** equal to `total_minor`, and the currency matches. Failure, no total, a missing id or a non-integer = wrong. Thresholds are rounded **up**: overall ≥ ⌈X % · n⌉ (85 % of 30 → **26/30**, of 40 → 34/40), clean ≥ ⌈95 %⌉ of the clean tier, degraded ≥ ⌈70 %⌉ of the degraded tier. All three must hold.

## Seeds

- **Dev set:** seed `1001`, n = 40, in `QA/fixtures/ocr-set/dev-seed1001/` (2.5 MB). MO may tune the parser on it, or generate more dev sets with any seed. **The folder is generated output and is not committed**; regenerate it (byte-identical, verified 2026-11-23: 81/81 files equal) with:
  ```sh
  python3.14 -m venv /tmp/ocrvenv && /tmp/ocrvenv/bin/pip install --only-binary=:all: pillow==11.3.0
  /tmp/ocrvenv/bin/python -I QA/tools/ocr-set/gen_ocr_set.py --seed 1001 --n 40 --out QA/fixtures/ocr-set/dev-seed1001
  # expect: seed 1001: 40 receipts … | clean 16 degraded 24 | two-column 14 | long 2 | pdf 2 | IDR 28 USD 8 SGD 4 | id 20 en 20
  ```
  Same pixels need the same Pillow (11.3.0) and font (macOS `Courier New.ttf`, recorded in `manifest.json`). Another Pillow or font gives a valid set with the same ground truth but different bytes. A **gate** set is the exception: it is committed with its result (below).
- **Gate set:** a **fresh** seed drawn at measurement time (`python3 -c "import secrets; print(secrets.randbelow(10**9))"`), n = 40, generated after the parser build is frozen, committed together with the result, then frozen. A re-measurement after a fix uses another fresh seed and both results are reported. Seeds already used and therefore **not** valid for a gate set: `1001` (dev), `777` and `1` (generator dry runs, 2026-11-23).
- Predictions come from the MO-031 parser on the device (D4 release build for timing). Not runnable yet: the parser does not exist (2026-11-23).
