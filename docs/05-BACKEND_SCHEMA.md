# 05 · Backend schema and data access

Where every kind of data lives, its shape, and who can see it.
Last updated: 2026-11-06 · Related: [02 Technical](02-TECHNICAL_REQUIREMENTS.md) · Privacy policy: `/privacy`

> **Any change to a Sanity schema, Stripe metadata, a stored field, a third-party service, or who has access updates this file in the same change.** Keep `/privacy` consistent with §1.

---

## 1. Where client data lives

**Golden rule:** no personal data in Sanity. Its dataset is **public**: anyone can query it.

| Data | Stored in | Contains personal data? | Who can see it | Kept for | How to delete |
|---|---|---|---|---|---|
| Artworks, collections, exhibitions, artist profile, settings | **Sanity** (`kzaaolu7` / `production`, public) | **No.** Never put buyer or inquirer details here | Anyone (public API); editors in Studio | Indefinitely | Delete in Studio |
| Payments, buyer name, email, phone, billing and shipping address | **Stripe** | Yes | Stripe dashboard users (§3) | Stripe's retention (required for tax and accounting) | Stripe dashboard → customer → delete (keeps legally required records) |
| Card numbers | **Stripe only** | Yes | Nobody on our side; never touches our servers | Stripe | n/a |
| Print orders: name, shipping address, phone, email | **Creativehub** (once the API is live; today, entered manually) | Yes | Creativehub account users | Creativehub's retention | Ask Creativehub |
| Contact and inquiry messages: name, email, message | **Resend** (delivery log) → **Google Workspace** inbox studio@ | Yes | Resend account users; the Workspace user (Laury's account + studio@ alias) | Gmail: until deleted. Resend: their log retention | Delete the email; Resend logs expire |
| Print claims: buyer email, order reference, photos | Buyer → **prints@artbylaury.com** (alias on the Workspace account) → forwarded by the studio to **Creativehub** | Yes | Workspace user; Creativehub support | Gmail: until deleted; Creativehub's retention | Delete the email; ask Creativehub |
| Order alerts (buyer, address, items) | Resend → studio@ inbox | Yes | Same as above | Same | Same |
| Buyer order confirmation (name, email, address, item, amounts) | Resend → the buyer's inbox (copy in Resend's delivery log) | Yes | Resend account users | Resend's log retention | Resend logs expire |
| Mailing list (email, consent time) | **Resend Contacts** (added after the confirm link is clicked) | Yes | Resend account users | Until unsubscribe or deletion | Unsubscribe link, or remove in Resend |
| Request logs: IP, path, user agent | **Cloudflare** Workers observability | Yes (IP) | Cloudflare account users | Short (Workers logs) | Expire automatically |
| Visit counts: page, referrer, country, device, browser, button clicks (`data-umami-event`) | **Umami Cloud** (cookieless; honours Do Not Track; live domain only) | No (no cookies or IDs stored on the device) | Umami account users | Umami's plan retention | Delete the site's data in Umami |
| Browser storage | Visitors: only while checking out an original, an `abl_checkout` cookie (a random checkout reference, 31 minutes) so they can release their own hold. Laury's own device, after she turns on `/in-person`: an HttpOnly cookie with the code and venue address for 12 hours. Stripe sets its own cookies on its checkout page | No | That device only | 31 minutes (checkout); 12 hours (in person) | Turn off at `/in-person` |

**Not collected:** tracking pixels, ad cookies, accounts or passwords. Analytics are allowed since 2026-10-14 (see 01 §5a); Umami is the only one so far. Add a row here and update `/privacy` for any new one.

**Separation:** none of these accounts, lists or inboxes are shared with Laury's therapy practice.

## 2. Sanity content model (source of truth for the site)

Schemas: `studio/schemaTypes/`. Queries: `src/lib/sanity.ts`. Types: `src/lib/types.ts`.

### `artwork` (document)
| Field | Type | Notes |
|---|---|---|
| `title` | string | required |
| `slug` | slug | required; URL `/artwork/<slug>` |
| `year` | number | |
| `medium` | string | |
| `width`, `height` | number (in) | required; shown as real size |
| `depth` | number (in) | optional |
| `framed` | object {width, height, depth} | optional, outer size |
| `description` | text | paragraphs separated by blank lines |
| `featured` | boolean | homepage fallback selection |
| `orderRank` | number | shop order |
| `status` | `available` \| `sold` \| `notForSale` | **set to `sold` automatically by the Stripe webhook** |
| `saleMode` | `buy` \| `inquire` | only when available |
| `price` | number (USD, whole) | original; required for `buy` |
| `soldAt` | datetime | read-only, set by webhook |
| `soldSession` | string | read-only, set by webhook: the Stripe Checkout Session ID (`cs_…`) that bought the original. Not personal data; tells a repeated Stripe event from a second buyer |
| `hasPrints` | boolean | |
| `printVariants[]` | {`_key`, `label`, `price`, `creativehubSku`, `edition` (`open` \| `limited`), `editionSize`, `editionSold`, `soldOut`} | each size is a separate Stripe line item; `editionSold` is incremented by the webhook for website sales of a limited size (a count only, no buyer data) |
| `image` | image (+ `alt`, hotspot, LQIP, palette) | required |
| `gallery[]` | images (+ `alt`) | |

### `collection` (document)
| Field | Type | Notes |
|---|---|---|
| `title`, `slug` | string, slug | URL `/collections/<slug>` |
| `subtitle` | string | shown in italic under the title |
| `year` | string | e.g. "2024–2026" |
| `intro` | text | "About the collection" |
| `coverImage` | image | full-bleed hero, hub and share preview; falls back to the first work |
| `artworks[]` | references → artwork (unique) | the works, in the order shown |
| `orderRank` | number | |

Changed 2026-10-14: `space` (`gallerySpace`) and `scenes[]` (`walkthroughScene`) were removed with the walkthrough, replaced by `artworks[]` and `subtitle`. No migration was needed (no collections existed yet). An artwork's collections are found by reverse reference.

### `exhibition` (document)
`title` · `kind` (solo / group / fair / residency / award / education) · `venue` · `city` · `startDate` (YYYY[-MM[-DD]]) · `endDate` · `link` · `featuredArtworks[]` → artwork · `note`.

### `artistProfile` (single document)
`name` · `headline` · `headlineEmphasis` · `lead` · `portrait` (+ alt, caption) · `bio` · `statement` · `pillars[]` {title, text} (max 4) · `process` · `processImages[]` (+ alt, caption) · `press[]` {title, publication, date, url} · `instagram`. All public content; no personal data beyond what Laury chooses to publish.

### `siteSettings` (single document)
`heroImage` (image + hotspot + alt; home splash, wall to wall) · `heroShowText` (boolean, default on: artist name + tagline over the image) · `heroTagline` (line under the name) · `welcomeText` (line under "Welcome") · `featuredCollection` → collection (currently unused) · `contactEmail` · `mailingListHeading` · `mailingListText` (currently unused; the footer has its own newsletter line) · `heroVideoUrl` (studio video, R2) · `heroPoster`. The hero video fields are not shown on home since 2026-10-14; kept for the studio video on About (`HeroVideo` component).

## 3. Who can see what (access)

| Person | Sanity | Stripe | Cloudflare | Resend | Google Workspace (studio@) | Creativehub | GitHub repo |
|---|---|---|---|---|---|---|---|
| **Nicholas** | Admin | Admin | Admin (Worker, DNS, R2) | Admin | Admin | Admin | Owner |
| **Laury** | Viewer/Editor (has seen it; Nicholas manages) | Optional: view payouts | none | none | Mailbox user (receives studio@) | Optional | none |
| **The public** | Read published content via API | none | none | none | none | none | none |

- **Grant the least access needed.** New collaborators get named accounts, never shared logins.
- **API credentials** (names only; values live in Cloudflare secrets, see [02](02-TECHNICAL_REQUIREMENTS.md) §3):

| Credential | Scope | Used by |
|---|---|---|
| Sanity token "website" | Editor | Webhook only, to set sold |
| Stripe secret key | Restricted to the account | Checkout + webhook |
| Stripe webhook secret | One endpoint | Webhook signature check |
| Resend API key | Full access (needed to add mailing-list contacts; was Sending access) | Contact, alerts, mailing list |
| Creativehub key | Not set until the integration is verified | Print orders |

- **Rotation:**
  1. Create the new key in the provider.
  2. `npx wrangler secret put NAME`.
  3. Delete the old key.
  4. Note the date here.

## 4. Payment data contract (Stripe)

**Checkout Session `metadata`**, set by `/api/checkout` and read by `/api/stripe-webhook`:

| Key | Values |
|---|---|
| `kind` | `original` \| `print` |
| `artworkId` | Sanity `_id` |
| `slug` | artwork slug |
| `title` | artwork title |
| `variantKey`, `variantLabel` | print only |
| `creativehubSku` | print only, when set in Sanity |
| `ref` | random per-checkout ID; the cancel link uses it to end that checkout |
| `pickup` | `yes` for an in-person sale (original only) |
| `venue` | in-person venue name and address (original only; no buyer data) |

- **Open-checkout lookup:** `/api/checkout` lists open Checkout Sessions from the last 31 minutes and matches `metadata.artworkId` + `kind=original` to hold an original for one buyer.
- **In-person customers:** each in-person checkout (with Stripe Tax on) creates a new Stripe Customer holding only the venue address, so tax is charged at the venue. Never reused, so no buyer's details carry over to the next.

- **PaymentIntent metadata:** `slug`, `kind`, plus `creativehubOrderId` after automatic fulfilment (idempotency).
- **Webhook events:** `checkout.session.completed`, `checkout.session.async_payment_succeeded` (snapshot payload). Sessions without `kind` = `original` or `print` (Payment Links, Dashboard sales) get a 200 and are ignored.

**Endpoints:**

| Mode | Endpoint | Status |
|---|---|---|
| Test | `https://artbylaury.nicholastday.workers.dev/api/stripe-webhook` | Live |
| Live | `https://artbylaury.com/api/stripe-webhook` | To be created at launch |

## 5. Data flows

- **Purchase:** browser → `/api/checkout` (Sanity, uncached read) → Stripe Checkout → Stripe webhook → `/api/stripe-webhook`. The webhook then:
  - **Original:** Sanity `status: sold` + `soldAt` + `soldSession` (Checkout Session ID only).
  - **Print:** Creativehub order (or manual email).
  - **Always:** Resend alert → studio@.
  - **Then:** Resend order confirmation → buyer (not for a double-sold original).
- **Inquiry:** browser → `/api/contact` → Resend → studio@ (reply-to = sender). Nothing is stored by the site.
- **Mailing list:** browser → `/api/subscribe` → confirm email (signed link, valid 7 days; nothing stored) → `/api/subscribe-confirm` → Resend Contacts (+ `RESEND_SEGMENT_ID` segment if set). Send newsletters as Resend Broadcasts; Resend adds the unsubscribe link.
