# v1.0 Flows and Screens: index, shared rules, traceability

| | |
|---|---|
| Task | UX-002 (HO-0016), scoped to v1.0 "Local Ledger" epics ONB, EXP, SPL, SET, RCP, DAT |
| Owner | lt-ux-designer |
| Status | v1.0 draft rev 4, 2026-11-23 (cycle 6: UX-011 DbSchemaTooNew in §1/§2.2, tab labels `nav.tab.*` and large-text rules COMPONENTS §L1–L4; cycle 5: HO-0132 intake error table in RCP §1.1, HO-0134 DB open states in ONB §4; rev 2 cycle 3: UX-008, UX-010) |
| Inputs | `DOCS/TEAM/product/stories/v1.0_stories.md` (PM-003), `QA/reviews/PM-003-testability.md`, RELEASE_PLAN §3 (R1–R9), [TOKENS](../TOKENS.md), [COMPONENTS](../COMPONENTS.md), [MICROCOPY](../MICROCOPY.md), mockups `DESIGN/*/code.html` |

Every user-facing string in these specs is a key from [MICROCOPY.md](../MICROCOPY.md). Component numbers (`#12`) refer to [COMPONENTS.md](../COMPONENTS.md).

---

## 1. Navigation (v1.0)

```
Launch ─┬─ first launch / after Delete all ──> ONB flow ──> Home
        ├─ DB_KEY_MISSING / DB_KEY_INVALID ──> DbKeyMissing (blocking): Try again ──(fails)──> Try again | Reset app data ──> Delete all ──> ONB
        ├─ DB_OPEN_FAILED (KEYSTORE_FAILED) ─> DbOpenFailed (blocking): Try again only, never reset
        ├─ DB_SCHEMA_TOO_NEW ────────────────> DbSchemaTooNew (blocking): Update app (Google Play) only; no retry, never reset, DB untouched
        └─ normal ───────────────────────────> Home

Bottom tabs (COMPONENTS #14; labels `nav.tab.*`, icon-only at font scale ≥1.3 per §L2):
  Home | Transactions | [Split bill FAB] | Settlements | Settings
Home ──> Report (pushed screen, PRD §4.1 "Reports are part of Dashboard")
Split bill FAB ──> receipt-source sheet ──> Bill editor stepper (Items → People → Split → Review) ──> Bill detail
Android share sheet (image/PDF) ──> Bill editor, Items step, with the shared file as a draft
```

- The mockup **SyncStatusBadge ("Synced") is not shipped in v1.0.** The app bar shows the `privacy.localOnly.chip` instead (opens the R8 sheet). No account, sync, devices, recovery, FX policy, biometric lock, reminders, "Tagih WhatsApp", payment-method or proof fields, or PDF export from the mockups appear in v1.0.
- System back = app bar back. On a screen with unsaved edits both open `dialog.discard.*`, except the Bill editor, which autosaves a draft and leaves without asking.
- Tablet (≥600dp): two-pane list/detail for Transactions, Settlements and Bill detail (TOKENS §3). Not a v1.0 test target; layouts must not break.

## 2. Shared state patterns (apply to every screen)

Each screen spec has a **States** table. These are the shared recipes it refers to.

| State | Recipe | Copy keys |
|---|---|---|
| **Loading** | All data is local, so reads are fast. Show nothing for the first 300 ms, then `SkeletonBlock` (#32) shaped like the content. Never a full-screen spinner for a local read. Long jobs (OCR, export, delete all) use a determinate or indeterminate progress row **with text** (allowed under reduced motion, TOKENS §4.3). | `state.loading`, job-specific keys |
| **Empty** | `EmptyState` (#33): icon (decorative), title, body, one primary action. First-use empty and filtered-empty are different states with different copy and actions. | per screen |
| **Error / retry** | Local read failed: inline `ErrorState` (#33 error variant) in place of the content with `common.retry`. Never lose what is on screen. Never show raw error text. | `state.error.*` |
| **Save failed** | The form stays filled. A `ConfirmDialog` (#35) with no destructive action, or an InfoBanner (#6, error) above the sticky bar, with `common.retry`. Nothing partial is saved (atomic, M3). Disk full has its own copy. | `state.saveFailed.*` |
| **Validation error** | Save/confirm is **disabled with a reason** (`bill.confirm.blocked`) or blocked on tap. On a blocked tap, focus moves to the first invalid field and its message is announced (QA A7). Field messages sit under the field, icon + text in `error` color, never color alone. | per field |
| **Permission denied** | The alternative paths stay visible and usable. Denied once: inline InfoBanner. Permanently denied: InfoBanner + `common.openSettings`. Never block the flow on a permission. | `permission.*` |
| **Offline** | v1.0 has no network dependency (NFR-005), so **there is no offline banner and no offline error state.** The only offline copy is `state.offline.note` (About) and `state.offline.share` (under share/export). If a future feature needs network it brings its own state. | `state.offline.*` |
| **Draft preserved** | Bill editor autosaves after every step change and field blur to a local draft row (never counted in reports or settlements; `bill_draft` table, one draft, ~500 ms autosave, HO-0062). Re-entry shows `DraftBanner` (#34). Transaction form keeps its state across backgrounding and on save failure; it is not persisted across process death (short form). | `state.draft.*` |
| **Success** | Snackbar (#36) for saves, 4 s, with `common.undo` only where an undo exists (delete transaction, delete item). Payments have no Undo; correction is the undo (R4). Success inside a calculation (totals match) is an inline check + text (#25). | per action |
| **Destructive** | `ConfirmDialog` (#35) that says exactly what is deleted and what is kept. Delete all data uses two steps. | per action |

**Accessibility baseline (QA M1/M2, every screen):** reading order = visual order top-to-bottom, sticky bar last; every amount is one `<Text>` with an `a11y.money.*` label in words; 48dp targets; 200% font reflows (amount moves below its label, never truncated); no hard-coded left/right (use start/end), directional icons mirror under RTL; reduced motion per TOKENS §4.3; status = text + icon.

**Money display baseline:** amounts always show the currency code (`IDR 12.500`) wherever two currencies could be on the same screen; elsewhere the formatter's default for the format locale. Tabular numerals (`numeral*` tokens). Sign is text (`+` / locale minus) plus a word or icon for direction. Different currencies are never summed into one figure.

### 2.1 Test hooks (testID convention, UX-010 / QA F-1)

Accepted from `QA/reviews/UX-002-testability.md` with three amendments (marked **A**). Two-way door. MO-004 implements; Maestro (QA-006) selects by these IDs, never by visible text.

| Hook | Format | Example |
|---|---|---|
| Screen root | `<screen>-screen`. `<screen>` = the screen spec file name; sub-screens add a part: `<screen>-<part>-screen` | `bill-split-screen`, `onboarding-notice-screen` |
| State container | `<screen>-state-<loading\|empty\|filtered-empty\|error\|save-failed\|validation\|success\|draft\|permission-denied\|ocr-failed\|camera-unavailable>`. At most one present at a time | `transactions-state-filtered-empty` |
| Action | `<screen>-<action>` | `bill-review-confirm`, `onboarding-finish` |
| List row | **A1** `<screen>-<list>-row-<index>`, 0-based, display order. Screen prefix added because stacked screens stay mounted and Maestro could match a row on the screen underneath | `home-recent-row-0`, `bill-people-person-row-1` |
| Person row index | **G-3 (HO-0106)** On every bill screen, `<i>` in `*-person-row-<i>` and `*-amount-person-<i>` = **bill position − 1** ("Me" = 0 when Me is on the bill; otherwise the first person = 0). The same person has the same index on bill-people, bill-split, bill-review and bill-detail, and it matches the golden-vector order (MONEY_RULES B2/B3) | `bill-split-person-row-0` = Me |
| Row child | `<row id>-<element>` | `bill-detail-person-row-1-record` |
| Amount | `<screen>-amount-<role>[-<index>]`. The text node is the formatted string; its `accessibilityLabel` is the `a11y.money.*` text, so QA asserts both | `bill-split-amount-person-0`, `bill-review-amount-grand-total` |
| Field / error | `<screen>-field-<name>` and `<screen>-field-<name>-error` | `transaction-form-field-amount-error` |
| Shared UI | **A2** not tied to one screen: `tab-<home\|transactions\|split\|settlements\|settings>`, `appbar-back`, `appbar-local-only-chip`, `stepper-step-<0..3>`, `snackbar`, `snackbar-action`, `dialog-<name>` + `dialog-<name>-confirm` / `-cancel` (`<name>` = the microcopy key prefix in kebab case, e.g. `dialog-txn-delete`, `dialog-bill-adjust`, `dialog-data-delete-step1`), sheets `<name>-sheet` (`privacy-sheet`, `mlkit-sheet`, `filter-sheet` (also when rendered as an inline panel), `category-sheet` + `-cancel` / `-save`), pref picker `pref-picker-screen`, `pref-picker-close`, `pref-picker-field-search`, `pref-picker-row-<i>`, `privacy-policy-link` inside any sheet | `dialog-txn-delete-confirm` |

Rules:
- kebab-case ASCII only. **A3** every segment is kebab case, including names taken from keys (`localOnly` → `local-only`). So the cycle-2 hook `onboarding-localOnly-body` is renamed **`onboarding-local-only-body`** (QA F-9; no test used it yet).
- Never user data in an ID: no names, amounts, merchants, notes, OCR text, currency codes chosen by the user, dates or database IDs. Use indexes. (Android exposes testIDs as view resource IDs in accessibility dumps and crash breadcrumbs; DoD-4.)
- Never translated text; IDs are the same in en, id and pseudo-RTL.
- A testID never replaces an `accessibilityLabel`; both are set.
- Each screen spec lists its hooks on a **Test hooks** line. Hooks not listed there follow this table.

### 2.2 Debug fault hooks → states (QA F-2, for MO's debug-only hooks, TEST_STRATEGY §9)

| Debug hook (MO) | State it must trigger | Where to assert |
|---|---|---|
| Injected read latency > 300 ms | Loading skeleton (`<screen>-state-loading`) | every list/detail screen |
| Injected engine latency > 150 ms | Split inline `state.loading` text, previous numbers kept | `bill-split-state-loading` |
| Failing read | Error / retry (`<screen>-state-error`, `common.retry`) | home, transactions, period-overview, settlements, bill-detail |
| Failing write | Save failed (`state.saveFailed.body`) with form kept | transaction-form, bill-review, record-payment, settings, onboarding |
| Failing write, `storage` variant | Disk full (`state.saveFailed.storage`) | same as above |
| Missing DB key | DbKeyMissing stage 1 (`db-key-missing-screen`, no `db-key-missing-reset`) | launch |
| Invalid DB key (bad tag / blob format) | Same as missing key; after `db-key-missing-retry` fails, stage 2 (`db-key-missing-state-error` + `db-key-missing-reset`) | launch |
| Transient Keystore failure (`KEYSTORE_FAILED`) | DbOpenFailed (`db-open-failed-screen`, `db-open-failed-retry`; **no** reset hook anywhere) | launch |
| Failing delete-all | `dataDelete.failed` with retry | settings delete step 2 |
| Schema newer than app (`user_version` > supported; MO-057 debug hook) | DbSchemaTooNew (`db-schema-too-new-screen`, `db-schema-too-new-update`; **no** retry/reset/delete hook; DB file byte-identical after the launch) | launch |
| Schema newer + no store app (intent rejected) | `db-schema-too-new-state-error` with `state.dbTooNew.noStore` | launch |

## 3. Product rules applied (MONEY_RULES B1–B8, decided)

The UI never computes money: it renders the money engine's output (MO-012). The `PENDING-Bn` flags are removed. Where a rule shows in the UI:

| Rule | UI consequence | Where |
|---|---|---|
| B1 two-tier IDR | Inputs accept exactly `app_digits` fraction digits (IDR 0, USD 2) and reject more with `txn.error.tooManyDecimals`; never round. Display uses `app_digits`. | every MoneyInput |
| B2 / B3 tie-break | People stay in bill position order ("Me" first). Remainder units can go to several people: one `bill.split.roundingNote` with `{names}` plus a per-person `bill.split.roundingExtra` marker, both from engine output. | Split, Review |
| B4 tax/service | Amount / Percent segmented (Amount default; OCR prefills Amount + `bill.component.amountWins`). Percent mode: `bill.component.percentHint`, basis selector (default after discount), and for tax the `bill.component.includeService` switch (default off). Proportional basis = 0 → `bill.split.basisZero`, blocks. | Items component sheet, Split |
| B5 percent | 2 decimals, exact 100.00 %, signed `bill.split.percentRemaining` / `percentOver`, **no** "fix automatically" action. | Split percent sheet + footer |
| B6 adjustment | Dialog and Adjustment row offer `bill.adjust.basis`: `bill.adjust.proportional` (default) / `bill.adjust.equal` / `bill.adjust.onePerson`. Never "the payer" framing. | Items dialog, Split components |
| B7 people | Saved People list. Exactly one match → linked, caption `bill.people.linked` + `bill.people.notSame`. Same-name people show `person.nameWithIndex` ("Budi (2)"). Same person twice in a bill → `bill.people.error.duplicate`. | People, Settlements |
| B8 filters | Amount bounds need a currency first (fields disabled until picked); inclusive; bill rows match Me's share (`filter.amount.billShareHint`). Dates inclusive on the stored local date. | Transactions filter, Export |
| GV-15 max | One shared `money.error.tooLarge` on every MoneyInput (QA F-3, PM G-2). Totals across rows are never rejected (C-3). | every MoneyInput |
| M7 / A12 / A9 | Qty whole 1–999 (`bill.item.error.qty`); 2–20 people, name 1–40 after trim; leading `+`/`-` → `txn.error.amountFormat`. | Items, People |

**HO-0059 answers applied (stories rev 3):** **A11** bill-share rows are shown in Transactions (Me's share); **A19** future payment dates are blocked (picker max = today, `payment.error.futureDate`); **bill delete** is in v1.0 only for bills with no payment events (`bill.delete.*`, otherwise disabled with `bill.delete.blockedPayments`); **G-3** no negative person total (`bill.split.negativeTotal`); A12, M7, A24 as in the table above. Also applied: theme follows the system in v1.0, no Settings row (DEC-T-048); share-in uses only the first file (A24, `receipt.shared.firstOnly`); camera via system intent without a prompt, `permission.camera.*` kept only as the MO-030 fallback (DEC-T-049). Other: **A23** file limits placeholders `{maxMb}`, `{maxPages}` from MO-030; cut-line items (PDF, crop/rotate, hybrid) are designed and hide cleanly.

## 4. Story → spec traceability (HO-0016 completion check)

| Story | Flow | Screens |
|---|---|---|
| ST-ONB-01 First launch without an account | [ONB](ONB.md) §1 | [onboarding](../screens/onboarding.md), [home](../screens/home.md) |
| ST-ONB-02 Base currency and preferences | [ONB](ONB.md) §2–3 | [onboarding](../screens/onboarding.md), [currency-picker](../screens/currency-picker.md), [settings](../screens/settings.md) |
| ST-EXP-01 Add, edit, delete a transaction | [EXP](EXP.md) §1 | [transaction-form](../screens/transaction-form.md), [transactions](../screens/transactions.md), [home](../screens/home.md) |
| ST-EXP-02 Categories | [EXP](EXP.md) §2 | [settings](../screens/settings.md) §Categories, [transaction-form](../screens/transaction-form.md) |
| ST-EXP-03 Search and filter | [EXP](EXP.md) §3 | [transactions](../screens/transactions.md) |
| ST-EXP-04 Basic reports | [EXP](EXP.md) §4 | [period-overview](../screens/period-overview.md), [home](../screens/home.md) |
| ST-SPL-01 Manual bill, local participants | [SPL](SPL.md) §1 | [bill-items](../screens/bill-items.md), [bill-people](../screens/bill-people.md) |
| ST-SPL-02 Allocation methods balance | [SPL](SPL.md) §2 | [bill-split](../screens/bill-split.md), [bill-review](../screens/bill-review.md) |
| ST-SPL-03 Discounts, tax and fees | [SPL](SPL.md) §2 | [bill-items](../screens/bill-items.md), [bill-split](../screens/bill-split.md), [bill-review](../screens/bill-review.md) |
| ST-SPL-04 Confirm, snapshot, edit | [SPL](SPL.md) §3–4 | [bill-review](../screens/bill-review.md), [bill-detail](../screens/bill-detail.md) |
| ST-SET-01 Full and partial payments | [SET](SET.md) §1 | [record-payment](../screens/record-payment.md), [settlements](../screens/settlements.md) |
| ST-SET-02 Correct a payment | [SET](SET.md) §2 | [record-payment](../screens/record-payment.md), [bill-detail](../screens/bill-detail.md) |
| ST-SET-03 Outstanding balances | [SET](SET.md) §3 | [settlements](../screens/settlements.md) |
| ST-RCP-01 Capture or pick a receipt | [RCP](RCP.md) §1 | [receipt-source](../screens/receipt-source.md) |
| ST-RCP-02 PDF and shared files | [RCP](RCP.md) §2 | [receipt-source](../screens/receipt-source.md) |
| ST-RCP-03 Review the OCR draft | [RCP](RCP.md) §3 | [bill-items](../screens/bill-items.md) |
| ST-RCP-04 Keep or delete attachment | [RCP](RCP.md) §4 | [bill-detail](../screens/bill-detail.md) |
| ST-DAT-01 Export CSV and JSON | [DAT](DAT.md) §1 | [export](../screens/export.md) |
| ST-DAT-02 Share a bill summary | [DAT](DAT.md) §2 | [bill-detail](../screens/bill-detail.md) |
| ST-DAT-03 Delete all local data | [DAT](DAT.md) §3 | [settings](../screens/settings.md), [onboarding](../screens/onboarding.md) |

All 20 v1.0 stories map to at least one flow and one screen.
