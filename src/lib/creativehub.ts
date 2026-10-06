/**
 * Creativehub print-on-demand client (order → print → ship).
 *
 * ⚠ VERIFY BEFORE GOING LIVE. Creativehub's API docs are only available
 * inside your account (Account settings → API Keys, and the Swagger page on
 * the sandbox). This follows their two-step order flow:
 *   1. POST /api/v1/orders/embryonic  → draft order + delivery options
 *   2. POST /api/v1/orders/confirmed  → confirm with a chosen delivery option
 * Field names, the auth header and the base URL are kept in this one file so
 * any differences are a quick fix. Test against the sandbox first.
 */
import { CREATIVEHUB_API_KEY, CREATIVEHUB_API_URL } from 'astro:env/server';

export interface PrintOrderInput {
  externalReference: string; // Stripe Checkout Session ID — unique per order
  customer: { name: string; email: string; phone?: string };
  address: {
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string; // ISO 3166-1 alpha-2
  };
  items: { productId: string; printOptionId?: string; quantity: number; reference?: string }[];
}

interface DeliveryOption {
  Id: number;
  DeliveryChargeExcludingSalesTax: number;
  DeliveryChargeSalesTax: number;
  [key: string]: unknown;
}

export class CreativehubError extends Error {}

function authHeader(key: string): string {
  // Newer keys ("ag_live_…" / "ag_test_…") use Bearer; older keys used "ApiKey".
  return key.startsWith('ag_') ? `Bearer ${key}` : `ApiKey ${key}`;
}

async function call<T>(path: string, body: unknown): Promise<T> {
  if (!CREATIVEHUB_API_KEY) throw new CreativehubError('CREATIVEHUB_API_KEY is not set');
  const res = await fetch(new URL(path, CREATIVEHUB_API_URL), {
    method: 'POST',
    headers: {
      Authorization: authHeader(CREATIVEHUB_API_KEY),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new CreativehubError(`Creativehub ${path} → ${res.status}: ${text.slice(0, 500)}`);
  return (text ? JSON.parse(text) : {}) as T;
}

function splitName(full: string): [string, string] {
  const parts = full.trim().split(/\s+/);
  return [parts[0] ?? '', parts.slice(1).join(' ') || parts[0] || ''];
}

/** Places and confirms a print order. Returns the Creativehub order ID. */
export async function createPrintOrder(input: PrintOrderInput): Promise<{ orderId: number }> {
  const [firstName, lastName] = splitName(input.customer.name);

  const draft = await call<{ Id: number; DeliveryOptions?: DeliveryOption[] }>('/api/v1/orders/embryonic', {
    ExternalReference: input.externalReference,
    FirstName: firstName,
    LastName: lastName,
    Email: input.customer.email,
    MessageToLab: null,
    ShippingAddress: {
      FirstName: firstName,
      LastName: lastName,
      Line1: input.address.line1,
      Line2: input.address.line2 ?? '',
      Town: input.address.city,
      County: input.address.state ?? '',
      PostCode: input.address.postalCode,
      CountryCode: input.address.country,
      PhoneNumber: input.customer.phone ?? '',
    },
    OrderItems: input.items.map((i) => ({
      ProductId: Number(i.productId),
      PrintOptionId: i.printOptionId ? Number(i.printOptionId) : undefined,
      Quantity: i.quantity,
      ExternalReference: i.reference,
    })),
  });

  // Choose the cheapest delivery option (shipping was already charged in Stripe).
  const options = draft.DeliveryOptions ?? [];
  if (!options.length) throw new CreativehubError(`No delivery options for draft order ${draft.Id}`);
  const delivery = options.reduce((a, b) =>
    a.DeliveryChargeExcludingSalesTax + a.DeliveryChargeSalesTax <= b.DeliveryChargeExcludingSalesTax + b.DeliveryChargeSalesTax ? a : b,
  );

  await call('/api/v1/orders/confirmed', {
    OrderId: draft.Id,
    DeliveryOptionId: delivery.Id,
    DeliveryChargeExcludingSalesTax: delivery.DeliveryChargeExcludingSalesTax,
    DeliveryChargeSalesTax: delivery.DeliveryChargeSalesTax,
    ExternalReference: input.externalReference,
  });

  return { orderId: draft.Id };
}
