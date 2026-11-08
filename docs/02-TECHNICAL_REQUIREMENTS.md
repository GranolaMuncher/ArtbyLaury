# 02 · Technical requirements

The tools, versions and rules for building artbylaury.com, so nobody guesses mid-build.
Last updated: 2026-11-08 · Related: [01 Product](01-PRODUCT_REQUIREMENTS.md) · [05 Backend schema](05-BACKEND_SCHEMA.md) · [06 Plan](06-IMPLEMENTATION_PLAN.md)

> **Adding, removing or upgrading a dependency, service or environment variable means updating this file in the same change.**

---

## 1. Stack (decided; don't swap mid-build)

| Layer | Tool | Version | Notes |
|---|---|---|---|
| Framework | **Astro** | 7.3.x | Server-rendered on demand (`output: 'server'`) |
| Hosting adapter | **@astrojs/cloudflare** | 14.3.x | Cloudflare **Workers**, not Pages: the adapter dropped Pages support |
| Styling | **Tailwind CSS** | 4.3.x (via `@tailwindcss/vite`) | Design tokens in `src/styles/themes.css` |
| Animation | **GSAP** + ScrollTrigger | 3.15.x | Quiet reveals and the Step closer opening only; no other animation library |
| CMS | **Sanity** (hosted Studio) | sanity 6.17.x, @sanity/client 8.9.x | Project `kzaaolu7`, dataset `production` (public) |
| Images | **Sanity image CDN** via @sanity/image-url | 2.1.x | AVIF/WebP, responsive `srcset`, LQIP blur |
| Payments | **Stripe Checkout** (hosted) | stripe-node 23.x | Webhook API version `2026-09-30.endive` |
| Print fulfilment | **Creativehub API** | `POST /v1/orders` | Bearer key, SKUs, Idempotency-Key; **not live until verified** |
| Email | **Resend** | resend 6.x | Domain `artbylaury.com` verified |
| Fonts | Fontsource: **Inter Tight Variable** (`@fontsource-variable/inter-tight`, roman + italic) | 5.x | Self-hosted; the only family (Bodoni Moda and Inter removed 2026-10-14) |
| Runtime | Node | ≥ 22.12 | Dev machine: Chromebook Linux, Node via nvm |
| Deploy CLI | Wrangler | 4.x | `npx wrangler secret put` for runtime secrets |
| Media hosting | **Cloudflare R2** (planned) | none | Studio video |
| AR (View on your wall) | **@google/model-viewer** (with three.js) | 4.2.0 (three 0.182.0), pinned | Loaded only when the dialog opens on a phone. Stay on 4.2.x: 4.3.x logs debug messages to the console |
| Analytics | **Umami Cloud** | script from `cloud.umami.is` | Cookieless. Website ID in `src/config/site.ts`; script in BaseLayout, counts only on `artbylaury.com`/`www`, honours Do Not Track. Events: `data-umami-event` on Buy original, Order a print, Ask a question (with `artwork`), View on your wall, AR camera opened, Newsletter signup, Instagram; `Inquiry sent` (with `type`) is sent from the contact page script after a successful send |
| QR codes | **uqr** | 0.1.3 | Rendered on the server as inline SVG |

**Banned:** Shopify or any platform with a monthly fee; ad trackers without consent handling (analytics are allowed since 2026-10-14; see 01 §5a); 3D on page load (three.js or any other 3D engine; the one exception is model-viewer, loaded on demand for View on your wall, approved 2026-10-14); any service shared with the therapy practice.

## 2. Hosting and deployment

- **Cloudflare Worker `artbylaury`**, connected to GitHub `GranolaMuncher/ArtbyLaury`, branch `main`. Every push to `main` builds (`npm run build`) and deploys (`npx wrangler deploy`).
- **Domains:** `artbylaury.com` and `www.artbylaury.com` (Worker custom domains). Preview: `artbylaury.nicholastday.workers.dev` (always `noindex`).
- **DNS:** Cloudflare. Mail **MX and SPF belong to Google Workspace**; never edit them. Resend's records live on `send.` and `resend._domainkey`. DMARC is a single Cloudflare-managed record.
- **Sanity Studio** is deployed from `studio/` with `npm run deploy` to artbylaury.sanity.studio (appId recorded in `studio/sanity.cli.ts`).

## 3. Environment variables

**Build variables** (inlined at build time) are set in Cloudflare → Worker → Settings → **Builds** → Variables. **Runtime secrets** are set with `npx wrangler secret put NAME`, or in Settings → **Variables and Secrets** followed by **Deploy**. Build-section secrets are invisible to the running site.

| Name | Kind | Purpose | Set? |
|---|---|---|---|
| `PUBLIC_SANITY_PROJECT_ID` | Build | Real content (unset = sample data + noindex) | Not yet (set when photos are entered) |
| `PUBLIC_SANITY_DATASET` | Build | Defaults to `production` | Default |
| `PUBLIC_HERO_VIDEO_URL`, `PUBLIC_HERO_POSTER_URL` | Build | Studio video fallback (Sanity setting wins) | No |
| `SANITY_WRITE_TOKEN` | Secret | Webhook marks originals sold | ✅ |
| `STRIPE_SECRET_KEY` | Secret | Checkout (currently `sk_test_`) | ✅ test |
| `STRIPE_WEBHOOK_SECRET` | Secret | Verify webhook signature | ✅ test |
| `STRIPE_SHIPPING_RATE_ORIGINALS` | Secret | Shipping rate for originals (tax behavior must be Exclusive while Stripe Tax is on) | ✅ sandbox test rate |
| `STRIPE_SHIPPING_RATE_PRINTS` | Secret | Optional shipping rate for prints | No |
| `STRIPE_AUTOMATIC_TAX` | Secret | `on` turns on Stripe Tax at checkout (prices are tax-exclusive). Needs a head office address in Stripe → Tax → Settings first, or Checkout errors; collects $0 until a registration is Collecting | ✅ `on` (sandbox) |
| `SITE_LAUNCHED` | Runtime variable | `yes` opens the site at launch: removes the preview banner, turns on buying, indexing and the sitemap. Needs `PUBLIC_SANITY_PROJECT_ID` too. Unset = preview (see `src/lib/preview.ts`) | No (set at launch) |
| `IN_PERSON_CODE` | Secret | Code Laury enters at `/in-person` to turn on in-person sales on her phone. Use a long passphrase (the page has no rate limit). Unset = in-person sales off | No |
| `CREATIVEHUB_API_KEY` | Secret | Automatic print orders. **Leave unset until `creativehub.ts` is verified** | No |
| `CREATIVEHUB_API_URL` | Secret | Defaults to `https://api.creativehub.io` | Default |
| `RESEND_API_KEY` | Secret | Contact form, notifications and mailing list. The mailing list needs **Full access** (a Sending-only key can't add contacts); it also signs the confirm links | ✅ (Full access) |
| `RESEND_SEGMENT_ID` | Secret | Optional: signups also join this Resend segment | No |
| `CONTACT_TO_EMAIL` | Secret | `studio@artbylaury.com` (Workspace alias) | ✅ |
| `CONTACT_FROM_EMAIL` | Secret | Defaults to `Art by Laury <studio@artbylaury.com>` | Default |

Schema: `astro.config.mjs` → `env.schema`. Local development: `.dev.vars` (git-ignored; template in `.dev.vars.example`).

## 4. Rendering and data

- **All content pages are rendered on request**, so sold status and new work appear without rebuilds.
- **Cache-Control:** short `max-age` + `stale-while-revalidate`; checkout pages `no-store`.
- **Content reads:**
  - Sanity API CDN (`useCdn: true`) for pages.
  - **Uncached** reads (`useCdn: false`) for anything involving money (checkout) or sold status (webhook).
- **Preview mode until launch (2026-11-06):** the site is in preview unless both `PUBLIC_SANITY_PROJECT_ID` (real works) and `SITE_LAUNCHED=yes` are set, so real works can be loaded and checked while still not for sale or indexed.
- **Empty image slots never break a page (2026-11-08):** the queries skip gallery items, collection covers and artworks with no uploaded picture (an item added in Studio without an image used to cause a 500 on its artwork page).
- **No Sanity project ID** means the site serves `src/lib/sample-data.ts` and is in **preview mode** (`src/lib/preview.ts`): robots meta + `X-Robots-Tag` on every page and API response (`src/middleware.ts`), empty `/sitemap.xml`, the preview banner, and `/api/checkout` refuses (`?checkout=preview`) except on the workers.dev address and localhost. `public/_headers` marks `/samples/*` and `/hero.jpg` `noindex` permanently.
- **Search:** `/sitemap.xml` (`src/pages/sitemap.xml.ts`, static pages + every artwork and non-empty collection, 1-hour cache), `public/robots.txt` (points to it; blocks `/api/`, `/checkout/`, `/in-person`). JSON-LD from `src/lib/structured-data.ts` via BaseLayout's `jsonLd` prop; check changes with Google's Rich Results Test. The checkout success page is `noindex`.
- **Images:** never through Astro's image service (`imageService: 'passthrough'`). Always the Sanity CDN with explicit widths:

| Tier | Widths (px) | Used for |
|---|---|---|
| Card | 480–1200 | Catalogue cards, editorial features, hero |
| Detail | 720–1920 | Step closer, artwork page |
| Zoom | 2400–3200 | Loaded only when zoomed |

## 5. Page rendering and motion

- **No walkthrough engine.** The scroll-driven gallery walk (CSS-drawn prototype, then the planned photo-real engine) was removed on 2026-10-14; its code (`src/lib/walk.ts`, `src/components/walk/*`, `src/scripts/walk.ts`, `src/styles/walk.css`) is deleted.
- **Components:** `FeatureHero`, `ArtworkFeature`, `ArtworkCard`, `StepCloser` (`src/components/`). Step closer logic: `src/scripts/step-closer.ts` (dialog, lazy image load, GSAP grow-from-page, tap to zoom); styles in `src/styles/step-closer.css`. Back-button support for Step closer and View on your wall: `src/scripts/overlay-history.ts` (pushState with `?work=`/`?wall=`; a capture-phase popstate listener runs before Astro's router so overlay-only history entries don't reload the page).
- **Motion:** `src/scripts/motion.ts` (`data-reveal`, `data-reveal-stagger`), off with reduced motion or `design.motion: false`.
- **View on your wall:** `ViewOnWall.astro` + `src/scripts/view-on-wall.ts` (dialog, one per artwork keyed by slug so several can share a page; model-viewer imported on open, phones only). Models come from `/api/ar/[slug].glb`, built on request by `src/lib/ar-model.ts` from the image (JPEG, max 2048 px) and dimensions; sample images are read through the `ASSETS` binding (`src/cloudflare.d.ts`).
- **Works filters:** server-side filter and sort from the query string (works without JS), with a small inline script that applies them in place and updates the URL.

**Performance budgets** (mid-range phone, 4G):
- LCP < 2.5 s.
- Page JavaScript < 80 KB gzipped (GSAP included). model-viewer (~280 KB gzipped) doesn't count: it loads only when View on your wall is opened on a phone.
- Images lazy-loaded below the fold; Step closer images load only when opened, zoom images only when zoomed.

## 6. Security rules

- **Prices come from Sanity on the server.** The browser never sends prices. Sold or not-for-sale originals are refused at checkout.
- **Originals accept only instant payment methods** (`allowed_payment_method_types: card, link`, a filter on the dashboard's methods). A delayed method (e.g. ACH bank debit) would complete the checkout unpaid, ending the hold while money is pending, so a second buyer could pay. Prints use whatever the dashboard allows.
- **No free shipping by accident:** online checkout for an original fails (logged, buyer sees "couldn't be opened") when `STRIPE_SHIPPING_RATE_ORIGINALS` is unset. In-person sales ship nothing and aren't affected. The prints rate stays optional.
- **Limited editions:** checkout refuses a size that is sold out or whose `editionSold` has reached `editionSize` (fresh Sanity read). The webhook adds 1 to that size's `editionSold` with a keyed Sanity `inc` patch (draft kept in step), once per payment (PaymentIntent metadata `editionCounted=yes`). Two buyers racing for the very last print could both pay; Creativehub's own limit is the backstop.
- **Webhook retries are not double sales:** the winning Checkout Session ID is stored on the artwork (`soldSession`); a repeated event for the same session is acknowledged without re-alerting. Only a *different* session for an already-sold original triggers the double-sale alert.
- **Stripe webhook** signature is verified (`constructEventAsync` + SubtleCrypto). Fulfilment is idempotent: the Creativehub order ID is stored on the PaymentIntent; a double sale of an original emails an alert.
- **Form POSTs** pass Astro's same-origin check (`Origin` header required). The contact form adds a honeypot and a minimum fill time.
- **Secrets** live only in Cloudflare runtime secrets and the local `.dev.vars`. Never in the repo, chat or docs.
- **Sanity's dataset is public:** **never put personal data in Sanity** (see [05](05-BACKEND_SCHEMA.md)).
- Checkout and buy forms carry `data-astro-reload`, so the page-transition router never intercepts the redirect to Stripe.

## 7. Browser and device support

- **Supported:** latest two versions of Safari (iOS and macOS), Chrome (Android and desktop), Firefox and Edge.
- **Phones first:** check every page at 390 px and on a real phone before calling a step done.

## 8. Accessibility

- WCAG 2.2 AA contrast.
- Visible focus on every control.
- Every image has alt text (from Sanity).
- Labels and buttons are real text.
- Dialogs use `<dialog>` and close on Esc.
- Motion respects `prefers-reduced-motion`.
- The video hero has a pause control.

## 9. Quality gates (before every push)

1. `npx astro check`: 0 errors.
2. `npx astro build`: completes.
3. For UI changes: screenshots at 1440×900 and 390×844 of every touched page (Playwright), with no console errors.
4. For checkout or webhook changes: one Stripe **test-mode** purchase end to end.
5. Update the affected docs in this folder.

## 10. Commands

```bash
npm install                    # site
npm run dev                    # http://localhost:4321 (runs on workerd, reads .dev.vars)
npm run check && npm run build
cd studio && npm install && npm run dev      # Studio at http://localhost:3333
cd studio && npm run deploy                  # publish Studio
npx wrangler secret put NAME                 # set a runtime secret
```
