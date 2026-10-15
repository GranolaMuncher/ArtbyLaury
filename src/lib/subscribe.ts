/**
 * Mailing list with double opt-in. /api/subscribe emails a signed confirm
 * link; /api/subscribe-confirm checks the signature and only then adds the
 * address to Resend Contacts (and the RESEND_SEGMENT_ID segment, if set).
 * Nothing is stored until the link is clicked. Unsubscribes are handled by
 * Resend's own link in every broadcast.
 */
import { RESEND_API_KEY, RESEND_SEGMENT_ID, CONTACT_FROM_EMAIL } from 'astro:env/server';
import { getResend } from './email';
import { escapeHtml } from './format';

const DAYS = 7;

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// Signing key derived from the Resend key, so no extra secret is needed.
// Rotating the Resend key only invalidates links not yet clicked.
async function key() {
  const raw = new TextEncoder().encode(`artbylaury-subscribe:${RESEND_API_KEY}`);
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function signToken(email: string): Promise<string> {
  const body = b64url(new TextEncoder().encode(JSON.stringify({ e: email, t: Date.now() })));
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await key(), new TextEncoder().encode(body)));
  return `${body}.${b64url(sig)}`;
}

/** The email in a valid, unexpired token; otherwise null. */
export async function verifyToken(token: string): Promise<string | null> {
  try {
    const [body, sig] = token.split('.');
    if (!body || !sig) return null;
    const ok = await crypto.subtle.verify('HMAC', await key(), fromB64url(sig), new TextEncoder().encode(body));
    if (!ok) return null;
    const { e, t } = JSON.parse(new TextDecoder().decode(fromB64url(body)));
    if (typeof e !== 'string' || typeof t !== 'number' || Date.now() - t > DAYS * 86400_000) return null;
    return e;
  } catch {
    return null;
  }
}

/** Email the confirm link. Returns false if it couldn't be sent. */
export async function sendConfirmation(email: string, origin: string): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    console.error('[subscribe] RESEND_API_KEY not set');
    return false;
  }
  const link = `${origin}/api/subscribe-confirm?t=${encodeURIComponent(await signToken(email))}`;
  const { error } = await resend.emails.send({
    from: CONTACT_FROM_EMAIL,
    to: email,
    subject: 'Confirm your subscription to Art by Laury',
    html: `
      <div style="font-family:Helvetica,Arial,sans-serif;max-width:520px;line-height:1.6;color:#000">
        <p>Please confirm you'd like to hear about new work and exhibitions from Laury.</p>
        <p><a href="${escapeHtml(link)}" style="display:inline-block;background:#000;color:#fff;padding:10px 20px;text-decoration:none">Confirm subscription</a></p>
        <p style="color:#6e6e6e;font-size:13px">If you didn't ask for this, ignore this email and you won't be added. The link works for ${DAYS} days.</p>
      </div>`,
    text: `Please confirm you'd like to hear about new work and exhibitions from Laury:\n\n${link}\n\nIf you didn't ask for this, ignore this email and you won't be added. The link works for ${DAYS} days.`,
  });
  if (error) console.error('[subscribe] Resend error', error);
  return !error;
}

/** Add (or re-subscribe) a confirmed address. Returns false on failure. */
export async function addContact(email: string): Promise<boolean> {
  const resend = getResend();
  if (!resend) return false;
  const segments = RESEND_SEGMENT_ID ? [{ id: RESEND_SEGMENT_ID }] : undefined;
  const created = await resend.contacts.create({ email, unsubscribed: false, segments });
  if (!created.error) return true;

  // Already a contact (for example, unsubscribed earlier): subscribe again.
  const updated = await resend.contacts.update({ email, unsubscribed: false });
  if (updated.error) {
    console.error('[subscribe] Resend contact error', created.error, updated.error);
    return false;
  }
  if (RESEND_SEGMENT_ID) {
    const added = await resend.contacts.segments.add({ email, segmentId: RESEND_SEGMENT_ID });
    if (added.error) console.error('[subscribe] Resend segment error', added.error);
  }
  return true;
}
