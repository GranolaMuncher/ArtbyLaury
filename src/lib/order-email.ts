/**
 * The buyer's order confirmation email, sent by the Stripe webhook after
 * fulfilment. Black and white, one sans, like the site (04 Design brief).
 * Email clients need tables and inline styles, so this is plain HTML strings.
 */
import type Stripe from 'stripe';
import type { OrderMetadata } from './stripe';
import { escapeHtml, formatCents } from './format';
import { site } from '../config/site';

const SITE = import.meta.env?.SITE?.replace(/\/$/, '') ?? 'https://artbylaury.com';
const FONT = "'Inter Tight', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const INK = '#000000';
const MUTED = '#6e6e6e';
const LINE = '#e4e4e2';

export interface BuyerEmailInput {
  session: Stripe.Checkout.Session;
  meta: OrderMetadata;
  name: string;
  address: Stripe.Address | null;
  /** Absolute https image URL of the artwork, if one is available. */
  image?: string;
}

/** Turns a site-relative or absolute image path into an https URL email clients can load. */
export function absoluteImage(src: string | undefined): string | undefined {
  if (!src) return undefined;
  const url = new URL(src, SITE);
  return url.protocol === 'https:' ? url.href : undefined;
}

export function buyerEmail({ session, meta, name, address, image }: BuyerEmailInput) {
  const firstName = name.trim().split(/\s+/)[0] ?? '';
  const isPrint = meta.kind === 'print';
  const item = isPrint ? `${meta.title} — Print` : meta.title;
  const detail = isPrint ? meta.variantLabel : 'Original painting · signed, with a certificate of authenticity';

  const subtotal = session.amount_subtotal ?? 0;
  const shipping = session.total_details?.amount_shipping ?? 0;
  const tax = session.total_details?.amount_tax ?? 0;
  const total = session.amount_total ?? 0;

  const pickup = meta.pickup === 'yes';
  const next = pickup
    ? 'Thank you for collecting your painting in person. Please keep this email as your record of purchase.'
    : isPrint
    ? 'Your print is made to order on museum-grade archival paper and is usually dispatched within 3–5 business days. Tracking details will be emailed once it ships.'
    : 'Your painting will be carefully packed and shipped insured and tracked, with a signature on delivery. Please allow 5–10 business days for it to leave the studio; tracking details will be emailed when it does.';

  // What to do when the parcel arrives (see /shipping-returns).
  const onArrival = pickup
    ? null
    : isPrint
    ? `When your print arrives: if it’s damaged, email ${site.printsEmail} within 48 hours of the delivery time shown in tracking, with your order reference and photos of the packaging, the shipping label and the print, and a replacement will be sent free of charge. Please report a printing fault as soon as you notice it.`
    : 'When your painting arrives: please unpack it straight away. If anything is damaged, email us within 48 hours of the delivery time shown in tracking, keep the painting and all of its packing exactly as they are, and send photos of the outer box, the shipping label, the packing inside and the work. If it isn’t the work you ordered, tell us within 3 days of delivery.';

  const shipTo = pickup ? [] : [
    name,
    address?.line1,
    address?.line2,
    [address?.city, address?.state, address?.postal_code].filter(Boolean).join(' '),
    address?.country && address.country !== 'US' ? address.country : undefined,
  ].filter(Boolean) as string[];

  const subject = `Your order: ${item}`;

  const row = (label: string, value: string, strong = false) => `
        <tr>
          <td style="padding:8px 0;font:${strong ? 600 : 400} 15px/1.4 ${FONT};color:${strong ? INK : MUTED};">${label}</td>
          <td align="right" style="padding:8px 0;font:${strong ? 600 : 400} 15px/1.4 ${FONT};color:${INK};">${value}</td>
        </tr>`;

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
        <tr><td align="center" style="padding-bottom:40px;font:400 18px/1 ${FONT};letter-spacing:0.5em;color:${INK};">
          <a href="${SITE}" style="color:${INK};text-decoration:none;">LAURY</a>
        </td></tr>
        <tr><td style="font:500 11px/1.4 ${FONT};letter-spacing:0.12em;text-transform:uppercase;color:${MUTED};">Order confirmed</td></tr>
        <tr><td style="padding:12px 0 16px;font:400 36px/1.15 ${FONT};color:${INK};">Thank you${firstName ? `, ${escapeHtml(firstName)}` : ''}.</td></tr>
        <tr><td style="padding-bottom:32px;font:400 16px/1.6 ${FONT};color:${MUTED};">${next}</td></tr>
        ${
          image
            ? `<tr><td align="center" style="background:#f4f4f2;padding:32px;">
          <img src="${escapeHtml(image)}" width="280" alt="${escapeHtml(meta.title)}" style="display:block;width:280px;max-width:100%;height:auto;border:0;">
        </td></tr>`
            : ''
        }
        <tr><td style="padding:24px 0 4px;font:italic 400 20px/1.3 ${FONT};color:${INK};">${escapeHtml(item)}</td></tr>
        ${detail ? `<tr><td style="padding-bottom:16px;font:400 14px/1.5 ${FONT};color:${MUTED};">${escapeHtml(detail)}</td></tr>` : ''}
        <tr><td style="border-top:1px solid ${LINE};padding-top:8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row('Subtotal', formatCents(subtotal))}
            ${shipping ? row('Shipping', formatCents(shipping)) : ''}
            ${tax ? row('Sales tax', formatCents(tax)) : ''}
            <tr><td colspan="2" style="border-top:1px solid ${LINE};font-size:0;line-height:0;">&nbsp;</td></tr>
            ${row('Total paid', formatCents(total), true)}
          </table>
        </td></tr>
        ${
          shipTo.length
            ? `<tr><td style="padding-top:32px;font:500 11px/1.4 ${FONT};letter-spacing:0.12em;text-transform:uppercase;color:${MUTED};">Shipping to</td></tr>
        <tr><td style="padding-top:8px;font:400 15px/1.6 ${FONT};color:${INK};">${shipTo.map((l) => escapeHtml(l)).join('<br>')}</td></tr>`
            : ''
        }
        ${onArrival ? `<tr><td style="padding-top:32px;font:400 14px/1.6 ${FONT};color:${MUTED};">${onArrival}</td></tr>` : ''}
        <tr><td style="padding-top:40px;border-bottom:1px solid ${LINE};font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td style="padding-top:24px;font:400 14px/1.6 ${FONT};color:${MUTED};">
          Questions about your order? Just reply to this email.<br>
          <a href="${SITE}/shipping-returns" style="color:${INK};">Shipping &amp; returns</a> · <a href="${SITE}/terms" style="color:${INK};">Terms of sale</a>
        </td></tr>
        <tr><td style="padding-top:24px;font:400 12px/1.5 ${FONT};color:${MUTED};">
          Art by Laury · <a href="${SITE}" style="color:${MUTED};">artbylaury.com</a><br>
          Order reference ${escapeHtml(session.id.slice(-10).toUpperCase())}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `Thank you${firstName ? `, ${firstName}` : ''}.`,
    '',
    next,
    '',
    item,
    detail ?? null,
    '',
    `Subtotal: ${formatCents(subtotal)}`,
    shipping ? `Shipping: ${formatCents(shipping)}` : null,
    tax ? `Sales tax: ${formatCents(tax)}` : null,
    `Total paid: ${formatCents(total)}`,
    '',
    shipTo.length ? `Shipping to:\n${shipTo.join('\n')}` : null,
    '',
    onArrival,
    '',
    'Questions about your order? Just reply to this email.',
    `Shipping & returns: ${SITE}/shipping-returns`,
    '',
    `Art by Laury · ${SITE}`,
    `Order reference ${session.id.slice(-10).toUpperCase()}`,
  ]
    .filter((l): l is string => l !== null)
    .filter((l, i, all) => l !== '' || all[i - 1] !== '')
    .join('\n');

  return { subject, html, text };
}
