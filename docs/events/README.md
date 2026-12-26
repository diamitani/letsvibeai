# LetsVibeAI Events: the kit

Everything needed to run a Vibe-a-thon, and to repeat it. Internal working documents; not published on the site.

| File | Use it for |
| --- | --- |
| [vibe-a-thon-playbook.md](vibe-a-thon-playbook.md) | The whole event: roles, venue, budget, run of show, mentor guide, safety, day-of checklist, after-action, database queries |
| [outreach-templates.md](outreach-templates.md) | Emails to venues, sponsors, mentors, judges and partner organizations |
| [attendee-emails.md](attendee-emails.md) | Every message an attendee receives, from confirmation to the thank-you |
| [sponsor-kit.md](sponsor-kit.md) | Sponsor pitch, partnership levels, deliverables checklist, impact report |
| [judging-scorecard.md](judging-scorecard.md) | Rubric with scoring anchors, score sheet, tie-breaks, awards |

## What is live on the site

- `/events` and `/events/vibe-a-thon-1`: event page, agenda, tracks, rubric, rules, FAQ, registration, project submission
- `/events/code-of-conduct`, `/sponsors`
- Event data lives in one file: `src/lib/events.ts` (date, capacity, agenda, tracks, rubric, FAQs)

## Turn on online registration (one-time, about 5 minutes)

Until this is done the event page shows "Reserve my seat by email", which works but is manual.

1. **Database: done.** `supabase/migrations/20261225000000_events.sql` was applied to the "Master" Supabase project on December 26, 2026 and tested (register, duplicate, waitlist, submit). The file stays in the repo as the record; it is safe to run twice.
2. In **Vercel → Project → Settings → Environment Variables**, add `NEXT_PUBLIC_EVENTS_REGISTRATION` = `1` for Production, then redeploy.
3. **Test it:** register with your own email, then register again (you should see "already registered"). Check the row appears in `lv_event_registrations`.
4. Delete your test row (queries in the playbook).

## Countdown to Saturday, January 23, 2027

| When | Do |
| --- | --- |
| **Now to Jan 1** | Confirm the date. Send venue asks (3 to 5 places). Send sponsor asks (10 to 15). Turn on registration (above). |
| **Jan 4 to 8** | Lock the venue. Confirm one or two sponsors or in-kind partners. Announce publicly and share the link. |
| **Jan 11 to 15** | Confirm 6 mentors and 3 judges. Second announcement push. Send the pre-work email to registrants. |
| **Jan 16 (7 days out)** | Send the logistics email: venue address, arrival time, lunch plan, what to bring. Promote waitlist spots as people cancel. |
| **Jan 18 to 21** | Visit the venue and test wifi. Print badges and signs. Brief mentors and judges. |
| **Jan 22** | Reminder email. Final headcount for food. Charge everything. |
| **Jan 23** | Event. See the day-of checklist in the playbook. |
| **Jan 24** | Thank-you email, photos (with consent), submission reminder. |
| **Jan 25, 5:15 PM CT** | Submissions close (48 hours after the event ends). |
| **By Jan 30** | Sponsor impact report. Publish the recap page. Retrospective. |

## Principles

1. **Proof first.** Judges score what they can open. A live link beats a pitch.
2. **Free for attendees.** Sponsors and paid programs cover the cost.
3. **No invented claims.** Report real counts only.
4. **Consent for everything.** Photos, sponsor contact and featuring projects are all opt-in.
