# Art by Laury — artbylaury.com

> **Project status, accounts and next steps:** see [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md).

Portfolio and store for Laury, an expressive abstract painter working intuitively from feeling and the landscapes of California.

| Layer | Tool | Monthly cost |
|---|---|---|
| Site | [Astro 7](https://astro.build) + Tailwind CSS 4 + GSAP | — |
| Hosting | Cloudflare Workers (static assets + on-demand pages) | Free tier |
| Content | Sanity.io (Studio + image CDN) | Free tier |
| Payments | Stripe Checkout | Per transaction only |
| Print fulfilment | Creativehub API | Per print only |
| Email | Resend | Free tier |
| Hero video | Cloudflare R2 | Free tier |

There is no platform with a monthly fee (no Shopify).

---

## 1. Run it locally

Requires **Node 22.12+**.

```bash
npm install
cp .dev.vars.example .dev.vars   # optional — every value can stay empty at first
npm run dev                      # http://localhost:4321
```

With no Sanity project configured, the site runs on **sample artworks** (`src/lib/sample-data.ts`). You can review every page, theme and state before any account exists.

`npm run dev` runs inside Cloudflare's real Workers runtime (`workerd`), so what works locally works in production. Local secrets go in `.dev.vars`, which git ignores.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run check` | Type-check all `.astro` and `.ts` files |
| `npm run deploy` | Build and deploy with Wrangler (manual deploys) |
| `npm run studio` | Run Sanity Studio locally (see §3) |

---

## 2. The design control panel ("6-in-1")

In `npm run dev`, a **Design** pill sits in the bottom-left corner. Click it to switch between:

- **Theme:** Museum · California Earth · Hybrid
- **Animation:** On (parallax, slow reveals, cross-fading page transitions) · Off (static, immediate)

That gives 3 themes × 2 animation states = 6 combinations. Your choice is saved in this browser and survives navigation and reloads. **Reset to production defaults** clears it.

**The panel never ships to visitors.** It is only rendered by `astro dev`. With the build variable `PUBLIC_SHOW_DESIGN_PANEL=true`, it also appears on the `*.workers.dev` preview address (so Laury can compare on her phone), but never on artbylaury.com.

While the site runs on sample data, or is viewed on a `workers.dev` address, pages carry `noindex` so search engines don't index placeholder content.

### Choosing the final look

Edit `src/config/site.ts`:

```ts
design: {
  theme: 'hybrid',   // 'museum' | 'earth' | 'hybrid'
  motion: true,
},
```

### Changing fonts and colours (after Laury's design research)

- **Colours:** all colours live in `src/styles/themes.css`, as one block of CSS variables per theme. Change the hex values there; nothing else needs to change.
- **Fonts:**
  1. Install the new font: `npm i @fontsource/<font-name>`.
  2. Change the imports at the top of `src/layouts/BaseLayout.astro`.
  3. Change `--font-display-family` and `--font-body-family` in `themes.css`.

Tailwind exposes the variables as utilities (`bg-canvas`, `text-ink`, `text-muted`, `border-line`, `bg-accent`, `font-display`…). Components only ever use these, never raw colours.

### Animation hooks

GSAP is wired in `src/scripts/motion.ts`. Add these attributes to any element:

| Attribute | Effect |
|---|---|
| `data-reveal` (+ optional `data-reveal-delay="0.2"`) | fade and rise into view |
| `data-reveal-stagger` | reveal its children one after another |
| `data-reveal-image` | slow upward wipe unveil |
| `data-parallax="0.15"` | drift while scrolling |

All motion is skipped when Animation is Off, or when the visitor's OS has *reduce motion* turned on.

---

## 3. Sanity (content and images)

### Create the project

Already done: the project ID is **`kzaaolu7`** and the dataset is `production` (public). The ID is not a secret, so it is built into `studio/sanity.config.ts` and `.dev.vars.example`.

### Run and deploy the Studio (where Laury edits content)

```bash
cd studio
npm install
cp .env.example .env            # put the Project ID in SANITY_STUDIO_PROJECT_ID
npm run dev                     # http://localhost:3333
npm run deploy                  # hosts it free at https://artbylaury.sanity.studio
```

The first time you run the Studio, `npx sanity login` asks you to sign in. If the local Studio says the origin isn't allowed, add `http://localhost:3333` under sanity.io/manage → project → **API → CORS origins**, with *Allow credentials* ticked.

**Starter content (optional).** This adds the *Child's Play* CV entry and the default homepage tagline:

```bash
cd studio
npx sanity dataset import seed/starter.ndjson production --missing
```

The Studio has:

- **Artworks**, listed under *Available originals*, *Prints* and *Sold / Archive*. Fields: Title, Slug, Category (Original / Print), Year, Medium, Dimensions, Description, Is Sold, Price, Images, and Print sizes. Print sizes each have their own price and Creativehub IDs.
- For each original, the **How collectors acquire it** field is either *Buy now* (Stripe) or *Price on request* (the inquiry form).
- **Exhibition CV** entries. Until any exist, the About page shows the placeholder *Child's Play* entry.
- **Site settings:** the homepage video URL, a poster image and the tagline.

### Connect the website

| Variable | Value |
|---|---|
| `PUBLIC_SANITY_PROJECT_ID` | your Project ID |
| `PUBLIC_SANITY_DATASET` | `production` |
| `SANITY_WRITE_TOKEN` | sanity.io/manage → API → Tokens → **Add API token**, with *Editor* permissions. The Stripe webhook uses it to mark originals as sold. |

Images are served from Sanity's image CDN. The site requests AVIF/WebP at the right size for each screen, so upload the highest-resolution photos you have.

---

## 4. Hero video (Cloudflare R2)

1. **Make a short loop.** Aim for 15–30 seconds, muted, around 5–10 MB:

   ```bash
   ffmpeg -i process-film.mov -t 25 -an -vf "scale=1920:-2,fps=30" \
     -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart hero.mp4
   # A still frame for the poster:
   ffmpeg -i hero.mp4 -ss 2 -frames:v 1 -q:v 3 hero-poster.jpg
   ```

2. **Upload it.** In the Cloudflare dashboard, go to **R2** → **Create bucket** (e.g. `artbylaury-media`), then **Settings** → **Public access**. Either connect a custom domain such as `media.artbylaury.com` (recommended) or enable the `r2.dev` URL. Upload `hero.mp4` and `hero-poster.jpg`.
3. **Use it.** Paste the public URL into **Sanity → Site settings → Homepage video URL**, or set `PUBLIC_HERO_VIDEO_URL` and `PUBLIC_HERO_POSTER_URL`.

R2 doesn't charge for bandwidth, and the free tier includes 10 GB of storage. YouTube and Cloudflare Stream URLs also work in the same field (`src/components/HeroVideo.astro` detects which one it is).

---

## 5. Stripe (payments)

1. Create a [Stripe](https://dashboard.stripe.com) account and stay in **Test mode** until launch.
2. **Developers → API keys:** copy the Secret key into `STRIPE_SECRET_KEY`.
3. **Developers → Webhooks → Add endpoint:**
   - URL: `https://artbylaury.com/api/stripe-webhook`
   - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
   - Copy the **Signing secret** into `STRIPE_WEBHOOK_SECRET`.
4. *(Optional)* Under **Product catalogue → Shipping rates**, create rates and put their IDs in `STRIPE_SHIPPING_RATE_ORIGINALS` and `STRIPE_SHIPPING_RATE_PRINTS`.
5. *(Optional)* To charge sales tax, turn on Stripe Tax (it has its own per-transaction fee) and add `automatic_tax: { enabled: true }` in `src/pages/api/checkout.ts`.

**How checkout works** (`src/pages/api/checkout.ts`):

1. The buy button posts to `/api/checkout`.
2. The server reads the price and sold status fresh from Sanity, so a price can't be tampered with in the browser.
3. It creates a Stripe Checkout Session, which collects the shipping address and phone number, and redirects the buyer to it.
4. Countries you ship to are listed at the top of that file. Originals default to the US only.

**After payment** (`src/pages/api/stripe-webhook.ts`):

- **Print:** the order is sent to Creativehub automatically, and Laury gets an email.
- **Original:** the artwork is marked **Is Sold** in Sanity, so the site immediately shows *Private Collection*, and Laury gets an email.
- If anything fails, Laury gets an alert email and Stripe retries automatically. Each Creativehub order ID is saved on the Stripe payment, so a retry checks for it before placing another order.

**Testing locally** with the [Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe listen --forward-to localhost:4321/api/stripe-webhook   # prints a whsec_… for .dev.vars
```

Pay with test card `4242 4242 4242 4242`, any future expiry date and any CVC.

---

## 6. Creativehub (automatic print fulfilment)

1. In Creativehub, upload the print files and create products for each size and paper.
2. **Account settings → API Keys:** create a key and put it in `CREATIVEHUB_API_KEY`.
3. For each print size in Sanity, enter that product's **Creativehub product ID** and **print option ID**. Any size without an ID is emailed to Laury to order by hand instead.
4. Keep `CREATIVEHUB_API_URL=https://api.sandbox.tps-test.io` while testing. Switch it to the production API URL from your Creativehub account to go live.

> ⚠ **Check this before launch.** Creativehub's API reference is only available inside your account. Request field names and the auth header are all in **`src/lib/creativehub.ts`**. Place one sandbox order end to end and adjust that file if anything differs.

---

## 7. Resend (contact form and order emails)

1. Create a [Resend](https://resend.com) account → **Domains → Add domain** → `artbylaury.com`, then add the DNS records it lists in Cloudflare DNS.
2. **API Keys:** create a key and put it in `RESEND_API_KEY`.
3. Set `CONTACT_TO_EMAIL` to the inbox that should receive inquiries and order notices. Set `CONTACT_FROM_EMAIL` to the sender, e.g. `Art by Laury <studio@artbylaury.com>`. It must be on the verified domain.

The form (`/contact`) offers *Acquiring a work*, *Private commission*, *Gallery or curatorial*, *Similar works*, *Press* and *Other*. Pressing Reply in your inbox replies straight to the sender. Spam is blocked with a hidden honeypot field and a time-to-submit check.

---

## 8. Deploy to Cloudflare

> **Workers, not Pages.** Astro's Cloudflare adapter (v13+) no longer supports Cloudflare Pages, and Cloudflare now recommends Workers. Workers has the same Git-connected, free, global setup.

1. Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick `GranolaMuncher/artbylaury`.
2. Build settings:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Non-production branches: `npx wrangler versions upload` gives preview URLs for branches.
3. **Settings → Build → Variables and secrets.** Add the `PUBLIC_*` variables here. They are baked in at build time.
4. **Settings → Variables and Secrets** (runtime). Add every *secret* below as type **Secret**.
5. **Settings → Domains & Routes → Add custom domain:** `artbylaury.com` and `www.artbylaury.com`.

### All environment variables

| Name | Where | Required for |
|---|---|---|
| `PUBLIC_SANITY_PROJECT_ID` | Build variable | Real content (otherwise sample data) |
| `PUBLIC_SANITY_DATASET` | Build variable | Defaults to `production` |
| `PUBLIC_HERO_VIDEO_URL` | Build variable | Hero video (or set it in Sanity) |
| `PUBLIC_HERO_POSTER_URL` | Build variable | Hero poster (or set it in Sanity) |
| `PUBLIC_SHOW_DESIGN_PANEL` | Build variable | `true` shows the panel on the workers.dev address only |
| `SANITY_WRITE_TOKEN` | Runtime secret | Marking originals sold |
| `STRIPE_SECRET_KEY` | Runtime secret | Checkout |
| `STRIPE_WEBHOOK_SECRET` | Runtime secret | Fulfilment webhook |
| `STRIPE_SHIPPING_RATE_ORIGINALS` | Runtime secret | Optional shipping charge |
| `STRIPE_SHIPPING_RATE_PRINTS` | Runtime secret | Optional shipping charge |
| `CREATIVEHUB_API_KEY` | Runtime secret | Automatic print orders |
| `CREATIVEHUB_API_URL` | Runtime secret | Defaults to sandbox |
| `RESEND_API_KEY` | Runtime secret | Contact form and notifications |
| `CONTACT_TO_EMAIL` | Runtime secret | Inbox for inquiries |
| `CONTACT_FROM_EMAIL` | Runtime secret | Verified sender address |

---

## Project structure

```
src/
  config/site.ts            name, nav, production theme + motion defaults
  styles/themes.css         ← all colours & fonts (edit here)
  styles/global.css         Tailwind setup, shared component classes, motion CSS
  layouts/BaseLayout.astro  <head>, fonts, page transitions, dev panel
  components/
    DevControlPanel.astro   theme / animation switcher (dev only)
    HeroVideo.astro         full-screen video hero (R2 / YouTube / Stream)
    ArtworkCard.astro       grid item
    ArtImage.astro          responsive Sanity CDN image
    PurchasePanel.astro     buy / inquire / Private Collection / print sizes
    ExhibitionCV.astro      typographic CV
  scripts/motion.ts         GSAP reveals and parallax
  lib/
    sanity.ts               GROQ queries (+ sample-data fallback)
    image.ts                @sanity/image-url srcset helper
    stripe.ts  email.ts     service clients
    creativehub.ts          print order API (verify against sandbox)
  pages/
    index.astro             home (hero, statement, selected works)
    works.astro             unified gallery with filters
    artwork/[slug].astro    dedicated artwork page
    about.astro             narrative + Exhibition CV
    contact.astro           inquiry form
    checkout/success.astro
    api/checkout.ts         → Stripe Checkout
    api/stripe-webhook.ts   → Creativehub / Sanity / email
    api/contact.ts          → Resend
studio/                     Sanity Studio (schemas in studio/schemaTypes)
```

## Known limitations and next steps

- **About page copy is a draft** for Laury to rewrite in her own voice. Confirm the degree title and school; the portrait is a placeholder.
- **Two buyers, one original.** Checkout sessions expire after 30 minutes. If two people pay for the same original at nearly the same moment, the second payment triggers an alert email so Laury can refund it in Stripe. True reservation would need a small database, which is probably more than this needs.
- **Pages are rendered on demand** so that sold status and new works appear instantly, with no rebuild. Sanity's free API CDN quota (1M requests a month) is far more than a portfolio needs.
- **Optional extras:** Cloudflare Turnstile on the contact form if spam appears, a sitemap with `@astrojs/sitemap`, and Etsy links per artwork.
