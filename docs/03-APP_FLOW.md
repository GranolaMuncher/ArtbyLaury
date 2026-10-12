# 03 · App flow

Every page and how visitors (and admins) move between them.
Last updated: 2026-10-12 · Related: [01 Product](01-PRODUCT_REQUIREMENTS.md) · [04 Design brief](04-DESIGN_BRIEF.md)

> **Adding, removing or changing a page, route or step means updating this file in the same change.**

---

## 1. Site map

| Route | Page | Status |
|---|---|---|
| `/` | **Home**: opens straight into the featured collection's walkthrough | Live (prototype walk) |
| `/collections` | Collections hub | Planned |
| `/collections/[slug]` | **Collection walkthrough** | Live (prototype walk) |
| *(overlay)* | **Step closer** on any walk stop | Live |
| `/works` | **Shop grid** with filters (`?filter=available\|archive\|prints`, `?collection=` planned) | Live (partial filters) |
| `/artwork/[slug]` | **Artwork page** | Live |
| `/about` | About: statement, bio, process, studio video, Exhibition CV, press | Live (draft copy) |
| `/exhibitions` | Exhibitions page | Planned (CV currently on About) |
| `/contact` | Inquiry form (`?type=acquisition\|commission\|gallery\|similar\|press\|other&artwork=…`) | Live |
| `/checkout/success` | Thank-you after Stripe | Live |
| `/shipping-returns`, `/terms`, `/privacy` | Policies | Live |
| `/api/checkout` | POST → creates a Stripe Checkout Session → 303 to Stripe | Live |
| `/api/stripe-webhook` | Stripe → fulfilment (background) | Live |
| `/api/contact` | POST → Resend email | Live |
| `/api/subscribe` | POST → Resend audience (mailing list) | Planned |
| `*` | 404: "This wall is empty." | Live |

**Navigation:**
- **Header:** Laury (home) · Works · About · Contact. *Collections joins when the hub exists.*
- **Footer:** nav, Instagram, policies, ©.

## 2. Main journey

```mermaid
flowchart LR
  A[Home: walk opens] --> B{Scroll}
  B --> C[Stop: painting on the wall + wall label]
  C -->|Step closer| D[Full view: zoom, description, actions]
  D -->|Back to the gallery| C
  C -->|keep scrolling| E[Dissolve → next piece → its room]
  E --> C
  C -->|View as grid| F[/works shop grid/]
  D -->|Buy original / Order a print| G[Stripe Checkout]
  G -->|paid| H[/checkout/success/]
  G -->|cancel| I[/artwork/slug?checkout=cancelled/]
  D -->|Inquire| J[/contact?type=…/]
  F --> K[/artwork/slug/] --> G
```

## 3. Pages

### Home `/`
- **Purpose:** the first impression is the gallery itself.
- **Shows:** the walkthrough of the collection set in Sanity **Site settings → Homepage collection** (or the first collection). The entrance overlay shows the collection title, year, intro and "Scroll to walk in".
- **After the walk:** a short statement, a link to the shop, and a commissions invitation.
- **No collection yet:** falls back to the studio video hero, statement and selected works.

### Collection walkthrough `/collections/[slug]`
- **Purpose:** walk one collection; the hook toward buying.
- **Each stop:**
  - The room image with the painting placed on the wall.
  - A **wall label** (artist, title, year, medium, size, availability).
  - A **Step closer** button and a counter ("02 / 05").
- **Between stops:** walk in → full painting → dissolve → pull back into the next room (photo-real engine), or the prototype's turns.
- **Exits:** "View as grid" (top right) → `/works?collection=<slug>`; header nav.
- **States:**
  - **Reduced motion or no JS:** a vertical scroll of stops.
  - **Collection not found or empty:** 404.

### Step closer (overlay)
- **Opens from:** the painting or the "Step closer" button. The image grows from the wall.
- **Shows:**
  - High-res image (tap to zoom 260% and pan).
  - Title, year, medium, dimensions, framed size.
  - Description.
  - **Purchase panel** (see F4 in [01](01-PRODUCT_REQUIREMENTS.md)).
  - "Page for this work" link.
- **Closes with:** "← Back to the gallery" or Esc. The walk stays at the same scroll position.

### Shop grid `/works`
- **Purpose:** browse and buy without the walk.
- **Shows:** a card per piece (image, title, year, availability with red dot).
- **Filters:** All / Available originals / Archive · Sold / Prints. Planned: collection, size, price.
- **Behaviour:** filtering animates in place and updates the URL. Empty state: "New works are on their way — please check back soon."

### Artwork page `/artwork/[slug]`
- **Purpose:** the permanent page for one piece (SEO, sharing, direct links).
- **Shows:**
  - All images.
  - Details: year, medium, dimensions, framed size, collections.
  - Description.
  - Purchase panel.
  - More works (same collection first).
- **Notices:** `?checkout=cancelled` "nothing was charged"; `unavailable` "no longer available"; `error` "couldn't be opened".

### Checkout (Stripe, hosted)
1. A form POST to `/api/checkout` (`slug`, `kind=original|print`, `variant`).
2. The server re-reads the piece from Sanity, uncached. It refuses if the piece is sold, not for sale, or the size doesn't exist.
3. A 303 redirect to Stripe Checkout: card, shipping address, phone, terms line. The session expires after 30 minutes.
4. **Success:** `/checkout/success?session_id=…` ("Thank you, [first name]."). **Cancel:** back to the artwork page.

### Fulfilment (background, webhook)
- **Original:** set the status to **sold** in Sanity (red dot everywhere), then email studio@. If it was already sold: email a double-sale alert to refund.
- **Print with SKU and the Creativehub API on:** create the Creativehub order, store its ID on the payment, email studio@.
- **Print otherwise:** email studio@ the full order for manual placement.
- **Any failure:** email studio@; Stripe retries automatically.

### About `/about`
- **Content:**
  - Statement.
  - Biography: psychology background, mindfulness, intuitive process, California landscapes.
  - Process (text, images and the studio video).
  - Portrait.
  - Press.
  - **Exhibition CV** (grouped).
  - "Request full CV & press kit" link → `/contact?type=gallery`.
- **Source:** Sanity Artist profile + Exhibitions (currently draft copy in code).

### Contact `/contact`
- **Form:** type (chips), name, email, artwork (prefilled from `?artwork=`), message.
- **Submit:** fetch → "Thank you." in place (no JS: redirect with `?sent=1`).
- **Errors:** inline message with the studio email address.

### Policies
Shipping & Returns, Terms of Sale and Privacy, all in the same layout, each ending with "Questions".

## 4. Admin flows (Nicholas)

| Task | Where | Steps |
|---|---|---|
| **Add an artwork** | Sanity Studio → Artworks | 1. Title, year, medium, **width / height / depth** (inches), framed size, description. 2. Availability; price or "Price on request". 3. Prints (sizes, prices, Creativehub SKU). 4. Main image (straight-on, colour-accurate) + alt text. 5. Publish. |
| **Build a collection walk** | Studio → Collections | Title, intro, cover, **Gallery space** (room style), then **The walk**: add stops in order (artwork, how the path arrives, which wall, visitors on/off). Publish. |
| **Feature on home** | Studio → Site settings | Pick **Homepage collection**. |
| **Mark sold offline** | Studio → artwork | Set Original → **Sold**. Online sales do this automatically. |
| **Exhibitions** | Studio → Exhibition CV | Add an entry: title, section, venue, city, dates, link, featured works. |
| **Answer inquiries** | Gmail (studio@) | Reply; it goes straight to the sender. |
| **Orders** | Stripe dashboard + studio@ alerts | Ship originals; for prints without automation, place the order in Creativehub. |
