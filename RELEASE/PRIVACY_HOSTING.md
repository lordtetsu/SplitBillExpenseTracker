# Privacy Policy Hosting — REL-002 / HO-0017

**Owner:** lt-release-manager · **Date:** 2026-11-20 · **Status:** Recommendation. Needs owner action (HUM-011) because it creates a **public** repository.

Play requires a public, non-PDF, non-geofenced privacy policy URL for every app. The source repo is private, and the docs say: "If the account that owns the repository uses GitHub Free or GitHub Free for organizations, the repository must be public" (docs.github.com, "Creating a GitHub Pages site", checked 2026-11-20). So Pages cannot be served from this repo on a free plan.

## Options (checked 2026-11-20)

| Option | Cost | Fit | Notes |
|---|---|---|---|
| **A. Free GitHub organization `lordtetsu` + public repo `lordtetsu.github.io`** containing only the policy pages | Free | **Recommended** | URL `https://lordtetsu.github.io/splitbill/privacy/`. Limits: 1 GB site, 100 GB/month soft bandwidth; not for commercial SaaS or e-commerce (docs.github.com "GitHub Pages limits"). A static policy page is fine. Can later serve as the **organization website** an org account needs (TRACKS.md §7). Git history gives an auditable policy changelog. Keeps the brand and avoids exposing the owner's personal GitHub handle in the URL |
| B. Cloudflare Pages, direct upload | Free | Fallback | `<project>.pages.dev`. Free plan: 500 builds/month, 100 projects, 20,000 files (developers.cloudflare.com/pages/platform/limits). Needs a new Cloudflare account; no public repo needed |
| C. Netlify | Free tier | Not chosen | Free-plan terms not re-verified today; adds another vendor for no gain over A |
| D. Google Sites | Free | Not chosen | No version control or diff, so it is hard to prove which policy version was live when |

**Decision (two-way door): A, with B as the fallback** if the `lordtetsu` org name is taken on GitHub.

## How it works
- **Source of truth:** `RELEASE/site/` in the private repo (REL-002 writes the policy here in en + id).
- **Publish:** copy `RELEASE/site/` into the public repo and push. For v1.0 this is a manual copy by the owner. Later, lt-devops-security may automate it with a fine-grained token scoped to that one public repo. Nothing else from the private repo is ever pushed there.
- **Privacy note to include in the policy:** GitHub Pages may log visitor IP addresses (docs.github.com "What is GitHub Pages"). The policy page states that the hosting provider may log technical access data and that the app itself sends nothing.

## Who the policy names (User Data policy, support.google.com/googleplay/android-developer/answer/10144311, checked 2026-11-20)
- Play requires "Developer information and a privacy point of contact". The entity named in the store listing (developer name **lordtetsu**) "must appear in the privacy policy".
- On the personal account (HUM-001), the legal developer is the owner as an individual. Play already shows the owner's legal name and country publicly (TRACKS.md §1). The policy therefore names:
  - **"lordtetsu"**, as the developer name;
  - "an individual developer, [owner legal name], [country]", as the party responsible for the app (the data controller, in GDPR / Indonesian PDP Law terms);
  - the developer mailbox, as the privacy contact.
- It never says "company", "PT" or "Inc.", because that would misrepresent who the developer is (Impersonation policy, TRACKS.md S7).
- This is our compliance reading, not legal advice. Because v1.0 collects no data, the controller role is mostly formal. When lordtetsu is incorporated and the app is transferred, the entity is updated.
- Owner input needed for REL-006: the legal name exactly as on the Play payments profile, the country, and the developer mailbox.

## HUM-011 steps (owner)
1. On github.com, use + → New organization → **Free** plan, named `lordtetsu`. If the name is taken, tell lt-release-manager and we switch to option B.
2. Create the public repository `lordtetsu/lordtetsu.github.io` with a README only.
3. Settings → Pages → Source: *Deploy from a branch*, `main` / root.
4. When REL-002 delivers `RELEASE/site/`, copy its contents into the repo and push.
5. Open `https://lordtetsu.github.io/splitbill/privacy/` and confirm it loads without logging in. Report the URL; it goes into Play Console → App content → Privacy policy (REL-003).
