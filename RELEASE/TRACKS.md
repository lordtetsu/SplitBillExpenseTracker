# Play Account and Track Plan — REL-001 / HO-0017

**Owner:** lt-release-manager · **Date:** 2026-11-20 (rev 3: HUM-010 uses a repository secret, HO-0079) · **Rev 4 2026-11-29:** HUM-010 key goes to the Environment `play-release` (public repo, DEC-T-157); HUM-002 Done · **Status:** Decided. **HUM-002 (owner, 2026-11-29): Done** — personal account "LordTetsu" active with no verification banner; app `com.lord.expenseTracker` in Draft, named "Expense Tracker" (rename: `play/LISTING.md` §1, HUM-027); no AAB uploaded. S4 re-checked 2026-11-29 (answer/14151465): still ≥12 testers opted in continuously for 14 consecutive days, accounts created after 13 Nov 2023; production-access review "usually takes seven days or less, but can occasionally take longer".
**Account type:** the owner decided on HUM-001 on 2026-11-20 to use a **PERSONAL** account, because lordtetsu is not a legally registered company yet. The organization path is kept only as a future migration (§7).

## 0. Sources (official pages, all checked 2026-11-20)

| # | Page | What we rely on |
|---|---|---|
| S1 | Play Console Help "Get started with Play Console", support.google.com/googleplay/android-developer/answer/6112435 | Registration and its requirements:<br>• One-time **US$25** fee. Accepted cards: Mastercard, Visa, Amex, Discover (US only), Visa Electron. **No prepaid cards.**<br>• You must be **18+** and accept the Developer Distribution Agreement.<br>• Identity verification "may require a valid government ID and a credit card in your legal name".<br>• The fee is **not refunded** if the information is judged invalid.<br>• Personal accounts must also meet the testing requirements and **verify access to an Android device through the Play Console mobile app**. |
| S2 | "Required information to create a Play Console developer account", answer/13628312 | **Personal accounts need:** developer name, legal name and address (from the Google payments profile), contact email and phone, developer email, and trader status where required (EEA/UK).<br>**Public on Play:** "Google displays your legal name, your country (based on your legal address), and your developer email address." "**If you monetize on Google Play, Google displays your full address.**" A phone is needed "only if you have a trader status". In some regions more details "may appear on Google Play, such as your phone number or full address".<br>**Developer name** "can be different from your legal name" and can be changed at any time.<br>**Verification:** contact email, contact phone and developer email are each verified by one-time password. |
| S3 | "Verify your developer identity information", answer/10841920 | Personal accounts take their legal name and address from the payments profile. If the profile isn't verified, they must provide an "**Official government identity document**". "All submitted documents must exactly match the information in your payment profile." Device verification in the Play Console mobile app is required before you can make an app available. |
| S4 | "App testing requirements for new personal developer accounts", answer/14151465 | **Who it applies to:** personal accounts created after 13 Nov 2023.<br>**Requirement:** "a minimum of **12 testers** who have been opted in **continuously for at least 14 days**"; "the 14 days must be **consecutive**". A tester who opts out and back in must complete 14 new consecutive days.<br>**After the test:** Dashboard → **Apply for production**. The form has three sections: the closed test (how easy recruiting was, whether testers used all features, whether usage matched production, a feedback summary and how it was collected); the app (audience, value, first-year install estimate); and readiness (changes made from the feedback, and how readiness was decided).<br>**Review:** it "usually takes seven days or less". If more testing is needed, you "may need to continue running your closed test". |
| S5 | "Set up an open, closed, or internal test", answer/9845334 | **Who can join:** testers need a Google Account. They can be added by email list (≤2,000 per list) or by **Google Group (no size limit)**. With a Google Group, testers must join the group before opting in.<br>**Opt-in link:** it is visible only once the release status is "Published", and each tester must opt in through it.<br>**Feedback:** we set a feedback URL or email, which is shown on the opt-in page. Testers can also send private feedback through Play; they cannot post public reviews. |
| S6 | "Transfer apps to a different developer account", answer/6230247 | Covered in §7. |
| S7 | Impersonation policy, answer/9888374 | Do not impersonate "another developer, company, entity" or imply an affiliation that doesn't exist. "Accurately represent your identity as a developer." The page has no rule against using an unregistered brand of your own. |
| S8 | User Data policy, answer/10144311 | The privacy policy must contain "Developer information and a privacy point of contact". "The entity (for example, developer, company) named in the app's Google Play store listing must appear in the privacy policy." It must be on a public, non-geofenced URL, not a PDF, and non-editable. |
| S9 | Choose a developer account type, answer/13634885 · Financial features declaration, answer/13849271 · Financial Services policy, answer/9876821 | **Account type:** an organization account is required for "banking, loans, stock trading, investment funds … cryptocurrency" apps.<br>**Declaration:** every app completes the Financial features declaration, which includes the option "My app doesn't provide any financial features".<br>**Policy wording:** the Financial Services policy defines the category as "related to the management or investment of money". This wording is broader than the account-type list (risk R1). |

## 1. What the personal account means for lordtetsu

- **Public identity (S2).** Play publicly shows the owner's **legal name**, **country** and the **developer email**, next to the developer name "LordTetsu" (DEC-T-076, IDENTITY.md §2).
  - v1.0 is **free with no in-app purchases or ads**, so the **full address is not shown**. Monetizing later, through a paid app or in-app purchases, would publish the full home address. That is a reason to incorporate (§7) before monetizing.
  - The phone is not shown unless the owner has trader status (EEA/UK rule; it does not apply to an Indonesian individual who is not a trader).
  - Use a **dedicated developer mailbox**, not the owner's personal address, because it is public.
- **Developer name "LordTetsu" is allowed (S2, S7).**
  - S2 says it can differ from the legal name.
  - S7 forbids only impersonation or a false affiliation. "LordTetsu" is the owner's own brand and implies no other company.
  - Restriction we apply: never call it "LordTetsu Inc./PT/Ltd" or say "company" in the listing, the privacy policy or the app until it is incorporated. That would misrepresent the developer identity. Use "LordTetsu" alone, spelled exactly as on the Play profile.
- **The closed-test rule applies (S4):** at least 12 testers, opted in continuously for 14 consecutive days, then Apply for production (≤7 days usual).
- **Device verification (S1, S3):** before the first release, the owner must verify an Android phone in the Play Console app.
- **R1 (financial policy wording, S9).**
  - v1.0 only records spending and IOUs locally. It moves, lends and holds no money, so we declare "My app doesn't provide any financial features" (truthful).
  - The account-type list that requires an organization (banking, loans, trading, funds, crypto) does not cover v1.0.
  - Re-check at REL-003 and before any train adds payments or settlement. Such a feature could force an organization account, which means incorporating first.

## 2. HUM-002 — Register the personal account (owner, exact steps)

**Prepare before you start (about 15 minutes):**
- A **new Google Account** used only for lordtetsu Play (for example a new Gmail). Not your daily personal account. It holds the app for life.
- A **developer mailbox** (it can be the same new Gmail). It will be **public**.
- Your mobile number for one-time codes. It is not public.
- A credit or debit card **in your legal name**. Not prepaid.
- Your KTP or passport. The name and address must match the payments profile exactly.
- An Android phone that you will keep.

**Steps:**
1. Sign in to the new Google Account and open **play.google.com/console/signup**.
2. Choose **Personal** ("for yourself").
3. **Payments profile:** create an *individual* profile. Enter your legal name and address exactly as on your KTP or passport (S3: documents must match exactly).
4. **Developer name: `LordTetsu`** (exact spelling; the privacy policy and `settings.developer` use it).
5. Fill in the contact email and phone (private), and the developer email (public) = the developer mailbox. Enter each one-time code.
6. Answer the questions about experience and intended apps truthfully: one free finance-tracking app, no ads, no in-app purchases.
7. Accept the Developer Distribution Agreement. Pay **US$25**.
8. **Identity verification:** upload the government ID when asked and wait for the approval email. This usually takes days; allow up to about 2 weeks *(duration not stated on the cited pages)*.
9. Install **Google Play Console** from Play on your Android phone, sign in with the same account, and complete **device verification** (S1).
10. **Create app**. Do this only when you are ready; the package name is locked at this click (IDENTITY.md §1.1).
    - App name: "Split Bill & Expense Tracker"
    - **Package name: `com.lord.expenseTracker`**. Copy and paste it from IDENTITY.md. Capital **T**, everything else lowercase. Check it twice, because it is permanent and can never be reused (answer/9859152, checked 2026-11-20).
    - Default language: English (United States)
    - App, **Free**
    - Contact email: the developer mailbox
    - Accept the declarations, including the Play App Signing Terms of Service

    **Upload nothing** until Mobile's rename MO-006 is merged and Release has confirmed that the AAB's package is `com.lord.expenseTracker` (IDENTITY.md §1).
11. Report back to lt-release-manager: account approved (yes/no), app created (send a screenshot of the dashboard header that shows the package name), and the developer email used. Do **not** send passwords, IDs or card data.

Then do HUM-009 (upload key, SIGNING.md §2), HUM-010 (CI service account, §6) and HUM-011 (privacy site).

## 3. HUM-007 — Recruit ≥12 closed testers for 14 days (owner, exact steps)

**Live now (HUM-014 done, 2026-11-23):**
- Google Group: **`split-bill-tester@googlegroups.com`** ("Split Bill Testers"), join page https://groups.google.com/g/split-bill-tester. Only the owner can post. This group is the tester list for the closed track (T2): in Play Console → Closed testing → Testers, add the **group email**, not individual emails (S5).
- Feedback Form: https://docs.google.com/forms/d/e/1FAIpQLSfm-W6rmSw7AA5cwHk36E67by-trXolkKuuVkTDK3NDHB6Txw/viewform. Set it as the track's **feedback URL** so it shows on the opt-in page (S5).
- Ready-to-send messages (id/en, per stage) and the owner checklist: [SUPPORT/closed-test/RECRUITMENT_KIT.md](../SUPPORT/closed-test/RECRUITMENT_KIT.md). Day-by-day plan: [SUPPORT/CLOSED_TEST_PLAYBOOK.md](../SUPPORT/CLOSED_TEST_PLAYBOOK.md) §3. Use the kit's wording; the steps below are the rules it follows.

**Target: 20 testers.** That leaves a buffer for people who opt out, lose their phone or never open the app. Each person needs an Android phone and a Google Account. The phone must be able to install the app (Android 7.0+ / API 24+).

**Free recruiting channels, best first** (our judgment):
1. **Real target users:** friends, family and colleagues who actually split bills, such as flatmates, travel groups and lunch groups. Ask in your WhatsApp or Telegram groups. They produce the engagement S4's production form asks about.
2. Your own social accounts (Instagram, X, LinkedIn): one post with the Google Group link.
3. Local communities: campus groups, Android or developer community groups in Indonesia.
4. *Last resort:* reciprocal "12 testers" swap communities. They are free, but testers there rarely use the app, and S4 asks whether testers used all features. Never pay a tester service.

**Steps:**
1. ~~Create the Google Group~~ **Done** (`split-bill-tester@googlegroups.com`, HUM-014). Keep the member list private.
2. ~~Prepare the message~~ **Done**: use RECRUITMENT_KIT.md §1 (invite now) and its later stages (opt-in link, reminders).
3. Send the group link now, so people can join early. The **opt-in link** only works after the first closed release is published (S5). lt-release-manager gives it to you when it is live.
4. Day 0 of the closed test: send the opt-in link. Within 48 hours, check in Play Console (Closed testing → Testers) that **at least 12 have opted in**. Chase anyone who hasn't.
5. Days 1–14: ask testers twice to try specific flows: add an expense, split a bill, scan a receipt, export. Collect feedback through the live Google Form above, and forward it to lt-release-manager and lt-qa-engineer for the S4 summary. Remind everyone **not to leave the test**.
6. Day 15 or later, with ≥12 opted in continuously for 14 days: lt-release-manager drafts the answers, and the owner submits **Apply for production** (S4).

## 4. Track plan

Pipeline (OPS-004): tag `vX.Y.Z-rc.N` → CI signed AAB → **internal** → promote.

*(verify at use)* The **first** AAB is uploaded **manually** by the owner in Play Console, using the CI artifact. It must carry `com.lord.expenseTracker` (the name is already registered at Create app, IDENTITY.md §1.1) and it enrolls Play App Signing. After that, CI uploads through the API.

| Step | Track | Entry | Exit |
|---|---|---|---|
| T1 | Internal (owner + team devices) | First rc tag after the MO rename and signing are merged (G1) | Install from Play and smoke test pass (QA) |
| T2 | **Closed "alpha"** (Google Group from HUM-007) | **First G2 build** (offline vertical slice). Don't wait for G5 | ≥12 testers opted in for ≥14 consecutive days, ≥2 updated builds shipped, feedback log (REL-005) |
| T3 | Apply for production | T2 exit + G5 RC promoted to closed | Approval email (≤7 days usual, S4) |
| T4 | Production, staged | T3 approved + G6 checklist + owner approval (HUM-008) | 100% rollout |

**Staged rollout (T4):** 10% → 25% → 50% → 100%, with at least 48 hours per step — **for updates only**. Checked 2026-11-29 (answer/6346149): staged rollouts "can only be used for app updates, not when publishing an app for the first time". v1.0.0 therefore goes to 100% of its launch countries; exposure is limited by the closed test, the same-AAB rule and the country list (ROLLBACK.md §1).

**Halt** (see ROLLBACK.md) if any of these happen:
- user-perceived crash rate goes above 0.5%
- ANR rate goes above 0.3%
- any report of data loss or a wrong balance

~~Staged rollout is available on the first production release.~~ Verified false 2026-11-29 (see above).

## 5. Timeline from the first closed-test AAB to production

This is a realistic schedule; the S4 review times are typical, not guaranteed.

| Day | Event |
|---|---|
| D0 | Closed-test AAB ready (G2 build) and uploaded to closed testing |
| D0–D3 | Review of the first closed release *(verify at use; new apps can take a few days)*. Once it is published, the opt-in link goes live |
| D3–D5 | ≥12 testers opted in. **The 14-day clock starts when the 12th continuous tester opts in** |
| D5–D19 | Closed test runs. Ship ≥1–2 updated builds. F3/F5 work continues in parallel |
| ~D19 | Apply for production (needs the G5 RC in closed testing) |
| ~D19–D26 | Production-access review (≤7 days usual) |
| ~D26–D30 | Production release reviewed and published (100% of launch countries; first release cannot be staged) |
| later | First update: staged 10% → 100% |

**About 4 weeks** from a ready AAB to the first public production install, and about 5 weeks to 100%.

If T2 starts at G2, most of these weeks overlap F3/F5, and the cost after G5 is mainly D19→D30 (~1.5 weeks). If T2 starts only at G5, everything above is added after G5.

Earliest calendar date for the account itself: registration plus ID verification is ~1–2 weeks from today (2026-11-20), so the account should be ready by early December 2026, well before the G2 build.

## 6. HUM-010 — CI service account in project `expense-tracker-a4d87` (owner)

**Rev 4 (2026-11-29, DEC-T-157):** the repo is public, so the key is an **environment secret of `play-release`** (step 8). **Rev 3 (HO-0079, DEC-T-071).** Rev 2 (2026-11-20, HO-0065) replaced the rev 1 plan to create a new project `lordtetsu-play-ci`; rev 3 stores the key as a repository secret (GitHub Free).

**Sources checked 2026-11-20:**
- S10: Google Play Developer API "Getting started", developers.google.com/android-publisher/getting_started. Covers enabling the API, "Create service account", and Play Console "Users & Permissions" → "Invite new users". It also says "You no longer need to link your developer account to a Google Cloud Project."
- S11: Google Cloud IAM "Create and delete service account keys", docs.cloud.google.com/iam/docs/keys-create-delete. Gives the Keys tab → Add key → Create new key → JSON → Create sequence. The `iam.disableServiceAccountKeyCreation` policy is "enforced by default" only for **organizations** created on or after 3 May 2024.
- S12: Play Console Help "Add developer account users and manage permissions", answer/9844686. Lists the app permission "**Release apps to testing tracks**" ("create and roll out releases to testing tracks, but not to production"). Leave "account admin" off.
- S13: docs.github.com "Deployments and environments". On GitHub Free, environment secrets work only in public repos. Re-checked 2026-11-29: the repo is now public, so environment secrets and required reviewers apply; Environment `play-release` (reviewer `lordtetsu`, tags `v*`) is used (SIGNING.md §4 rev 4). DEC-T-071 superseded.

**When to do it:** only after **all three** of these are true.
1. HUM-002 identity verification is approved.
2. The app has been created with package name `com.lord.expenseTracker` (done, DEC-T-057).
3. The first AAB has been uploaded **manually** to Internal testing (SIGNING.md §4 owner step 7).

Steps A–B can be done any time. Do **D before C**: limit the Play permission first, then create the key, so the key never exists with more power than testing tracks (ENVIRONMENTS.md §3.2). A key that is never created cannot leak.

**What it grants:** the service account gets **no Google Cloud IAM role**. Its only power comes from the Play Console permission in step D. It can upload builds to testing tracks for this one app, but it cannot publish to production, see financial data, or manage users.

### A. Enable the API (Google Cloud console)
1. Sign in at console.cloud.google.com with the Google Account that owns `expense-tracker-a4d87`.
2. Open the project picker at the top and select **`expense-tracker-a4d87`**.
3. Go to **APIs & Services → Library**, search for **Google Play Android Developer API**, open it and click **Enable** (S10).
   - No billing account is needed for this API.
   - If the console asks for billing, stop and tell lt-release-manager.

### B. Create the service account
4. Go to **IAM & Admin → Service accounts → Create service account** (S10).
5. Enter:
   - Service account name: `play-uploader`
   - ID: `play-uploader`, so the email becomes `play-uploader@expense-tracker-a4d87.iam.gserviceaccount.com`
   - Description: `CI upload to Play testing tracks (OPS-004)`

   Click **Create and continue**.
6. **Permissions (optional)** step: **add no role**. Click **Continue**, then **Done**. Skip the "Grant users access" step too.

### C. Create the JSON key and store it directly in GitHub (one sitting, about 2 minutes; only after D is done)
Do this on your own computer, in a terminal where `gh` is logged in as `lordtetsu`.

7. Click the `play-uploader` email → **Keys** tab → **Add key → Create new key** → **JSON** → **Create** (S11). The browser downloads a file such as `expense-tracker-a4d87-xxxx.json`.
   - If you see "Service account key creation is disabled", an organization policy is blocking it (S11). Personal Gmail projects normally have no organization. Stop and tell lt-devops-security.
8. Immediately store it as an **environment secret of `play-release`**, straight from the file (never a repository secret):
   ```sh
   gh secret set PLAY_SERVICE_ACCOUNT_JSON --env play-release -R lordtetsu/SplitBillExpenseTracker < ~/Downloads/expense-tracker-a4d87-xxxx.json
   ```
   - The UI alternative is repo **Settings → Environments → play-release → Add environment secret**, name `PLAY_SERVICE_ACCOUNT_JSON`, pasting the file content **only into that field**.
9. Delete the downloaded file and empty the trash: `rm ~/Downloads/expense-tracker-a4d87-*.json`.
   - **Never** paste the key into chat, an issue, a PR, email, a notes app, or any file in a repo.
   - Do not send it to any agent. The agents only need confirmation that the secret exists. `gh secret list --env play-release -R lordtetsu/SplitBillExpenseTracker` shows its name, never its value.
10. Optional extra hardening: write down the key ID shown on the **Keys** tab (it is not secret) so a leaked key can be identified and deleted quickly.

### D. Grant access in Play Console (do this before C; after the first manual internal upload)
11. At play.google.com/console, open the **lordtetsu** developer account → **Users and permissions** → **Invite new users** (S12).
12. Email address: `play-uploader@expense-tracker-a4d87.iam.gserviceaccount.com`. Leave the access expiry empty and **account admin off**.
13. **Account permissions:** leave all of them unticked.
14. **App permissions** → **Add app** → select **Split Bill & Expense Tracker** (`com.lord.expenseTracker`) → tick **only "Release apps to testing tracks"**. Leave these unticked:
    - "Release to production, exclude devices, and use Play App Signing"
    - "Manage testing tracks and edit tester lists"
    - all financial, user-management and policy permissions
15. Click **Invite user**. Service accounts don't need to accept an email invite.
16. Report back to lt-release-manager and lt-devops-security: "HUM-010 done: API enabled, play-uploader created with no IAM roles, Play invite with only Release apps to testing tracks for this app, play-release secret PLAY_SERVICE_ACCOUNT_JSON set". Include no key content.

**Notes:**
- The **first** AAB is uploaded manually by the owner (§4). The API can only upload to an app that already has a first build. *(verify at use)*
- After C and D, and once the first internal release was rolled out by hand: `gh variable set PLAY_INTERNAL_STATUS -R lordtetsu/SplitBillExpenseTracker --body completed`. Until then the variable stays unset, which CI treats as `draft`.
- Promotion to **production** stays a manual owner action in Play Console (HUM-008). CI cannot do it with this permission.
- **Rotation or leak:** delete the key under **Keys**, create a new one (steps 7–9), and update the secret. Removing the user in Play Console cuts its access immediately.

## 7. Future migration to an organization account (when lordtetsu is incorporated)

Source S6, "Transfer apps to a different developer account", answer/6230247, checked 2026-11-20:

**Requirements:**
- Both accounts must be registered, active and policy-compliant.
- The target account needs an active payments profile if the app is paid or has in-app products.

**What moves and what doesn't:**
- Google Play transfers "your apps' users, download statistics, ratings and reviews", the content ratings and the store listing.
- **Earnings, payout and bulk-export reports do not transfer.** Download them first.
- The cited page does not mention the package name. It stays the same app on Play (it is the app's identity), so users keep receiving updates. *(Verify at use.)*
- The cited page doesn't say whether personal → organization transfers are allowed or restricted. Confirm with Play support before starting.

**Fees:**
- The new organization account costs **US$25**.
- The page lists no transfer fee.
- After the transfer, closing the old account can make its fee refundable through support.

**Process:**
1. Incorporate lordtetsu (for example a PT Perorangan or PT).
2. Request the free D-U-N-S number. It can take up to 30 days (answer/13628312).
3. Register the organization account. The organization website can be `https://lordtetsu.github.io` (PRIVACY_HOSTING.md).
4. Download reports from the personal account.
5. Collect both registration transaction IDs (from the "developer registration fee" emails).
6. Handle Play App Signing, the service account and any linked Cloud projects.
7. Submit the transfer request in Play Console.
8. The target account approves it. Support replies within about two business days.
9. Update the privacy-policy entity name (S8) and the developer name, re-link CI (HUM-010), and log the change in DECISION_LOG.

**Trigger:** before adding any monetization (to keep the home address private) or any payments/settlement feature (R1).
