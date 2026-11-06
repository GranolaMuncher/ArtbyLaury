import Stripe from 'stripe';
import { STRIPE_SECRET_KEY } from 'astro:env/server';

/** Stripe client configured for the Workers runtime (fetch + Web Crypto). */
export function getStripe(): Stripe | null {
  if (!STRIPE_SECRET_KEY) return null;
  return new Stripe(STRIPE_SECRET_KEY, {
    httpClient: Stripe.createFetchHttpClient(),
    appInfo: { name: 'artbylaury.com' },
  });
}

export const cryptoProvider = Stripe.createSubtleCryptoProvider();

/** Metadata attached to every Checkout Session; read back by the webhook. */
export interface OrderMetadata {
  kind: 'original' | 'print';
  artworkId: string;
  slug: string;
  title: string;
  variantKey?: string;
  variantLabel?: string;
  creativehubSku?: string;
  /** `limited` for a limited-edition print: the webhook counts the sale. */
  edition?: 'limited';
  /** Random per-checkout reference; lets the cancel link release this checkout's hold. */
  ref?: string;
  /** `yes` for an in-person sale: collected at the venue, nothing shipped. */
  pickup?: 'yes';
  /** In-person venue, for the studio email. */
  venue?: string;
}

/** Checkout sessions last 30 minutes (Stripe's minimum), so a hold on an original lasts at most that long. */
export const CHECKOUT_MINUTES = 30;

/** Open (unpaid, unexpired) checkouts for one original. */
export async function openCheckoutsFor(stripe: Stripe, artworkId: string): Promise<Stripe.Checkout.Session[]> {
  const since = Math.floor(Date.now() / 1000) - (CHECKOUT_MINUTES + 1) * 60;
  const open: Stripe.Checkout.Session[] = [];
  for await (const s of stripe.checkout.sessions.list({ status: 'open', created: { gte: since }, limit: 100 })) {
    if (s.metadata?.artworkId === artworkId && s.metadata?.kind === 'original') open.push(s);
  }
  return open;
}

/** Ends a checkout early. Ignores ones that already completed or expired. */
export async function expireCheckout(stripe: Stripe, id: string) {
  await stripe.checkout.sessions.expire(id).catch(() => undefined);
}
