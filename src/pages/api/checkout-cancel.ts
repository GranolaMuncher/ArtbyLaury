/**
 * GET /api/checkout-cancel — Stripe Checkout's "back" link.
 *
 * Ends the buyer's checkout so an original they backed out of is free for
 * the next person at once, instead of being held until it expires. The
 * random `ref` (set at checkout) means only that buyer's link can end it.
 */
import type { APIRoute } from 'astro';
import { getStripe, expireCheckout, CHECKOUT_MINUTES } from '../../lib/stripe';

export const prerender = false;

export const GET: APIRoute = async ({ url, redirect }) => {
  const slug = url.searchParams.get('slug') ?? '';
  const ref = url.searchParams.get('ref') ?? '';
  const stripe = getStripe();

  if (stripe && /^[0-9a-f-]{36}$/.test(ref)) {
    try {
      const since = Math.floor(Date.now() / 1000) - (CHECKOUT_MINUTES + 1) * 60;
      for await (const s of stripe.checkout.sessions.list({ status: 'open', created: { gte: since }, limit: 100 })) {
        if (s.metadata?.ref === ref) {
          await expireCheckout(stripe, s.id);
          break;
        }
      }
    } catch (err) {
      console.error('[checkout-cancel] Could not end checkout', err);
    }
  }

  return redirect(slug ? `/artwork/${encodeURIComponent(slug)}?checkout=cancelled` : '/works', 303);
};
