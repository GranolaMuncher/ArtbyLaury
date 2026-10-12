# 05 · Backend schema and data access

Where every kind of data lives, its shape, and who can see it.
Last updated: 2026-10-12 · Related: [02 Technical](02-TECHNICAL_REQUIREMENTS.md) · Privacy policy: `/privacy`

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
| Order alerts (buyer, address, items) | Resend → studio@ inbox | Yes | Same as above | Same | Same |
| Mailing list (email, consent time) | **Resend audience** (planned) | Yes | Resend account users | Until unsubscribe or deletion | Unsubscribe link, or remove in Resend |
| Request logs: IP, path, user agent | **Cloudflare** Workers observability | Yes (IP) | Cloudflare account users | Short (Workers logs) | Expire automatically |
| Browser storage | **None** in production. Stripe sets its own cookies on its checkout page only | n/a | n/a | n/a | n/a |

**Not collected:** analytics, tracking pixels, ad cookies, accounts or passwords.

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
| `width`, `height` | number (in) | required; drives true scale in the walk |
| `depth` | number (in) | optional |
| `framed` | object {width, height, depth} | optional, outer size |
| `description` | text | paragraphs separated by blank lines |
| `featured` | boolean | homepage fallback selection |
| `orderRank` | number | shop order |
| `status` | `available` \| `sold` \| `notForSale` | **set to `sold` automatically by the Stripe webhook** |
| `saleMode` | `buy` \| `inquire` | only when available |
| `price` | number (USD, whole) | original; required for `buy` |
| `soldAt` | datetime | read-only, set by webhook |
| `hasPrints` | boolean | |
| `printVariants[]` | {`_key`, `label`, `price`, `creativehubSku`} | each size is a separate Stripe line item |
| `image` | image (+ `alt`, hotspot, LQIP, palette) | required |
| `gallery[]` | images (+ `alt`) | |

### `collection` (document)
| Field | Type | Notes |
|---|---|---|
| `title`, `slug` | string, slug | URL `/collections/<slug>` |
| `year` | string | e.g. "2024–2026" |
| `intro` | text | entrance text |
| `coverImage` | image | hub and share preview |
| `space` | `gallerySpace` | room style |
| `scenes[]` | `walkthroughScene` | the walk, in order (10–20 stops recommended, warning above 24) |
| `orderRank` | number | |

**`gallerySpace`** (object): `preset` (`skylight` \| `grand` \| `fluorescent`), `wallColor` (hex), `floor` (`pale` \| `raw` \| `oak`), `light` (`neutral` \| `cool` \| `warm`).

**`walkthroughScene`** (object): `artwork` → reference, `transition` (`straight` \| `turnLeft` \| `turnRight` \| `aroundWall` \| `newRoom`), `wall` (`ahead` \| `left` \| `right` \| `freestanding` \| `backOfWall`), `visitors` (boolean).

**Planned for the photo-real engine:** a `roomShot` document with the image (16:9 + 9:16), its room preset, its kind (axis / partition / side wall / doorway / back of wall), the **four corner points** of the hanging area, and the wall's real width in inches. Scenes will pick a room shot (or be matched automatically by kind and preset).

### `exhibition` (document)
`title` · `kind` (solo / group / fair / residency / award / education) · `venue` · `city` · `startDate` (YYYY[-MM[-DD]]) · `endDate` · `link` · `featuredArtworks[]` → artwork · `note`.

### `artistProfile` (single document)
`name` · `portrait` · `statement` · `bio` · `process` · `processImages[]` (+ alt, caption) · `press[]` {title, publication, date, url} · `instagram`.

### `siteSettings` (single document)
`featuredCollection` → collection · `contactEmail` · `mailingListHeading` · `mailingListText` · `heroVideoUrl` (studio video, R2) · `heroPoster` · `heroTagline`.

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
| Resend API key | Sending access, `artbylaury.com` only | Contact + alerts |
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

- **PaymentIntent metadata:** `slug`, `kind`, plus `creativehubOrderId` after automatic fulfilment (idempotency).
- **Webhook events:** `checkout.session.completed`, `checkout.session.async_payment_succeeded` (snapshot payload).

**Endpoints:**

| Mode | Endpoint | Status |
|---|---|---|
| Test | `https://artbylaury.nicholastday.workers.dev/api/stripe-webhook` | Live |
| Live | `https://artbylaury.com/api/stripe-webhook` | To be created at launch |

## 5. Data flows

- **Purchase:** browser → `/api/checkout` (Sanity, uncached read) → Stripe Checkout → Stripe webhook → `/api/stripe-webhook`. The webhook then:
  - **Original:** Sanity `status: sold` + `soldAt`.
  - **Print:** Creativehub order (or manual email).
  - **Always:** Resend alert → studio@.
- **Inquiry:** browser → `/api/contact` → Resend → studio@ (reply-to = sender). Nothing is stored by the site.
- **Mailing list (planned):** browser → `/api/subscribe` → Resend audience. Double opt-in is recommended.
