# Gallery walkthrough brief: audit (step 1)

> **Historical (2026-10-14).** The walkthrough this audit planned for was removed; the site now uses editorial collection pages. See [06 Implementation plan](06-IMPLEMENTATION_PLAN.md).

2026-10-11. Compares the current site with the gallery walkthrough brief. **No code was changed for this audit.**

Key fact: Sanity currently holds **0 artworks** (1 exhibition entry, 1 site settings document). Schema changes made **before the Scale Up Art photos are entered** need no data migration.

---

## 1. Reference photos → room presets

Saved in `docs/references/`. These are third-party gallery photos, kept **for reference only**. They must never be used on the public site.

| File | Preset | What it establishes |
|---|---|---|
| `skylight-hall-axis.jpg` | **Skylight hall** (default) | **Symmetrical axis.** Pitched glass skylight with white beams; a large hero painting on a freestanding wall at the end of the axis; small works alone on partitions left and right; gaps between partitions give glimpses of rooms beyond. *Opening or closing shot.* |
| `skylight-hall-partitions.jpg` | Skylight hall | **Turn and reveal.** Oblique view past a partition edge with a tall painting in a deep walnut box frame (the frame depth is visible from the side); an opening shows the next room's painting. |
| `skylight-hall-room.jpg` | Skylight hall | **The room.** A large painting on the left wall, a very large vertical on the right wall, distant partitions mixing large and tiny works. The floor has soft, diffuse reflections. |
| `grand-hall.jpg` | **Grand hall** | Very high ceiling; curved white soffits with track spotlights; clerestory glazing; raw concrete floor with joints; a long, empty, monumental perspective to a doorway at the far end. |
| `fluorescent-room.jpg` | **Fluorescent room** | Lower ceiling with a dense grid of louvred fluorescent tubes; flat, bright, even light; pale concrete floor; a plain doorway on the left wall. Intimate. |

**What the photos share, and what the build has to reproduce:**
- **Light:** comes from above and is even. No dramatic spotlights, no hard shadows.
- **Walls:** slightly cool white.
- **Floor:** pale grey concrete with a soft sheen.
- **Frames:** dark walnut box frames that read as objects with real depth.
- **Scale contrast is the drama:** a 60-inch canvas on one wall, a 10-inch study alone on the next. True relative scale matters more than anything else.
- **The route is set by partitions:** openings frame the next piece before you reach it.

---

## 2. What exists vs. the brief

Status key: ✅ exists, ⚠️ partial, ❌ missing.

### Pages

| Brief | Current site | Status |
|---|---|---|
| Collection walkthrough | No collections; no walkthrough | ❌ |
| Collections hub | None | ❌ |
| Shop grid with filters | `/works`. Filters: All / Available Originals / Archive · Sold / Prints, animated with GSAP Flip. No collection, size or price filters | ⚠️ |
| Page per piece | `/artwork/[slug]`: images, details, purchase panel, more works. No zoom, no "view in a room" | ⚠️ |
| Step closer view | None, because there's no walkthrough. The artwork page is the nearest equivalent | ❌ |
| Archive of sold work | The "Archive / Sold" filter on `/works` | ⚠️ (no red dot yet) |
| Artist statement, process, press | `/about`: the bio is **written in code**, not in Sanity; no process or press | ⚠️ |
| Exhibitions | Exhibition CV section on `/about` (from Sanity). No dedicated page | ⚠️ |
| Commission inquiry | `/contact` has a "Private commission" inquiry type | ✅ |
| Mailing list signup | None | ❌ |
| Instagram | A footer link, still a placeholder URL. No feed | ⚠️ |
| Shipping & returns | `/shipping-returns`, `/terms`, `/privacy` (code pages, drafts awaiting Laury's review) | ✅ |
| Home | Video hero, statement, selected works, commissions band | ✅ (role in the new design is a question, §3h) |

### Sanity content model

| Brief field | Current schema | Status |
|---|---|---|
| **Artwork:** title, year, medium, image, description, price | All present (+ gallery images, featured, display order) | ✅ |
| width / height / depth | One free-text `dimensions` field ("40 × 50 in") | ❌ (true scale needs numbers) |
| status: available / sold / not for sale | `isSold` (yes/no) + `saleMode` (Buy now / Price on request). No "not for sale" | ⚠️ |
| hasPrints + print product | Prints are **separate Artwork entries** (category "Print") with size variants and Creativehub IDs | ⚠️ different model |
| stripeProductId | None. Checkout builds each line item from the Sanity price, so Stripe products aren't needed | ❌ by design (§3e) |
| **Collection** (+ ordered artworks, intro, cover, scenes, gallery space) | None | ❌ |
| **Walkthrough scene** | None | ❌ |
| **Gallery space** settings | None | ❌ |
| **Exhibition:** title, venue, city, start date | Present (start date as YYYY or YYYY-MM; plus kind and note) | ⚠️ missing end date, link, featured artworks |
| **Artist profile** | None (About text is in code) | ❌ |
| **Site settings:** shipping text, contact email, mailing list copy | Has hero video, poster, tagline only | ⚠️ |

### Flows

| Brief | Current | Status |
|---|---|---|
| Buy original via Stripe | `/api/checkout`: hosted Stripe Checkout, price read from Sanity, sold pieces refused, 30-minute session expiry, terms line. **Tested end to end in test mode** | ✅ |
| Sold flips automatically after purchase | Stripe webhook sets `isSold` in Sanity and emails studio@ | ✅ |
| Order a print (Creativehub) | Size picker + Stripe Checkout works. **Automatic fulfilment is not live:** `creativehub.ts` targets their old API and API access is pending. Meanwhile each print order is emailed for manual fulfilment | ⚠️ |
| Print cart | One item per checkout, buy now | ❌ |
| Order confirmation email (Resend) | The buyer gets Stripe's receipt (live mode only); Resend only notifies the studio | ⚠️ |
| Inquiry / commission notices (Resend) | Contact form → studio@artbylaury.com, working | ✅ |
| Mailing list (Resend) | None | ❌ |

### Experience and technical

| Brief | Current | Status |
|---|---|---|
| Scroll-driven animation | GSAP + ScrollTrigger + Flip installed and used (reveals, parallax, filter animation); Astro page transitions | ✅ foundation |
| Reduced motion | All GSAP motion is skipped when the visitor asks for reduced motion | ✅ |
| Image tiers, WebP/AVIF | Sanity image CDN with responsive `srcset`, auto format, blur placeholders, native lazy loading. **No separate full-resolution zoom tier yet** | ⚠️ |
| Mobile first | Responsive layouts. The walkthrough would be new work | ⚠️ |
| SEO | Page per piece, titles, descriptions, alt text, share images; `noindex` while on sample data. No sitemap or structured data | ⚠️ |
| Minimalist look | Three switchable themes (Museum / California Earth / Hybrid), Bodoni Moda + Inter, design switcher on workers.dev | ⚠️ (§3g) |
| Art / therapy separation | Own domain, own Google Workspace mail, no analytics, no shared lists or social accounts, no links to the practice | ✅ |

---

## 3. Conflicts and decisions (flagged, not changed)

Each comes with a recommendation; nothing below has been implemented.

**a. Sold vs. "Private collection" (wording conflict).** Today a sold original shows "Private Collection". The brief uses **red dot + "Sold"** for sold, and **"Private collection"** for not for sale.
→ *Recommend following the brief.*

**b. Availability model.** Replace `isSold` with a three-way **status** (available / sold / not for sale), and keep "Buy now vs. Price on request" as its own setting, since whether prices are shown openly is still an open question.
→ *Recommend doing it now (0 artworks), and updating the webhook to set status to sold.*

**c. Prints model.** The brief puts prints on the original (`hasPrints`); the site has separate print entries.
→ *Recommend moving print sizes onto the original's own record:* a "Prints available" toggle plus sizes, each with a price and a Creativehub SKU. One painting, one record, and the wall label can show both the original and its prints. Print-only pieces (original sold or not for sale) still fit. Safe now with no content.

**d. Dimensions.** True relative scale and "View in a room" need numbers.
→ *Recommend adding width, height and depth (inches), with the label text generated from them, replacing the free-text field.*

**e. `stripeProductId`.** Not needed; the existing checkout reads prices from Sanity, so a price change in Sanity is the only edit.
→ *Recommend not adding it.*

**f. Print cart.** That would be a new feature, not a reuse.
→ *Recommend keeping single-print buy-now for launch.* Stripe Checkout already supports several items, so a cart can come later.

**g. Themes vs. gallery spaces.** The three site themes and the design switcher predate this brief, and the brief's white-gallery minimalism answers Laury's open design question.
→ *Recommend:* one quiet site identity for the plain pages; Gallery spaces (Skylight hall, Grand hall, Fluorescent room) do the varying, per collection; retire the switcher once Laury agrees. Fonts stay as they are until her research is done.

**h. Home page.** The brief doesn't mention the current video hero.
→ *Options:* keep the video as the front door ("Enter the gallery"), or open straight onto the featured collection's first room.

**i. Confirmation emails.** The brief says Resend sends order confirmations; today buyers get Stripe's receipt.
→ *Recommend adding a short branded Resend confirmation from studio@* (small, reuses the webhook) and keeping Stripe receipts on as well.

**j. Instagram feed.** A live feed needs a Meta developer app and token renewal.
→ *Recommend a link at launch and a feed later, if wanted.*

**k. How rooms are drawn.**
→ *Recommend code-drawn rooms first:* CSS gradients for skylights and light, simple geometry for partitions, a subtle noise texture for plaster and concrete. Light, fast on phones, and easy to vary per collection. Photo-real texture plates can be layered on later if they're not convincing enough. Visitors as soft, stylized silhouettes (simple shapes, low contrast, slow drift).

**l. URLs.** Collections at `/collections/[slug]`, with `/collections` as the hub; `/works` stays the shop grid; `/artwork/[slug]` stays the page per piece, and the Step closer view links to it.

---

## 4. Step 2: schema changes (done 2026-10-11)

Decisions: make the schema changes now; one quiet site look (themes and switcher retired); home opens straight into the gallery (built in step 3); prints stay single buy-now for launch.

All additive or safe while there are no artworks. No existing document breaks.

- **Artwork:**
  - add `status`, `width`, `height`, `depth`, `hasPrints`
  - move print sizes onto the original, each with price + `creativehubSku`
  - add `framed` dimensions (optional)
  - retire `category`, `isSold` and `dimensions` once content uses the new fields
- **Collection** (new): title, slug, intro, cover image, gallery space, ordered list of **walkthrough scenes**
- **Walkthrough scene** (an object inside the Collection): artwork, transition (straight / turn left / turn right / around wall / new room), wall position (ahead / left / right / freestanding / back of wall), visitor figures on or off
- **Gallery space** (an object on the Collection): preset (Skylight hall / Grand hall / Fluorescent room) + optional tweaks to wall colour, floor, ceiling height and lighting
- **Exhibition:** add end date, link, featured artworks
- **Artist profile** (new, single document): bio, statement, process text and images, portrait, Instagram URL. The About page then reads from it.
- **Site settings:** add contact email and mailing-list copy. Shipping text stays on the policy pages unless Laury wants it editable.

Then step 3: a five-piece prototype walkthrough in the Skylight hall (one turn, one visitor figure), reviewed on a phone.

## 5. Step 3: walkthrough prototype (done 2026-10-11)

- **Live** at `/collections/california-light`, and on the home page, which opens straight into the featured collection. Uses five sample stops.
- **Code:**
  - `src/lib/walk.ts`: choreography (room sizes, camera poses per turn type)
  - `src/components/walk/`: the walk, scenes and Step closer
  - `src/scripts/walk.ts`: scroll timeline, lazy loading, Step closer
  - `src/styles/walk.css`: rooms and lighting
- **How it's drawn:** rooms are CSS 3D planes, with no WebGL. Paintings are scaled by inches × `--in`, so relative sizes are true on every screen.
- **Calm fallback:** with reduced motion, motion off or no JS, it becomes a vertical scroll of rooms.
- **Not done yet:** "View as grid" links to `/works?collection=…`, but the shop grid doesn't filter by collection yet (step 5). No collections hub page yet (step 6).
