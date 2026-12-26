# Studio

Studio is the in-browser app builder: describe an app, see it run, change it by chatting, publish it.

## Turn it on

1. Add credit to AI Gateway for the Vercel team, and set a budget there.
2. Database: **done** on December 26, 2026. For a new database, run `supabase/migrations/20261226000000_studio.sql`.
3. Join free on the live site, then make that account an organizer:
   `insert into lv_admins (user_id) select id from auth.users where email = 'you@example.com';`
4. In Vercel, set `NEXT_PUBLIC_STUDIO=1` for Production, then redeploy.
5. Build one app, publish it, and check `/admin`.

To turn it off: untick "Building is switched on" in `/admin` (instant, stops AI spending), or remove
`NEXT_PUBLIC_STUDIO` and redeploy (hides Studio completely).

## How it works

| Part | Where |
| --- | --- |
| Instructions to the AI, skills, starter ideas | `src/lib/studio.ts` |
| Connection to the AI model | `src/lib/studio-server.ts` |
| Build request: check limit, call model, save version | `src/app/api/studio/build/route.ts` |
| Screens | `src/app/studio`, `src/app/p`, `src/app/b`, `src/app/admin` |
| Data, limits and access rules | the migration above |

- Each app is one HTML file, saved as numbered versions.
- Apps run in a sandboxed frame. They cannot read a visitor's LetsVibeAI account, load the network or open other pages.
  What people type into an app is stored in their own browser.
- Courses are free. Studio gives everyone 3 free builds in total, then it is a monthly plan with 50 builds a day.
  All free members together share 300 a day. Limits are enforced in the database and can be changed in `/admin`.
- Failed builds are given back: up to 3 a day on a plan, 3 in total when free.
- Access codes made in `/admin` raise a person's daily limit for a set number of days.
- Running an event? Make an access code for the room first. A full room can pass the free daily total, and people with a code
  are not stopped by it.

## Take card payments

Until this is done, the plan button goes to the contact form and you can sell with access codes.

Practice in a Stripe sandbox (pretend money) first, then repeat with your real account.

1. In Stripe, create a product called "LetsVibeAI Studio" with one price: **$19.00 USD, recurring, monthly**. Copy the price ID (`price_...`).
   The site compares this price with the one it shows and refuses to open checkout if they differ.
2. Create a secret key with only these permissions. Write: Customers, Checkout Sessions, Customer portal, Subscriptions.
   Read: Prices, Charges.
3. Add a webhook to `https://www.letsvibeai.com/api/stripe/webhook` with these events: `checkout.session.completed`,
   `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `customer.subscription.paused`, `customer.subscription.resumed`, `invoice.paid`,
   `invoice.payment_failed`, `charge.refunded`, `charge.dispute.created`, `radar.early_fraud_warning.created`.
   Copy its signing secret (`whsec_...`).
4. In Stripe, open Settings, Billing, Customer portal. Allow customers to cancel (at the end of the period) and update their card.
   In Checkout settings, limit customers to one subscription.
5. Make up a long random text, the billing key. Save its fingerprint in the database:
   `insert into lv_studio_private values (true, encode(sha256('THE LONG RANDOM TEXT'), 'hex')) on conflict (id) do update set billing_key_sha256 = excluded.billing_key_sha256;`
6. In Vercel, add as sensitive variables: `STRIPE_SECRET_KEY`, `STRIPE_STUDIO_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`,
   `STUDIO_BILLING_KEY` (the text from step 5). Then set `NEXT_PUBLIC_STUDIO_BILLING=1` and redeploy.
7. Buy the plan yourself, build something, then cancel from Studio.

What happens on its own:

| Event | Result |
| --- | --- |
| Paid or renewed | 50 builds a day |
| Cancelled | Works until the paid month ends |
| Card fails | A week of grace while Stripe retries, with a message to update the card |
| Refunded in full, disputed or reported as fraud | Plan ends at once |
| Refunded in part | Nothing changes |

Sales tax is not collected. Before selling widely, ask an accountant where you must register, then turn on Stripe Tax.
To change the price, change `studioPlan` in `src/lib/site.ts` and make a matching price in Stripe.

## Other builders

"Export" in the workspace, and the links under the idea box, open Lovable, v0 or Google AI Studio with a description typed in.
Members use their own accounts there. The list is `otherBuilders` in `src/lib/studio.ts`.

## Add a skill

Add an entry to `skills` in `src/lib/studio.ts` with an id, a label, a short hint and the instruction for the AI.

## Test

`node --test tests/studio.cjs tests/billing.cjs`
