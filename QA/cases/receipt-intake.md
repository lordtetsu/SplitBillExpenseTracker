# Test cases — Receipt intake errors and the API < 26 PDF path (ST-RCP-01 AC5, ST-RCP-02 AC3)

**Owner:** lt-qa-engineer · **Rev:** 1, 2026-11-23 (cycle 6) · **Traces:** ST-RCP-01 AC5 ("each rejection shows its own string key"), ST-RCP-02 AC3 (D-1 rule, HO-0170), DESIGN `specs/flows/RCP.md` §1.1 (code → key → testID), `specs/screens/receipt-source.md` hooks, HO-0158, HO-0162, HO-0164, HO-0182.
**Devices:** emulator only (DEC-T-107): D1 `lt-api37`, D4, D5 `lt-api24`, D5b `lt-api25` (TEST_STRATEGY §6).
**Evidence so far:** [`../reports/2026-11-23-intake-corpus.md`](../reports/2026-11-23-intake-corpus.md) (native codes, harness), [`../reports/2026-11-23-cycle6-verification.md`](../reports/2026-11-23-cycle6-verification.md) §1 (D-1 verdict: **CLOSED**).

## 1. Per-row key assertion (HO-0162)

Rule from RCP §1.1: **one code → one key**, and the message node carries `testID = dialog-receipt-error-<reason>`, where `<reason>` is the key suffix in kebab case. A test passes only when, for the fixture in the row:
1. `dialog-receipt-error` is visible, and
2. **exactly one** node with a testID starting `dialog-receipt-error-` (other than `-close`) exists, and it is the one in the row, and
3. the dialog text contains no code, file name, MIME type or API level (I10): no match for `[A-Z_]{5,}|\.(jpe?g|png|webp|heic|pdf)|image/|application/|API ?\d\d`.

`CANCELLED` shows **no** dialog (assert `dialog-receipt-error` absent and the source sheet still open). `NO_CAMERA_APP` shows `receipt-source-state-camera-unavailable`, not the dialog.

Until MO-031 wires the dialog, rows are verified at the native/harness layer (`[MO-030]` code) and the testID assertion is **Blocked (MO-031)**. The Maestro flow asserts `id: dialog-receipt-error-<reason>` with `assertVisible`, then `assertNotVisible` on every other reason in this table.

| Row | Fixture (QA corpus) | Device | Native code | Expected testID |
|---|---|---|---|---|
| R1 | `html-as.jpg` | any | `UNSUPPORTED` | `dialog-receipt-error-unsupported` |
| R2 | `qa-random.pdf` (40 kB random, no `%PDF-`) via PDF source | any | `UNSUPPORTED` | `dialog-receipt-error-unsupported` |
| R3 | `receipt-small.heic` as `heic-as.jpg` | D5 / D5b (API < 28) | `UNSUPPORTED_HEIC_OS` | `dialog-receipt-error-heic-unsupported` |
| R4 | `avif-as.heic` | any | `UNSUPPORTED_AVIF` | `dialog-receipt-error-avif-unsupported` |
| R5 | `truncated50.png` | D1, D4 (API ≥ 28) | `CORRUPT` | `dialog-receipt-error-corrupt` |
| R6 | `truncated50.pdf`, `qa-trunc70.pdf`, `qa-bad-xref.pdf`, `qa-header-only.pdf`, `qa-zero-pages.pdf` | all | `CORRUPT` | `dialog-receipt-error-corrupt` |
| R7 | `encrypted.pdf` (RC4-40), `qa-enc-rc4-128.pdf` | all | `ENCRYPTED` | `dialog-receipt-error-encrypted` |
| R8 | `stream-64mib-plus1.jpg` | all | `TOO_LARGE` (limit 64) | `dialog-receipt-error-too-large`, text shows 64 MB |
| R9 | `tall-32769.png` | all | `TOO_LARGE_SIDE` | `dialog-receipt-error-side-too-long` |
| R10 | `jpeg-256000004.jpg` | all | `TOO_MANY_PIXELS` (limit 256) | `dialog-receipt-error-too-many-pixels`, text shows 256 |
| R11 | `png-50000001.png`, `webp-50000001.webp` | all | `TOO_MANY_PIXELS_PNG_WEBP` (limit 50) | `dialog-receipt-error-too-many-pixels-png-webp`, text shows 50 |
| R12 | `eleven-pages.pdf` | all | `TOO_MANY_PAGES` (limit 10) | `dialog-receipt-error-too-many-pages`, text shows 10 |
| R13 | storage filled to < cap + 16 MiB (`fallocate`) then pick `receipt-small.jpg` | D1 | `NO_SPACE` | `dialog-receipt-error-no-space` |
| R14 | Photo Picker activity disabled (`pm disable-user` on the picker, emulator only) | D1 | `NO_ACTIVITY` → `FAILED` | `dialog-receipt-error-failed` |
| R15 | Boundary controls: `png-50000000.png`, `stream-64mib.jpg`, `jpeg-256mp-exact.jpg` | all | OK | **no** `dialog-receipt-error*` node |

`TIMEOUT` and `BUSY` are covered at L1/L2 (Jest with a fake native module); no reliable emulator trigger.

## 2. ST-RCP-02 AC3 — no failed PDF breaks the next render (D-1)

Pass rule (PM HO-0170, DevOps HO-0178): on API 24 **and** 25, QA's corpus plus ≥ 3 additional malformed PDFs, **10 alternating rounds** (bad → valid in the same app process), with **encrypted → valid** and **truncated → valid** each passing ≥ 3/3. API ≥ 26 must be unchanged (no `:pdf` process).

Fixtures: [`../tools/intake/gen-malformed-pdfs.py`](../tools/intake/gen-malformed-pdfs.py) (Pillow + pypdf, independent of MO's `genpdf.py`) plus the cycle-5 `encrypted.pdf`, `truncated50.pdf` and `two-pages.pdf`. Driver: [`../tools/intake/pdf-rounds.sh`](../tools/intake/pdf-rounds.sh) (API 24: DPAD; API 25: `TAPS=1`), D1 via `pickq.sh` with `ACT=pdf`.

| Step | Check | Pass |
|---|---|---|
| 1 | Each bad file returns its code (R2/R6/R7) | 8/8 codes as in §1 |
| 2 | The valid file right after it: `'pdf', 'OK', 'pages 2'` and both `pdf-page` OK | 10/10 |
| 3 | App pid identical before/after every pick | yes |
| 4 | `adb logcat -d \| grep -cE "Fatal signal\|libpdfium"` | 0 |
| 5 | `adb shell dumpsys dropbox \| grep -E "TOMBSTONE\|native_crash"` before/after | no new entry |
| 6 | `cache/` (except RN caches) empty after the run | yes |
| 7 | Negative control: the pre-fix build (`de7fa63`) on the same row crashes on encrypted → valid | proves the row reproduces D-1 |
