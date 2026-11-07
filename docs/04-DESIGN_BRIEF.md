# 04 · Design brief

What keeps every screen of artbylaury.com on brand.
Last updated: 2026-11-07 · Related: [01 Product](01-PRODUCT_REQUIREMENTS.md) · [03 App flow](03-APP_FLOW.md) · Inspiration: whitecube.com (structure and restraint only; no assets copied)

> **Any change to colours, type, components or motion updates this file in the same change.** Tokens live in `src/styles/themes.css`; that file and this one must agree.

---

## 1. Essence

**A contemporary gallery's own website.** White pages, one sans typeface, black text, pale grey grounds for the work. The paintings are expressive and colourful; everything around them is calm, precise and restrained, so the paintings carry the colour. It should feel expensive because of its restraint, not decoration.

The direction (2026-10-14) borrows the *structure* of White Cube's site: full-bleed hero with text at the bottom left, a centred spaced wordmark, editorial asymmetric layouts, arrow text links, catalogue cards with small outlined buttons, one black band. Nothing is copied: their font (Beausite) is replaced with the free Inter Tight, and no images or text are reused.

- **Words that fit:** quiet · considered · editorial · precise · unhurried.
- **Words that don't:** template, shop, busy, cute, corporate, therapy-adjacent.

## 2. Voice and copy

- **Plain and short.** Speak like a gallerist: knowledgeable, never salesy.
- **Laury in the third person** on the site ("Laury paints…"); the statement can be in her own first person.
- **Fixed labels:**

| Action | Label |
|---|---|
| Card action, original buyable | **Purchase** |
| Card action, original on request | **Inquire** |
| Card action, original sold but prints offered | **Prints** |
| Card, nothing to buy | **Sold** (disabled) |
| Buy an original (artwork page) | **Buy original** |
| Buy a print | **Order a print** |
| Original on request | **Inquire about this original** |
| Sold original | **Inquire about similar work or a commission** |
| Detail view | **→ Step closer** / **← Back** |
| Hero link | **→ Enter the collection** |
| Grid exit from a collection | **→ View as grid** |
| Mailing list | **→ Subscribe** |

- **Limited editions** state their size and how many remain, as plain fact: "Limited edition of 25, numbered", then "18 available". The count only knows website sales plus what's entered in Studio's "Sold so far", so sales made elsewhere must be added there. Never "Only 3 left!" or other urgency wording.
- **Sold** is "Sold", with a red dot. **Not for sale** is "Private collection".
- **Never:** exclamation marks, "Add to cart" for originals, urgency or scarcity tactics, emoji, any mention of therapy.

## 3. Colour

| Token | Hex | Use |
|---|---|---|
| `--canvas` | `#ffffff` | Page background |
| `--surface` | `#f5f5f3` | Grounds behind artwork images, the prints and newsletter panels |
| `--ink` | `#000000` | Text, primary buttons, **the one black band** |
| `--muted` | `#6e6e6e` | Secondary text, labels |
| `--line` | `#e4e4e2` | Hairlines, borders |
| `--sold` | `#c8102e` | **Only** the sold red dot. Never used for anything else |

- **Colour comes from the paintings.** No accent colours in the interface.
- **One black band per page at most.** Everything else is white or pale grey. (Home is now a splash page with no bands.)
- On a grey panel, card grounds switch to white so the work still sits on its own ground.

## 4. Typography

- **One family: Inter Tight Variable** (Fontsource, self-hosted), roman and italic. No serif.
- **Headings:** weight 300 (light), tracking −0.015em, line-height 1.08. Large and calm rather than bold.
- **Artwork and collection titles:** *italic*, light.
- **Labels / eyebrows:** 12 px, weight 500, uppercase, 0.1em tracking, `--muted` (e.g. NOW SHOWING, EXHIBITION).
- **Wordmark:** LAURY, uppercase, letter-spacing 0.55em, centred.
- **Body:** 16 px / 1.6. Lead paragraphs: light, clamp(1.6rem, 3vw, 2.6rem).
- **Pending:** Laury may still pick a different family. Changing it means changing `themes.css` and the Fontsource imports in `BaseLayout.astro`, then this section.

## 5. Layout

- **Container:** max 96rem, gutters 24 / 40 / 64 px (phone / tablet / desktop).
- **12-column editorial grid:** a narrow label column (3 cols) beside content (8–9 cols); works shown 7 cols wide with details in 3 cols on the other side, alternating down the page.
- **Space is the luxury:** sections separated by 6–11rem on desktop.
- **Sharp corners.** Hairline rules between sections. The only shadow is the soft one under a painting on its grey ground (it reads as a work on a wall).
- **Phones first:** every screen is checked at 390 px wide; everything stacks into one column.

## 6. Components

| Component | Rule |
|---|---|
| **Preview banner** | Only while the site shows sample works: 36 px strip above the header, pale grey (`--surface`) with a hairline, 13 px ink text "Preview: the works shown are placeholders. Laury's collection opens soon." + "→ Get notified" (phone: "Preview: placeholder works."). The overlay header and the home splash move down by its height (`--banner-h`) |
| **Header** | Nav split either side of the centred wordmark (Works · Collections — LAURY — About · Contact). White text floating over full-bleed heroes, otherwise sticky on white. Phone: wordmark + "Menu" |
| **Feature hero** | Full-bleed image, soft dark gradient; bottom left: eyebrow, light title, italic subtitle, meta lines, arrow link. Home: full screen (100svh), its own hero image, artist name + tagline only (optional), no footer; collection pages: 86svh from the cover |
| **Welcome screen** | Home only, once per session: the splash seen through a 28 px backdrop blur with a light dark tint; centred white "Welcome" (light, 5–7xl), welcome line, outlined ENTER button (tracked caps, fills white on hover). Enter or Esc fades the blur away over 1.1 s (instant with reduced motion) |
| **Arrow link** | "→ Label", sentence case, underline on hover. The default way to move on |
| **Button** | Sentence case, 14 px medium, 1 px ink outline; solid ink for the main purchase action; disabled state greyed |
| **Artwork card** | Square pale-grey ground with the work centred and lightly shadowed; below: *italic title*, year, availability (red dot when sold); small outlined action on the right |
| **Artwork feature** | Large work on a grey ground + details column (eyebrow, *title*, year, medium, size, availability, → Step closer; the image also opens Step closer. → View work only when there's no Step closer), alternating sides |
| **Red dot** | 0.55em circle in `--sold`, before "Sold". Same everywhere: card, feature, Step closer, Studio list |
| **Filters** | Underlined dropdowns (Availability, Collection, Sort by) with a thin chevron; no chips |
| **Step closer** | Full-screen dialog on white: image on grey ground left (desktop) or top (phone), details right, top bar "← Back" and "→ Page for this work". → View on your wall under the details. Tap to zoom |
| **Forms** | Underline fields, label above, chip selectors for types |
| **Focus** | 2 px ink outline, offset |

## 7. Motion

- **Minimal.** Content fades in with a 12 px rise over 0.8 s when first scrolled into view; lists stagger by 0.06 s.
- **No parallax, no image wipes, no scroll-driven scenes.** (The gallery walkthrough was removed on 2026-10-14.)
- Step closer: the image grows from its place on the page (0.75 s, power3.out).
- Card hover: the image scales to 1.02.
- **Reduced motion** or motion off: no animation at all.

## 8. Imagery standards

- **Artwork photography:** straight-on, evenly lit, colour-accurate (the Scale Up Art photos), at the highest resolution available, cropped to the canvas edge (the grey ground supplies the "wall").
- **Every image has alt text** describing the work (colour, mark-making, mood).
- **Home hero image:** a wide landscape photo (studio, installation or a detail), at least 2400 px across, darker towards the bottom left so white text reads. Set the hotspot so phones (portrait crop) keep the subject.
- **Collection cover images:** may be an installation or detail shot; used full-bleed in the hero, so they need to work with white text at the bottom left.
- **Never use `docs/references/` photos** (third-party) on the site.

## 9. Do and don't

**Do:**
- Lots of white; pale grey grounds for the work.
- Italic titles.
- Arrow links.
- A red dot for sold work.
- Real sizes.
- Quiet motion.

**Don't:**
- Coloured buttons or backgrounds (black band aside).
- Serif or decorative fonts.
- Rounded corners.
- Badges like "SALE" or "Only 1 left!".
- Pop-ups on arrival.
- Autoplaying sound.
- Stock photos.
- Anything that references therapy.
