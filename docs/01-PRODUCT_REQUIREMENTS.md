# 01 · Product requirements

**artbylaury.com**: portfolio and shop for Laury's paintings.
Last updated: 2026-11-07 · Owner: Nicholas · Related: [02 Technical](02-TECHNICAL_REQUIREMENTS.md) · [03 App flow](03-APP_FLOW.md) · [04 Design brief](04-DESIGN_BRIEF.md) · [05 Backend schema](05-BACKEND_SCHEMA.md) · [06 Implementation plan](06-IMPLEMENTATION_PLAN.md)

> Update this document whenever a feature is added, changed, cut or changes status.

---

## 1. Vision

The site reads like a contemporary gallery's own website (structure inspired by White Cube): collections presented like exhibitions, every piece one tap away from a full-screen view and from buying it. The presentation is the hook; the purchase is the point. It should feel like a high-end gallery, never like a template shop.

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
| **Collector** | Discover work, judge scale and quality, buy an original | Collection pages, Step closer, Buy original |
| **Print buyer** | Own a reproduction at an accessible price | Order a print, shop grid |
| **Gallery / curator** | Assess the practice for a show | About, Exhibition CV, contact |
| **Commission client** | Ask for a custom piece | Commission inquiry |
| **Admirer, not ready to buy** | Stay in touch | Mailing list, Instagram |
| **Nicholas (admin)** | Run the site and the CMS | Sanity Studio, Stripe, Cloudflare |
| **Laury (artist)** | Approve content and copy; receive inquiries | studio@ inbox, Sanity (view and edit) |

## 4. Features

Status: **Live** (working on artbylaury.com) · **Partial** · **Prototype** · **Planned** · **Blocked** (waiting on someone outside the build) · **Later** (after launch).

### F1. Gallery walkthrough: removed
The scroll-driven walkthrough (CSS-drawn rooms, then a planned photo-real engine) was **removed on 2026-10-14**. The CSS prototype wasn't realistic enough and AI room images (Nano Banana, Higgsfield) weren't usable. Collections are now editorial pages (F9). Revisit only with real installation photography.
**Status:** **Removed.**

### F2. Work details beside each piece
Where a work is featured (home, collection pages): *title*, year, medium, dimensions, and price or availability, in a narrow column beside the image. Replaces the wall label.
**Status:** **Live.**

### F3. Step closer
"→ Step closer" (or a click on the work's image) opens the piece full screen, with a zoomable high-res image, the full description, framed and unframed dimensions, View on your wall and the purchase actions. Closing it, including with the browser's back button or a back swipe, returns to the same spot on the page. While open the address shows `?work=<slug>`, so it can be shared or refreshed.
**Status:** **Live** (home and collection pages).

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
A single, direct moment ("Buy original"), never "add to cart". Stripe Checkout (hosted). The price is read from Sanity on the server. US shipping online; other countries by inquiry. Paid by card (including Apple Pay and Google Pay) or Link only: methods that confirm at once, so the hold can't end while a payment is pending. Online checkout for originals is refused if no shipping rate is set (never shipped free by accident).
- **One buyer at a time:** while someone has an open checkout for an original (up to 30 minutes), others see "Someone is checking out this work right now". Backing out of Stripe releases the piece at once. A double sale can only happen if this check fails; the webhook's double-sale alert stays as a backstop.
- **In person:** originals sold at shows also go through the website. Laury turns on in-person sales for her phone at `/in-person` (secret code + venue address, 12 hours). Checkout on that phone has no shipping, tax is worked out at the venue, and the in-person buyer takes priority over any online checkout for the piece. The page warns if the venue's state has no active Stripe tax registration (tax would be $0). Originals are not sold on Etsy.
**Status:** **Live in Stripe test mode.** Live mode switches on at launch. Hold and in-person mode built 2026-10-14, not yet tested against Stripe.

### F6. Order a print
Choose a size (each with its own price and Creativehub SKU), then Stripe Checkout, one print per order.
- **Open and limited editions (2026-11-06):** each size is an open or a limited edition. Limited sizes show "Limited edition of N, numbered" with "R available" on the line below (R = edition size minus "Sold so far") and are listed under their own heading; a "(Limited Edition)" typed at the end of a size label is dropped on the site, since the edition line says it. Creativehub numbers the prints; the site counts its own sales of each limited size and stops offering it when the count reaches the edition size (or when "Sold out" is ticked in Studio). Sold-out sizes stay listed, greyed out, marked "Sold out". No "only N left" messages (design brief). Fulfilment is automatic via the Creativehub API once access is granted; until then, the order is emailed to studio@ to place by hand.
**Status:** **Live in test mode with manual fulfilment.** Creativehub API is **Blocked**: access requested 2026-10-06.

### F7. Shop grid
Every piece as a catalogue card, with underlined dropdown filters: **Availability** (All, Available originals, Prints, Sold), **Collection**, and **Sort by** (Featured, Newest, Price low→high, high→low). Works without JS (form GET). Size filter: later, if wanted.
**Status:** **Live.**

### F8. Artwork page (one per piece)
`/artwork/<slug>`: images, details, description, purchase actions, more works (same collection first), share preview.
**Status:** **Live.**

### F9. Collections
`/collections`: each collection with cover, title, *subtitle*, year and number of works. Each collection has its own page (`/collections/<slug>`), presented like an exhibition: full-bleed hero, intro, every work in curated order with details and Step closer, "View as grid", other collections. The homepage is a splash page: a wall-to-wall image (changeable in Site settings) with the artist's name and the menu, opened from a blurred "Welcome · Enter" screen once per visit.
**Status:** **Live.**

### F10. About: artist profile
Statement, biography (psychology background, mindfulness, intuitive process, California landscapes), process text and images, studio video, portrait, press. Content comes from Sanity's Artist profile.
**Status:** **Built 2026-11-06.** The page reads Studio → Artist profile (headline, opening line, portrait + caption, biography, statement, three practice ideas, process text and images, press, Instagram) and the studio film from Site settings. Any empty field falls back to the draft copy, so the page is never blank. ⬜ Laury's own text, portrait, process photos and film.

### F11. Exhibitions
Exhibition CV grouped by type (solo, group, fairs, residencies, awards, education), with dates, venues, links and featured works. It includes *Child's Play* (Sept 2026, Mountain View, CA).
**Status:** **Partial.** The CV is live on About; a dedicated page is planned.

### F12. Contact and inquiries
One form with types: acquiring a work, private commission, gallery or curatorial, similar works, press, other. Sent to studio@ via Resend; Reply goes to the sender. Spam protection: honeypot and minimum fill time.
**Status:** **Live.**

### F13. Mailing list
Signup (email only, with consent wording) stored in **Resend Contacts** owned by the art business. Double opt-in: the address is added only after the confirm link in the email is clicked. Forms in the footer, on About and at `/newsletter`.
**Status:** **Built 2026-10-14.** Needs a full-access Resend key to add contacts. Never shared with the therapy practice.

### F14. View on your wall
Replaced "View in a room" (the painting drawn above a sofa), removed 2026-10-14. A "View on your wall" link under the details. On a phone it shows the work in 3D and opens the camera (iPhone/iPad Quick Look, Android Scene Viewer or WebXR) with the painting hung on the visitor's wall at its real size (framed size if framed). On a computer it shows a QR code that opens the same thing on the phone. Needs width and height. Also inside each Step closer; the browser's back button closes it (address shows `?wall=<slug>` while open).
**Status:** **Live on every work (2026-10-14)** after a pilot on Redwood Breath, tested on a phone via the QR code. Known limit: some third-party iPhone browsers (e.g. Arc) don't open Apple's AR viewer; Safari and Chrome do.

### F15. Policies
Shipping & Returns, Terms of Sale, Privacy. Linked from the footer, the purchase panel and Stripe Checkout.

**Return policy (set 2026-10-15):**
- **Originals:** final sale, no change-of-mind returns. **3-day inspection** from delivery for a work that isn't as described (studio sends a prepaid label; full refund incl. shipping and tax). **Damage in transit:** report within **48 hours** of the carrier's delivery time with photos (outer box, label, inside packing, artwork); buyer keeps everything in place until the insurer inspects or waives inspection; full refund incl. shipping and tax; if the studio asks for the work back (insurer or salvage), it sends a prepaid insured label and arranges pickup, and the buyer returns it in its **original packing** with the certificate. Refund within 3–5 business days of the report (photos) or, when the work is coming back, of the courier collecting it. Restoration isn't offered in writing (case by case, privately). **Other returns** only at the studio's discretion, agreed in writing: original packing/crate, buyer pays insured return shipping, outbound shipping not refunded, **15% restocking fee**. Refunds within **3–5 business days of receipt and inspection** (raking light, certificate returned).
- **In person:** final sale, no inspection window.
- **Prints (made to order by Creativehub, shipped from their studio):** the print policy matches Creativehub's own terms, and print claims are handled by them, not the studio. Final sale. Damage: email **prints@artbylaury.com** within **48 hours** of the carrier's delivery time with the order reference and photos (tube/box, label, print); printing faults as soon as noticed. Free replacement; full refund only if a replacement isn't possible (Creativehub's choice, as in their §9). No return needed. International buyers pay import duties. **Originals are not print-on-demand:** they're packed and shipped by the studio and keep the policy above; the site never presents the studio as a dropshipper.
- **Lost in transit:** after 5 business days without tracking movement or past the expected date, the studio opens a trace; once the carrier confirms the loss, originals are refunded in full (incl. shipping and tax) and prints reprinted at no charge (claims to prints@). An incorrect or incomplete address given by the buyer isn't covered (re-shipping at the buyer's cost; prints reprinted at cost).
- **Agreement at checkout:** the buyer must tick a box ("I understand this is a final sale and agree to the Terms of Sale and Shipping & Returns policy") before Pay works; the final-sale line for the purchase sits above Pay. Stripe records the acceptance on the session (`consent.terms_of_service`), which is evidence if a charge is disputed. Needs the Terms of Service URL set in Stripe → Settings → Public details, in test and live; without it checkout falls back to the text alone and logs an error.
- **Shown at the time of purchase:** the purchase panel, the Stripe Checkout text above Pay (per kind: original, print, in person) and the buyer confirmation email ("When it arrives").

**Status:** **Live.** ✅ Creativehub's terms (§5 Responsibility): damage in transit must be reported to them **within 48 hours of delivery** with photos, the same window we give buyers, so there's no slack. Buyers write to **prints@artbylaury.com**, an alias on the studio's single Google Workspace account, so claims land in the same inbox. For now the studio forwards each print claim to info@creativehub.io **the same day** (with the order reference and photos); a Gmail filter that auto-forwards prints@ mail to Creativehub can be added later if claims become routine. ⬜ Creativehub to confirm they'll act on a buyer's forwarded claim matched to our order without the studio confirming it (Nicholas emailing them). A report Creativehub refuses as late is a reprint at the studio's cost. Printing faults have no fixed deadline with them (§8–9, "as soon as reasonably practicable"). Risk passes on delivery, so a print lost before delivery is theirs to replace. They don't cover customs duties (matches our import-duties line).

### F16. Order emails
- **Studio alerts** for every order and inquiry.
- **Buyer:** Stripe receipt (live mode, once turned on), plus a branded order confirmation via Resend: thank-you, what happens next (originals 5–10 business days, prints 3–5), artwork image, subtotal / shipping / sales tax / total, shipping address. Replies go to studio@. Not sent for a double-sold original (the studio contacts that buyer).

**Status:** **Live** (2026-10-14). Studio alerts and the branded buyer confirmation.

### F17. Findability
A page per piece with title, description, alt text and share image; a sitemap; structured data (VisualArtwork / Product). `noindex` while the site shows sample data or on preview addresses.
- **Preview mode (2026-10-17):** while the site shows the sample works, artbylaury.com shows a thin "Preview: the works shown are placeholders" banner with a newsletter link, nothing can be bought there (Buy buttons replaced by a preview note; cards say "View"), the sitemap is empty and every response carries `X-Robots-Tag: noindex`. The private workers.dev address still allows Stripe test purchases. Setting `PUBLIC_SANITY_PROJECT_ID` turns all of it off.
**Status:** **Built 2026-10-14.** `/sitemap.xml` (listed in `robots.txt`) and JSON-LD: WebSite + Person (home), ProfilePage (About), VisualArtwork + Product with Offer and return policy (artwork pages), CollectionPage (collections), breadcrumbs. ⬜ Submit the sitemap in Google Search Console and Bing Webmaster Tools at launch.

### F18. Accessibility and comfort
- Keyboard and screen-reader friendly.
- Respects reduced motion.
- Readable labels (not text drawn in 3D).
- Visible focus.
- WCAG 2.2 AA contrast.

**Status:** **Ongoing.**

### F19. Content management
Nicholas edits everything in Sanity Studio (artbylaury.sanity.studio): artworks, collections (works in order, subtitle, cover), exhibitions, artist profile, site settings. **No content lives in code**, except legal pages and fallback sample data.
**Status:** **Live.**

### F20. Instagram
Link at launch; a live feed later, if wanted (needs a Meta app).
**Status:** **Partial.** The link is a placeholder until Laury's account URL is set.

## 5. Not in scope (for now)

- A shopping cart for multiple prints (Later; single print checkout for launch).
- Instagram feed (Later).
- Accounts or logins for buyers.
- Shopify or any platform with a monthly fee.
- Anything linking to the therapy practice.

## 5a. Analytics (allowed since 2026-10-14)

Analytics are allowed on artbylaury.com (accounts separate from the therapy practice). Plan: cookieless analytics first (Umami: traffic sources, top pages, key clicks), Google Search Console and Bing Webmaster Tools; ad pixels (Meta Pixel + Conversions API, GA4 only with Google Ads) about 1–2 months before advertising starts, with consent shown only to EU/UK visitors and a "Your privacy choices" link plus Global Privacy Control for US visitors. Keep the site from feeling tracked: no banner while only cookieless analytics run. **Umami live 2026-10-15** (dashboard at cloud.umami.is); successful signups show as visits to `/newsletter?sent=1`; sent inquiries as the `Inquiry sent` event.

## 6. Open decisions

| Decision | Owner | Status |
|---|---|---|
| Final fonts and palette | Laury (design research) | Inter Tight, black and white (2026-10-14); Laury may still change it |
| Show prices openly, or "Price on request" per piece | Laury | Per piece in Sanity |
| Which originals get prints, and print prices | Laury | Open |
| First collections: grouping and names | Laury / Nicholas | Open |
| Will she take commissions? | Laury | Assumed yes (form exists) |
| California seller's permit / sales tax | Accountant | Done (2026-10-14): CDTFA permit obtained; California registration added in Stripe (live and sandbox); checkout adds tax via Stripe Tax |
| Policy defaults (return windows etc.) | Laury | Return policy set 2026-10-15 (F15); other defaults awaiting review |
