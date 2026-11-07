# 03 · App flow

Every page and how visitors (and admins) move between them.
Last updated: 2026-11-07 · Related: [01 Product](01-PRODUCT_REQUIREMENTS.md) · [04 Design brief](04-DESIGN_BRIEF.md)

> **Adding, removing or changing a page, route or step means updating this file in the same change.**

---

## 1. Site map

| Route | Page | Status |
|---|---|---|
| `/` | **Home**: full-bleed "Now showing" hero for the featured collection, then editorial sections | Live |
| `/collections` | **Collections hub** | Live |
| `/collections/[slug]` | **Collection page** (editorial, like an exhibition page) | Live |
| *(overlay)* | **Step closer** from any "→ Step closer" link | Live |
| `/works` | **Shop grid** with filters (`?availability=available\|prints\|archive`, `?collection=<slug>`, `?sort=newest\|price-asc\|price-desc`; old `?filter=` still works) | Live |
| `/artwork/[slug]` | **Artwork page** | Live |
| `/about` | About: statement, bio, process, studio video, Exhibition CV, press | Live (draft copy) |
| `/exhibitions` | Exhibitions page | Planned (CV currently on About) |
| `/contact` | Inquiry form (`?type=acquisition\|commission\|gallery\|similar\|press\|other&artwork=…`) | Live |
| `/checkout/success` | Thank-you after Stripe | Live |
| `/shipping-returns`, `/terms`, `/privacy` | Policies | Live |
| `/in-person` | Turn in-person sales on or off for this device (code + venue). Not linked, noindex | Live |
| `/api/checkout` | POST → creates a Stripe Checkout Session → 303 to Stripe | Live |
| `/api/checkout-cancel` | Stripe's back link: ends that checkout (releases an original's hold) → artwork page | Live |
| `/sitemap.xml` | Every public page for search engines (from Sanity) | Live |
| `/api/ar/[slug].glb` | The work as a 3D model at real size, for View on your wall | Live |
| `/api/checkout-release` | POST from the artwork page when the browser's back button leaves Stripe: ends this browser's checkout (releases the hold) | Live |
| `/api/stripe-webhook` | Stripe → fulfilment (background) | Live |
| `/api/contact` | POST → Resend email | Live |
| `/newsletter` | Mailing-list signup and its states (link sent, confirmed, errors) | Live |
| `/api/subscribe` | POST → emails a confirm link (double opt-in) → `/newsletter?sent=1` | Live |
| `/api/subscribe-confirm` | Confirm link → adds the address to Resend Contacts → `/newsletter?confirmed=1` | Live |
| `*` | 404: "This wall is empty." | Live |

**Navigation:**
- **Header:** Works · Collections — **LAURY** (home, centred) — About · Contact. Phone: wordmark + Menu.
- **Footer:** wordmark and line; columns Explore, Collect, Studio, Newsletter; policies and ©.

## 2. Main journey

```mermaid
flowchart LR
  A[Home: Now showing hero] -->|Enter the collection| B[/collections/slug/]
  A -->|Step closer on a featured work| D
  B -->|Step closer| D[Full view: zoom, description, actions]
  D -->|Back| B
  B -->|View as grid| F[/works?collection=slug/]
  A -->|All prints| F
  F --> K[/artwork/slug/]
  B -->|View work| K
  D -->|Buy original / Order a print| G[Stripe Checkout]
  K --> G
  G -->|paid| H[/checkout/success/]
  G -->|cancel| I[/artwork/slug?checkout=cancelled/]
  D -->|Inquire| J[/contact?type=…/]
```

## 3. Pages

### Holding page `/` until launch ("While you wait", 2026-11-07)
- **When:** on artbylaury.com while the site is in preview (not launched). The private workers.dev address and localhost still show the full site.
- **Shows:** LAURY wordmark (no menu or footer columns), "New website opening soon · While you wait", "Get notified when it opens" (→ the sign-up at the bottom) and "Follow on Instagram" once a handle is set, a line about the current show, the CHILD'S PLAY (2024–2026) body of work: 35 works with title, year, medium, size and **Ask about it** (→ `/contact?type=acquisition&artwork=…`), the newsletter sign-up, and a small footer (email, Instagram, Privacy).
- **Content:** `src/lib/meanwhile.ts` (Instagram URL, show line, collection text, works list); images in `public/meanwhile/`. Art only: taken from the art page of the old site with every therapy-practice reference and link left out.
- **Rest of the site:** every other page redirects (302) to `/` on the public site, except Contact, Newsletter, policies, `/in-person`, checkout and the API (`src/middleware.ts`).

### Home `/` (splash page, from launch)
- **Purpose:** a calm front door. One screen, nothing below it, no footer, no scrolling. Visitors move on with the menu.
- **Shows:** a wall-to-wall image from Sanity **Site settings → Home hero image** (until one is set: the placeholder `public/hero.jpg`), the header (Works · Collections — LAURY — About · Contact), and bottom left the artist's name and the **Homepage tagline** (switch off with **Show text over the hero image**).
- **Welcome:** on the first visit in a browser session, the page opens blurred behind a clear "Welcome" screen: "Welcome", the **Welcome message** (default "Abstract paintings by Laury") and an **Enter** button. Enter (or Esc) clears the blur and brings the image, name and menu into focus. It isn't shown again in that session (returning via the wordmark goes straight to the clear splash). `/?welcome` forces it, for checking.
- **Without JS:** no welcome screen; the clear splash shows.

### Collections hub `/collections`
- **Shows:** every collection with works: cover on a grey ground, title, *subtitle*, year · number of works, "→ Enter the collection".
- **Empty:** "The first collection is on its way."

### Collection page `/collections/[slug]`
- **Purpose:** one collection presented like an exhibition page; the hook toward buying.
- **Shows:**
  - Feature hero: COLLECTION, title, *subtitle*, year, number of works.
  - "About the collection": the intro.
  - Every work in the curated order, as alternating editorial blocks (image on grey; *title*, year, medium, size, availability, → Step closer; the image opens Step closer too, and Step closer links to the artwork page).
  - "→ View as grid" (`/works?collection=<slug>`), "→ All collections", then other collections.
- **States:** collection not found or with no works: 404.

### Step closer (overlay)
- **Opens from:** "→ Step closer" or the image of a featured work (home or collection page); Cmd/Ctrl-click on the image opens the artwork page instead. The image grows from its place on the page. A link with `?work=<slug>` opens it on arrival.
- **Shows:**
  - High-res image (tap to zoom 260% and pan).
  - Title, year, medium, dimensions, framed size.
  - **→ View on your wall** (same dialog as the artwork page).
  - Description.
  - **Purchase panel** (see F4 in [01](01-PRODUCT_REQUIREMENTS.md)).
  - "Page for this work" link.
- **Closes with:** "← Back", Esc, or the browser's back button / back swipe (forward reopens it). The page stays at the same scroll position. While open the address carries `?work=<slug>` (and `&wall=<slug>` with View on your wall open on top; back closes that first). Logic: `src/scripts/overlay-history.ts`.

### Shop grid `/works`
- **Purpose:** browse and buy everything in one place.
- **Shows:** a catalogue card per piece (image on grey, *title*, year, availability with red dot, Purchase / Inquire / Prints / Sold) and a count.
- **Filters:** underlined dropdowns: **Availability** (All works, Available originals, Prints, Sold), **Collection**, **Sort by** (Featured, Newest, Price low→high, high→low; works without a price go last).
- **Behaviour:** with JS, changes apply instantly and update the URL; without JS, the form submits (`GET /works?...`) and the server filters and sorts. Empty state: "Nothing here just now. New works are on their way."

### Artwork page `/artwork/[slug]`
- **Purpose:** the permanent page for one piece (SEO, sharing, direct links).
- **Shows:**
  - All images, each on a grey ground.
  - Header: LAURY, *title*, year. Details: medium, dimensions, framed size, collections.
  - **→ View on your wall** link under the details (when width and height are set), opening a dialog (phone: 3D preview + **Open camera**; computer: QR code to the page with `?ar=1`, which opens the dialog on arrival).
  - Description.
  - Purchase panel.
  - More works (same collection first).
- **Notices:** `?checkout=cancelled` "nothing was charged"; `unavailable` "no longer available"; `error` "couldn't be opened"; `preview` "placeholder works can't be bought yet".
- **Preview mode** (until launch): the purchase panel is replaced by "Preview · placeholder work · → Get notified when it opens" (`/newsletter`), or "Originals and prints go on sale when the collection opens" once real works are loaded, on artbylaury.com only; every page has the preview banner above the header.
- **Prints:** sizes grouped under "Open edition" and "Limited edition" (headings shown when limited sizes exist); limited sizes add "Limited edition of N, numbered" with "R available" on the line below; sold-out sizes are greyed out with "Sold out" and can't be chosen.

### Checkout (Stripe, hosted)
1. A form POST to `/api/checkout` (`slug`, `kind=original|print`, `variant`).
2. The server re-reads the piece from Sanity, uncached. It refuses if the piece is sold, not for sale, or the size doesn't exist.
3. **Originals, one buyer at a time:** if another checkout for the piece is open, back to the artwork page with `?checkout=reserved` ("Someone is checking out this work right now"). Your own open checkout doesn't count: it's ended and a new one opened (the `abl_checkout` cookie identifies it). After creating the session it checks again; of two simultaneous checkouts, the later one is ended.
4. A 303 redirect to Stripe Checkout: card, shipping address, phone, a final-sale line for the kind of purchase (original, print or in person; see 01 F15) and a required tick-box agreeing to the Terms of Sale and Shipping & Returns policy (falls back to a terms line if Stripe has no Terms of Service URL set). The session expires after 30 minutes.
5. **Success:** `/checkout/success?session_id=…` ("Thank you, [first name]."). **Cancel:** `/api/checkout-cancel` ends the session (freeing the piece), then back to the artwork page. **Browser back button:** the artwork page sees a back/forward visit with the `abl_checkout` cookie, calls `/api/checkout-release` to end the session, and re-enables the Buy button.

**In person** (originals, on a device with `/in-person` turned on): no shipping address or rate; a fresh Stripe customer holding only the venue address so Stripe Tax charges the venue's rate; any other open checkout for the piece is ended. `/in-person` warns when the venue's state has sales tax but no active registration in Stripe → Tax → Registrations (checkout would charge $0). The success page and buyer email say "collected in person"; the studio email shows the venue instead of a shipping address.

### Fulfilment (background, webhook)
- **Original:** set the status to **sold** in Sanity (red dot everywhere), then email studio@. If it was already sold: email a double-sale alert to refund.
- **Print with SKU and the Creativehub API on:** create the Creativehub order, store its ID on the payment, email studio@.
- **Print otherwise:** email studio@ the full order for manual placement.
- **Then, buyer confirmation:** a branded order email to the buyer via Resend (`src/lib/order-email.ts`), reply-to studio@, with a "When it arrives" note for shipped orders (48-hour damage reporting; 3-day inspection for originals). Skipped for a double-sold original. A Resend idempotency key (`buyer-confirmation/<session id>`) stops retries sending it twice.
- **Any failure:** email studio@; Stripe retries automatically.
- **Not a website order** (no `kind` of `original`/`print` in the metadata, e.g. a Payment Link or a Dashboard sale): acknowledged and ignored. No emails, no Sanity change.

### About `/about`
- **Content, in order:**
  1. Headline (second line in italic).
  2. Portrait (4:5, hotspot) with caption, beside the opening line and biography.
  3. Artist statement (shown when filled in).
  4. Practice: three (up to four) short ideas.
  5. Process text and images (shown when filled in).
  6. Studio film: a silent loop with a Pause button; doesn't autoplay with reduced motion (shown when Site settings → Studio video URL is set).
  7. Press list (shown when filled in).
  8. **Exhibition CV** (grouped), "Request full CV & press kit" → `/contact?type=gallery`.
  9. Newsletter sign-up.
- **Source:** Studio → Artist profile, Exhibitions and Site settings; empty fields fall back to draft copy in `src/pages/about.astro`.
- **Footer Instagram link:** from the Artist profile (else `src/config/site.ts`); hidden while it's only a placeholder.

### Contact `/contact`
- **Form:** type (chips), name, email, artwork (prefilled from `?artwork=`), message.
- **Submit:** fetch → "Thank you." in place (no JS: redirect with `?sent=1`).
- **Errors:** inline message with the studio email address.

### Policies
Shipping & Returns, Terms of Sale and Privacy, all in the same layout, each ending with "Questions".

## 4. Admin flows (Nicholas)

| Task | Where | Steps |
|---|---|---|
| **Add an artwork** | Sanity Studio → Artworks | 1. Title, year, medium, **width / height / depth** (inches), framed size, description. 2. Availability; price or "Price on request". 3. Prints: for each size, size & paper label, price, **Edition** (open or limited; for limited, the **edition size** matching Creativehub, and **Sold so far**, counted automatically for website sales), Creativehub SKU; tick **Sold out** to stop selling a size. 4. Main image (straight-on, colour-accurate) + alt text. 5. Publish. |
| **Build a collection** | Studio → Collections | Title, *subtitle*, year, intro, cover image (used full-bleed), then **Works**: add artworks in the order to show them. Publish. |
| **Feature on home** | Studio → Site settings | Pick **Homepage collection**. |
| **Sell in person** | Phone → `/in-person` | Enter the code and venue address once per show (lasts 12 hours). Open the artwork, **Buy original**, hand the buyer the phone. Marked sold automatically. |
| **Mark sold offline** | Studio → artwork | Set Original → **Sold**. Online and in-person website sales do this automatically. |
| **Exhibitions** | Studio → Exhibition CV | Add an entry: title, section, venue, city, dates, link, featured works. |
| **Answer inquiries** | Gmail (studio@) | Reply; it goes straight to the sender. |
| **Orders** | Stripe dashboard + studio@ alerts | Ship originals; for prints without automation, place the order in Creativehub. |
