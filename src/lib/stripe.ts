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
  creativehubProductId?: string;
  creativehubPrintOptionId?: string;
}
