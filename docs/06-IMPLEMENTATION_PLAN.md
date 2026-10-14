# 06 · Implementation plan

Build order, status and what each phase depends on.
Last updated: 2026-10-14 · Related: all docs in this folder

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
- Nicholas and Laury review artbylaury.com on desktop and phone; more inspiration sites may follow (blend, don't rebuild).
- **Done when:** both approve the look.

### Phase 6: Shop and buying polish ⬜
1. ✅ Shop grid filters: availability, collection, sort by price / newest (2026-10-14). Size filter only if wanted.
2. ✅ Branded order confirmation email to the buyer (Resend), alongside the Stripe receipt (2026-10-14). Tested end to end (print and original); wording may be adjusted later in `src/lib/order-email.ts`.
3. ✅ Stripe test purchase for each availability state (2026-10-14): original (with shipping and tax), print (manual-fulfilment email; Creativehub not contacted), sold original refused with "no longer available". Prints have no shipping rate yet.
4. ✅ Stripe Tax: checkout adds tax when `STRIPE_AUTOMATIC_TAX=on` (set), prices tax-exclusive. Sandbox has a placeholder California registration; a test order to San Francisco charged 8.625% (2026-10-14).
5a. ✅ Originals held for one buyer at a time, and in-person sales through the website at `/in-person` (2026-10-14). ⬜ Test in Stripe test mode: two browsers on one original (second sees "reserved"), cancel releases it, an in-person purchase (no shipping, venue tax, marked sold). ⬜ Set `IN_PERSON_CODE` and give Laury the code.
5. Shipping for originals: sandbox test rate connected ($300 placeholder, 2026-10-14). ⏳ Real pricing waits on packing and quotes: pack and weigh a small, medium and large original; quote on Pirate Ship / UPS / FedEx from the studio ZIP to a far ZIP (insured for full value, signature required); use the highest quote, rounded up, as a flat rate, or tiers by size if they differ a lot. Then update the rate in Stripe (live rate at launch).

### Phase 7: Pages and content features ⬜
1. ✅ Collections hub `/collections`; Collections in the nav (2026-10-14).
2. About reads Sanity **Artist profile** (statement, bio, process, press, portrait, studio video).
3. Exhibitions page `/exhibitions` (+ featured works); CV stays summarised on About.
4. Mailing list: `/api/subscribe` → Resend audience; signup on home, About and footer.
5. "View in a room": the painting beside a sofa or doorway at scale.
6. Restyle the remaining pages (About, Contact, policies, 404, checkout success) to the design brief ([04](04-DESIGN_BRIEF.md)). Home, collections, Works and artwork pages are done.

### Phase 8: Creativehub automation ⏳
- **Waiting on:** Creativehub enabling API access (emailed 2026-10-06) and their docs.
- **Steps:**
  1. Verify the request format.
  2. Update `src/lib/creativehub.ts`.
  3. Set `CREATIVEHUB_API_KEY`.
  4. Place one test or promo-covered order.
  5. Enter the SKUs in Sanity.

### Phase 9: Performance and findability ⬜
1. Sitemap, structured data (VisualArtwork / Product), share images per collection.
2. Image tiers audit, lazy loading, font loading, Lighthouse on mobile (target ≥ 90 performance).
3. Accessibility pass (keyboard, screen reader, contrast).

### Phase 10: Real content ⏳
**Waiting on:** Scale Up Art photos (expected week of 2026-10-12).

1. Enter all artworks in Sanity (sizes in inches, availability, prices, prints).
2. Build the first collection(s) (works in order, subtitle, cover) and pick the homepage collection.
3. Set the build variable `PUBLIC_SANITY_PROJECT_ID=kzaaolu7` and redeploy. Sample data and `noindex` turn off automatically.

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
| Creativehub API access + docs | Creativehub | Phase 8 |
| Fonts and palette (Inter Tight / black and white for now) | Laury | Final look (Phase 5) |
| About copy, degree and school, *Child's Play* venue, portrait | Laury | Phase 7.2 |
| Policy review, prices, which originals get prints | Laury | Phase 11 |
| Pack, weigh and get shipping quotes for originals | Nicholas / Laury | Phase 6.5, Phase 11 |
