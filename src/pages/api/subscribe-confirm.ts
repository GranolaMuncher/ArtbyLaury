/**
 * GET /api/subscribe-confirm?t=… — the link in the confirmation email.
 * Adds the address to Resend Contacts and shows /newsletter.
 */
import type { APIRoute } from 'astro';
import { verifyToken, addContact } from '../../lib/subscribe';

export const prerender = false;

export const GET: APIRoute = async ({ url, redirect }) => {
  const email = await verifyToken(url.searchParams.get('t') ?? '');
  if (!email) return redirect('/newsletter?error=link', 303);
  const ok = await addContact(email);
  return redirect(ok ? '/newsletter?confirmed=1' : '/newsletter?error=send', 303);
};
