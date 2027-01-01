# pavio-website

The Pavio marketing/product website. Plain HTML/CSS/JS, no build step, styled from
the tokens in `design_handoff_pavio/Pavio Design System.dc.html` (Pavio Green +
Warm Gold palette, Noto Sans, the same button/card/badge shapes as the product itself).

## Local preview

```bash
cd docs
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `docs/index.html` directly in a browser — it has no server dependency.

## Deploying to GitHub Pages

This repo is already structured for the "deploy from a branch, `/docs` folder" Pages
option — no GitHub Actions workflow needed.

1. Push this repo to GitHub (e.g. `pavio/pavio-website` or under your own account).
2. On GitHub: **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Branch: `main`, folder: **`/docs`**. Save.
5. GitHub publishes the site at `https://<org-or-user>.github.io/pavio-website/`
   (or your custom domain, once a `CNAME` file is added to `docs/`).

`docs/.nojekyll` is included so GitHub Pages serves the files as-is without running them
through Jekyll first.

## Deploying to Cloudflare Workers

The same static site can be served by Cloudflare Workers using Wrangler's static assets.
`wrangler.jsonc` points the deployment at `docs/`; no application code or build step is
needed.

1. Install Node.js and npm, then authenticate with Cloudflare: `npx wrangler login`.
2. From the repository root, run `npx wrangler deploy`.
3. To use a custom domain, add it to this Worker in the Cloudflare dashboard.

For automatic deployments, connect this repository in Cloudflare Workers Builds. Wrangler
detects `wrangler.jsonc` and deploys the static assets when the build command is `npx wrangler
deploy`. The contact form still opens the visitor's email app and does not submit data to
Cloudflare.

## Structure

```
wrangler.jsonc         Cloudflare Workers static-assets configuration
docs/
  index.html            home: hero building scene, product fork, comparison, shared foundation, month steps
  rentals.html          Pavio Rentals (PGs and hostels)
  communities.html      Pavio Communities (housing societies)
  apps.html             mobile apps: tenant app (built) and Communities resident app (planned)
  pricing.html          Rentals plans table, Communities pricing note, FAQ
  about.html            principles, and an honest "what exists today" status table
  privacy.html, terms.html   privacy policy and terms of use (drafts, see Content notes)
  contact.html          early-access form (opens the visitor's email app, sends nothing itself)
  404.html              uses root-relative paths because GitHub Pages serves it for any missing path
  sitemap.xml, robots.txt
  assets/css/style.css  tokens + layout (Archivo for headlines and figures, Noto Sans for text)
  assets/js/main.js     mobile nav, the hero building scene, the contact form
  assets/img/           logo mark
```

Header, footer and call-to-action blocks are repeated in each page; there is no build step. When
you change one, change it in every page.

## Content notes

Copy is grounded in what is built (see `pavio/README.md` and each service's README): Rentals is
the owner dashboard, the tenant app and amenities; Communities is the committee dashboard and
the finance ledger. Rentals plans (Free, Starter, Growth, Pro, Scale) are from
`pricing/pavio-pricing-model.xlsx` (20 Dec 2026) and are copied by hand into `pricing.html` and
the small plans panel on `rentals.html`; update them if the model changes. The sheet gives prices
and bed caps only, so the table shows just those, the Free limits and WhatsApp/Aadhaar access;
properties, roles, reports and support per plan are left out until they are decided. No GST is
charged until Pavio is GST registered; after that it is added to these prices, and the site's wording
changes with it. The app charges from the `plans` table (database migration 063); a price change
there needs the same change here.

Things stated carefully on purpose, so keep them true if you edit:

- No customer logos, testimonials or usage numbers. Everything in a product mock is labelled
  sample data. The hero building is invented sample data.
- The phone mockups on `rentals.html` and `apps.html` replicate the real tenant app home screen
  (`pavio/tenant-app/lib/features/home`) at its true 390x844 point size, using the app's colours,
  type sizes, copy patterns and Material icons (loaded as a font subset). Names, amounts and dates
  are sample data. If the app's home screen changes, update the mockups to match.
- The browser-window screens on `rentals.html` and `communities.html` replicate the real dashboards
  (`pavio/owner-dashboard`, `pavio/community-dashboard` and the shared `pavio/ui` library): sidebar,
  top bar, tokens, tables, badges and copy are taken from that code. They are drawn at true pixel
  size and scaled to the column by a small script in `main.js`; on a phone the frame scrolls sideways
  instead of shrinking the text. Names, amounts and dates are sample data. If a dashboard screen
  changes, update the matching screen.
- Aadhaar OTP verification is shown as "coming soon": the provider in `tenant-service` is still a
  mock until live UIDAI access exists.
- Rentals amenities and food are shown as "release in progress".
- The Communities resident mobile app and bank statement import are stated as planned. The
  per-role list on `apps.html` comes from the requirements docs and the sign-in design, not from
  built features.
- Store availability of the tenant app is not claimed: the FAQ says store listings are not ready.
  Update `apps.html` once the app is published.
- Malayalam, Tamil, Hindi and Telugu are stated as drafts awaiting native reviewers.
- Communities pricing is "set with the first societies". The spreadsheet proposes 12 rupees a flat with a
  1,500 rupee monthly minimum, but it says to test that with committees first, so it is not published.
- There is no security page, on purpose (it was removed earlier). The ledger rules on the
  Communities and About pages are product behaviour enforced by the database.

- `privacy.html` and `terms.html` were drafted from what the code does with data (providers, what is
  stored, retention). They are not legal advice and need review by a lawyer. They name no legal
  entity, address, grievance officer or court city because none is recorded in this repo. Update
  them when a provider or data practice changes, and when Aadhaar verification goes live.
- The site loads Google Fonts and is hosted on GitHub Pages; the privacy page says so. Adding
  analytics or cookies, or changing hosts, means updating it.

Not included yet: a social-share image (`og:image`).
