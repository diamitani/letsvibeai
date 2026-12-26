# Studio

Studio is the in-browser app builder: describe an app, see it run, change it by chatting, publish it.

## Turn it on

1. Add credit to AI Gateway for the Vercel team, and set a budget there.
2. Run `supabase/migrations/20261226000000_studio.sql` on the LetsVibeAI database.
3. Make yourself an organizer: `insert into lv_admins (user_id) select id from auth.users where email = 'you@example.com';`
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
- Limits are enforced in the database. Default: 10 builds a person a day, 300 a day for all free members together.
  Failed builds are given back, up to 3 a day.
- Access codes made in `/admin` raise a person's daily limit for a set number of days.
- Running an event? Make an access code for the room first. A full room can pass the free daily total, and people with a code
  are not stopped by it.

## Add a skill

Add an entry to `skills` in `src/lib/studio.ts` with an id, a label, a short hint and the instruction for the AI.

## Test

`node --test tests/studio.cjs`
