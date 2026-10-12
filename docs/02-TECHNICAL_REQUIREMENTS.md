# 02 · Technical requirements

The tools, versions and rules for building artbylaury.com, so nobody guesses mid-build.
Last updated: 2026-10-12 · Related: [01 Product](01-PRODUCT_REQUIREMENTS.md) · [05 Backend schema](05-BACKEND_SCHEMA.md) · [06 Plan](06-IMPLEMENTATION_PLAN.md)

> **Adding, removing or upgrading a dependency, service or environment variable means updating this file in the same change.**

---

## 1. Stack (decided; don't swap mid-build)

| Layer | Tool | Version | Notes |
|---|---|---|---|
| Framework | **Astro** | 7.3.x | Server-rendered on demand (`output: 'server'`) |
| Hosting adapter | **@astrojs/cloudflare** | 14.3.x | Cloudflare **Workers**, not Pages: the adapter dropped Pages support |
| Styling | **Tailwind CSS** | 4.3.x (via `@tailwindcss/vite`) | Design tokens in `src/styles/themes.css` |
| Animation | **GSAP** + ScrollTrigger + Flip | 3.15.x | All plugins are free; no other animation library |
| Walkthrough rendering | **Photo-real room images + CSS 3D perspective + WebGL2 dissolve** | none | No Three.js or other 3D engine (see §5) |
| CMS | **Sanity** (hosted Studio) | sanity 6.17.x, @sanity/client 8.9.x | Project `kzaaolu7`, dataset `production` (public) |
| Images | **Sanity image CDN** via @sanity/image-url | 2.1.x | AVIF/WebP, responsive `srcset`, LQIP blur |
| Payments | **Stripe Checkout** (hosted) | stripe-node 23.x | Webhook API version `2026-09-30.endive` |
| Print fulfilment | **Creativehub API** | `POST /v1/orders` | Bearer key, SKUs, Idempotency-Key; **not live until verified** |
| Email | **Resend** | resend 6.x | Domain `artbylaury.com` verified |
| Fonts | Fontsource: Bodoni Moda, Inter Variable | 5.3.x | Self-hosted; pending Laury's research |
| Runtime | Node | ≥ 22.12 | Dev machine: Chromebook Linux, Node via nvm |
| Deploy CLI | Wrangler | 4.x | `npx wrangler secret put` for runtime secrets |
| Media hosting | **Cloudflare R2** (planned) | none | Studio video and large room images |

**Banned:** Shopify or any platform with a monthly fee; analytics or tracking scripts; Three.js or other heavy 3D engines unless F1 fails with the chosen approach and this document is updated first; any service shared with the therapy practice.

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
| `STRIPE_SHIPPING_RATE_ORIGINALS`, `_PRINTS` | Secret | Optional shipping rates | No |
| `CREATIVEHUB_API_KEY` | Secret | Automatic print orders. **Leave unset until `creativehub.ts` is verified** | No |
| `CREATIVEHUB_API_URL` | Secret | Defaults to `https://api.creativehub.io` | Default |
| `RESEND_API_KEY` | Secret | Contact form and notifications | ✅ |
| `CONTACT_TO_EMAIL` | Secret | `studio@artbylaury.com` (Workspace alias) | ✅ |
| `CONTACT_FROM_EMAIL` | Secret | Defaults to `Art by Laury <studio@artbylaury.com>` | Default |

Schema: `astro.config.mjs` → `env.schema`. Local development: `.dev.vars` (git-ignored; template in `.dev.vars.example`).

## 4. Rendering and data

- **All content pages are rendered on request**, so sold status and new work appear without rebuilds.
- **Cache-Control:** short `max-age` + `stale-while-revalidate`; checkout pages `no-store`.
- **Content reads:**
  - Sanity API CDN (`useCdn: true`) for pages.
  - **Uncached** reads (`useCdn: false`) for anything involving money (checkout) or sold status (webhook).
- **No Sanity project ID** means the site serves `src/lib/sample-data.ts` and is `noindex`.
- **Images:** never through Astro's image service (`imageService: 'passthrough'`). Always the Sanity CDN with explicit widths:

| Tier | Widths (px) | Used for |
|---|---|---|
| Wall | 480–1200 | On the wall in the walk |
| Detail | 720–1920 | Step closer, artwork page |
| Zoom | 2400–3200 | Loaded only when zoomed |

## 5. Gallery walkthrough engine (F1)

Chosen approach: **option 2, the photo-real hybrid** (decided 2026-10-11).

| Part | Technique |
|---|---|
| **Rooms** | Photo-real images of **empty** galleries, generated with Nano Banana / Gemini using the prompts in `docs/ROOM_PROMPTS.md`. Two crops each: 16:9 (desktop) and 9:16 (phone). Served as AVIF/WebP at ≤ 2560 px wide. Stored in Sanity (as image assets of a new "Room shot" document) so they can be swapped without code. |
| **Painting placement** | Each room shot stores the four corner points (in % of the image) of the wall area where a piece hangs. Code computes a CSS `matrix3d` homography so the painting sits on the wall in correct perspective, scaled by its real inches against the wall's known width. Walnut frame, contact shadow and a light-matching filter are applied in CSS. |
| **Walk in / pull back** | A GSAP ScrollTrigger timeline scales and translates the room image toward the painting (the "dolly"), then hands over to the full-resolution painting. |
| **Dissolve between paintings** | A WebGL2 fragment shader (noise-driven mist/paint dissolve, about 2 KB, no library). Falls back to a cross-fade without WebGL2 or with reduced motion. |
| **Visitors** | PNG cut-outs (people seen from behind) composited on a layer in front of the wall, with slow drift. |
| **Labels, Step closer** | Ordinary HTML (accessible, not drawn in 3D). |

**Performance budgets** (mid-range phone, 4G):
- LCP < 2.5 s.
- Walkthrough JavaScript < 120 KB gzipped (GSAP included).
- 60 fps scroll.
- Only the current stop ±2 loaded.
- Room images ≤ 350 KB each on phones.

**Fallback:** with `prefers-reduced-motion`, `design.motion: false`, or no JS → a vertical scroll of room images with the painting placed, labels and Step closer.

The superseded CSS-drawn prototype (`src/lib/walk.ts`, `src/components/walk/*`, `src/styles/walk.css`) stays until the photo engine replaces it.

## 6. Security rules

- **Prices come from Sanity on the server.** The browser never sends prices. Sold or not-for-sale originals are refused at checkout.
- **Stripe webhook** signature is verified (`constructEventAsync` + SubtleCrypto). Fulfilment is idempotent: the Creativehub order ID is stored on the PaymentIntent; a double sale of an original emails an alert.
- **Form POSTs** pass Astro's same-origin check (`Origin` header required). The contact form adds a honeypot and a minimum fill time.
- **Secrets** live only in Cloudflare runtime secrets and the local `.dev.vars`. Never in the repo, chat or docs.
- **Sanity's dataset is public:** **never put personal data in Sanity** (see [05](05-BACKEND_SCHEMA.md)).
- Checkout and buy forms carry `data-astro-reload`, so the page-transition router never intercepts the redirect to Stripe.

## 7. Browser and device support

- **Supported:** latest two versions of Safari (iOS and macOS), Chrome (Android and desktop), Firefox and Edge.
- **Phones first:** test the walkthrough on a real mid-range phone before calling a step done.
- **WebGL2 is optional**, with a cross-fade fallback.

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
