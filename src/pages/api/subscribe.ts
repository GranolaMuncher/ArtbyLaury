/**
 * POST /api/subscribe — mailing-list signup. Sends a confirm link
 * (double opt-in, see src/lib/subscribe.ts) and redirects to /newsletter.
 */
import type { APIRoute } from 'astro';
import { sendConfirmation } from '../../lib/subscribe';

export const prerender = false;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request, redirect, url }) => {
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 200);

  // Spam: honeypot filled. Look successful so bots learn nothing.
  if (String(form.get('website') ?? '')) return redirect('/newsletter?sent=1', 303);
  if (!EMAIL_RE.test(email)) return redirect('/newsletter?error=email', 303);

  const ok = await sendConfirmation(email, url.origin);
  return redirect(ok ? '/newsletter?sent=1' : '/newsletter?error=send', 303);
};
