/**
 * Creativehub print-on-demand client (order → print → ship).
 *
 * ⚠ NOT LIVE YET. Creativehub's current API is `POST /v1/orders` on
 * https://api.creativehub.io with `Authorization: Bearer ag_live_…` and an
 * `Idempotency-Key` header. Products are matched by SKU. The request body
 * below is a best guess until their docs arrive (API access was requested
 * on 2026-10-06). Leave CREATIVEHUB_API_KEY unset until this function has
 * been checked against the docs; without it, the webhook emails each print
 * order to the studio for manual fulfilment.
 */
import { CREATIVEHUB_API_KEY, CREATIVEHUB_API_URL } from 'astro:env/server';

export interface PrintOrderInput {
  externalReference: string; // Stripe Checkout Session ID: unique per order, also the idempotency key
  customer: { name: string; email: string; phone?: string };
  address: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string; // ISO 3166-1 alpha-2
  };
  items: { sku: string; quantity: number }[];
}

export class CreativehubError extends Error {}

/** Places a print order. Returns Creativehub's order ID. */
export async function createPrintOrder(input: PrintOrderInput): Promise<{ orderId: string }> {
  if (!CREATIVEHUB_API_KEY) throw new CreativehubError('CREATIVEHUB_API_KEY is not set');

  // VERIFY: field names against Creativehub's API reference.
  const body = {
    external_reference: input.externalReference,
    items: input.items.map((i) => ({ sku: i.sku, quantity: i.quantity })),
    shipping_address: {
      name: input.customer.name,
      email: input.customer.email,
      phone: input.customer.phone ?? '',
      line1: input.address.line1,
      line2: input.address.line2 ?? '',
      city: input.address.city,
      state: input.address.state ?? '',
      postal_code: input.address.postalCode,
      country: input.address.country,
    },
  };

  const res = await fetch(new URL('/v1/orders', CREATIVEHUB_API_URL), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CREATIVEHUB_API_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Idempotency-Key': input.externalReference,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new CreativehubError(`Creativehub /v1/orders → ${res.status}: ${text.slice(0, 500)}`);
  const data = (text ? JSON.parse(text) : {}) as { id?: string | number; order_id?: string | number };
  return { orderId: String(data.id ?? data.order_id ?? 'unknown') };
}
