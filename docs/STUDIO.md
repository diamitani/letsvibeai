# Studio

How it is designed, what could go wrong and what to change as it grows: [STUDIO_SYSTEM_DESIGN.md](STUDIO_SYSTEM_DESIGN.md).

Studio is the in-browser app builder: describe an app, see it run, change it by chatting, publish it.

## Turn it on

1. Give Studio an AI service. Free: see "Free AI through OpenRouter" below. Paid: add AI Gateway credit for the Vercel team
   and set a budget there.
2. Database: **done** on the live database, December 28, 2026. For a new database, run the files in `supabase/migrations` with
   `_studio` in the name, in date order, before switching Studio on.
3. Join free on the live site, then make that account an organizer:
   `insert into lv_admins (user_id) select id from auth.users where email = 'you@example.com';`
4. In Vercel, set `NEXT_PUBLIC_STUDIO=1` for Production, then redeploy.
5. Build one app, publish it, and check `/admin`.

To turn it off: untick "Building is switched on" in `/admin` (instant, stops AI spending), or remove
`NEXT_PUBLIC_STUDIO` and redeploy (hides Studio completely).

## Free AI through OpenRouter

1. Make an account at openrouter.ai and create an API key (Keys page). Never paste it into a chat or a code file.
2. In Vercel, add it as a sensitive variable named `OPENROUTER_API_KEY` for Production, then redeploy.

While that variable is set, Studio uses OpenRouter with the free models in `src/lib/studio-server.ts`
(change them with `OPENROUTER_MODELS`, up to three, comma separated). Free hosts may keep and train on what people type.
The idea box and the privacy page say so. If your OpenRouter account blocks such hosts, allow free endpoints that train at
openrouter.ai/settings/privacy.

What we saw building real apps with the free models on December 26 and 29, 2026:

| Free model | Result | Usable on the live site |
| --- | --- | --- |
| **Particle-1 (the default)** | 6 new apps and 3 changes, all complete. 39 to 60 seconds each with "thinking" off | Yes. [Particle's terms](https://particle.ai/terms/) allow use inside your own app, and it says it does not keep or train on prompts. It also calls free access "for testing", with no promise it stays up |
| GLM 5.3, Gemma 4, INTELLECT-4 | Busy every time | Not dependable |
| Flint | No output in 280 seconds | No |
| NVIDIA Nemotron | Built working apps | **No.** [NVIDIA's terms](https://assets.ngc.nvidia.com/products/api-catalog/legal/NVIDIA%20API%20Trial%20Terms%20of%20Service.pdf) allow trial use only |

Things to know about Particle-1:

- It is often busy for a few seconds. Studio asks again every 5 seconds for about a minute before showing "very busy".
- It garbles small edits, so on a free model Studio asks for the whole app on every change.
- Its terms cover the United States and other places it supports, and people aged 18 or over holding the account.
- It could be withdrawn without notice. Then set `OPENROUTER_MODELS` to another free model, or a cheap paid one.
- Do not list GLM or INTELLECT-4 with thinking switched off: they refuse, and the whole request fails.

Free services we ruled out: Groq (8,000 tokens a minute, a build needs more) and Google Gemini (its free tier may not
serve people in the EU, UK or Switzerland, or sites likely to be used by under-18s).

### What a plan buys: tokens

A token is a small piece of text, about four characters. AI services charge by the token.

| Who | AI used | Who pays the AI |
| --- | --- | --- |
| Free tries (3 builds) | `OPENROUTER_MODELS`, default `particle-ai/particle-1:free` | Nobody |
| Members ($19 a month, or an access code) | `OPENROUTER_PAID_MODELS`, default `anthropic/claude-haiku-5.5` | Your OpenRouter credit |

Each member gets **3,000,000 tokens a month**. Every build and question is counted, and the workspace shows what is left.
Card members refill when the plan renews. Code members refill on the first of the month. To change the amount, edit
`plan_tokens` in the `lv_studio_limits` table in Supabase, and `studioPlan.tokens` in `src/lib/site.ts` to match.

One real test build of a new app used 16,033 tokens. At the default model's price on December 26, 2026
($0.10 per million read, $0.50 per million written) that is under one cent, and a member who used every token would cost
at most about $1.50. A single request over 100,000 tokens costs five times as much; normal apps are far smaller.

**Before selling the plan, keep credit in the OpenRouter account.** With no credit, members are moved to the free model:
Studio keeps working, but it is slower and can be busy, which is not what they paid for.

Free tries cost nothing. All free members together share 300 builds a day (change it in `/admin`).

Free models also have a daily request limit for the whole site: 50 if your account ever bought less than $10 of credit,
1,000 otherwise ([OpenRouter limits](https://openrouter.ai/docs/api_reference/limits)).

## Full apps through v0

Studio makes two kinds of app. A **one-page app** is a single HTML file written by the AI above: quick, cheap, and it can be published here. A **full app** is a React and Next.js project with several pages. v0 writes it and runs it in v0's own sandbox. The choice only appears once a v0 key is set.

### Turn full apps on

1. Sign in at v0.app. Pick a plan: the free one has a small one-time credit and a few messages a day, so it is only good for testing.
2. Set a spending limit in v0's billing settings.
3. In v0, open Settings, then Keys, and create a key.
4. In Vercel, add it as a sensitive variable named `V0_API_KEY` for Production, then redeploy.

To turn full apps off, remove the key and redeploy. People keep their projects, but cannot open full apps until the key is back.

Optional: `V0_MODEL` (default `v0-mini`), `V0_PAID_MODEL` (a stronger model for paying members), `STUDIO_PREVIEW_ORIGIN` (the address apps run on; change it in `src/middleware.ts` too).

### How it is put together

- `src/lib/v0-server.ts` talks to v0. It never sends a build twice, because v0 would charge twice.
- v0 keeps the project. Our database keeps a pointer to it in each version (`src/lib/real-app.ts`), so no database change was needed. A pointer proves nothing: the server asks v0 who the chat belongs to before using it.
- Apps run at `letsvibeai-inky.vercel.app`, a different site from letsvibeai.com, so an app cannot reach a member's account. Anyone else who visits that address is sent to letsvibeai.com. The frame opens with a signed pass for one app that lasts four hours.
- Cost: v0 reports dollars. A member's plan is charged 500,000 tokens a dollar, so 3 million tokens is about $6 of v0. Check this against the first real bills before selling the plan.

### Not there yet

- Publishing full apps. v0 would create one Vercel project for each app, and all previews share one address, so that address must not be used for the public.
- Editing full-app code by hand. People read it, download it, or ask for a change.
- Two full apps of the same person share browser storage, so they can see each other's saved data if they use the same names.

## How it works

| Part | Where |
| --- | --- |
| Instructions to the AI, skills, starter ideas | `src/lib/studio.ts` |
| Connection to the AI model | `src/lib/studio-server.ts` |
| Build request: check limit, call model, save version | `src/app/api/studio/build/route.ts` |
| Screens | `src/app/studio`, `src/app/p`, `src/app/b`, `src/app/admin` |
| Data, limits and access rules | `supabase/migrations` |

- Each one-page app is one HTML file, saved as numbered versions.
- Apps run in a sandboxed frame. They cannot read a visitor's LetsVibeAI account, load the network or open other pages.
  What people type into an app is stored in their own browser.
- Courses are free. Studio gives everyone 3 free builds in total, then it is a monthly plan that buys 3 million AI tokens
  a month, with at most 50 builds a day.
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
| Paid or renewed | A fresh 3 million tokens |
| Cancelled | Works until the paid month ends |
| Card fails | A week of grace while Stripe retries, with a message to update the card |
| Refunded in full, disputed or reported as fraud | Plan ends at once |
| Refunded in part | Nothing changes |

Sales tax is not collected. Before selling widely, ask an accountant where you must register, then turn on Stripe Tax.
To change the price, change `studioPlan` in `src/lib/site.ts` and make a matching price in Stripe.

## Other builders

"Export" in the workspace, and the links under the idea box, open Lovable, v0 or Google AI Studio with a description typed in.
Members use their own accounts there. The list is `otherBuilders` in `src/lib/studio.ts`.

"Export" also has a guided "Put it on GitHub" section. It downloads the app as `index.html` and opens GitHub's new
repository page with the name typed in. The member finishes the steps in their own account, so we never hold a GitHub key.

## Publishing rules

The rules are at `/studio/rules` (`src/app/studio/rules/page.tsx`), linked from the publish box and every published app.
They are hidden while Studio is off. Read them before you turn Studio on: they say what you will do after a report.

## Groups: let a buyer see their own group

In `/admin`, make an access code for the group, then add the buyer under "Group organizers" with the email of their free
account. They open `/group` and see seats used, people who started, people who published, the published apps, and a ready-made
invitation to send. They never see emails, private projects, other groups, or work made outside a member's seat.

## Entries: apps that receive sign-ups

An app can send what a visitor types to the person who made it.

1. The member asks Studio for it, for example "Send what people enter to me", then publishes.
2. In the publish box they tick "Send me what visitors submit".
3. Before anything leaves the app, the page around it shows the visitor exactly what will be sent. Nothing goes until they agree.
4. The member reads, downloads and deletes entries at `/studio/<project>/entries`.

Passwords and card numbers are refused. Each app takes at most 10 entries a minute and 200 a day, and keeps 500. Each member
keeps 2,000 in total. The limits are in `lv_public_submit`. Deleting a project deletes its entries.

## Add a skill

Add an entry to `skills` in `src/lib/studio.ts` with an id, a label, a short hint and the instruction for the AI.

## Words we use

Use the same word for the same thing on every screen.

| Say | Meaning | Not |
| --- | --- | --- |
| Build | One request to the AI that makes or changes an app | Generation, credit, run |
| AI tokens | What the monthly plan buys. Always give the number of builds beside it | Credits, usage units |
| Publish | Put the app on a public link | Deploy, ship |
| Export | Download the code or carry on in another builder | Share |
| Monthly plan | The $19 Studio plan | Pro, subscription tier |

Errors say what happened, that the work is safe, and what to do next.

## Test

`node --test tests/studio.cjs tests/studio-server.cjs tests/billing.cjs`

## What people see during a build

The reply starts with a short `<plan>` in plain words, so there is something to read within seconds. The build address sends one JSON object per line:

| Line | Meaning |
| --- | --- |
| `waiting` | The AI is busy and is being asked again |
| `thinking` | The model's own thinking, for models that share it. The free model does not: with thinking on it took over two minutes |
| `progress` | The newest piece of the reply, overlapping the piece before |
| `done`, `answer` or `error` | The end |

`src/components/studio/LiveBuild.tsx` turns these into the plan, the parts list, the code view and a preview that draws itself. The preview uses the same locked frame and policy as a finished app. It leaves out scripts in the page body until the app is finished, so buttons only work at the end. When an app is being changed, the current version stays on screen until the new one is saved.

The plan is not stored. It can be reread until the page is refreshed.
