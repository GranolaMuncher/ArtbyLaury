/**
 * POST /api/checkout-release — the browser's back button out of Stripe.
 *
 * The artwork page calls this when it's reached by back/forward navigation
 * and this browser still has a checkout open (see src/lib/checkout-hold.ts),
 * so leaving Stripe that way frees the original just like Stripe's back link.
 */
import type { APIRoute } from 'astro';
import { getStripe } from '../../lib/stripe';
import { readHold, releaseHold, forgetHold } from '../../lib/checkout-hold';

export const prerender = false;

export const POST: APIRoute = async ({ cookies }) => {
  const ref = readHold(cookies);
  const stripe = getStripe();
  if (ref && stripe) {
    try {
      await releaseHold(stripe, ref);
    } catch (err) {
      console.error('[checkout-release] Could not end checkout', err);
    }
  }
  forgetHold(cookies);
  return new Response(null, { status: 204 });
};
