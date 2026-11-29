# Privacy Policy Hosting — REL-002 / HO-0017

**Owner:** lt-release-manager · **Date:** 2026-11-20 (rev 2) · **Status:** Decided. Needs owner action (HUM-011) because it creates a **public** repository.

**Rev 2 (HO-0042, DEC-T-053):** the name `lordtetsu` is the owner's GitHub **user** account, so no organization can use it. The site is a **user site**, `lordtetsu/lordtetsu.github.io`, with the same URL as before. Policy source: `RELEASE/site/privacy/` (REL-006 draft).

**Update 2026-11-29:** the source repo is now public (DEC-T-157). Nothing changes: the live URL https://lordtetsu.github.io/splitbill/privacy/ stays on the user-site repo (option A), because the URL is already declared and moving it would mean a new URL in the app, the listing and the Data safety form. "Private repo" below means the source repo.

Play requires a public, non-PDF, non-geofenced privacy policy URL for every app. The source repo is private, and the docs say: "If the account that owns the repository uses GitHub Free or GitHub Free for organizations, the repository must be public" (docs.github.com, "Creating a GitHub Pages site", checked 2026-11-20). So Pages cannot be served from this repo on a free plan.

## Options (checked 2026-11-20)

| Option | Cost | Fit | Notes |
|---|---|---|---|
| **A. Public user-site repo `lordtetsu/lordtetsu.github.io`** on the owner's existing `lordtetsu` user account, containing only the policy pages | Free | **Recommended** | URL `https://lordtetsu.github.io/splitbill/privacy/`. Limits: 1 GB site, 100 GB/month soft bandwidth; not for commercial SaaS or e-commerce (docs.github.com "GitHub Pages limits"). A static policy page is fine. Can later serve as the **organization website** an org account needs (TRACKS.md §7). Git history gives an auditable policy changelog. The handle `lordtetsu` is the brand, so the URL stays on-brand. The repo is public but holds only the published pages, never source |
| B. Cloudflare Pages, direct upload | Free | Fallback | `<project>.pages.dev`. Free plan: 500 builds/month, 100 projects, 20,000 files (developers.cloudflare.com/pages/platform/limits). Needs a new Cloudflare account; no public repo needed |
| C. Netlify | Free tier | Not chosen | Free-plan terms not re-verified today; adds another vendor for no gain over A |
| D. Google Sites | Free | Not chosen | No version control or diff, so it is hard to prove which policy version was live when |

**Decision (two-way door): A** on the user account. B stays the fallback if Pages becomes unavailable.

## How it works
- **Source of truth:** `RELEASE/site/` in the private repo (REL-002 writes the policy here in en + id).
- **Publish:** copy `RELEASE/site/` into the public repo and push. For v1.0 this is a manual copy by the owner. Later, lt-devops-security may automate it with a fine-grained token scoped to that one public repo. Nothing else from the private repo is ever pushed there.
- **Privacy note to include in the policy:** GitHub Pages may log visitor IP addresses (docs.github.com "What is GitHub Pages"). The policy page states that the hosting provider may log technical access data and that the app itself sends nothing.

## Who the policy names (User Data policy, support.google.com/googleplay/android-developer/answer/10144311, checked 2026-11-20)
- Play requires "Developer information and a privacy point of contact". The entity named in the store listing (developer name **lordtetsu**) "must appear in the privacy policy".
- On the personal account (HUM-001), the legal developer is the owner as an individual. Play already shows the owner's legal name and country publicly (TRACKS.md §1). The policy therefore names:
  - **"LordTetsu"**, as the developer name (DEC-T-076);
  - "an individual developer based in Indonesia", as the party responsible for the app;
  - `tetsulord@gmail.com`, as the privacy contact.
- **Rev 3 (2026-11-20, HO-0086): legal name is not required by Play.** Re-checked answer/10144311 on 2026-11-20. The requirements are "Developer information and a privacy point of contact or a mechanism to submit inquiries" and "The entity (for example, developer, company) named in the app's Google Play store listing must appear in the privacy policy", with the alternative that the app is named in the policy. Nothing requires the developer's legal name. The policy names the developer name, the country, a contact and the app with its package, which meets both readings. The verified legal name is shown by Play on the listing, and the policy points readers there. So the `{{DEVELOPER_LEGAL_NAME}}` placeholder was removed, not filled; no legal name was inserted.
- **Match check (owner, before publish):** the developer name in Play Console (Settings → Developer account → Account details) must read exactly `LordTetsu`, as in the policy. HUM-002 step 4 originally said `lordtetsu`; if the profile still says that, change it to `LordTetsu` (the developer name can be changed at any time, TRACKS.md S2), or tell Release to align the policy instead.
- It never says "company", "PT" or "Inc.", because that would misrepresent who the developer is (Impersonation policy, TRACKS.md S7).
- This is our compliance reading, not legal advice. Because v1.0 collects no data, the controller role is mostly formal. When lordtetsu is incorporated and the app is transferred, the entity is updated.
- Owner input needed for REL-006: the legal name exactly as on the Play payments profile, the country, and the developer mailbox.

## HUM-011 steps (owner, user site)

Source: docs.github.com "Creating a GitHub Pages site", checked 2026-11-20. It says:
- The repo "must be named `<user>.github.io`".
- On GitHub Free "the repository must be public".
- Changes can take "up to 10 minutes" to publish.
- An empty `.nojekyll` file turns off Jekyll processing.

1. Signed in as **`lordtetsu`** on github.com: **+ → New repository**.
   - Owner: `lordtetsu`
   - Repository name: **`lordtetsu.github.io`** (exactly; lowercase)
   - Visibility: **Public**
   - Tick "Add a README file"
   - Click **Create repository**
   - The repo must contain only published pages: no app source, no `.env`, no keys.
2. In the new repo: **Settings → Pages** (sidebar section "Code, planning, and automation").
   - Publishing source: deploy from the branch **`main`**, folder **`/ (root)`**
   - Click **Save**
   - *(Exact source labels: verify at use; the cited page links to a separate article for them.)*
3. Wait for REL-006 to be marked ready. HUM-013 data is filled (rev 3). The draft is **not** to be published until DevOps-Security's review (HO-0073) passes, Release removes the DRAFT banner and sets `{{EFFECTIVE_DATE}}` to the publish date. Then copy the pages so the URL keeps the app's folder:
   ```sh
   git clone https://github.com/lordtetsu/lordtetsu.github.io.git ~/lordtetsu.github.io
   mkdir -p ~/lordtetsu.github.io/splitbill
   cp -R RELEASE/site/privacy ~/lordtetsu.github.io/splitbill/      # run from the private repo root
   touch ~/lordtetsu.github.io/.nojekyll
   cd ~/lordtetsu.github.io && grep -rn --exclude-dir=.git "{{" . && echo "STOP: placeholders left" || (git add -A && git commit -m "Publish Split Bill privacy policy" && git push)
   ```
4. Within about 10 minutes, open these in a private browser window, not logged in:
   - `https://lordtetsu.github.io/splitbill/privacy/` (English)
   - `https://lordtetsu.github.io/splitbill/privacy/id/` (Bahasa Indonesia)

   Report both URLs to lt-release-manager. The English URL goes into Play Console → **App content → Privacy policy** (REL-003) and into the app's `privacy.policy.link` (MO).
5. **Later changes:** edit only `RELEASE/site/privacy/` in the private repo, then repeat step 3. Git history in the public repo is the record of which version was live when. Never edit the live page directly on github.com.
