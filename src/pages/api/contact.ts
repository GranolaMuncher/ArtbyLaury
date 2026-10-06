/**
 * POST /api/contact — collector, gallery and commission inquiries via Resend.
 * Accepts form posts; replies with JSON for fetch() or a redirect without JS.
 */
import type { APIRoute } from 'astro';
import { CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } from 'astro:env/server';
import { getResend } from '../../lib/email';
import { escapeHtml } from '../../lib/format';

export const prerender = false;

const TYPE_LABELS: Record<string, string> = {
  acquisition: 'Acquisition',
  commission: 'Commission',
  gallery: 'Gallery / Curatorial',
  similar: 'Similar works',
  press: 'Press',
  other: 'Other',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = request.headers.get('accept')?.includes('application/json');
  const done = (ok: boolean, status = ok ? 200 : 400) =>
    wantsJson
      ? Response.json({ ok }, { status })
      : redirect(ok ? '/contact?sent=1' : '/contact?error=1', 303);

  const form = await request.formData();
  const field = (k: string, max: number) => String(form.get(k) ?? '').trim().slice(0, max);

  const name = field('name', 120);
  const email = field('email', 200);
  const type = TYPE_LABELS[field('type', 20)] ? field('type', 20) : 'other';
  const artwork = field('artwork', 120);
  const message = field('message', 5000);

  // Spam: honeypot filled, or submitted faster than a human could type.
  const started = Number(form.get('started'));
  if (field('website', 200) || (started && Date.now() - started < 3000)) return done(true);

  if (!name || !EMAIL_RE.test(email) || message.length < 2) return done(false);

  const resend = getResend();
  if (!resend || !CONTACT_TO_EMAIL) {
    console.error('[contact] RESEND_API_KEY / CONTACT_TO_EMAIL not set');
    return done(false, 503);
  }

  const subject = `${TYPE_LABELS[type]} inquiry — ${name}${artwork ? ` · ${artwork}` : ''}`;
  const html = `
    <div style="font-family:Georgia,serif;max-width:560px">
      <p style="text-transform:uppercase;letter-spacing:.2em;font-size:11px;color:#888">${escapeHtml(TYPE_LABELS[type])} inquiry</p>
      <h2 style="font-weight:400">${escapeHtml(name)}</h2>
      <p><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      ${artwork ? `<p><strong>Artwork:</strong> ${escapeHtml(artwork)}</p>` : ''}
      <p style="white-space:pre-wrap;font-family:system-ui,sans-serif;line-height:1.6">${escapeHtml(message)}</p>
    </div>`;

  const { error } = await resend.emails.send({
    from: CONTACT_FROM_EMAIL,
    to: CONTACT_TO_EMAIL,
    replyTo: email,
    subject,
    html,
  });

  if (error) {
    console.error('[contact] Resend error', error);
    return done(false, 502);
  }
  return done(true);
};
