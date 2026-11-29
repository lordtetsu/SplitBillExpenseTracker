# Screen: Home (Dashboard)

Stories: ST-ONB-01 AC3, ST-EXP-01 AC1, ST-EXP-04 (entry) · Mockup: `dashboard_*` · Flow: [EXP](../flows/EXP.md)

## Layout (reading order)
1. **AppBar** (#1 root): `app.shortName` (COMPONENTS §L1; was `app.name`); end: `privacy.localOnly.chip` (StatusBadge #4 local-only, tappable, opens R8 sheet). No ProfileButton in v1.0 (no account).
2. **DraftBanner** (#34), only when a bill draft exists: `state.draft.restored`, actions `state.draft.continue` / `state.draft.discard`.
3. **BalanceHeroCard** (#7) for the **base currency**: label `home.net` + period chip `home.period.thisMonth`; value `numeralLg` with sign; below, two StatTiles (#8) `home.income` / `home.expense`. Tap → Report. If other currencies exist in the period: text button `home.otherCurrencies` (→ Report, scrolled to those sections). Never add them in.
4. **Split summary row**: two StatTiles `home.owedToYou` / `home.youOwe` (base currency; other currencies via Settlements). Tap → Settlements. Hidden when no bills.
5. **Quick actions** (#10, 3 tiles in a row; 1 column at ≥150% font): `home.quick.scan` (highlighted) + `.sub`, `home.quick.splitManual` + `.sub`, `home.quick.add` + `.sub`.
6. **SectionHeader** `home.recent` with link `home.seeAll` → Transactions.
7. **TransactionTile** list (#12), last 5: expenses, income, bills (merchant, people count, status chip, total, "your share" line). Non-base amounts carry `status.conversionPending`.
8. Link `home.reports`.

## Mockup deltas (must change)
- Remove: "Synced" badge, "Local Only • 100% On-Device", guest banner "Seluruh data terenkripsi lokal via SQLCipher…", "Real-Time Ledger", "SQLite Stored", "Zero sync latency" footer, FX snapshot row "Snapshot Kurs Harian" (no FX in v1.0), ProfileButton.
- "Piutang (Diterima) / Utang (Dibayar)" become `home.owedToYou` / `home.youOwe` (outstanding, not received/paid).
- Foreign rows show their own currency amount, not an IDR conversion.

## States
| State | Design |
|---|---|
| Loading | Skeleton hero + 3 tile rows after 300 ms. |
| Empty (first use) | Hero shows 0 values in base currency; Recent replaced by EmptyState `home.empty.title` / `home.empty.body` with the quick actions still above it (they are the CTA). |
| Error | Hero and list each replaced by ErrorState with `common.retry`; quick actions stay usable. |
| Draft preserved | DraftBanner (item 2). |
| Offline | Nothing shown. |
| Success | After returning from a save, the new row is at the top of Recent (no refresh). |

## A11y, money
- Hero read as one element: "{home.net}, {amount}" with direction word (`a11y.money.income`/`expense` pattern for tiles).
- TransactionTile = one focus stop: title, amount with direction, status, date.
- 200%: hero amount gets its own line; quick actions stack vertically.
- RTL: avatar stacks and chevrons mirror; amounts stay LTR internally.

## Test hooks
**Test hooks** ([README §2.1](../flows/README.md#21-test-hooks-testid-convention-ux-010--qa-f-1)): **root** `home-screen`, `appbar-local-only-chip`. **state** `home-state-loading`, `home-state-empty`, `home-state-error`, `home-state-draft` (+ `home-draft-continue`, `home-draft-discard`). **action** `home-quick-scan`, `home-quick-split-manual`, `home-quick-add`, `home-see-all`, `home-reports`, `home-other-currencies`, `home-hero` (→ Report), `home-split-summary` (→ Settlements). **list** `home-recent-row-<i>` (+ `-amount`, `-status`). **amount** `home-amount-net`, `home-amount-income`, `home-amount-expense`, `home-amount-owed-to-you`, `home-amount-you-owe`. **field** none.
