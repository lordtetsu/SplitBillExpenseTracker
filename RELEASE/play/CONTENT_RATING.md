# Content rating (IARC questionnaire) — v1.0 (REL-003 draft)

**Owner:** lt-release-manager · **Date:** 2026-11-20 · **Status:** DRAFT. The answers are fixed by the v1.0 scope. The exact question wording and category labels can only be seen inside Play Console and are to be confirmed there at submission (HUM-002 must be verified first).

## Sources (checked 2026-11-20)
- R1: Play Console Help "Content ratings", support.google.com/googleplay/android-developer/answer/9898843. You "must complete the content rating questionnaire for each new app" and resubmit when content changes. "Misrepresentation of your app's content may result in removal or suspension."
- R2: Play Console Help, rating questionnaire steps, answer/9859655. The path is **Policy → App content** (label may differ) → Content rating → **Start** → enter an email address ("used for correspondence with International Age Rating Coalition (IARC)") → select a category → questionnaire → **Save draft** / **Summary** → **Submit**.
- E2: `DOCS/TEAM/product/RELEASE_PLAN.md` §2 (v1.0 scope) and §6. Supporting evidence: `DESIGN/specs/MICROCOPY.md` (all user-facing text) and the mockups in `DESIGN/`.

## Answers

| Step / topic | Answer | Evidence |
|---|---|---|
| Email for IARC | The developer mailbox (public developer email, TRACKS.md §1) | R2 |
| Category | **Utility, Productivity, Communication, or Other** *(label to verify in Console; pick the non-game, non-social, non-news category)* | Personal finance tracker (E2) |
| Violence (any kind, including cartoon) | No | E2; MICROCOPY has no such content |
| Fear / horror | No | E2 |
| Sexuality, nudity | No | E2 |
| Language (profanity, crude humour) | No | MICROCOPY |
| Controlled substances (drugs, alcohol, tobacco) | No. The app has no such content. A user may type "beer" as an expense item, but the app neither depicts nor promotes it | E2 |
| Gambling (simulated or real money) | No. The app records spending and IOUs locally and does not move money | E2; TRACKS.md §1 R1 |
| Users can interact or exchange content **within the app** | **No.** v1.0 has no accounts, friends, chat or sync. CSV/JSON export and "share" hand a file to another app through the Android share sheet. That is not in-app communication between users | E2 (social features are in v1.3/v1.4) |
| Shares the user's current location with other users | No (no location permission) | PERMISSIONS.md |
| Purchase of digital goods | No (free, no in-app purchases) | TRACKS.md §1 |
| Web browser or search engine / unrestricted internet | No. The privacy-policy link opens the system browser | MICROCOPY `privacy.policy.link` |
| Contains ads (separate App content item, not IARC) | No | RELEASE_PLAN §6 |

**Expected result:** the lowest rating in every territory (e.g. ESRB Everyone, PEGI 3, IARC 3+). The content rating is separate from the **target audience**, which is 13+ (TARGET_AUDIENCE.md, REL-003). A low content rating does not mean the app targets children.

**Re-submit triggers (R1):** v1.3/v1.4 social features (friends, assignments, sharing between users) change the "users can interact" answer. Any ads or in-app purchases also require a new questionnaire.
