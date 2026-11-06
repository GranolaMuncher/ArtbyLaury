/**
 * POST /api/stripe-webhook — order fulfilment.
 *
 * Stripe → (signature verified) → this Worker:
 *   - Print    → order placed with Creativehub for automatic print & ship
 *   - Original → artwork status set to "sold" in Sanity (label shows a red dot)
 *   - Both     → notification email to the studio
 *
 * Returning a non-2xx makes Stripe retry, so each step is idempotent:
 * the Creativehub order ID is saved on the PaymentIntent and checked first.
 */
import type { APIRoute } from 'astro';
import type Stripe from 'stripe';
import { STRIPE_WEBHOOK_SECRET, SANITY_WRITE_TOKEN, CREATIVEHUB_API_KEY } from 'astro:env/server';
import { getStripe, cryptoProvider, type OrderMetadata } from '../../lib/stripe';
import { freshClient } from '../../lib/sanity';
import { createPrintOrder } from '../../lib/creativehub';
import { notifyStudio, emailBuyer } from '../../lib/email';
import { buyerEmail, absoluteImage } from '../../lib/order-email';
import { getArtwork } from '../../lib/sanity';
import { imageUrl } from '../../lib/image';
import { escapeHtml, formatPrice } from '../../lib/format';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const stripe = getStripe();
  const signature = request.headers.get('stripe-signature');
  if (!stripe || !STRIPE_WEBHOOK_SECRET || !signature) {
    return new Response('Webhook not configured', { status: 400 });
  }

  // The raw body is required for signature verification.
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, STRIPE_WEBHOOK_SECRET, undefined, cryptoProvider);
  } catch (err) {
    console.error('[webhook] Bad signature', err);
    return new Response('Invalid signature', { status: 400 });
  }

  if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded') {
    return new Response('Ignored', { status: 200 });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== 'paid') {
    // e.g. bank transfer still pending; async_payment_succeeded will follow.
    return new Response('Awaiting payment', { status: 200 });
  }

  // Payment Links and other sales made in the Stripe Dashboard also send these
  // events, but carry no website order metadata: leave them alone.
  const kind = session.metadata?.kind;
  if (kind !== 'original' && kind !== 'print') {
    return new Response('Not a website order', { status: 200 });
  }

  try {
    const meta = session.metadata as unknown as OrderMetadata;
    let confirmBuyer = true;
    if (meta.kind === 'print') {
      await fulfilPrint(stripe, session, meta);
      // The order is already fulfilled: a failed count only needs a manual fix, never a retry.
      await countEdition(stripe, session, meta).catch((err) => {
        console.error('[webhook] Edition count failed', err);
        return notifyStudio(
          `Limited edition sold — update the count — ${meta.title}`,
          `<p>The website couldn’t update the count. In Studio, add 1 to “Sold so far” for ${escapeHtml(meta.variantLabel ?? 'this size')}.</p>`,
        );
      });
    }
    else if (meta.kind === 'original') confirmBuyer = await fulfilOriginal(session, meta);
    // A double-sold original gets a personal message from the studio instead.
    if (confirmBuyer) await confirmToBuyer(session, meta);
    return new Response('OK', { status: 200 });
  } catch (err) {
    console.error('[webhook] Fulfilment failed', err);
    await notifyStudio(
      `⚠ Order needs attention — ${session.metadata?.title ?? session.id}`,
      `<p>Automatic fulfilment failed for Stripe session <code>${session.id}</code>. Stripe will retry automatically.</p>
       <pre>${escapeHtml(String(err))}</pre>`,
    );
    return new Response('Fulfilment failed', { status: 500 });
  }
};

// ---------------------------------------------------------------------------

function shippingOf(session: Stripe.Checkout.Session) {
  // Newer API versions use collected_information; older ones put it on the session.
  const legacy = (session as unknown as { shipping_details?: Stripe.Checkout.Session.CollectedInformation.ShippingDetails })
    .shipping_details;
  const shipping = session.collected_information?.shipping_details ?? legacy;
  return {
    name: shipping?.name ?? session.customer_details?.name ?? '',
    address: shipping?.address ?? session.customer_details?.address ?? null,
    email: session.customer_details?.email ?? '',
    phone: session.customer_details?.phone ?? undefined,
  };
}

function orderSummary(session: Stripe.Checkout.Session, meta: OrderMetadata, extra = ''): string {
  const s = shippingOf(session);
  const a = s.address;
  const lines = [a?.line1, a?.line2, [a?.city, a?.state, a?.postal_code].filter(Boolean).join(' '), a?.country]
    .filter(Boolean)
    .map((l) => escapeHtml(String(l)));
  return `
    <h2>${escapeHtml(meta.title)}${meta.variantLabel ? ` — ${escapeHtml(meta.variantLabel)}` : ''}</h2>
    <p><strong>Total:</strong> ${formatPrice((session.amount_total ?? 0) / 100)}</p>
    <p><strong>Buyer:</strong> ${escapeHtml(s.name)} &lt;${escapeHtml(s.email)}&gt;${s.phone ? ` · ${escapeHtml(s.phone)}` : ''}</p>
    ${
      meta.pickup === 'yes'
        ? `<p><strong>Collected in person</strong>${meta.venue ? ` at ${escapeHtml(meta.venue)}` : ''}. Nothing to ship.</p>`
        : `<p><strong>Ship to:</strong><br>${lines.join('<br>')}</p>`
    }
    ${extra}
    <p style="color:#888">Stripe session ${session.id}</p>`;
}

async function fulfilPrint(stripe: Stripe, session: Stripe.Checkout.Session, meta: OrderMetadata) {
  const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;

  // Idempotency: skip if this payment already has a Creativehub order.
  if (paymentIntentId) {
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (pi.metadata?.creativehubOrderId) return;
  }

  if (!meta.creativehubSku || !CREATIVEHUB_API_KEY) {
    const why = !meta.creativehubSku
      ? 'No Creativehub SKU is set for this size in Sanity'
      : 'Automatic Creativehub fulfilment is not switched on yet';
    await notifyStudio(
      `New print order (manual fulfilment) — ${meta.title}`,
      orderSummary(session, meta, `<p><strong>${why} — please place this order in Creativehub manually.</strong></p>`),
    );
    return;
  }

  const s = shippingOf(session);
  if (!s.address?.line1 || !s.address.city || !s.address.postal_code || !s.address.country) {
    throw new Error('Checkout session has no complete shipping address');
  }

  const { orderId } = await createPrintOrder({
    externalReference: session.id,
    customer: { name: s.name, email: s.email, phone: s.phone },
    address: {
      line1: s.address.line1,
      line2: s.address.line2 ?? undefined,
      city: s.address.city,
      state: s.address.state ?? undefined,
      postalCode: s.address.postal_code,
      country: s.address.country,
    },
    items: [
      {
        sku: meta.creativehubSku,
        quantity: 1,
      },
    ],
  });

  if (paymentIntentId) {
    await stripe.paymentIntents.update(paymentIntentId, { metadata: { creativehubOrderId: String(orderId) } });
  }

  await notifyStudio(
    `New print order — ${meta.title}`,
    orderSummary(session, meta, `<p>Sent to Creativehub automatically (order #${orderId}).</p>`),
  );
}

/**
 * Counts a limited-edition print sold on the website (once per payment, so a
 * repeated Stripe event doesn't count it twice). Checkout stops offering the
 * size when the count reaches the edition size. Creativehub numbers the prints.
 */
async function countEdition(stripe: Stripe, session: Stripe.Checkout.Session, meta: OrderMetadata) {
  if (meta.edition !== 'limited' || !meta.variantKey) return;
  const client = SANITY_WRITE_TOKEN ? freshClient(SANITY_WRITE_TOKEN) : null;
  if (!client) {
    await notifyStudio(
      `Limited edition sold — update the count — ${meta.title}`,
      `<p>The Sanity write token isn’t set, so the count wasn’t updated. In Studio, add 1 to “Sold so far” for ${escapeHtml(meta.variantLabel ?? 'this size')}.</p>`,
    );
    return;
  }
  const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
  if (paymentIntentId) {
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (pi.metadata?.editionCounted === 'yes') return;
  }
  const path = `printVariants[_key=="${meta.variantKey}"].editionSold`;
  await client.patch(meta.artworkId).setIfMissing({ [path]: 0 }).inc({ [path]: 1 }).commit();
  // Keep an unpublished draft in step, so publishing it later doesn't reset the count.
  await client
    .patch(`drafts.${meta.artworkId}`)
    .setIfMissing({ [path]: 0 })
    .inc({ [path]: 1 })
    .commit()
    .catch(() => undefined);
  if (paymentIntentId) await stripe.paymentIntents.update(paymentIntentId, { metadata: { editionCounted: 'yes' } });
}

/**
 * Marks the original sold. Returns false if another checkout had already
 * bought it (a double sale). Stripe can deliver the same event more than once,
 * so the winning checkout is recorded: a repeat for it is not a double sale.
 */
async function fulfilOriginal(session: Stripe.Checkout.Session, meta: OrderMetadata): Promise<boolean> {
  const client = SANITY_WRITE_TOKEN ? freshClient(SANITY_WRITE_TOKEN) : null;
  let note = '<p><strong>Sanity write token not set — mark this work as sold in the Studio.</strong></p>';
  let firstSale = true;

  if (client) {
    const current = await client.fetch<{ status?: string; soldSession?: string } | null>(
      '*[_id == $id][0]{ status, soldSession }',
      { id: meta.artworkId },
    );
    if (current?.status === 'sold' && current.soldSession === session.id) {
      // The same sale notified again (a Stripe retry): already recorded and the studio already emailed.
      return true;
    }
    if (current?.status === 'sold') {
      // Two buyers completed checkout for the same original. Alert the studio.
      note = '<p><strong>⚠ This original was already marked sold. Please contact this buyer and refund in Stripe. They have not been sent an order confirmation.</strong></p>';
      firstSale = false;
    } else {
      await client
        .patch(meta.artworkId)
        .set({ status: 'sold', soldAt: new Date().toISOString(), soldSession: session.id })
        .commit();
      // Keep any unpublished draft in sync, so publishing it later doesn't undo "sold".
      await client
        .patch(`drafts.${meta.artworkId}`)
        .set({ status: 'sold', soldSession: session.id })
        .commit()
        .catch(() => undefined);
      note = '<p>Marked as sold on the website (the label now shows a red dot).</p>';
    }
  }

  await notifyStudio(`Original sold — ${meta.title}`, orderSummary(session, meta, note));
  return firstSale;
}

/** The buyer's branded order confirmation (Stripe's receipt is separate). Never throws. */
async function confirmToBuyer(session: Stripe.Checkout.Session, meta: OrderMetadata) {
  try {
    const s = shippingOf(session);
    const artwork = await getArtwork(meta.slug).catch(() => null);
    const image = absoluteImage(imageUrl(artwork?.image, 600));
    await emailBuyer(
      s.email,
      buyerEmail({ session, meta, name: s.name, address: s.address, image }),
      `buyer-confirmation/${session.id}`,
    );
  } catch (err) {
    console.error('[webhook] Buyer confirmation failed', err);
  }
}
