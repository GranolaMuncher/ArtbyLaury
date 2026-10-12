# 01 · Product requirements

**artbylaury.com**: portfolio and shop for Laury's paintings.
Last updated: 2026-10-12 · Owner: Nicholas · Related: [02 Technical](02-TECHNICAL_REQUIREMENTS.md) · [03 App flow](03-APP_FLOW.md) · [04 Design brief](04-DESIGN_BRIEF.md) · [05 Backend schema](05-BACKEND_SCHEMA.md) · [06 Implementation plan](06-IMPLEMENTATION_PLAN.md)

> Update this document whenever a feature is added, changed, cut or changes status.

---

## 1. Vision

Visitors walk a quiet, photo-real gallery of Laury's work, and every piece on the wall is one tap away from buying it. The walk is the hook; the purchase is the point. The site should feel like a high-end gallery, never like a template shop.

**What's sold:**
- **Originals:** one of one, sold once, then gone.
- **Archival prints:** made to order and shipped by Creativehub.

## 2. Hard boundary: art is separate from therapy

Laury also practises as a therapist. The art site never connects to that practice:
- Its own domain, brand and email (`studio@artbylaury.com`).
- No links to or mentions of the therapy work.
- No shared mailing lists, analytics, social accounts or Stripe accounts.

**Any feature that would cross this line is rejected.**

## 3. Users

| User | Goal | Primary features |
|---|---|---|
| **Collector** | Discover work, judge scale and quality, buy an original | Walkthrough, Step closer, Buy original |
| **Print buyer** | Own a reproduction at an accessible price | Order a print, shop grid |
| **Gallery / curator** | Assess the practice for a show | About, Exhibition CV, contact |
| **Commission client** | Ask for a custom piece | Commission inquiry |
| **Admirer, not ready to buy** | Stay in touch | Mailing list, Instagram |
| **Nicholas (admin)** | Run the site and the CMS | Sanity Studio, Stripe, Cloudflare |
| **Laury (artist)** | Approve content and copy; receive inquiries | studio@ inbox, Sanity (view and edit) |

## 4. Features

Status: **Live** (working on artbylaury.com) · **Partial** · **Prototype** · **Planned** · **Blocked** (waiting on someone outside the build) · **Later** (after launch).

### F1. Gallery walkthrough (showpiece)
Each collection is a scroll-driven walk through a **photo-real** gallery. Scrolling is walking.
- **Rooms** are photo-real images of empty contemporary galleries, from the reference set in `docs/references/`: Skylight hall (default), Grand hall, Fluorescent room. Laury's paintings are placed onto the walls in correct perspective, at true relative scale, in dark walnut box frames.
- **The flow per stop**, modelled on the reference reel:
  1. Arrive in a room with the painting on the wall.
  2. Walk in (the camera pushes toward the painting).
  3. The painting fills the screen at full resolution, down to the brushwork.
  4. The painting dissolves (mist or paint) into the next piece.
  5. Pull back to reveal that piece in its room.
- **The route** (turns, partitions, doorways) is set per collection in Sanity. One piece is in focus at a time. Two or three visitors at most, seen from behind, never blocking the art.
- Each collection can use a different room style. Labels, Step closer and buying work identically in every room.
- **Always an exit:** "View as grid" on every walk.

**Acceptance:**
- Works at 60 fps on a mid-range phone.
- With reduced motion, it becomes a calm scroll.
- Paintings, sold states and order come live from Sanity, with no re-render needed when a piece is added or sold.

**Status:** **Prototype superseded.** The CSS-drawn rooms (step 3) were rejected as not realistic enough; the photo-real engine (option 2) is in progress and waiting on room images.

### F2. Wall label
A placard per stop: artist, title, year, medium, dimensions, and price or availability. Small, quiet type.
**Status:** **Live** in the prototype; carries over to F1.

### F3. Step closer
Tap the piece or the "Step closer" button: it fills the screen, with a zoomable high-res image, the full description, framed and unframed dimensions, and the purchase actions. Closing it returns to the same spot in the walk.
**Status:** **Live** in the prototype; carries over to F1.

### F4. Availability and sold states
Availability is one of **available / sold / not for sale**, plus optional prints.

| State | Label | Primary action | Secondary action |
|---|---|---|---|
| Original available | Price, or "Price on request" | Buy original (or Inquire) | Order a print, if prints exist |
| Original sold | ● red dot + "Sold" | Order a print, if prints exist | Inquire about similar work or a commission |
| Not for sale + prints | "Prints available" | Order a print | Hear about new work · Inquire |
| Not for sale, no prints | "Private collection" | Hear about new work | Inquire |

A piece flips to sold automatically after a Stripe purchase, so nobody can buy it twice.
**Status:** **Live.**

### F5. Buy an original
A single, direct moment ("Buy original"), never "add to cart". Stripe Checkout (hosted). The price is read from Sanity on the server. US shipping online; other countries by inquiry.
**Status:** **Live in Stripe test mode.** Live mode switches on at launch.

### F6. Order a print
Choose a size (each with its own price and Creativehub SKU), then Stripe Checkout, one print per order. Fulfilment is automatic via the Creativehub API once access is granted; until then, the order is emailed to studio@ to place by hand.
**Status:** **Live in test mode with manual fulfilment.** Creativehub API is **Blocked**: access requested 2026-10-06.

### F7. Shop grid
Every piece, with filters: **All / Available originals / Archive · Sold / Prints**, plus **collection**, **size** and **price**.
**Status:** **Partial.** The first four filters are live; collection, size and price are planned.

### F8. Artwork page (one per piece)
`/artwork/<slug>`: images, details, description, purchase actions, more works (same collection first), share preview.
**Status:** **Live.**

### F9. Collections hub
`/collections`: each collection with cover, title, year and intro; enter its walk or view it as a grid.
**Status:** **Planned.**

### F10. About: artist profile
Statement, biography (psychology background, mindfulness, intuitive process, California landscapes), process text and images, studio video, portrait, press. Content comes from Sanity's Artist profile.
**Status:** **Partial.** The page is live with draft copy in code; it moves to Sanity content.

### F11. Exhibitions
Exhibition CV grouped by type (solo, group, fairs, residencies, awards, education), with dates, venues, links and featured works. It includes *Child's Play* (Sept 2026, Mountain View, CA).
**Status:** **Partial.** The CV is live on About; a dedicated page is planned.

### F12. Contact and inquiries
One form with types: acquiring a work, private commission, gallery or curatorial, similar works, press, other. Sent to studio@ via Resend; Reply goes to the sender. Spam protection: honeypot and minimum fill time.
**Status:** **Live.**

### F13. Mailing list
Signup (email only, with consent wording) stored in a **Resend audience** owned by the art business.
**Status:** **Planned.** Never shared with the therapy practice.

### F14. View in a room
The painting shown beside a sofa or doorway, at scale, so large work reads correctly.
**Status:** **Planned.**

### F15. Policies
Shipping & Returns, Terms of Sale, Privacy. Linked from the footer, the purchase panel and Stripe Checkout.
**Status:** **Live.** Defaults await Laury's review.

### F16. Order emails
- **Studio alerts** for every order and inquiry.
- **Buyer:** Stripe receipt, plus a branded confirmation via Resend (planned).

**Status:** **Partial.** Studio alerts are live; the branded confirmation is planned.

### F17. Findability
A page per piece with title, description, alt text and share image; a sitemap; structured data (VisualArtwork / Product). `noindex` while the site shows sample data or on preview addresses.
**Status:** **Partial.** No sitemap or structured data yet.

### F18. Accessibility and comfort
- Keyboard and screen-reader friendly.
- Respects reduced motion.
- Readable labels (not text drawn in 3D).
- Visible focus.
- WCAG 2.2 AA contrast.

**Status:** **Ongoing.**

### F19. Content management
Nicholas edits everything in Sanity Studio (artbylaury.sanity.studio): artworks, collections (route, room, stops), exhibitions, artist profile, site settings. **No content lives in code**, except legal pages and fallback sample data.
**Status:** **Live.**

### F20. Instagram
Link at launch; a live feed later, if wanted (needs a Meta app).
**Status:** **Partial.** The link is a placeholder until Laury's account URL is set.

## 5. Not in scope (for now)

- A shopping cart for multiple prints (Later; single print checkout for launch).
- Instagram feed (Later).
- Accounts or logins for buyers.
- Analytics or tracking scripts.
- Shopify or any platform with a monthly fee.
- Anything linking to the therapy practice.

## 6. Open decisions

| Decision | Owner | Status |
|---|---|---|
| Final fonts and palette | Laury (design research) | Open |
| Show prices openly, or "Price on request" per piece | Laury | Per piece in Sanity |
| Which originals get prints, and print prices | Laury | Open |
| First collections: grouping and names | Laury / Nicholas | Open |
| Will she take commissions? | Laury | Assumed yes (form exists) |
| Visitor figures: realistic people seen from behind (AI) vs silhouettes | Nicholas | Leaning realistic, from behind |
| California seller's permit / sales tax | Accountant | Open |
| Policy defaults (return windows etc.) | Laury | Drafted, awaiting review |
