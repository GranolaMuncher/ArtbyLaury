# 04 · Design brief

What keeps every screen of artbylaury.com on brand.
Last updated: 2026-10-12 · Related: [01 Product](01-PRODUCT_REQUIREMENTS.md) · [03 App flow](03-APP_FLOW.md) · References: `docs/references/` · Room prompts: `docs/ROOM_PROMPTS.md`

> **Any change to colours, type, components, motion or room art direction updates this file in the same change.** Tokens live in `src/styles/themes.css`; that file and this one must agree.

---

## 1. Essence

**A quiet contemporary gallery on a slow weekday.** White walls, generous space, one painting in focus at a time. The work is expressive and colourful; everything around it is calm, precise and restrained, so the paintings carry the colour. It should feel expensive because of its restraint, not decoration.

- **Words that fit:** quiet · considered · luminous · unhurried · precise · warm-human (the voice), cool-white (the space).
- **Words that don't:** template, shop, busy, cute, corporate, therapy-adjacent.

## 2. Voice and copy

- **Plain and short.** Speak like a gallerist: knowledgeable, never salesy.
- **Laury in the third person** on the site ("Laury paints…"); the statement can be in her own first person.
- **Fixed button labels:**

| Action | Label |
|---|---|
| Buy an original | **Buy original** |
| Buy a print | **Order a print** |
| Original on request | **Inquire about this original** |
| Sold original | **Inquire about similar work or a commission** |
| Detail view | **Step closer** / **← Back to the gallery** |
| Grid exit | **View as grid** |
| Mailing list | **Hear about new work** |

- **Sold** is "Sold", with a red dot. **Not for sale** is "Private collection".
- **Never:** exclamation marks, "Add to cart" for originals, urgency or scarcity tactics, emoji, any mention of therapy.

## 3. Colour

One site palette (the rooms vary per collection; the site chrome never does).

| Token | Hex | Use |
|---|---|---|
| `--canvas` | `#fbfbfa` | Page background: gallery white, faintly cool |
| `--surface` | `#f1f1ef` | Image wells, quiet panels (pale concrete) |
| `--ink` | `#171716` | Text, primary buttons |
| `--muted` | `#6b6b67` | Secondary text, labels |
| `--line` | `#e3e3df` | Hairlines, borders |
| `--sold` | `#c8102e` | **Only** the sold red dot. Never used for anything else |
| `--walnut` | `#3d2b1f` | Box frames |

**Colour comes from the paintings.** No accent colours in the interface.

## 4. Typography

- **Display:** Bodoni Moda (high-contrast Didone; museum catalogue). Titles, artwork names (artwork titles in *italic* on labels).
- **Body / interface:** Inter Variable.
- **Labels:** 11 px, uppercase, `0.22em` tracking, `--muted`.
- **Scale:** hero up to clamp(3.25rem, 9vw, 9.5rem) · page title 3.75–6rem · section 2.25–3.75rem · body 17 px / 1.7.
- **Pending:** Laury's design research may replace the fonts. Changing them means changing `themes.css` and the Fontsource imports, then updating this section.

## 5. Layout

- **Container:** max 96rem, gutters 24 / 40 / 64 px (phone / tablet / desktop).
- **Space is the luxury:** sections separated by 8–12rem on desktop. Never crowd a painting.
- **Sharp corners** (`--radius: 0`). Hairline borders. No cards with shadows except functional overlays.
- **Phones first:** every screen is designed at 390 px wide, then scaled up.

## 6. Components

| Component | Rule |
|---|---|
| **Primary button** | Ink fill, canvas text, uppercase label type; inverts on hover |
| **Secondary button** | Ink 1 px outline |
| **Wall label** | Translucent canvas card (88%, slight blur), bottom-left. Order: ARTIST · *Title*, year · medium · size (in) · availability. Never drawn inside the 3D or photo room |
| **Red dot** | 0.55em circle in `--sold`, before "Sold". Same everywhere: label, card, Step closer, Studio list |
| **Artwork card** | Image (natural ratio), title (display), year (label), availability (label + dot) |
| **Step closer** | Full screen, canvas background. Image left (desktop) or top (phone), details right. Sticky top bar with "← Back to the gallery" |
| **Forms** | Underline fields, label above, chip selectors for types |
| **Focus** | 1 px ink outline, 4 px offset |

## 7. Gallery walkthrough art direction (F1)

### The rooms
Photo-real, from the reference set (`docs/references/`):

| Room | Defining features | Best for |
|---|---|---|
| **Skylight hall** (default) | Pitched glass skylight between white beams; soft, even daylight; freestanding white partitions; pale polished concrete | Main collections |
| **Grand hall** | Very high ceiling, curved soffits with track lights, clerestory glazing, raw concrete with joints, doorway at the far end | Flagship, few very large pieces |
| **Fluorescent room** | Lower ceiling, grid of louvred tubes, flat bright light | Studies, small works, quiet collections |

- **Light is even and from above.** No spotlight drama, no hard shadows. Floor reflections soft and diffuse.
- **Room images must be empty:** no art, frames, text or logos baked in. Laury's paintings are placed in code.
- **Never use the reference photos themselves** (third-party) on the site.

### Paintings in the room
- **Dark walnut box frames** with visible depth, and a soft contact shadow on the wall.
- **True relative scale:** a 60 in canvas and an 11 in study must read as different sizes. Small works hang alone on big walls; that contrast is the drama.
- **One piece in focus at a time.** Nothing competes with it.

### Visitors
- Two or three at most, seen **from behind**, standing or drifting slowly; muted clothing.
- **Never in front of the painting in focus.**

### Motion
| Moment | Feel | Timing guide |
|---|---|---|
| Walk in | Slow, steady push toward the piece | about 1 screen of scroll per stop |
| Full painting | Brief hold so the brushwork reads | about 0.3 screen |
| Dissolve | Soft mist or paint, never flashy | about 0.6 screen |
| Pull back | Reveal the next room calmly | about 0.6 screen |
| Step closer opening | Image grows from the wall | 0.7 s, power3.out |

- **Scroll drives everything** (scrubbed, never autoplaying).
- **Reduced motion:** no camera moves; a calm vertical scroll of stops.

## 8. Imagery standards

- **Artwork photography:** straight-on, evenly lit, colour-accurate (the Scale Up Art photos), at the highest resolution available.
- **Every image has alt text** describing the work (colour, mark-making, mood).
- **Process and studio images:** natural light, documentary rather than staged.

## 9. Do and don't

**Do:**
- Lots of white.
- One focal point per screen.
- Italic titles.
- A red dot for sold work.
- Real sizes.
- Quiet motion.

**Don't:**
- Coloured buttons or backgrounds.
- Drop-shadowed cards.
- Rounded corners.
- Badges like "SALE" or "Only 1 left!".
- Pop-ups on arrival.
- Autoplaying sound.
- Stock photos.
- Anything that references therapy.
