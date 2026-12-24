# 06 · Implementation plan

Build order, status and what each phase depends on.
Last updated: 2026-12-24 · Related: all docs in this folder

> **Update the status here at the end of every work session**, and whenever scope or order changes. ✅ done · 🔄 in progress · ⏳ waiting (blocked) · ⬜ not started.

---

## Done

| Phase | What | Status |
|---|---|---|
| 0. Foundation | Astro site on Cloudflare Workers, artbylaury.com connected, Sanity project + hosted Studio, policies, README, handoff doc | ✅ 2026-10-06 → 10-10 |
| 1. Commerce in test mode | Stripe Checkout + webhook (tested end to end), Resend contact form and alerts, Stripe business verification, Radar, tax category | ✅ 2026-10-10 |
| 2. Content model | Availability status, numeric sizes, prints on originals with Creativehub SKU, Collections + walk stops + gallery space, Artist profile, exhibition fields, red-dot sold states, one gallery palette | ✅ 2026-10-11 |
| 3. Walkthrough prototype | CSS-drawn rooms with turns, Step closer with zoom, lazy loading, reduced-motion fallback, home opens into the walk | ✅ 2026-10-11, **superseded**: not realistic enough |
| 3a. Direction | Reference reel analysed; option 2 chosen (photo-real rooms); **dropped 2026-10-14** when the AI room images weren't usable | ✅ 2026-10-11, superseded |
| Docs | The six documents in this folder; `CLAUDE.md` rule to keep them current | ✅ 2026-10-12 |
| 4. White Cube–inspired redesign | Walkthrough **removed** (AI room images didn't work). One sans (Inter Tight), black and white, pale grey grounds, one black band; centred wordmark header, multi-column footer; full-bleed "Now showing" hero; editorial collection pages with Step closer; `/collections` hub; Works with Availability / Collection / Sort dropdowns; catalogue cards; artwork page restyle; quieter motion. Collection schema simplified (`artworks[]`, `subtitle`) | ✅ 2026-10-14 |

## Next, in order

### Phase 5: Review the redesign 🔄
- ✅ Home hero replaced with a wall-to-wall image set in **Site settings → Home hero image** (placeholder `public/hero.jpg` until Sanity is switched on) (2026-10-14).
- ✅ Home became a splash page: hero image, artist name and menu only, no footer; a blurred "Welcome · Enter" screen once per session (2026-10-14). The intro, featured works, exhibition, prints, commissions band and newsletter panel were removed from home.
- ⬜ Pick the real hero photo (Laury / Nicholas); review the Homepage tagline in Site settings (the current one is long).
- ✅ Studio redeployed with the new collection and site settings schema (Nicholas, 2026-10-14).
- ✅ Nicholas reviewed the desktop site (2026-10-14). ⬜ Phone review; Laury's review. More inspiration sites may follow (blend, don't rebuild).
- **Done when:** both approve the look.

✅ "While you wait" holding page on artbylaury.com until launch, with the rest of the site redirected to it (2026-11-07, for the Art Ark show; the show line was removed 2026-12-24 after the show ended). ⬜ Add Laury's art Instagram URL in `src/lib/meanwhile.ts`.

### Phase 6: Shop and buying polish ⬜
1. ✅ Shop grid filters: availability, collection, sort by price / newest (2026-10-14). Size filter only if wanted.
2. ✅ Branded order confirmation email to the buyer (Resend), alongside the Stripe receipt (2026-10-14). Tested end to end (print and original); wording may be adjusted later in `src/lib/order-email.ts`.
3. ✅ Stripe test purchase for each availability state (2026-10-14): original (with shipping and tax), print (manual-fulfilment email; Creativehub not contacted), sold original refused with "no longer available". Prints have no shipping rate yet.
4. ✅ Stripe Tax: checkout adds tax when `STRIPE_AUTOMATIC_TAX=on` (set), prices tax-exclusive. Sandbox has a placeholder California registration; a test order to San Francisco charged 8.625% (2026-10-14).
5b. 🔄 Checkout safety fixes (2026-10-15, from a code review): webhook retries no longer flagged as double sales (`soldSession`); originals accept card and Link only, so a delayed bank payment can't release the hold; originals refuse online checkout when no shipping rate is set. ⬜ Stripe test purchase of an original (Nicholas), then deploy. ⬜ Redeploy the Studio (new read-only field). ⬜ Check Stripe → Webhooks → the event shows 200 on resend.
5a. ✅ Originals held for one buyer at a time, and in-person sales through the website at `/in-person` (2026-10-14). ✅ Tested in Stripe test mode: holds, cancel release, in-person purchase. ✅ `IN_PERSON_CODE` set; Laury has the code (2026-10-14). ✅ Browser back button out of Stripe releases the hold too, and a buyer is never blocked by their own open checkout (2026-10-14).
5. Shipping for originals: sandbox test rate connected ($300 placeholder, 2026-10-14). ⏳ Real pricing waits on packing and quotes: pack and weigh a small, medium and large original; quote on Pirate Ship / UPS / FedEx from the studio ZIP to a far ZIP (insured for full value, signature required); use the highest quote, rounded up, as a flat rate, or tiers by size if they differ a lot. Then update the rate in Stripe (live rate at launch).

### Phase 7: Pages and content features ⬜
1. ✅ Collections hub `/collections`; Collections in the nav (2026-10-14).
2. ✅ About reads Sanity **Artist profile** (headline, opening line, portrait, bio, statement, practice ideas, process, press, Instagram) and the studio film from Site settings (2026-11-06). ⬜ Redeploy the Studio for the new fields; Laury fills them in.
3. Exhibitions page `/exhibitions` (+ featured works); CV stays summarised on About.
4. ✅ Mailing list (2026-10-14): double opt-in, `/api/subscribe` → confirm email → Resend Contacts; forms in the footer, on About and at `/newsletter` (home is a splash page, so no form there). ✅ `RESEND_API_KEY` replaced with a **Full access** key; live signup and confirm tested (2026-10-14).
5. ✅ "View in a room" (2026-10-14): the painting drawn to scale above an 84-inch sofa on the artwork page.
5b. ✅ "View on your wall" (AR) on every artwork page (2026-10-14), replacing "View in a room" (sofa drawing removed). Piloted on Redwood Breath; AR tested on a phone via the QR code. Arc on iPhone doesn't open the AR viewer.
5c. ✅ Final-sale return policy (2026-10-15): shown under the Buy buttons, above Pay in Stripe Checkout with a required terms tick-box, and in the order email; prints follow Creativehub's terms with claims to prints@. ✅ Stripe test purchase went through with the tick-box (2026-10-15). ⬜ Live Stripe: set Settings → Public details → Terms of service to `https://artbylaury.com/terms` (needed for the tick-box). ⬜ Creativehub's answer on buyer-forwarded claims.
5d. ✅ Browser back button closes Step closer and View on your wall (2026-10-15); `?work=`/`?wall=` in the address; View on your wall inside Step closer; the feature image opens Step closer and "View work" is dropped there.
6. Restyle the remaining pages (About, Contact, policies, 404, checkout success) to the design brief ([04](04-DESIGN_BRIEF.md)). Home, collections, Works and artwork pages are done.

### Phase 8: Creativehub automation ⏳
- **Unblocked 2026-10-14:** Creativehub API access granted. Next: their docs, then the steps below.
- **Steps:**
  1. Verify the request format.
  2. Update `src/lib/creativehub.ts`.
  3. Set `CREATIVEHUB_API_KEY`.
  4. Place one test or promo-covered order.
  5. Enter the SKUs in Sanity.
  6. Send our order reference (last 10 characters of the Checkout Session ID, as in the buyer's email) as Creativehub's external order reference, so a claim forwarded from prints@ matches their order.

### Phase 9: Performance and findability ⬜
1. ✅ Sitemap, robots.txt sitemap line, structured data (VisualArtwork / Product, Person, CollectionPage, breadcrumbs); share images per collection already set from the cover (2026-10-14). ⬜ At launch: Search Console (DNS verification in Cloudflare), submit the sitemap, import into Bing Webmaster Tools; run Google's Rich Results Test on an artwork page.
2. Image tiers audit, lazy loading, font loading, Lighthouse on mobile (target ≥ 90 performance).
3. Accessibility pass (keyboard, screen reader, contrast).
4. ✅ Umami cookieless analytics with click events; privacy page updated (2026-10-15). ⬜ Before ads: Meta Pixel + Conversions API with EU/UK-only consent and a US "Your privacy choices" link (see 01 §5a).

### Phase 10: Real content ⏳
**Status 2026-11-06:** the 10 Scale Up Art photos arrived (about 3 GB each, in Google Drive). Prints are uploaded to creativehub with prices and sizes: open and limited editions for each work. The web-image step is planned in [IMAGE_PIPELINE.md](IMAGE_PIPELINE.md) (saved for later).

0. ✅ Open and limited editions on print sizes, and a separate launch switch `SITE_LAUNCHED` (2026-11-06). ⬜ Redeploy the Studio for the new edition fields. ⬜ Stripe test purchase of a limited-edition print on the workers.dev address (checks the count).
1. Enter all artworks in Sanity by hand in Studio (sizes in inches, availability, prices; prints with edition, edition size and Creativehub SKU). Web images: about 2 MB sRGB JPEGs ([IMAGE_PIPELINE.md](IMAGE_PIPELINE.md)).
2. Build the first collection(s) (works in order, subtitle, cover) and pick the homepage collection.
3. ✅ Real works from Sanity on every build (2026-11-08: `sanity-preview` merged into `main`, project ID built in). artbylaury.com stays on "While you wait"; check every work on the `workers.dev` addresses.
4. At launch (after Stripe is live, Phase 11): `npx wrangler secret put SITE_LAUNCHED` → `yes`. Banner off, buying on, indexing and the sitemap on.

✅ Preview mode while the site is live with sample works (2026-10-17): banner, no buying on artbylaury.com (test purchases on the workers.dev address), empty sitemap, `X-Robots-Tag` on pages and placeholder images.

### Phase 11: Launch ⬜
1. Laury approves: design, About copy, policies, prices.
2. Stripe **live** key + **live** webhook (`https://artbylaury.com/api/stripe-webhook`); receipts on; sales tax: live California registration added (2026-10-14) and `STRIPE_AUTOMATIC_TAX=on`; confirm live Tax → Settings (head office, tax behavior Exclusive) and that California shows Collecting.
3. One small real purchase and refund.
4. Remove the art page from laurymonk.com.
5. Update `PROJECT_CONTEXT.md` and this plan.

## Waiting on people

| Item | Who | Unblocks |
|---|---|---|
| Scale Up Art photos | Scale Up Art → Nicholas | Phase 10 |
| Fonts and palette (Inter Tight / black and white for now) | Laury | Final look (Phase 5) |
| About copy, degree and school, *Child's Play* venue, portrait | Laury | Phase 7.2 |
| Policy review, prices, which originals get prints | Laury | Phase 11 |
| Pack, weigh and get shipping quotes for originals | Nicholas / Laury | Phase 6.5, Phase 11 |
