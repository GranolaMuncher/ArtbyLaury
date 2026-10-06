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
