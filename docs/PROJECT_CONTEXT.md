# Art by Laury: project context and handoff

Last updated: 2026-11-05. This file records everything decided and set up so far, so any person (or a new Claude session) can pick up the work without the original chat. **No secret keys are stored here.** They live only in Cloudflare.

To resume in a new Claude session: open a session with the **GranolaMuncher/ArtbyLaury** repo and say *"Read docs/PROJECT_CONTEXT.md and continue from the Open items section (§9)."*


> **2026-10-11:** a gallery walkthrough brief was added. See `docs/GALLERY_AUDIT.md` (audit, decisions, schema changes) and `docs/references/` (room reference photos, for reference only).
>
> **Step 2 done.** Sanity now has:
> - **Artwork:** `status` (available / sold / not for sale), numeric width, height and depth (inches) plus framed size, and prints on the original (`hasPrints` + sizes with a **Creativehub SKU**). Retired: `category`, `isSold` and the free-text `dimensions`.
> - **New types:** Collection (with gallery space + ordered walkthrough stops) and Artist profile.
> - **Exhibition:** end date, link and featured works.
> - **Site settings:** homepage collection, contact email, mailing-list copy.
>
> Site changes: wall labels use a red dot for sold work. The three themes and the design switcher were replaced by one gallery look, so the `PUBLIC_SHOW_DESIGN_PANEL` build variable is unused and can be deleted in Cloudflare. **Redeploy the Studio** (`cd studio && npm install && npm run deploy`) before entering artworks. *(Done 2026-10-11.)*
>
> **Step 3 done:** the gallery walkthrough prototype is live on the home page and at `/collections/<slug>`. See `docs/GALLERY_AUDIT.md` §5.
>
> **2026-10-14:** the walkthrough was **removed** (the CSS rooms weren't realistic and AI room images didn't work). The site was redesigned after White Cube's site: Inter Tight, black and white, editorial collection pages, `/collections` hub, Works dropdown filters. Collections now hold an ordered `artworks[]` list and a `subtitle` (gallery space and scenes removed). **Redeploy the Studio** after pulling. Details: `docs/06-IMPLEMENTATION_PLAN.md`.


> **Start here for planning:** the six living project documents are indexed in [`docs/README.md`](README.md) (product, technical, app flow, design brief, backend schema, implementation plan). This file keeps setup history, accounts and runbooks.

---

## 1. What this is

- **Site:** artbylaury.com, the portfolio and shop for **Laury**, an expressive abstract painter. She paints intuitively from feeling, drawing on California forests and deserts, and her work is shaped by her psychology master's and mindfulness practice.
- **Why a separate site:** her art used to be at laurymonk.com, her therapy practice's site. It moves here to keep the art business separate from the practice and avoid a dual relationship.
- **People:**
  - **Nicholas** manages the setup and the CMS (Sanity).
  - **Laury** is the artist. She chooses the design and writes her own copy.
- **Repos:**
  - Code: [GranolaMuncher/ArtbyLaury](https://github.com/GranolaMuncher/ArtbyLaury), branch `main`. Every push to `main` deploys automatically.
  - Notes: SecondBrain → `projects/laury-art-store.md`, on branch `claude/relaxed-knuth-gtlcwm`, not yet merged.

## 2. Stack (no monthly platform fees)

| Layer | Tool | Notes |
|---|---|---|
| Framework | Astro 7, Tailwind CSS 4, GSAP | Pages are server-rendered, so new works and sold status appear without a rebuild |
| Hosting | Cloudflare **Workers** (not Pages) | Astro's Cloudflare adapter no longer supports Pages |
| CMS + images | Sanity (free plan) | Images are served from Sanity's image CDN |
| Payments | Stripe Checkout (hosted) | Prices are always read from Sanity on the server |
| Print fulfilment | Creativehub API | Waiting on API access (see §6) |
| Email | Resend | Contact form and order alerts |
| Hero video | Cloudflare R2 (planned) | A short, muted MP4 loop. Zero bandwidth fees |
| Local dev machine | Chromebook Linux (Crostini) | Node 22 installed with nvm |

## 3. What's live now

| Address | What it shows |
|---|---|
| https://artbylaury.com and https://www.artbylaury.com | The site in its default look: Hybrid theme, animation on. **Sample paintings** (placeholders). Hidden from search engines (`noindex`) until real works are connected. No design switcher. |
| https://artbylaury.nicholastday.workers.dev | **The test site** (2026-11-08): the full real site with test purchases, never indexed. Branch preview addresses are off (`preview_urls: false` in `wrangler.jsonc`); the `sanity-preview` branch was merged and deleted. Before Stripe goes live, give the test site its own test keys (it shares the main site's variables). |
| https://artbylaury.sanity.studio | Sanity Studio, where content is managed |

Pages:
- Home, with the video hero, statement and selected works
- Works, with filters: All / Available Originals / Archive · Sold / Prints
- `/artwork/[slug]`
- About, with the Exhibition CV
- Contact
- Shipping & Returns, Terms of Sale, Privacy
- Checkout success page

## 4. Accounts and configuration

### Sanity
- Project ID **`kzaaolu7`**, dataset `production` (public). The ID isn't secret, and it's built into `studio/`.
- Studio deployed to artbylaury.sanity.studio. Starter content is imported: the *Child's Play* CV entry and Site settings.
- Schemas, in `studio/schemaTypes/`:
  - **Artwork:**
    - Basic fields: title, slug, category (Original or Print), year, medium, dimensions, description, featured, display order
    - Sale fields: Is Sold, *how collectors acquire it* (Buy now or Price on request), price
    - **Print sizes:** label, price, Creativehub IDs. These will become a **Creativehub SKU** field (see §6).
    - Images: main image and gallery
  - **Exhibition CV entry**
  - **Site settings:** hero video URL, poster, tagline
- **2026-11-08: the site uses Sanity.** `sanity-preview` was merged into `main`, so every build has the project ID (`kzaaolu7`) built in and shows the real works. The public site stays on "While you wait" until `SITE_LAUNCHED=yes`; the `workers.dev` addresses show the full site.
- **2026-11-05: private Sanity test.** Branch `sanity-preview` builds the Sanity project ID (`kzaaolu7`) into `astro.config.mjs`, so its Cloudflare preview build shows the real works while `main` keeps the samples. `PUBLIC_SANITY_PROJECT_ID` is read **at build time** (Astro inlines public server variables), so a *runtime* variable does nothing; a *build* variable on Production builds would switch the public site over on the next build. (Superseded 2026-11-08: merging it is no longer the launch; the launch is `SITE_LAUNCHED=yes`.)
- **Preview versions have their own runtime variables:** Worker → Settings → Variables and Secrets → **Previews Base** (separate from Production). Set there on 2026-11-05: `STRIPE_SECRET_KEY` (the sandbox `sk_test_` key), `STRIPE_SHIPPING_RATE_ORIGINALS`, `STRIPE_AUTOMATIC_TAX=on`. New values reach a preview only when it is rebuilt (a push to the branch).
- **Checkout debugging on preview addresses:** a failed checkout on a `workers.dev` address redirects with `&reason=…` (the Stripe error type, code and message, never the key), so a test purchase shows why it failed. The public site never shows it.

### Cloudflare
- Worker **`artbylaury`**, connected to GitHub `main`. Build command `npm run build`, deploy command `npx wrangler deploy`.
- Custom domains: `artbylaury.com` and `www.artbylaury.com`, added from the Worker under Settings → Domains & Routes. Ignore the DNS page's "Visitors cannot reach…" warnings; they're stale. **Don't add A or CNAME records by hand.**
- **Build variable:** `PUBLIC_SHOW_DESIGN_PANEL=true`. It shows the switcher on workers.dev only.
- **Runtime secrets**, set with `npx wrangler secret put NAME` from `~/artbylaury` on the Chromebook:
  - `SANITY_WRITE_TOKEN` (Editor token; marks originals sold)
  - `STRIPE_SECRET_KEY` (currently a **test** key, `sk_test_…`)
  - `STRIPE_WEBHOOK_SECRET` (for the test-mode webhook)
  - `RESEND_API_KEY` (**Full access**, needed for the mailing list; set 2026-10-14)
  - `CONTACT_TO_EMAIL` = `studio@artbylaury.com`
  - `STRIPE_SHIPPING_RATE_ORIGINALS` = sandbox test rate `shr_1UQVJX6YK2isL6zbOW8dNL4T` ("Ground Shipping (5-7 business days)", $300, placeholder amount; 2026-10-14)
  - `STRIPE_AUTOMATIC_TAX` = `on` (2026-10-14). The real CDTFA permit is registered for California in live Stripe (and the sandbox) since 2026-10-14. **Before switching to live keys**, confirm live Tax → Settings has the head office address (or Checkout errors) and California shows Collecting.
- Not set yet: `CREATIVEHUB_API_KEY`, `CREATIVEHUB_API_URL`, `STRIPE_SHIPPING_RATE_PRINTS`, `PUBLIC_HERO_VIDEO_URL`, `PUBLIC_HERO_POSTER_URL`, `PUBLIC_SANITY_PROJECT_ID`.
- DNS also holds **Google Workspace** mail records (MX `smtp.google.com` and a Google SPF record). **Never change these.**

### Stripe
- Business verification is **complete** (live account ready).
- **The site uses test mode.** Checkout and the webhook were tested end to end: a test purchase of "Redwood Breath" reached the thank-you page.
- Test webhook "artbylaury preview":
  - URL `https://artbylaury.nicholastday.workers.dev/api/stripe-webhook`
  - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
  - Payload: snapshot
  - API version `2026-09-30.endive`
- **Radar:** Standard. **Tax category:** General - Tangible Goods. Tax is *not* collected yet.
- Products are **not** created in the Stripe dashboard. Checkout builds each line item from Sanity on the fly.
- Checkout shows a line linking to the Terms of Sale and Shipping & Returns.

### Resend and email
- Domain `artbylaury.com` is verified (records were added with Cloudflare auto-configure, on `send.` and `resend._domainkey`).
- Mail goes to **studio@artbylaury.com**, a Google Workspace alias on Laury's single Workspace user. This is confirmed working.
- From address: `Art by Laury <studio@artbylaury.com>`. Pressing Reply goes to the visitor.
- DMARC: a **single** Cloudflare-managed record (`p=none`, reports in Cloudflare → Email → DMARC Management). A duplicate was removed. Keep exactly one.

### Creativehub
- Email sent to info@creativehub.io asking to enable API access and whether a sandbox or test mode exists. **Waiting for a reply.**

## 5. Key decisions and why

| Decision | Reason |
|---|---|
| Cloudflare Workers, not Pages | The current Astro adapter dropped Pages support |
| Hero video on R2 as a plain `<video>` | No YouTube branding, full quality, zero bandwidth fees. The component also accepts YouTube or Stream links |
| Sanity for content, but not for video | Sanity's free bandwidth is shared with images; video could exhaust it |
| Server-rendered pages | Sold status and new works update instantly without rebuilds |
| Prices read from Sanity at checkout | The browser can't change the price; sold originals are refused |
| Print sizes as variants | One print entry with several sizes and prices |
| Per-original Buy now / Price on request | Major pieces can go through an inquiry |
| Design switcher on workers.dev only | Laury compares looks; public visitors never see it |
| `noindex` while on sample data | Google won't record placeholder titles and prices |
| Fonts and colours in one file | Laury is doing design research; `src/styles/themes.css` is the only file to edit |
| Secrets as runtime secrets | Build variables aren't visible to the running site (see §7) |

## 6. Creativehub integration (to do)

- Their **new API** is `POST https://api.creativehub.io/v1/orders`, with header `Authorization: Bearer ag_live_…` and an `Idempotency-Key` header. Verified: the endpoint answers "missing bearer token".
- Products are matched by **SKU**. A saved card on the Creativehub account is charged automatically for each API order.
- `src/lib/creativehub.ts` still targets the **old** two-step API, so it needs rewriting to match their docs.
- **Safe meanwhile:** a print size without Creativehub details makes the webhook email the full order to studio@ for manual ordering.
- When they reply:
  1. Get the docs and any test option.
  2. Create a token in Account Settings → API access.
  3. Rewrite `creativehub.ts`.
  4. Replace the Sanity print-size ID fields with **Creativehub SKU**.
  5. Set `CREATIVEHUB_API_KEY`.
  6. Place one test order.

## 7. Lessons learned (gotchas)

- **Secrets must be runtime secrets.** Variables added under *Settings → Builds → Variables and secrets* exist only during the build. Use `npx wrangler secret put NAME`, which deploys immediately. The dashboard's runtime "Variables and Secrets" section also works, but **Save without Deploy doesn't publish**.
- **Buy-button bug (fixed):** Astro's page-transition router intercepted the checkout form and couldn't follow the redirect to Stripe. Checkout forms now carry `data-astro-reload`.
- **Testing APIs with curl:** Astro rejects form POSTs without an `Origin` header (403). Add `-H "Origin: https://artbylaury.com"`.
- **Google Workspace owns mail.** Don't use Cloudflare Email Routing; it would replace Google's MX record.
- New Workspace aliases can take time to receive mail. An early test failed because of an address typo (`artbyalury`).
- Stripe doesn't send receipt emails in test mode.
- Chromebook setup: install Node with `nvm install 22`. The Studio dev server (`npm run dev`) keeps running until **Ctrl+C**. Paste in the terminal with **Ctrl+Shift+V**.

## 8. Policy defaults to confirm with Laury

The pages are live at `/shipping-returns`, `/terms` and `/privacy`.

| Topic | What the site currently says |
|---|---|
| **Originals** | Shipped by the studio in 5–10 business days, insured, tracked, signature on delivery. US only online; other countries by inquiry. Final sale; 3-day inspection; damage reported within 48 hours of delivery is refunded in full (full policy: 01 F15) |
| **Prints** | Made to order and shipped by Creativehub in 3–5 business days. Final sale; damage reported to prints@ within 48 hours is replaced free (Creativehub handles the claim) |
| **Commissions** | Deposit, non-refundable once work starts |
| **Copyright** | Stays with Laury |
| **Governing law** | California |
| **Sales tax** | California sales tax added at checkout. Stripe Tax is on (`STRIPE_AUTOMATIC_TAX=on`, 2026-10-14) and tested in the sandbox: a San Francisco order showed 8.625% sales tax. The real CDTFA permit is registered in live Stripe (2026-10-14) |

## 9. Open items

| Waiting on | Then |
|---|---|
| Scale Up Art photos (expected next week) | Add works in Sanity, then connect Sanity to the live site (§10) |
| Creativehub reply | §6 |
| Laury's design choice (theme and animation) | Set `design` in `src/config/site.ts` |
| Laury's About text, degree/school, *Child's Play* venue, portrait | Update `src/pages/about.astro` and Sanity CV entries |
| Process video | Compress with the `ffmpeg` command in the README, upload to R2, paste the URL into Sanity Site settings |
| Shipping quotes for originals (pack, weigh, quote; see plan Phase 6.5) | Replace the $300 placeholder rate in Stripe; tiers by size if quotes differ a lot |
| Real print prices | Must cover Creativehub cost, shipping and margin (current prices are placeholders) |
| Optional | Stripe branding colours (`#1d1b18` / `#f8f4ec`); Stripe receipt emails; Stripe Climate (skipped) |

## 10. Runbooks

### When the photos arrive
1. In the Studio, add each work:
   - title, year, medium, dimensions, description
   - category
   - for originals: price and Buy now or Price on request
   - for prints: sizes and prices
   - images, highest resolution, with alt text
2. Tick **Feature on homepage** on 3–4 works.
3. Cloudflare → Worker → Settings → Builds → Variables: add `PUBLIC_SANITY_PROJECT_ID` = `kzaaolu7` (a build variable). Trigger a deploy: push any commit, or use Retry build.
4. Check the live site. Sample paintings disappear, and `noindex` switches off automatically.

### Launch checklist
1. Real works live (above). Laury's design choice set. About copy final.
2. Stripe **live** mode:
   - copy the live secret key, then `npx wrangler secret put STRIPE_SECRET_KEY`
   - create a live webhook to `https://artbylaury.com/api/stripe-webhook` with the same two events, then `npx wrangler secret put STRIPE_WEBHOOK_SECRET`
3. Turn on Stripe **Customer emails → Successful payments**.
   Re-create the originals shipping rate in **live** mode (real amount, tax behavior Exclusive), then `npx wrangler secret put STRIPE_SHIPPING_RATE_ORIGINALS` with its live `shr_` ID.
4. Sales tax: the California registration (real CDTFA permit) is already in live Stripe and `STRIPE_AUTOMATIC_TAX` is `on`. Confirm live **Tax → Settings** (head office address, General – Tangible Goods, tax behavior Exclusive) and that California shows **Collecting**. The live shipping rate needs tax behavior Exclusive too. After launch, watch **Tax → Locations → Needs attention** for other states.
5. Remove the build variable `PUBLIC_SHOW_DESIGN_PANEL`, or keep it: it only affects workers.dev.
6. Place one small real purchase and refund it, to confirm the live flow.
7. Take down the art page on laurymonk.com and point people to artbylaury.com.

### Selling in person and elsewhere
**Originals are sold only through the website**, including at shows, so every sale marks the piece sold and no original can sell twice. Not on Etsy.

**Selling an original in person (shows, studio visits)**
1. Once, at setup: `npx wrangler secret put IN_PERSON_CODE` with a long passphrase (e.g. four random words), and give it to Laury. (Done 2026-10-14; Laury has the code.) Use `artbylaury.com`, not an old `workers.dev` version link: each version keeps the secrets it was deployed with.
2. At each show, on Laury's phone: open `artbylaury.com/in-person`, enter the code and the venue's address (sales tax is charged at that address). It stays on for 12 hours on that phone only.
3. Open the artwork, tap **Buy original**, hand the buyer the phone. Checkout has no shipping; they pay by card or Apple/Google Pay. The piece is marked sold and the buyer gets a "collected in person" receipt.
4. If someone online is mid-checkout for that piece, the in-person buyer wins and the online checkout is ended.
5. Afterwards: **Turn off** at `/in-person` (or let it lapse).

**Shows outside California**
In person, tax is due where the sale happens, and Stripe only charges it in states registered in Stripe. Before an out-of-state show:
1. Ask the organizer whether they collect sales tax for vendors. If not, register with that state (many offer a temporary or event permit). Oregon, Montana, New Hampshire and Delaware have no sales tax; Alaska has some local taxes.
2. Add the registration in Stripe → **Tax → Registrations** (live mode).
3. Turn on `/in-person` with the venue address. If it shows a red "aren't registered… $0 tax" warning, step 2 isn't done; don't sell until it is.
4. Being present at a show can create tax obligations for online sales into that state too; check with an accountant before the first one. File and pay the state's return after the event (with a temporary permit, usually one return).
5. In California, check whether CDTFA wants the event reported or a temporary sub-permit; fairs often ask to see the seller's permit.

**Other in-person payments (prints, cards, small items)**
- Stripe Dashboard phone app → **Tap to Pay** (no reader needed). Enter a custom amount, or save Stripe Products for repeat items to pick quickly.
- Or a **Payment Link** with a QR code (needs a Stripe Product). The website webhook ignores these (no website metadata), so no site emails are sent and nothing changes in Sanity.
- Sales tax: in-person California sales are taxable under the CDTFA permit. Tap to Pay does not add tax; include it in the price or add it. Payment Links can use Stripe Tax if turned on for the link.
- **Never sell an original this way.** If one does sell outside the website: Studio → the artwork → status **Sold** → publish.

**Etsy (prints only)**
- A separate catalogue with its own fees and checkout; not connected to Stripe or Sanity.
- Etsy collects and remits sales tax on its orders; leave Etsy sales out of Stripe tax totals.
- Prints are made to order, so there's no double-sale risk.

### Refunding an order
1. Stripe Dashboard → **Payments** → the payment → **Refund**. Choose full or partial and a reason. The money goes back to the buyer's card in 5–10 business days. Stripe keeps its processing fee.
2. Sales tax: a full refund returns the tax too, and Stripe Tax reports net it off. For a partial refund, Stripe reverses tax in proportion.
3. **Originals:** the website does not react to refunds. If the piece is coming back and is for sale again: Studio → the artwork → status **Available** → publish.
4. **Prints:** if the order already went to Creativehub, cancel it there too. Damage claims come from buyers to prints@ (an alias on the Workspace account); forward each to info@creativehub.io the same day, as their 48-hour window matches ours; they reprint, and a refund (only if a reprint isn't possible) is the one Stripe step left for the studio.
5. Email the buyer from studio@. Stripe sends its own refund receipt if receipts are on.
6. Disputes (chargebacks) are separate: Stripe → **Disputes**. Respond with the receipt, tracking and photos before the deadline.

### Changing fonts or colours
Edit `src/styles/themes.css` (colour tokens per theme and font families). For new fonts, `npm i @fontsource/<font>` and update the imports in `src/layouts/BaseLayout.astro`.

### Useful commands (Chromebook)
```bash
cd ~/artbylaury && git pull                 # get the latest code
npm run dev                                 # local site at http://localhost:4321
npx wrangler secret put NAME                # add or replace a runtime secret
cd studio && npm run dev                    # Sanity Studio at http://localhost:3333
cd studio && npm run deploy                 # publish the Studio
```

## 11. Code map

```
src/config/site.ts            name, nav, production design defaults
src/styles/themes.css         all colours and fonts (Museum / California Earth / Hybrid)
src/layouts/BaseLayout.astro  head, fonts, page transitions, design panel, noindex
src/components/               HeroVideo, ArtworkCard, PurchasePanel, ExhibitionCV, LegalPage, DevControlPanel
src/lib/                      sanity.ts (queries + sample fallback), image.ts, stripe.ts, email.ts, creativehub.ts
src/pages/api/checkout.ts     creates the Stripe Checkout Session (one buyer per original; in-person mode)
src/pages/api/checkout-cancel.ts  Stripe back link: ends the checkout, frees the original
src/pages/in-person.astro     turn in-person sales on/off (src/lib/in-person.ts)
src/pages/api/stripe-webhook.ts  prints → Creativehub; originals → mark sold; emails studio@
src/pages/api/contact.ts      contact form → Resend
studio/                       Sanity Studio (schemas in studio/schemaTypes)
docs/PROJECT_CONTEXT.md       this file
```
