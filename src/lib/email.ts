import { Resend } from 'resend';
import { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } from 'astro:env/server';

export function getResend(): Resend | null {
  return RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;
}

/** Send a plain notification to the studio inbox. Never throws. */
export async function notifyStudio(subject: string, html: string): Promise<void> {
  const resend = getResend();
  if (!resend || !CONTACT_TO_EMAIL) {
    console.log(`[notify] ${subject}`);
    return;
  }
  const { error } = await resend.emails.send({ from: CONTACT_FROM_EMAIL, to: CONTACT_TO_EMAIL, subject, html });
  if (error) console.error('[notify] Resend error', error);
}

/**
 * Send the buyer's order confirmation. Replies go to the studio inbox.
 * `idempotencyKey` stops a retried webhook from sending it twice. Never throws.
 */
export async function emailBuyer(
  to: string,
  message: { subject: string; html: string; text: string },
  idempotencyKey: string,
): Promise<void> {
  const resend = getResend();
  if (!resend || !to) {
    console.log(`[buyer email] ${message.subject} (not sent: ${!resend ? 'RESEND_API_KEY not set' : 'no buyer email'})`);
    return;
  }
  const { error } = await resend.emails.send(
    { from: CONTACT_FROM_EMAIL, to, replyTo: CONTACT_TO_EMAIL || undefined, ...message },
    { idempotencyKey },
  );
  if (error) console.error('[buyer email] Resend error', error);
}
