/**
 * POST /api/checkout — creates a Stripe Checkout Session and redirects to it.
 *
 * The price is always read from Sanity on the server (never trusted from the
 * browser), and sold originals are refused.
 *
 * Originals are held for one buyer at a time: while someone has an open
 * checkout for a piece, others are told to try again shortly. On a device
 * with in-person sales turned on (/in-person), the in-person buyer takes
 * priority and any online checkout for the piece is ended. A buyer who left
 * their own checkout open (e.g. with the browser's back button) isn't blocked
 * by it: that checkout is ended and a new one opened.
 */
import type { APIRoute } from 'astro';
import type Stripe from 'stripe';
import { STRIPE_SHIPPING_RATE_ORIGINALS, STRIPE_SHIPPING_RATE_PRINTS, STRIPE_AUTOMATIC_TAX } from 'astro:env/server';
import { getArtwork, sanityConfigured } from '../../lib/sanity';
import { imageUrl } from '../../lib/image';
import { getStripe, openCheckoutsFor, expireCheckout, CHECKOUT_MINUTES, type OrderMetadata } from '../../lib/stripe';
import { readInPerson, venueLabel } from '../../lib/in-person';
import { readHold, rememberHold } from '../../lib/checkout-hold';
import { originalBuyable, printsOnOffer, variantAvailable, editionLabel } from '../../lib/types';
import { formatDimensions } from '../../lib/format';
import { site } from '../../config/site';
import { buyingOpen, isPreviewHost } from '../../lib/preview';

export const prerender = false;

// Countries you ship to. Originals: domestic by default; prints: Creativehub ships worldwide.
const ORIGINAL_COUNTRIES: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] = ['US'];
const PRINT_COUNTRIES: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] = [
  'US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'DE', 'FR', 'NL', 'BE', 'ES', 'IT', 'SE', 'DK', 'NO', 'CH', 'AT',
];

// Stripe Tax. Off until Tax → Settings has a head office address (Checkout
// errors without it) and a registration is Collecting (otherwise tax is $0).
const automaticTax = STRIPE_AUTOMATIC_TAX === 'on';

// Final-sale terms, shown above the Pay button so they're agreed at the time of purchase.
const saleTerms = (kind: 'original' | 'print', inPerson: boolean) =>
  inPerson
    ? 'Final sale. You have inspected this work before buying it.'
    : kind === 'original'
    ? 'Final sale. Report a work that isn’t as described within 3 days of delivery, and any damage in transit within 48 hours of the carrier’s delivery time (refunded in full).'
    : `Final sale; made to order. Report damage within 48 hours of the carrier’s delivery time to ${site.printsEmail} for a free replacement.`;

/**
 * Originals take only payments that confirm at once (cards, including Apple
 * Pay and Google Pay, and Link). A delayed method such as a bank debit would
 * end the checkout, and with it the hold, while the money is still pending,
 * letting a second buyer pay for the same piece.
 */
const INSTANT_METHODS: Stripe.Checkout.SessionCreateParams.AllowedPaymentMethodType[] = ['card', 'link'];

/**
 * The terms tick-box needs a Terms of Service URL in the Stripe dashboard
 * (Settings → Business → Public details). Without one Stripe refuses the
 * session, so fall back to the terms text alone rather than block the sale.
 */
async function createSession(
  stripe: Stripe,
  params: Stripe.Checkout.SessionCreateParams,
  fallbackMessage: string,
): Promise<Stripe.Checkout.Session> {
  try {
    return await stripe.checkout.sessions.create(params);
  } catch (err) {
    const message = (err as { message?: string }).message ?? '';
    if (params.consent_collection && /terms of service/i.test(message)) {
      console.error('[checkout] Terms tick-box unavailable: set the Terms of Service URL in Stripe → Settings → Public details.', err);
      return createSession(
        stripe,
        { ...params, consent_collection: undefined, custom_text: { submit: { message: fallbackMessage } } },
        fallbackMessage,
      );
    }
    throw err;
  }
}

export const POST: APIRoute = async ({ request, url, redirect, cookies }) => {
  const form = await request.formData();
  const slug = String(form.get('slug') ?? '');
  const variantKey = form.get('variant') ? String(form.get('variant')) : undefined;
  // Older forms didn't send `kind`; a chosen print size implies a print.
  const kind = form.get('kind') === 'print' || (!form.get('kind') && variantKey) ? 'print' : 'original';
  // On the private preview address only, a failure also carries a short reason in the URL, so a test purchase
  // shows what went wrong without digging through logs. The public site never shows it.
  const back = (status: string, reason?: string) =>
    redirect(
      `/artwork/${encodeURIComponent(slug)}?checkout=${status}` +
        (reason && isPreviewHost(url) ? `&reason=${encodeURIComponent(reason.slice(0, 160))}` : ''),
      303,
    );
  const stripeReason = (err: unknown) => {
    const e = err as { type?: string; code?: string; param?: string; message?: string };
    return [e.type, e.code, e.param, e.message].filter(Boolean).join(' | ');
  };

  // Sample works aren't sold on the public site (the private preview address still allows test purchases).
  if (!buyingOpen(url)) return back('preview');

  const stripe = getStripe();
  if (!stripe) {
    console.error('[checkout] STRIPE_SECRET_KEY is not set on this deployment');
    return back('error', 'STRIPE_SECRET_KEY not set');
  }
  if (!slug) return back('error');

  // Fresh (uncached) read so price and sold status are current.
  const artwork = await getArtwork(slug, { fresh: sanityConfigured });
  if (!artwork) return back('unavailable');

  const image = imageUrl(artwork.image, 1200);
  const images = image?.startsWith('https://') ? [image] : undefined;

  let lineItem: Stripe.Checkout.SessionCreateParams.LineItem;
  let metadata: OrderMetadata;
  let shippingRate: string | undefined;
  let countries: typeof ORIGINAL_COUNTRIES;
  const venue = kind === 'original' ? readInPerson(cookies) : null;
  const ref = crypto.randomUUID();

  if (kind === 'original') {
    if (!originalBuyable(artwork)) return back('unavailable');
    // Never ship an original free by accident (in person, nothing is shipped).
    if (!venue && !STRIPE_SHIPPING_RATE_ORIGINALS) {
      console.error('[checkout] STRIPE_SHIPPING_RATE_ORIGINALS is not set: originals can’t be sold online until it is.');
      return back('error', 'STRIPE_SHIPPING_RATE_ORIGINALS not set');
    }
    try {
      const mine = readHold(cookies);
      const open = await openCheckoutsFor(stripe, artwork._id);
      if (!venue && open.some((s) => s.metadata?.ref !== mine)) return back('reserved');
      // Only this browser's own checkout (or in person): end it and start fresh.
      // In person, the buyer standing there wins over an online checkout.
      await Promise.all(open.map((s) => expireCheckout(stripe, s.id)));
    } catch (err) {
      console.error('[checkout] Could not check open checkouts', err);
      return back('error', `open checkouts: ${stripeReason(err)}`);
    }
    lineItem = {
      quantity: 1,
      price_data: {
        currency: 'usd',
        tax_behavior: 'exclusive', // sales tax is added on top of the listed price
        unit_amount: Math.round(artwork.price! * 100),
        product_data: {
          name: artwork.title,
          description: [artwork.medium, formatDimensions(artwork), 'Original painting', venue && 'Collected in person']
            .filter(Boolean)
            .join(' · '),
          images,
        },
      },
    };
    metadata = { kind: 'original', artworkId: artwork._id, slug, title: artwork.title, ref };
    if (venue) Object.assign(metadata, { pickup: 'yes', venue: venueLabel(venue).slice(0, 500) });
    shippingRate = STRIPE_SHIPPING_RATE_ORIGINALS;
    countries = ORIGINAL_COUNTRIES;
  } else {
    const variant = printsOnOffer(artwork).find((v) => v._key === variantKey);
    // Sold out, or a limited edition whose website count has reached its size.
    if (!variant || !variantAvailable(variant)) return back('unavailable');
    const printLabel = `${editionLabel(variant)} · ${variant.label}`;
    lineItem = {
      quantity: 1,
      price_data: {
        currency: 'usd',
        tax_behavior: 'exclusive', // sales tax is added on top of the listed price
        unit_amount: Math.round(variant.price * 100),
        product_data: { name: `${artwork.title} — Print`, description: printLabel, images },
      },
    };
    metadata = {
      kind: 'print',
      artworkId: artwork._id,
      slug,
      title: artwork.title,
      variantKey: variant._key,
      variantLabel: printLabel.slice(0, 500),
      edition: variant.edition === 'limited' ? 'limited' : undefined,
      creativehubSku: variant.creativehubSku,
      ref,
    };
    shippingRate = STRIPE_SHIPPING_RATE_PRINTS;
    countries = PRINT_COUNTRIES;
  }

  try {
    // In person, tax is worked out at the venue: Stripe Tax uses the address of
    // a one-off customer record (a fresh one each time, so no buyer details carry over).
    const customer =
      venue && automaticTax
        ? await stripe.customers.create({
            description: `In-person sale · ${venueLabel(venue)}`.slice(0, 350),
            address: { line1: venue.line1, city: venue.city, state: venue.state, postal_code: venue.postal_code, country: 'US' },
            shipping: {
              name: venue.name || 'In-person sale',
              address: { line1: venue.line1, city: venue.city, state: venue.state, postal_code: venue.postal_code, country: 'US' },
            },
          })
        : undefined;

    const policies = `[Terms of Sale](${url.origin}/terms) and [Shipping & Returns](${url.origin}/shipping-returns) policy`;
    const params: Stripe.Checkout.SessionCreateParams = {
      mode: 'payment',
      line_items: [lineItem],
      // A filter on the methods switched on in the dashboard (Link is skipped if it's off).
      allowed_payment_method_types: kind === 'original' ? INSTANT_METHODS : undefined,
      metadata: Object.fromEntries(Object.entries(metadata).filter(([, v]) => v !== undefined)) as Record<string, string>,
      payment_intent_data: { metadata: { slug, kind: metadata.kind } },
      customer: customer?.id,
      shipping_address_collection: venue ? undefined : { allowed_countries: countries },
      shipping_options: !venue && shippingRate ? [{ shipping_rate: shippingRate }] : undefined,
      phone_number_collection: { enabled: true },
      automatic_tax: { enabled: automaticTax },
      billing_address_collection: 'auto',
      // Short expiry limits the window in which two buyers race for an original.
      expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_MINUTES * 60,
      success_url: `${url.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      // The buyer must tick a box agreeing to the terms before Pay works; Stripe
      // records the acceptance on the session (evidence if a charge is disputed).
      consent_collection: { terms_of_service: 'required' },
      custom_text: {
        submit: { message: saleTerms(kind, Boolean(venue)) },
        terms_of_service_acceptance: {
          message: `I understand this is a final sale and agree to the ${policies}.`,
        },
      },
      // Goes through /api/checkout-cancel so backing out releases the hold straight away.
      cancel_url: `${url.origin}/api/checkout-cancel?slug=${encodeURIComponent(slug)}&ref=${ref}`,
    };
    const session = await createSession(
      stripe,
      params,
      `${saleTerms(kind, Boolean(venue))} By completing your purchase you agree to the ${policies}.`,
    );
    if (!session.url) return back('error', 'no session url');

    // Two buyers can click at the same instant. Re-check: the earlier checkout
    // keeps the piece (or the in-person one, which ends any other).
    if (kind === 'original') {
      const rivals = (await openCheckoutsFor(stripe, artwork._id)).filter((s) => s.id !== session.id);
      if (venue) {
        await Promise.all(rivals.map((s) => expireCheckout(stripe, s.id)));
      } else if (rivals.some((s) => s.metadata?.pickup === 'yes' || s.created < session.created || (s.created === session.created && s.id < session.id))) {
        await expireCheckout(stripe, session.id);
        return back('reserved');
      }
    }

    if (kind === 'original') rememberHold(cookies, ref);
    return redirect(session.url, 303);
  } catch (err) {
    console.error('[checkout] Stripe error', err);
    return back('error', stripeReason(err));
  }
};
