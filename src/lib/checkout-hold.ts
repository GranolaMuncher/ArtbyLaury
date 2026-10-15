/**
 * Lets a buyer release their own hold on an original. /api/checkout stores
 * the checkout's random `ref` in a cookie; Stripe's back link, the browser's
 * back button (via /api/checkout-release) and a second "Buy" click from the
 * same browser all use it to end that buyer's checkout instead of leaving the
 * piece held for 30 minutes. The cookie is readable by page scripts so the
 * artwork page only calls the server when there's a hold to release; the ref
 * can do nothing except end its own checkout.
 */
import type { AstroCookies } from 'astro';
import type Stripe from 'stripe';
import { CHECKOUT_MINUTES, expireCheckout } from './stripe';

export const HOLD_COOKIE = 'abl_checkout';
const REF_RE = /^[0-9a-f-]{36}$/;

export function rememberHold(cookies: AstroCookies, ref: string) {
  cookies.set(HOLD_COOKIE, ref, {
    path: '/',
    secure: true,
    sameSite: 'lax',
    maxAge: (CHECKOUT_MINUTES + 1) * 60,
  });
}

/** This browser's checkout ref, if it has one. */
export function readHold(cookies: AstroCookies): string | null {
  const ref = cookies.get(HOLD_COOKIE)?.value ?? '';
  return REF_RE.test(ref) ? ref : null;
}

export function forgetHold(cookies: AstroCookies) {
  cookies.delete(HOLD_COOKIE, { path: '/' });
}

/** Ends the open checkout with this ref, if any. */
export async function releaseHold(stripe: Stripe, ref: string) {
  if (!REF_RE.test(ref)) return;
  const since = Math.floor(Date.now() / 1000) - (CHECKOUT_MINUTES + 1) * 60;
  for await (const s of stripe.checkout.sessions.list({ status: 'open', created: { gte: since }, limit: 100 })) {
    if (s.metadata?.ref === ref) {
      await expireCheckout(stripe, s.id);
      return;
    }
  }
}
