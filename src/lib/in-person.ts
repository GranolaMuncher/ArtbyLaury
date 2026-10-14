/**
 * In-person sales: Laury turns this on for her own phone at /in-person with
 * a secret code and the venue address. While it's on, "Buy original" on that
 * phone opens a checkout with no shipping (collected in person) and sales tax
 * worked out at the venue. Nobody else can turn it on without the code.
 */
import type { AstroCookies } from 'astro';
import { IN_PERSON_CODE, STRIPE_AUTOMATIC_TAX } from 'astro:env/server';
import { getStripe } from './stripe';

const COOKIE = 'abl_in_person';
const HOURS = 12;

export interface Venue {
  name: string;
  line1: string;
  city: string;
  state: string;
  postal_code: string;
}

interface Stored {
  code: string;
  venue: Venue;
  until: number;
}

export const inPersonAvailable = () => Boolean(IN_PERSON_CODE);

export function codeMatches(code: string): boolean {
  return Boolean(IN_PERSON_CODE) && code === IN_PERSON_CODE;
}

/** The venue, if in-person sales are on for this device. */
export function readInPerson(cookies: AstroCookies): (Venue & { until: number }) | null {
  if (!IN_PERSON_CODE) return null;
  try {
    const s = cookies.get(COOKIE)?.json() as Stored | undefined;
    if (!s || s.code !== IN_PERSON_CODE || s.until < Date.now()) return null;
    const v = s.venue;
    if (!v?.line1 || !v.city || !v.state || !v.postal_code) return null;
    return { ...v, until: s.until };
  } catch {
    return null;
  }
}

export function turnOnInPerson(cookies: AstroCookies, code: string, venue: Venue) {
  const stored: Stored = { code, venue, until: Date.now() + HOURS * 3600_000 };
  cookies.set(COOKIE, JSON.stringify(stored), {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: HOURS * 3600,
  });
}

export function turnOffInPerson(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/' });
}

// States with no statewide sales tax (Alaska has some local taxes; check per event).
const NO_SALES_TAX = ['OR', 'MT', 'NH', 'DE', 'AK'];

/**
 * Warns when checkout would charge $0 tax at this venue: Stripe Tax only
 * collects in states with an active registration in Stripe.
 */
export async function taxWarning(state: string): Promise<string | null> {
  if (NO_SALES_TAX.includes(state)) return null;
  if (STRIPE_AUTOMATIC_TAX !== 'on') return 'Sales tax is switched off on this site, so checkout won’t charge any.';
  const stripe = getStripe();
  if (!stripe) return null;
  try {
    const regs = await stripe.tax.registrations.list({ status: 'active', limit: 100 });
    if (regs.data.some((r) => r.country === 'US' && r.country_options.us?.state === state)) return null;
    return `You aren’t registered to collect sales tax in ${state} in Stripe, so checkout will charge $0 tax here. Before selling, register with ${state} (many states offer a temporary event permit, or the organizer may collect for you) and add it in Stripe → Tax → Registrations.`;
  } catch (err) {
    console.error('[in-person] Could not read tax registrations', err);
    return 'Couldn’t check your Stripe tax registrations just now. Make sure you’re registered in this state before selling.';
  }
}

export const venueLabel = (v: Venue) => [v.name, `${v.line1}, ${v.city}, ${v.state} ${v.postal_code}`].filter(Boolean).join(' · ');
