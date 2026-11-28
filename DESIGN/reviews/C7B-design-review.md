# Cycle 7 wave B design review: MO-015, MO-016, UX-005 re-review, bill share rows

| | |
|---|---|
| Handoffs | HO-0209 (MO-015), HO-0217 (MO-016), HO-0221 (MO-060/MO-061, UX-005 F1–F16 + 4 sign-offs), HO-0226 (UX-007 S4) |
| Reviewer | lt-ux-designer |
| Date | 2026-11-29, cycle 7 wave B |
| Build | Code at `405c777` (branch `team/v1.0`), read from source. MO-016 = `3179015`, UX-005 fixes = `474e5d8` + `fc9e242`. |
| Method | **Code review only.** No emulator was used, as instructed. The screenshots the brief mentions (`s01…s07 *.png` in the session scratchpad) **do not exist**: I searched the whole scratchpad and found no `s0*.png`. So nothing here is a visual measurement. Every finding comes from the source, with file and line, and can be reproduced by reading the code. Pixel claims (e.g. "8 dp from the edge") come from style values, not from screenshots. |
| Against | [record-payment](../specs/screens/record-payment.md), [settlements](../specs/screens/settlements.md), [bill-detail](../specs/screens/bill-detail.md), [bill-items](../specs/screens/bill-items.md), [bill-split](../specs/screens/bill-split.md), [receipt-source](../specs/screens/receipt-source.md), [COMPONENTS §L1–L4](../specs/COMPONENTS.md), [MICROCOPY](../specs/MICROCOPY.md) §0, [UX-005 review](UX-005-design-review.md) |
| Spec output | MICROCOPY **rev 8**: 8 new keys and 4 context-only changes. No key was renamed or removed, and no existing en/id text changed. Screen specs were updated (listed per item). The id strings are queued for the owner in [HUM-006-id-review.md §8](../specs/HUM-006-id-review.md#8-batch-3-pending-owner). |

Severity: **S1** blocks release or risks data/privacy · **S2** must fix before G5 (fails WCAG or a story AC, or loses user input) · **S3** should fix (spec deviation, polish) · **S4** nit.

All fixes are for **lt-mobile-engineer** unless marked "spec". After the orchestrator regenerates i18n (`node MOBILE/scripts/i18n/gen-microcopy.js`), the 8 new keys are available as `MessageKey`.

---

## 1. HO-0217 · MO-016: record payment, settlements, bill-detail progress

**Verdict: change required.** Two S2 and six S3 findings. The ledger rules are right: R4 corrections are a reversal plus a new payment, overpay needs a confirm and gives no credit, the currency is locked to the bill, totals are never combined across currencies, base currency comes first, and status is always text + icon. What needs work is the copy, which reuses the wrong keys in three places, and some double reading in TalkBack. **Key question answered:** MO-016 added no new key. Every key the code uses was already in MICROCOPY (the `gen-microcopy --check` run before my edit gave 530 keys, not stale). Three of those reuses are wrong, and new keys now replace them (below).

| # | Sev | Where | Observed (code) | Fix (exact) |
|---|---|---|---|---|
| P1 | **S2** | Settlements, by person: `SettlementsScreen.tsx` `personCard`, the `p.lines.map` row | The row text is `${who} ${t('settle.owesYou', {amount})}` ("Budi owes you IDR 50,000"), and next to it a MoneyText shows **the same amount again**. The name is also already the card title. TalkBack reads the text, then the MoneyText label `a11y.money.owedToYou` ("Budi owes you IDR 50,000"), so the person and the amount are spoken twice. | Start label = `t(l.direction === 'owesYou' ? 'settle.owedToYou' : 'settle.youOwe')` (existing keys, no amount, no name), `variant="bodySm" color="onSurfaceVariant"`, `importantForAccessibility="no"`. Keep the MoneyText, its testID and its a11y label unchanged. Spec updated (settlements §Layout 4). |
| P2 | **S2** | Record payment `save()`, and `fail()` for `NOT_DEBTOR` | With no From person chosen, the error says `payment.error.selfPayment`: "The payer can't record a payment to themselves". That is wrong, and the user has no way to know the fix (WCAG 3.3.1/3.3.3). | `!fromId` and `NOT_DEBTOR` → `t('payment.error.fromRequired')` (**new rev 8**: "Choose who the payment is from"). `SELF_PAYMENT` keeps `payment.error.selfPayment`. |
| P3 | S3 | Bill detail summary (`BillDetailScreen.tsx` ~l.110). Settlements by-bill caption | `${t('bill.payer.title')} ${name}` shows "Who paid? Budi" / "Siapa yang membayar? Budi". `bill.payer.title` is the question on the people step. | `t('bill.paidBy', {name})` (**new rev 8**: "Paid by {name}" / "Dibayar oleh {name}"). By-bill caption: `` `${f.date(b.occurredOn)} · ${t('bill.paidBy', {name: name(b.payerPersonId)})}` ``. |
| P4 | S3 | Record payment header | Close is a full-width text `Button` in the content (`record-payment-close`). Since F8, `ScreenFrame` has a `close` prop for exactly this case. | `<ScreenFrame … close={{testID: 'record-payment-close', onPress: () => nav.goBack()}}>` and delete the in-content Button. The testID stays the same. |
| P5 | S3 | Record payment disclaimer | Plain `AppText`. The spec asks for an InfoBanner (info). The wording passes ST-SET-01 AC3, but the line looks like body text and is easy to skip past. | Add `tone?: 'warning' \| 'info'` (default `warning`) to `InfoBanner`. The `info` tone = background `withAlpha(colors.primary, badgeTintAlpha)`, icon `info` in `primary`, text `onSurface` (COMPONENTS #6). Use `<InfoBanner testID="record-payment-disclaimer" tone="info" text={t('payment.disclaimer')} />`. |
| P6 | S3 | Bill detail payment history row | TalkBack reads the type Text, then the "from → to · date" Text, then the MoneyText label, which repeats both. The label also contains "→", which TalkBack reads as "right arrow" or skips. | Build the spoken from/to with `t('a11y.payment.fromTo', {from, to})` (**new rev 8**). Put `importantForAccessibility="no"` on the type Text and the from/date Text, so the MoneyText label is the one stop. The visible "→" can stay. Spec updated (bill-detail §A11y). |
| P7 | S3 | Bill detail people rows: the `line()` helper | Each line has a visible label ("Share") and a MoneyText labelled "Budi, Share IDR …", so TalkBack says "Share" twice. | Add `importantForAccessibility="no"` to the label `AppText` in `line()`. |
| P8 | S3 | Bill detail delete failure (`bill-detail-state-save-failed`) | The text is `state.saveFailed.body` ("Your entries are still here…"), which has no referent on this screen. It is red text only, with no icon. | `<View testID="bill-detail-state-save-failed" accessibilityLiveRegion="polite" style={row}><Icon name="error" size={16} color={colors.error} /><AppText color="error">{t('bill.delete.failed')}</AppText></View>` (**new rev 8**). Spec state added. |
| P9 | S4 | New testIDs not in the spec | `record-payment-state-loading-bill`, `-state-error` (+ `-retry`), `-retry-save`, `-field-from-row-<i>`, `record-payment-to`, `-field-currency` | **Accepted.** The names follow README §2.1. Spec updated (record-payment Test hooks). |

**Checked and passing:** status chips (`StatusChip`: text + icon in every state; overpaid shows the excess amount) · overpay ConfirmDialog `dialog-payment-overpay` with formatted amounts and never a negative debt · correct mode (original amount prefilled, `payment.correct.toZero` hint, From/To read-only, `record-payment-amount-original`) · locked currency (code in the label, `payment.field.currency.fixed` as preview and a11y label) · the validation summary is announced (`txn.error.summary`) · values are kept after a failed save · progress always has the written percent next to the bar · Settlements: one card per currency, base first, `call_received` / `call_made` icons plus label text (direction is never color only), the paid section collapses, empty-state CTA, `settle.noSuggestions` caption · ≥48 dp rows (`layout.minTouchTarget`).

**Not in this review (known, not refiled):** the date is a typed field, not a picker. That matches the transaction form. 200% stacking of the by-bill person row (name + chip + amount in one row), which the spec already requires (settlements §A11y). QA will see it on device.

---

## 2. HO-0209 · MO-015: testIDs and keys

**Verdict: approve with three changes.** Every requested testID is added to the spec, with one rename.

| Ask | Decision |
|---|---|
| `receipt-source-state-draft`, `-draft-continue`, `-draft-discard` | **Approved**, added to receipt-source Test hooks. **Change required (S2):** "Discard draft" deletes the draft at once (`FlowScreens.tsx` ~l.183, `editor.discard()` with no confirm). The spec (`state.draft.discard` context) requires a dialog, and this loses user input. Fix: `ConfirmDialog name="discard-draft" destructive title={t('dialog.discardDraft.title')} body={t('dialog.discardDraft.body')} confirmLabel={t('state.draft.discard')} cancelLabel={t('common.cancel')}`, and run `editor.discard()` only on confirm. The keys are **new in rev 8**. I did not reuse `dialog.discard.*` because "Your changes on this screen will be lost" is wrong for a draft that spans several steps. |
| `component-sheet-type-*` | **Approved, with a rename (S3):** `component-sheet-type-otherFee` breaks README §2.1 A3 (kebab case). Use `component-sheet-type-other-fee` (map `otherFee` → `other-fee` in the testID only). No test uses it yet (grep: only `-discount` and `-service` in `bill.test.tsx`). |
| `item-sheet`, `item-sheet-cancel` | **Approved**, added to bill-items. |
| `allocation-sheet`, `-cancel`, `-method-*`, `-assign-rest-<j>` | **Approved**, added to bill-split (`<j>` = bill position − 1). |
| `bill-items-item-row-<i>-delete`, `bill-items-component-row-<i>-delete` | **Approved.** Item `-delete` was already in the spec; component `-delete` is added. |
| `bill-split-component-row-<i>-basis-*` / `-person-<j>` | **Approved**, added: `-basis-<proportional\|equal\|one-person>`, `-person-<j>`. |
| `bill-detail-state-save-failed`, `bill-detail-retry` | **Approved.** `-state-save-failed` = delete failed (see P8). `bill-detail-retry` = the ErrorState retry for a failed load. Those two states are never on screen together, so one hook is enough. |
| Key `bill.item.error.nameRequired` | **Added (rev 8)**: "Enter an item name" / "Masukkan nama item". Replace the reuse of `bill.people.error.nameRequired` in `BillItemsScreen.tsx` ~l.115. |
| Weight error 0–100 | **Added `bill.split.error.shares` (rev 8)**: "Enter a whole number from 0 to {max}". Today `BillSplitScreen.tsx` ~l.123 shows `bill.item.error.qty` ("from **1** to 100"), but 0 is accepted. That is wrong (S3). Use `t('bill.split.error.shares', {max: MAX_SHARE_WEIGHT})`. |
| Percent out of range | **Approved: reuse `bill.component.percentHint`** ("Up to 2 decimals, 0 to 100"). It is the same B5 rule. Context updated, no new string. |
| Component basis label "one person" | **Approved: reuse `bill.adjust.onePerson`** ("One person…"). The ellipsis is right because the person choices follow. Context updated. |
| "Dibagi ke Budi, Sari": comma or `formatList`? | **`formatList`, change required (S3).** MICROCOPY §0 says names are never joined with commas. `BillSplitScreen.tsx` ~l.238: `s.people.map(name).join(', ')` → `list(s.people.map(name))` (`useI18n().list`). Result: "Dibagi ke Budi dan Sari" / "Shared by Me, Ana, and Budi". Spec updated (bill-split §4). |

---

## 3. HO-0221 · UX-005 re-review (F1–F16)

**Verdict: pass.** F1–F14 and F16 are fixed in code. F15 is still open (S3, not blocking, as before). There is one small new change, in sign-off 3. Not re-measured on a device (no emulator, no screenshots), so the 200% layouts are judged from the styles, and QA's large-text run is the device evidence.

| # | Status | Evidence (code) |
|---|---|---|
| F1 | **Fixed** | `ScreenFrame`: title `numberOfLines={2}`, `ellipsizeMode="tail"`, `textBreakStrategy="simple"`, hyphenation off, `accessibilityLabel={title}`, `flex 1 / minWidth 0`. Chip slot `flexShrink: 0`. Icon-only chip at `useLargeText()` (≥1.3) in a 48 dp Pressable. Root screens use `app.shortName` (Home, onboarding, 3 launch screens). |
| F2 | **Fixed** | `RootNavigator`: `nav.tab.*` labels, `tabBarShowLabel: !large`, `tabBarAccessibilityLabel` = the label. |
| F3 | **Fixed** | `TabIcon`: a 56×32 pill, `radius.full`, `primary` at `badgeTintAlpha` when focused. |
| F4 | **Fixed** | `ListRow`: at large text the trailing value renders inside the text column. |
| F5 | **Fixed** | `ConfirmDialog`: title/body in a `ScrollView` (`flexShrink: 1`), buttons outside it, card `maxHeight: '90%'`. |
| F6 | **Fixed** | `PrefRows`: all 4 rows are pressable (open `PrefPicker`) and show their current value (trailing or subtitle). The chevron now always opens something. |
| F7 | **Fixed** | `CurrencyRow`: code (`numeralSm`) · CLDR name · symbol, label `a11y.currency.option`, minHeight 56, `currency-picker-suggested-row-<i>` (device region, base, current). See sign-off 4. |
| F8 | **Fixed** | Picker uses `ScreenFrame close` (start IconButton, label `common.close`). The same pattern is now required for record payment (P4). |
| F9 | **Fixed** | `InfoBanner` = tertiary 15% tint, `onSurface` text, `tertiary` icon. |
| F10 | **Fixed** | `destructiveOutline` variant (transparent, `error` border and label), used for `db-key-missing-reset`. |
| F11 | **Fixed** | `app/launch.ts`: the stage is kept per process and cleared only at process start and by Reset. |
| F12 | **Fixed** | `elevation` tokens carry `boxShadowLight` = the TOKENS §4.1 light values. `shadow()` picks them by scheme. |
| F13 | **Fixed** | Error row has a 16 dp `error` icon. Announce, then `setAccessibilityFocus` on the row after 1 s, and the timer is cleared on unmount (`fc9e242`). |
| F14 | **Fixed** | Visible label above the field (hidden from TalkBack, because the field carries the same label). A caption under the disabled button. See sign-off 2. |
| F15 | Open (S3) | Home quick actions are still `ListRow`s, not QuickActionTile #10. Not blocking. It stays on MO-014's polish list. |
| F16 | Fixed (spec) | — |

### Sign-offs

| # | Question | Decision |
|---|---|---|
| 1 | `noStore` banner **inside** the sticky bar, above the Update button (the spec said "above the sticky bar") | **Approved.** It stays next to the action that failed and cannot scroll out of view. The bar grows at 200%, and the content above still scrolls (`ScreenFrame` footer is outside the ScrollView). Spec updated (onboarding §6). |
| 2 | F14 caption reuses `dataDelete.step2.title` | **Approved.** The instruction ("Type DELETE to confirm") *is* the reason the button is disabled, so a new string would only reword it. Context updated in MICROCOPY and settings spec. |
| 3 | Local-only chip almost touches the edge at 360 dp / 1.0 | **Change required (S4).** The app bar has `paddingHorizontal: space.sm` (8), so the text chip's visible edge is 8 dp from the screen edge, against a 16 dp screen margin. Fix in `ScreenFrame`: `noShrink: {flexShrink: 0, marginEnd: space.sm}`. The icon-only variant needs nothing (its 32 dp tile is centered in 48 dp, so it already sits 16 dp in). The title loses 8 dp, and "Split Bill" and every root title still fit. Spec: COMPONENTS §L1. |
| 4 | CLDR currency names (en title case, id falls back to the code) | **Approved: en title case as CLDR ships it** ("Indonesian Rupiah"). Do not re-case it: it matches the system and Play, and the MICROCOPY example is only illustrative. **Fallback: change required (S4).** Only 1 of 155 codes lacks an id name (`VED`), and today it shows "VED" and is spoken "V-E-D, V-E-D". In `gen-currency-names.js`, write a name only when `names.of(c)` returns one (`const n = names.of(c); if (n) out[lang][c] = n;`), so `nameOf` falls back to the **en** name. Shared symbols (`$` for 29 codes, `kr`, `£`, `Rs`, `¥`) are fine because the code is always shown first. Spec updated (currency-picker §4). Licensing is with DevOps-Sec (HO-0222). |

---

## 4. HO-0226 · UX-007 S4: repeated TalkBack label on bill share rows

**Verdict: change required (S4, one line).** Cause: `expense/common.tsx` `ActivityTile` uses `t('txn.type.billShare')` as the **title** when the bill has no merchant, and always as the **subtitle**. A bill without a merchant shows "Your share of a bill" twice on screen and is read twice (QA: "Your share of a bill, Your share of a bill, Nov 24, 2026, Spent IDR 15,000"). Home and Transactions share this tile, so one fix covers both. Period overview is not affected.

Fix: `const sub = row.type === 'txn' ? row.txn.note : row.share.merchant ? t('txn.type.billShare') : null;`

A bill with a merchant keeps "Merchant / Your share of a bill". A bill without one shows only "Your share of a bill". Spec updated (transactions §4).

---

## 5. Spec changes in this pass

- `DESIGN/specs/MICROCOPY.md`: rev 8 (8 keys added; 4 context-only rows; status block).
- `DESIGN/specs/HUM-006-id-review.md`: §8 batch 3 (8 id strings for the owner).
- `DESIGN/specs/screens/record-payment.md`, `settlements.md`, `bill-detail.md`, `bill-items.md`, `bill-split.md`, `receipt-source.md`, `transactions.md`, `onboarding.md` §6, `settings.md`, `currency-picker.md`.
- `DESIGN/specs/COMPONENTS.md` §L1: end margin of the chip.
