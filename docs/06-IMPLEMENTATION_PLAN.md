# 06 · Implementation plan

Build order, status and what each phase depends on.
Last updated: 2026-10-12 · Related: all docs in this folder

> **Update the status here at the end of every work session**, and whenever scope or order changes. ✅ done · 🔄 in progress · ⏳ waiting (blocked) · ⬜ not started.

---

## Done

| Phase | What | Status |
|---|---|---|
| 0. Foundation | Astro site on Cloudflare Workers, artbylaury.com connected, Sanity project + hosted Studio, policies, README, handoff doc | ✅ 2026-10-06 → 10-10 |
| 1. Commerce in test mode | Stripe Checkout + webhook (tested end to end), Resend contact form and alerts, Stripe business verification, Radar, tax category | ✅ 2026-10-10 |
| 2. Content model | Availability status, numeric sizes, prints on originals with Creativehub SKU, Collections + walk stops + gallery space, Artist profile, exhibition fields, red-dot sold states, one gallery palette | ✅ 2026-10-11 |
| 3. Walkthrough prototype | CSS-drawn rooms with turns, Step closer with zoom, lazy loading, reduced-motion fallback, home opens into the walk | ✅ 2026-10-11, **superseded**: not realistic enough |
| 3a. Direction | Reference reel analysed; **option 2 chosen** (photo-real empty rooms + paintings placed in code + WebGL dissolve); room prompts written (`docs/ROOM_PROMPTS.md`) | ✅ 2026-10-11 |
| Docs | The six documents in this folder; `CLAUDE.md` rule to keep them current | ✅ 2026-10-12 |

## Next, in order

### Phase 4: Photo-real walkthrough engine 🔄
**Depends on:** room images from Nicholas (Nano Banana; ⏳). The engine can be built with temporary images meanwhile.

1. ⬜ `roomShot` Sanity type: image 16:9 + 9:16, preset, kind, four corner points, wall width in inches. Studio helper to set the corners.
2. ⬜ Perspective placement: painting onto the wall quad via `matrix3d`, at true scale, with walnut frame, contact shadow and light matching.
3. ⬜ Scroll timeline: room → walk in → full-resolution painting → WebGL2 dissolve → pull back into the next room.
4. ⬜ Visitors: cut-outs from the generated people, a drift layer, never over the focus piece.
5. ⬜ Carry over: wall labels, Step closer, View as grid, lazy loading (current ±2), reduced-motion vertical fallback.
6. ⬜ Replace the CSS-drawn prototype; delete the old code.

**Done when:** 60 fps on a mid-range phone; meets the budgets in [02](02-TECHNICAL_REQUIREMENTS.md) §5; Nicholas approves the feel on his phone.

### Phase 5: Phone review and tuning ⬜
- Nicholas (and Laury) walk it on real phones.
- Tune pace, dissolve, visitor presence and room crops.
- **Done when:** both approve.

### Phase 6: Shop and buying polish ⬜
1. Shop grid filters: **collection** (`?collection=` from "View as grid"), **size**, **price**.
2. Branded order confirmation email to the buyer (Resend), alongside the Stripe receipt.
3. Stripe test purchase for each availability state (original, print, sold refusal).

### Phase 7: Pages and content features ⬜
1. Collections hub `/collections`; add Collections to the nav.
2. About reads Sanity **Artist profile** (statement, bio, process, press, portrait, studio video).
3. Exhibitions page `/exhibitions` (+ featured works); CV stays summarised on About.
4. Mailing list: `/api/subscribe` → Resend audience; signup on home, About and footer.
5. "View in a room": the painting beside a sofa or doorway at scale (uses a room shot).
6. Restyle every page to the design brief ([04](04-DESIGN_BRIEF.md)).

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
2. Build the first collection walk(s) and pick the homepage collection.
3. Set the build variable `PUBLIC_SANITY_PROJECT_ID=kzaaolu7` and redeploy. Sample data and `noindex` turn off automatically.

### Phase 11: Launch ⬜
1. Laury approves: design, About copy, policies, prices.
2. Stripe **live** key + **live** webhook (`https://artbylaury.com/api/stripe-webhook`); receipts on; sales tax decision applied.
3. One small real purchase and refund.
4. Remove the art page from laurymonk.com.
5. Update `PROJECT_CONTEXT.md` and this plan.

## Waiting on people

| Item | Who | Unblocks |
|---|---|---|
| Room images (Skylight hall shots A–E + visitors) | Nicholas (Nano Banana) | Phase 4 |
| Scale Up Art photos | Scale Up Art → Nicholas | Phase 10 |
| Creativehub API access + docs | Creativehub | Phase 8 |
| Fonts and palette research | Laury | Final look (Phase 7.6) |
| About copy, degree and school, *Child's Play* venue, portrait | Laury | Phase 7.2 |
| Policy review, prices, which originals get prints | Laury | Phase 11 |
| Seller's permit / sales tax | Accountant | Phase 11 |
