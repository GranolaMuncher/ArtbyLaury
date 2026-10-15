/**
 * GET /api/checkout-cancel — Stripe Checkout's "back" link.
 *
 * Ends the buyer's checkout so an original they backed out of is free for
 * the next person at once, instead of being held until it expires. The
 * random `ref` (set at checkout) means only that buyer's link can end it.
 */
import type { APIRoute } from 'astro';
import { getStripe } from '../../lib/stripe';
import { releaseHold, forgetHold } from '../../lib/checkout-hold';

export const prerender = false;

export const GET: APIRoute = async ({ url, redirect, cookies }) => {
  const slug = url.searchParams.get('slug') ?? '';
  const ref = url.searchParams.get('ref') ?? '';
  const stripe = getStripe();

  if (stripe) {
    try {
      await releaseHold(stripe, ref);
    } catch (err) {
      console.error('[checkout-cancel] Could not end checkout', err);
    }
  }
  forgetHold(cookies);

  return redirect(slug ? `/artwork/${encodeURIComponent(slug)}?checkout=cancelled` : '/works', 303);
};
