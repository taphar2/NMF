# Nuhu Mufumba Foundation (NMF) — static site

A static, multi-page website for the proposed **Nuhu Mufumba Foundation** humanitarian initiative in rural Uganda. Tagline: **Humanity Through Service.**

The site is plain HTML, CSS and JavaScript. There is no PHP, no database, no cPanel setup and no build step. Hosting is Cloudflare Pages, deployed from GitHub.

> **Content status: draft / proposed.** Programme areas, appeal amounts, contact details and donation information are indicative until confirmed by NMF. Do not present unverified activity as completed history, and do not add impact figures or legal registration claims without written confirmation.

## Deploy to Cloudflare Pages

1. Push this repository to GitHub (production branch `main`).
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository (`taphar2/NMF`) and click **Begin setup**.
4. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `public`
   - **Root directory:** `/`
   - **Production branch:** `main`
5. Add the form environment variables below for both **Production** and **Preview** (use a separate test form/spam destination for Preview).
6. Save and deploy. Branch pushes and pull requests automatically create Preview deployments; pushes to `main` update Production.

`public/_headers` supplies security and cache headers. `public/_redirects` maps old `.php` URLs to the new clean URLs and rewrites `/favicon.ico` to the bundled icon. `public/404.html` is served automatically by Cloudflare Pages for missing static routes. There is no client-side router, so missing pages return a real 404 rather than a soft 200.

## Contact form

The contact form posts directly from the browser to **Web3Forms** (configured in `public/assets/js/forms.js`). This is used because Web3Forms free keys do not allow server-side posting from Cloudflare Pages Functions.

To enable it:
1. Create/confirm a Web3Forms access key for `nuhumf01@gmail.com`.
2. In `public/assets/js/forms.js`, set `WEB3FORMS_ACCESS_KEY` to that key.
3. Push/deploy. The key is a **public client-side form key** (visible in browser source/network), so do not treat it as a secret.

The form includes client-side validation, a honeypot field, and an email fallback message if sending fails.

`functions/api/contact.js` remains in the repo as an optional server-side endpoint for providers that support server-side posting (e.g. Formspree/custom webhook) if you switch later. It is not used by the current Web3Forms client-side setup.

## Edit content (no CMS)

Edit the HTML files under `public/` and push to GitHub. Cloudflare rebuilds both previews and production automatically.

- Home: `public/index.html`
- About: `public/about/index.html`
- Six programme areas: `public/programs/index.html` (and the cards on the home page)
- Appeals: `public/appeals/index.html`
- Gallery: `public/gallery/index.html` — add verified images to `public/assets/images/` and add `<div class="gallery-item"><img ...></div>` entries
- Updates: add `public/updates/<slug>/index.html`, then add a card to `public/updates/index.html`; there is no admin importer
- Contact details and donation placeholders: `public/contact/index.html`, `public/donate/index.html`, and the shared footer in every page
- Branding: `public/assets/images/` (`logo.jpg`, `favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`)

Keep the draft framing: "Humanity Through Service.", the six programme areas, Islamic humanitarian focus, rural Uganda, and the accountability principles. Appeal amounts are indicative estimates. Do not add unverified registration claims, fake impact metrics, or completed-history claims.

## Local preview

```bash
cd public
python3 -m http.server 8081
```

Open `http://127.0.0.1:8081`. To test the form function locally, use `npx wrangler pages dev public` with a local, untracked `.dev.vars` file containing the variables above.

## Move away from cPanel / co4.in

- Point the domain at the Cloudflare Pages project (CNAME to `<project>.pages.dev`) and remove the old cPanel DNS records.
- Email hosting is not included with Pages — arrange mail forwarding or a separate mail provider for the contact address.
- The previous PHP admin, SQLite/MySQL database and social importer do not exist on this deployment. Content changes are made by editing and pushing static files.
