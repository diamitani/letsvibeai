// Server-only: the Studio monthly plan. Stripe takes the payment and is the source of
// truth. This file copies "is this member paid up?" into the database.
import Stripe from 'stripe';
import { callRpc } from '@/lib/event-api';
import { studioPlan } from '@/lib/site';

const DAY = 86_400;

export interface Billing { stripe: Stripe; price: string; key: string }

/** Null until every setting is in place, so a half-finished setup can never take money. */
export function billingConfig(): Billing | null {
  const { STRIPE_SECRET_KEY, STRIPE_STUDIO_PRICE_ID, STRIPE_WEBHOOK_SECRET, STUDIO_BILLING_KEY } = process.env;
  if (!STRIPE_SECRET_KEY || !STRIPE_STUDIO_PRICE_ID || !STRIPE_WEBHOOK_SECRET || !STUDIO_BILLING_KEY) return null;
  return { stripe: new Stripe(STRIPE_SECRET_KEY), price: STRIPE_STUDIO_PRICE_ID, key: STUDIO_BILLING_KEY };
}

async function db(fn: string, args: Record<string, unknown>) {
  const r = await callRpc(fn, args);
  if (!r.ok) throw new Error(`${fn} failed`);
  return r.value;
}

/** Look up a member's Stripe customer, or save a new one. */
export async function linkCustomer(b: Billing, user: string, customer: string | null): Promise<string | null> {
  return (await db('lv_billing_link', { p_key: b.key, p_user: user, p_customer: customer })) as string | null;
}

/** The part that decides access, kept separate so it can be tested. Times are in seconds. */
export function planState(subs: Pick<Stripe.Subscription, 'id' | 'status' | 'created' | 'cancel_at' | 'cancel_at_period_end' | 'items'>[]) {
  const rank = (status: string) => (status === 'active' || status === 'trialing' ? 2 : status === 'past_due' ? 1 : 0);
  const best = [...subs].sort((x, y) => rank(y.status) - rank(x.status) || y.created - x.created)[0];
  if (!best) return { id: null, status: 'none', until: null, end: null, ending: false, live: false };
  const item = best.items.data[0];
  const r = rank(best.status);
  // Paid up: one spare day, so a renewal that is still processing never locks anyone out.
  // Card failed: a week of grace while Stripe retries.
  const until = r === 2 ? item.current_period_end + DAY : r === 1 ? item.current_period_start + 7 * DAY : null;
  return { id: best.id, status: best.status, until, end: best.cancel_at ?? item.current_period_end, ending: Boolean(best.cancel_at || best.cancel_at_period_end), live: r > 0 };
}

/** Read everything about this customer from Stripe and save it. Safe to run any number of times. */
export async function syncCustomer(b: Billing, customer: string) {
  const at = new Date().toISOString();
  const { data } = await b.stripe.subscriptions.list({ customer, status: 'all', limit: 100 });
  const s = planState(data);
  const iso = (t: number | null) => (t === null ? null : new Date(t * 1000).toISOString());
  const known = await db('lv_billing_sync', {
    p_key: b.key, p_customer: customer, p_subscription: s.id, p_status: s.status,
    p_access_until: iso(s.until), p_period_end: iso(s.end), p_ending: s.ending, p_at: at,
  });
  return { known: known === true, live: s.live, subscriptions: data };
}

/** The price in Stripe must match the price shown on the site. */
export function priceMatches(p: Pick<Stripe.Price, 'active' | 'currency' | 'unit_amount' | 'recurring'>): boolean {
  return p.active && p.currency === 'usd' && p.unit_amount === studioPlan.price * 100 && p.recurring?.interval === 'month' && p.recurring.interval_count === 1;
}
