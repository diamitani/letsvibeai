import type Stripe from 'stripe';
import { billingConfig, syncCustomer } from '@/lib/billing';

export const dynamic = 'force-dynamic';

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id) || null;

/** Stripe calls this when anything changes: paid, renewed, card failed, cancelled, refunded. */
export async function POST(req: Request) {
  const b = billingConfig();
  if (!b) return new Response('not configured', { status: 503 });
  let event: Stripe.Event;
  try {
    event = await b.stripe.webhooks.constructEventAsync(await req.text(), req.headers.get('stripe-signature') || '', process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response('bad signature', { status: 400 });
  }

  try {
    let customer: string | null = null;
    let stop = false; // refunded in full, disputed or reported as fraud: end the plan so no more is charged
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'customer.subscription.paused':
      case 'customer.subscription.resumed':
      case 'invoice.paid':
      case 'invoice.payment_failed':
        customer = idOf(event.data.object.customer);
        break;
      case 'charge.refunded':
        if (event.data.object.refunded) { customer = idOf(event.data.object.customer); stop = true; }
        break;
      case 'charge.dispute.created':
      case 'radar.early_fraud_warning.created': {
        const charge = idOf(event.data.object.charge);
        if (charge) { customer = idOf((await b.stripe.charges.retrieve(charge)).customer); stop = true; }
        break;
      }
    }
    if (!customer) return new Response('ignored');

    // The Stripe account may serve other products. Customers we do not know are left alone.
    const { known, subscriptions } = await syncCustomer(b, customer);
    if (known && stop) {
      for (const s of subscriptions) if (!['canceled', 'incomplete_expired'].includes(s.status)) await b.stripe.subscriptions.cancel(s.id);
      await syncCustomer(b, customer);
    }
    return new Response(known ? 'ok' : 'ignored');
  } catch (e) {
    console.error('stripe webhook failed', event.type, e instanceof Error ? e.message : e);
    return new Response('try again', { status: 500 }); // Stripe retries for up to three days
  }
}
