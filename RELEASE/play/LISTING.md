# Store listing — Split Bill (REL-004, HO-0230)

**Owner:** lt-release-manager · **Date:** 2026-11-29 · **Status:** app name decided (§1, owner applies it in Console, HUM-027); short and full descriptions, screenshots and feature graphic wait for PM-004 copy and the QA-005 build.

**Sources checked 2026-11-29:**
- Play Console Help "Create and set up your app", support.google.com/googleplay/android-developer/answer/9859152: App name limit **30 characters** (full- and half-width count the same); edited on **Grow users > Store presence > Store listings**, "App Details"; default language en-US unless changed; one localized name per language. "Repetitive or irrelevant keyword usage in your app name" can lead to suspension.
- Policy "Metadata", answer/9898842: title ≤30; no emojis, emoticons or repeated special characters; no ALL CAPS unless brand; no store performance/ranking, price or promotional text in title, icon or developer name.

## 1. App name (Play title)

The Console app is still named **"Expense Tracker"** (HUM-002 screenshot, 2026-11-29). Tester material (Google Group "Split Bill Testers", recruitment kit), the launcher label and the in-app `app.name` all say **Split Bill**. Testers see the Play title on the opt-in page and the store page, so it must match before the first closed release.

| Locale | App name | Length | Matches |
|---|---|---|---|
| en-US (default) | `Split Bill & Expense Tracker` | 28/30 | `app.name` en (MICROCOPY), IDENTITY.md §2 |
| id (Indonesian) | `Split Bill & Catat Pengeluaran` | 30/30 | `app.name` id (MICROCOPY, owner-approved HUM-006) |

Checks: no emoji, no ALL CAPS, no ranking/price words, no competitor or trademark name, no "bank"/"E2EE"/"#1" (IDENTITY.md §2 notes). "Split Bill" is a generic descriptive term, used once. PM-004 may still propose different copy; any change must stay ≤30 and update `app.name` in MICROCOPY in the same cycle so the launcher/in-app name and the Play title never disagree.

### Owner steps — rename in Play Console (HUM-027, ~3 minutes, no cost, no review while the app is a draft)

1. play.google.com/console → developer account **LordTetsu** → app **Expense Tracker** (`com.lord.expenseTracker`).
2. Left menu **Grow users → Store presence → Store listings** → open the default store listing. Note the **default language** shown there.
3. Under **App details → App name**, delete "Expense Tracker" and paste exactly (copy from this file, do not retype):
   - if the default language is **English (United States) – en-US**: `Split Bill & Expense Tracker`
   - if the default language is **Indonesian – id**: `Split Bill & Catat Pengeluaran`
4. Click **Save**. Ignore warnings about missing description or graphics; those come with REL-004.
5. On the same page, add the other language as a translation (*button label: verify at use*, e.g. "Manage translations → Add your own translations") and set its App name to the other row of the table above. Save.
6. Send Release a screenshot of the Store listings page showing both names. Do not change the package name; it cannot be changed (IDENTITY.md §1).

## 2. Remaining listing fields (REL-004, Todo)

| Field | Limit | en | id | Source |
|---|---|---|---|---|
| Short description | ≤80 | — | — | PM-004 |
| Full description | ≤4000 | — | — | PM-004; claims checked against DATA_SAFETY.md and RELEASE_PLAN §6 |
| Screenshots (phone) | 2–8 | — | — | QA-005 build, synthetic data only |
| Feature graphic | 1024×500 | — | — | UX |
| Category | — | Finance | — | Financial features declaration stays "none" (TRACKS.md §1 R1) |
| Contact email | — | developer mailbox (public) | — | HUM-002 |
| Privacy policy URL | — | https://lordtetsu.github.io/splitbill/privacy/ | /id/ | REL-002 |
