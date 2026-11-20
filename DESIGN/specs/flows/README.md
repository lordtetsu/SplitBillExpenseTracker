# v1.0 Flows and Screens: index, shared rules, traceability

| | |
|---|---|
| Task | UX-002 (HO-0016), scoped to v1.0 "Local Ledger" epics ONB, EXP, SPL, SET, RCP, DAT |
| Owner | lt-ux-designer |
| Status | v1.0 draft, 2026-11-20 |
| Inputs | `DOCS/TEAM/product/stories/v1.0_stories.md` (PM-003), `QA/reviews/PM-003-testability.md`, RELEASE_PLAN §3 (R1–R9), [TOKENS](../TOKENS.md), [COMPONENTS](../COMPONENTS.md), [MICROCOPY](../MICROCOPY.md), mockups `DESIGN/*/code.html` |

Every user-facing string in these specs is a key from [MICROCOPY.md](../MICROCOPY.md). Component numbers (`#12`) refer to [COMPONENTS.md](../COMPONENTS.md).

---

## 1. Navigation (v1.0)

```
Launch ─┬─ first launch / after Delete all ──> ONB flow ──> Home
        ├─ DB present, key missing ──────────> DbKeyMissing (blocking) ──> Delete all ──> ONB
        └─ normal ───────────────────────────> Home

Bottom tabs (COMPONENTS #14, labels always visible):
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
| **Draft preserved** | Bill editor autosaves after every step change and field blur to a local draft row (never counted in reports or settlements; Mobile to confirm storage, see Risks). Re-entry shows `DraftBanner` (#34). Transaction form keeps its state across backgrounding and on save failure; it is not persisted across process death (short form). | `state.draft.*` |
| **Success** | Snackbar (#36) for saves, 4 s, with `common.undo` only where an undo exists (delete transaction, delete item). Payments have no Undo; correction is the undo (R4). Success inside a calculation (totals match) is an inline check + text (#25). | per action |
| **Destructive** | `ConfirmDialog` (#35) that says exactly what is deleted and what is kept. Delete all data uses two steps. | per action |

**Accessibility baseline (QA M1/M2, every screen):** reading order = visual order top-to-bottom, sticky bar last; every amount is one `<Text>` with an `a11y.money.*` label in words; 48dp targets; 200% font reflows (amount moves below its label, never truncated); no hard-coded left/right (use start/end), directional icons mirror under RTL; reduced motion per TOKENS §4.3; status = text + icon.

**Money display baseline:** amounts always show the currency code (`IDR 12.500`) wherever two currencies could be on the same screen; elsewhere the formatter's default for the format locale. Tabular numerals (`numeral*` tokens). Sign is text (`+` / locale minus) plus a word or icon for direction. Different currencies are never summed into one figure.

## 3. Pending product rules (designed to work either way)

PM is deciding QA's B1–B8 in parallel. The UI never computes money itself: it renders the money engine's output (MO-012), so most rules change **no layout**. Where a rule changes a control, both variants are specified and marked `PENDING-Bn`.

| Flag | Rule | Where it shows | Design that holds either way |
|---|---|---|---|
| PENDING-B1 | IDR exponent 0 (override) vs ISO 2 | Every amount input and display | Inputs accept exactly `exponent` fraction digits from the registry and reject more (`txn.error.tooManyDecimals`). Display uses the registry exponent. No layout change. |
| PENDING-B2 | Tie-break key for the extra unit | Split, Review | The engine returns who got the remainder; `bill.split.roundingNote` names that person. People are listed in the order added ("Me" first). If PM picks participant_id, the list order stays "as added" and only the note changes. |
| PENDING-B3 | One-stage vs two-stage rounding of bill-level components | Review breakdown | The breakdown rows are engine output per participant. No layout change. |
| PENDING-B4 | Tax/service as % or amount; basis before/after discount; rounding | Items step, component editor | Component editor has a `Percent / Amount` segmented control and a basis selector. If PM fixes the basis, hide the selector and show the basis as caption text. The computed amount is shown next to a % input (`bill.component.computed`). |
| PENDING-B5 | Percent precision and normalisation | Split step, percent method | Inputs allow up to 2 decimals. Footer shows signed `bill.split.percentRemaining` / `percentOver` and blocks confirm. If PM allows normalisation, add a "Fix automatically" text button in the same footer slot. |
| PENDING-B6 | Where a confirmed adjustment goes | Items step reconciliation, Split step | `bill.adjust.*` dialog. If PM picks one destination, the `assignTo` choice is removed and the body names the destination. The Adjustment line always appears in breakdown and export. |
| PENDING-B7 | Identity of a person across bills | People step, Settlements "By person" | People step offers `bill.people.suggestions` (names from earlier bills). Under "trim + case-fold" the pick just fills the name; under "saved people" it links. Settlements "By person" groups by whatever key the domain returns, and "By bill" always works. |
| PENDING-B8 | Amount-filter currency, inclusivity, date basis | Filter sheet, Export | Amount filter requires a currency (`filter.amount.currency`); inclusive hints shown. Dates use the stored local date. |

Other open items that touch UI: **HO-0010** theme override (Settings row hidden if system-only); **QA A11** whether "your share of a bill" rows appear in the Transactions list (row type designed, hide if PM says reports only); **A12** people bounds 2–20, name ≤40; **A19** future payment dates; **A23** file limits (placeholders `{maxMb}`, `{maxPages}`); **A24** multiple shared files; **M7** integer quantity; **MO-030** whether the CAMERA permission exists at all; cut-line items (PDF, crop/rotate, hybrid) are designed and hide cleanly.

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
