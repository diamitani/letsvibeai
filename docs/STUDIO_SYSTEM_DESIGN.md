# Studio system design

Reviewed December 28, 2026. Setup steps are in [STUDIO.md](STUDIO.md).

## What it must do

1. A beginner describes an app and gets one that works, then changes it by chatting.
2. They can publish it on a link, copy its code, or move to another builder.
3. Courses stay free. Studio gives 3 free builds, then costs $19 a month.
4. AI spending can never run away, even if someone attacks the site.
5. One person who does not code can run it.

## The parts

```mermaid
flowchart LR
  L[Learner's browser] -->|describe an app| B[Build route on Vercel]
  B -->|may this person build?| D[(Supabase database)]
  B -->|write the app| A[OpenRouter AI]
  A -->|code, piece by piece| B
  B -->|save a version, count tokens| D
  B -->|live progress| L
  L -->|pay| S[Stripe]
  S -->|paid, cancelled, refunded| W[Webhook route] --> D
  V[Visitor] -->|published link| P[Public page, app in a locked frame] --> D
```

## One build, step by step

1. The route checks the sign-in and the size of the request.
2. The database takes one build from the person's allowance and one from the site's daily free total. It does this in a
   single locked step, so sending many requests at once cannot get around it.
3. The AI writes the app. Free tries use a free model, members use the paid one.
4. The screen shows each heading, field and button as it is written.
5. The route saves a new numbered version and counts the tokens. Old versions are never changed.
6. If the build fails, it is given back. The tokens it used still count, because the AI company still charges for them.

A small change is sent as an edit to the saved file. If the edit does not fit, the route asks once for the whole file.
Closing the tab does not lose the build. It finishes and saves.

## Choices and what they cost

| Choice | Why | What we give up |
| --- | --- | --- |
| Each app is one HTML file | Simple, cheap, runs anywhere, easy to read and learn from | Apps have no shared database, sign-in or payments |
| Apps run in a locked frame with no network | An app cannot touch a visitor's LetsVibeAI account or send data out | Apps cannot call outside services |
| Limits live in the database, not the website code | One place to trust. Works however many servers are running | Changing a rule needs a database change |
| Access is decided by Stripe's messages, not the "thank you" page | Nobody gets access without paying, and refunds end it | A few seconds' delay after paying |
| Tokens are checked before a build and counted after | Nobody is cut off halfway through an app | The last build of a month can go a little over |
| Free models first for free tries | Costs little to let people try | Slower and less even quality. Prompts may be kept by the AI company |

## How much it can handle

These are estimates from one real test build (16,033 tokens) and the default model's price on December 26, 2026.

| Load | Builds | AI cost |
| --- | --- | --- |
| Busiest possible free day | 300 (hard cap) | About $3 |
| One member using every token | About 150 a month | About $1.50 |
| 100 members using every token | About 15,000 a month | About $150, against $1,900 in sales before card fees |

Each build keeps one server connection open for up to 5 minutes, mostly waiting. The database holds small text files, so
storage is not the first limit. The first limits are OpenRouter credit and OpenRouter's request limits.

## What happens when something breaks

| Problem | What people see | What you do |
| --- | --- | --- |
| OpenRouter credit runs out | Members are moved to the free model: slower, and it can be busy | Add credit. Turn on automatic top-up so this never happens |
| The free model is busy | Studio keeps asking for about a minute, then "very busy" and the build is given back | Nothing. If it happens a lot, change `OPENROUTER_MODELS` |
| The free model is withdrawn | "The builder stopped before it finished" and the build is given back | Set `OPENROUTER_MODELS` to another model |
| Database is down | Builds stop and published apps do not open. Courses still work | Check Supabase status |
| Stripe is down | Checkout fails. Current members keep building | Wait. Stripe sends missed messages again |
| A published app is harmful | The app is live until reported | Take it down in `/admin` |
| Costs look wrong | Nothing | Untick "Building is switched on" in `/admin`. It stops at once |

## Before selling the plan

1. **Add OpenRouter credit with automatic top-up.** The balance was below zero on December 29.
2. **Test the paid model with real builds.** Its app quality has not been checked, because of point 1. This matters most:
   it is what members pay for.
3. **Set a monthly spending limit on the OpenRouter key.** It is the last safety net if our own limits have a mistake.
4. **Make yourself the organizer**, so you can use `/admin` to pause Studio and take apps down.
5. **Practice one full payment in Stripe's test mode**: buy, build, cancel, refund.
6. **Turn on database backups** in Supabase if they are not on. Learners' apps live only there.

## What to change as it grows

| When | Change |
| --- | --- |
| First 20 paying members | An email to you when a build fails for lack of credit. Today it is only in the Vercel log |
| Apps outgrow 500 entries, or need to show visitors shared data | A real database for that app. Until then, "Export" sends them to Lovable |
| Published apps get real traffic | Serve them from a separate web address, so a bad app cannot harm letsvibeai.com's reputation |
| Many free accounts from one person | A check at sign-up. The daily cap already protects the money, but not other people's free tries |
| 1,000 members | Clean up very old versions, and compare a second AI company as a backup |
