# Flow DAT: Export, share and local data

Stories: ST-DAT-01…03 · Rules: R8 · Screens: [export](../screens/export.md), [bill-detail](../screens/bill-detail.md), [settings](../screens/settings.md)

## 1. Export CSV / JSON (ST-DAT-01)

Entry: Settings → `settings.export`; also `dataDelete.step1.export`.
1. Export screen: format (CSV / JSON), date range (default All time), optional filters (same controls as the Transactions filter, MONEY_RULES B8).
2. Live count `export.preview`; zero → `export.empty`, actions disabled.
3. `export.warning.*` InfoBanner (warning variant) always visible above the actions (HO-0025). Not a checkbox: the user is informed, not asked to accept.
4. `export.save` (system save dialog, suggested file name `splitbill-export-YYYYMMDD.csv|json`) or `export.share` (OS share sheet). No storage permission.
5. Preparing → `export.preparing` progress → success snackbar `export.done`, or `export.cancelled` if the user backed out, or `export.failed` with retry.

`export.timezoneNote` names the zone written into the file. File content rules (decimal strings, currency per row, manifest, CSV-injection prefix) are Mobile/QA (A28), not UI.

## 2. Share a bill summary (ST-DAT-02)

Bill detail → `bill.share.cta` → plain text built from `bill.share.text.*` (format locale + currency code, A29) → OS share sheet. Only this bill. Caption `state.offline.share` under the button. Clipboard is not touched (THREAT_MODEL T9).

## 3. Delete all local data (ST-DAT-03)

Settings → `dataDelete.cta` (destructive row, #30), or DbKeyMissing stage 2 → `state.dbKeyMissing.reset` (ONB §4) →
1. Step 1 dialog `dataDelete.step1.*`: lists what is deleted, says there is no backup and that already-exported files are not affected; actions `dataDelete.step1.export` (goes to Export, then back), `common.cancel`, `dataDelete.step1.next`. **From DbKeyMissing:** body `dataDelete.step1.bodyNoExport` (export is impossible and says so) and no Export action; Cancel returns to DbKeyMissing stage 2.
2. Step 2 full-screen confirm `dataDelete.step2.*`: type the word (`dataDelete.step2.word`, localized) to enable `dataDelete.step2.confirm`.
3. `dataDelete.deleting` (blocking, non-cancellable) → DB, attachments, preferences and the DB key removed (A30) → app restarts at ONB §1 in the device language.
4. Failure → `dataDelete.failed` with `common.retry`; the app must not be left half-deleted on the user's side (Mobile: delete key last, or treat a partial state as DbKeyMissing).

## 4. Storage disclosure (R8, outside onboarding)

`privacy.localOnly.chip` in the app bar and Settings → `settings.storage` open the same sheet (`privacy.localOnly.sheetTitle` + the `onboarding.localOnly.*` body lines + `settings.export` link + `privacy.policy.link`, HO-0075). Settings › About › `settings.mlkit` and the receipt-source footnote open the ML Kit sheet (`privacy.mlkit.note` + `privacy.policy.link`).
