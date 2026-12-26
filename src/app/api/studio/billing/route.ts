import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { rateLimited } from '@/lib/event-api';
import { billingConfig, linkCustomer, priceMatches, syncCustomer } from '@/lib/billing';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const reply = (status: number, body: object) => Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

/** Start the monthly plan, open the page to manage or cancel it, or re-check it after paying. */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const b = billingConfig();
  if (process.env.NEXT_PUBLIC_STUDIO !== '1' || !url || !anon || !b) return reply(503, { error: 'Card payments are not switched on yet.' });
  if (rateLimited(req, 'studio-billing', 200)) return reply(429, { error: 'Too many requests. Wait a few minutes.' });

  const token = req.headers.get('authorization')?.match(/^Bearer ([a-zA-Z0-9._-]{20,4000})$/)?.[1];
  if (!token) return reply(401, { error: 'Sign in first.' });
  const { data: auth, error } = await createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }).auth.getUser(token);
  if (error || !auth.user) return reply(401, { error: 'Your session expired. Sign in again.' });
  const user = auth.user;
  const action = ((await req.json().catch(() => null)) as { action?: unknown } | null)?.action;
  const back = (path: string) => `${siteUrl}${path}`;

  try {
    let customer = await linkCustomer(b, user.id, null);
    let live = false;
    if (customer) {
      try { live = (await syncCustomer(b, customer)).live; } catch (e) {
        // The saved customer is gone, for example after moving from Stripe's test mode to live.
        if (!(e instanceof Stripe.errors.StripeError) || e.code !== 'resource_missing') throw e;
        customer = null;
      }
    }
    if (action === 'refresh') return reply(200, { live });

    if (action === 'manage' || (action === 'subscribe' && live)) {
      if (!customer) return reply(404, { error: 'There is no card plan on this account.' });
      const portal = await b.stripe.billingPortal.sessions.create({ customer, return_url: back('/studio?plan=updated') });
      return reply(200, { url: portal.url });
    }
    if (action !== 'subscribe') return reply(400, { error: 'Could not read that request.' });

    if (!priceMatches(await b.stripe.prices.retrieve(b.price))) {
      console.error('studio billing: the Stripe price does not match the price shown on the site');
      return reply(503, { error: 'Checkout is not set up correctly, so nothing was charged. Please write to us.' });
    }
    if (!customer) {
      // The hour in the key makes a double click reuse one customer.
      const made = await b.stripe.customers.create({ email: user.email, metadata: { letsvibeai_user: user.id } }, { idempotencyKey: `lv-studio-${user.id}-${new Date().toISOString().slice(0, 13)}` });
      customer = (await linkCustomer(b, user.id, made.id)) || made.id;
    }
    const session = await b.stripe.checkout.sessions.create({
      mode: 'subscription',
      customer,
      client_reference_id: user.id,
      line_items: [{ price: b.price, quantity: 1 }],
      allow_promotion_codes: true,
      integration_identifier: 'letsvibeai_studio_qhwzkmte',
      success_url: back('/studio?plan=started'),
      cancel_url: back('/pricing'),
    });
    return reply(200, { url: session.url });
  } catch (e) {
    console.error('studio billing failed', e instanceof Error ? e.message : e);
    return reply(502, { error: 'Checkout could not open, so nothing was charged. Please try again.' });
  }
}
