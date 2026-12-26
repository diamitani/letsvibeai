# Vibe-a-thon Playbook

A one-day, in-person build event for about 40 people. Attendees pick a track, direct an AI assistant, and ship a live project. Use it as written for Vibe-a-thon #1, then edit it after every event.

Figures below are planning assumptions to test, not facts. Replace them with real numbers after event one.

## 1. Goals and what to measure

**Why we run it:** get beginners to ship a real project in a day, grow the community, and give sponsors and employers a way to meet people who build. Every shipped project becomes a portfolio piece.

| Metric | How to count | Starting target |
| --- | --- | --- |
| Registrations | Rows in `lv_event_registrations` | 60 to 80 (free events lose about half) |
| Show rate | Attended divided by registered | 50% or better |
| Projects shipped | Submissions with a working live link | 70% of attendees |
| Beginners | "Brand new to AI" or "use chat tools" at registration | Track it; do not target it down |
| Sponsor opt-ins | `sponsor_ok` is true | Track it |
| Would recommend | One question on the exit card | 8 out of 10 or better |
| Next step | Attendees who join the newsletter, a course or a paid program within 14 days | Track it |

## 2. Roles (about 12 people)

| Role | Count | Job |
| --- | --- | --- |
| Lead organizer | 1 | Owns the day, the sponsors and decisions |
| Host / MC | 1 | Kickoff, transitions, demos, awards (can be the lead) |
| Mentor lead | 1 | Assigns mentors to tables, tracks who is stuck |
| Mentors | 6 | One per 6 to 7 attendees. Unblock, never type for people |
| Tech lead | 1 | Wifi, projector, audio, timer, backup hotspot |
| Check-in | 1 or 2 | Names, badges, photo consent stickers, waitlist at the door |
| Photographer | 1 | Only photographs people who consented |
| Judges | 3 | Score submissions with the rubric |

## 3. Venue checklist

- Space for 50 people (40 attendees plus staff), with tables and chairs for laptops
- Power strips: at least one outlet per two people
- Wifi tested with 50 devices at once. Bring a backup hotspot
- Projector or screen and a microphone for the kickoff and demos
- Step-free entry, accessible restrooms, a quiet corner
- Food and water plan, plus an allergy and dietary list from registrations
- Venue rules, insurance and any certificate of insurance requirement, agreed in writing
- Load-in at least 90 minutes before doors, and a hard end time

Good places to ask: public libraries, community colleges, coworking spaces, company offices with a training room, makerspaces.

## 4. Budget (illustrative)

| Item | Range | Note |
| --- | --- | --- |
| Venue | $0 to $800 | Aim for donated |
| Lunch, coffee, water | $20 to $30 per person | Count attended plus staff |
| Badges, signs, printing | about $100 | |
| Prizes | $0 to $300 | Prefer non-cash (see section 10) |
| Insurance | $0 to $150 | Only if the venue requires it |
| Contingency | 10% | |

Sponsor target: costs plus 20%. For 40 people at $25 a head plus a donated venue, costs are roughly $1,100 to $1,500.

## 5. Run of show (9:00 AM to 5:15 PM Central)

| Time | What | Who | Notes |
| --- | --- | --- | --- |
| 7:30 | Load-in, wifi test, signs, badges | All staff | |
| 8:30 | Staff briefing (10 minutes) | Lead | Roles, safety, photo rules, how to help |
| 9:00 | Doors and check-in | Check-in | Photo consent stickers. Seat by track |
| 9:30 | Kickoff (15 minutes) | Host | Script in section 6 |
| 9:45 | Rules and tracks (15 minutes) | Host | Tracks, rubric, deadline, code of conduct |
| 10:00 | Spec it (30 minutes) | Mentors | Everyone writes the one-page spec. No building yet |
| 10:30 | Build block 1 | All | Goal: first version running and deployed by noon |
| 11:30 | Mentor check-in | Mentor lead | Find people who are stuck or building too big |
| 12:30 | Lunch | | Screens closed |
| 1:15 | Build block 2 | All | Test the real link on a phone |
| 2:30 | 60-minute warning | Host | Cut scope to the proof line |
| 3:15 | 15-minute warning | Host | Start writing the submission |
| 3:30 | Submission deadline | Tech lead | Check the submissions list is filling |
| 3:40 | Judges review | Judges | Open links, score |
| 4:00 | Demos (about 20 at 2 minutes) | Host | Strict timer. Live link, not slides |
| 4:45 | Scores, awards | Host | Judges announce, with one sentence of praise each |
| 5:00 | Next steps and exit cards | Host | Showcase, portfolio, next event, thank sponsors |
| 5:15 | Close and clean up | All | |

## 6. Kickoff mini-lesson (15 minutes)

1. **Typist to director (2 min).** In vibe coding you describe what you want and the AI builds it. Your job is direction: say what, who for, what done looks like.
2. **Direction beats guessing (4 min).** Show one vague prompt ("make me a login page") and what goes wrong. Show a directed prompt with the audience, the data, the rules and the finish line. Same AI, very different result.
3. **The five steps (4 min).** Describe. Document (a one-page spec). Architect (what pieces does it need). Build in small steps. Check against the proof line and ship.
4. **Proof first (3 min).** Deploy something in the first 90 minutes, even if ugly. A live link early beats a perfect idea late.
5. **Ask for help (2 min).** Mentors are here to unblock you, not to build for you. Wave if you have been stuck for five minutes.

## 7. One-page spec template

Hand this out printed and share it as a doc.

- **Who is it for?** (one specific person)
- **What problem does it solve?** (one sentence)
- **What does done look like?** (the proof line from your track)
- **The smallest version that works** (three bullets)
- **What I will not build today** (three bullets)
- **Where the facts come from** (my own, public, or provided; nothing invented)

## 8. Mentor guide

- **Ask before telling.** "What did you ask the AI? What did it do? What did you expect?"
- **Never type for them.** Point at the problem and let them fix it.
- **Five-minute rule.** If someone has been stuck five minutes, a mentor visits. If it takes you more than ten, tell the mentor lead.
- **Scope is the usual enemy.** Help people cut to the proof line, not add features.
- **Common problems:**
  - The first version does not deploy. Fix the deploy before adding anything.
  - Secrets in a public repository. Remove them, rotate the key, and explain why.
  - The AI keeps rewriting working code. Teach them to ask for one small change at a time and to commit often.
  - A free-tier limit is hit. Switch assistant or wait; do not buy a plan.
- **Praise specifically.** Name the decision that was good, not just "nice".

## 9. Judging

Use `judging-scorecard.md`. Three judges, independent scores, average the totals. Judges declare any conflict of interest (a friend, a client, a sponsor's product) and sit out that project. Scores are final once announced.

## 10. Safety and legal basics

This is a practical checklist, not legal advice. Have a lawyer or the venue's counsel review waivers and contest rules before the first event.

- **Code of conduct** is published at `/events/code-of-conduct`. Staff know the reporting steps. Print it.
- **Photos:** consent is collected at registration. Check-in stickers mark no-photo people. Honor withdrawals.
- **Minors:** this first event is 18 and over. Do not admit minors without a separate plan and guardian consent.
- **Prizes:** prefer non-cash (features, goods, a mentoring hour you can actually give). Cash prizes and random draws can trigger contest and sweepstakes rules.
- **Insurance and waivers:** follow the venue's requirements. Ask what they need before you book.
- **Data:** collect only what the form asks. Share with sponsors only where `sponsor_ok` is true. Delete on request.
- **Accessibility:** read each accommodation request and confirm with the venue before the day.
- **Food:** list allergens on the food table. Keep emergency exits and first-aid contact known to all staff.
- **Incidents:** make the person safe first, document what happened, decide actions with a second organizer, and follow up in writing.

## 11. Day-of checklist

**Bring:** printed spec templates, badges and pens, photo consent stickers, signs, tape, extension cords and power strips, a backup hotspot, a timer you can project, a projector adapter, a laptop with the submissions page open, water, first-aid kit, printed code of conduct, exit cards, a list of registrants and the waitlist.

**Before doors:** wifi tested, projector tested, microphone tested, tables labelled by track, food arrangements confirmed, mentors briefed, judges arrived.

**During:** note timestamps, watch for people who are quiet and stuck, keep demos on time, collect exit cards.

**After:** thank everyone, take a venue photo for the record, return the room to how you found it.

## 12. After the event

| When | Do |
| --- | --- |
| Same day | Mark attendance in the database. Send the thank-you email |
| Next day | Send the submission reminder. Share photos of consenting people |
| By day 3 | Add featured projects to the site. Ask featured builders to add them to their portfolio |
| By day 7 | Send the sponsor impact report. Publish a recap page |
| By day 10 | Retrospective: what to repeat, change, drop. Update this playbook |

Retrospective questions: Did people ship? Where did they get stuck? Was the spec step worth it? What did mentors have to explain over and over (and should that become a lesson)? What would sponsors pay for next time?

## 13. Database queries (Supabase SQL editor)

Registrations and waitlist:

```sql
select name, email, experience, status, photo_ok, sponsor_ok, access_needs, created_at
from public.lv_event_registrations
where event_slug = 'vibe-a-thon-1'
order by created_at;
```

Counts by status:

```sql
select status, count(*) from public.lv_event_registrations
where event_slug = 'vibe-a-thon-1' group by status;
```

Promote the next waitlisted people when seats open (set the number):

```sql
update public.lv_event_registrations set status = 'registered'
where id in (
  select id from public.lv_event_registrations
  where event_slug = 'vibe-a-thon-1' and status = 'waitlisted'
  order by created_at limit 3
);
```

Cancel someone who emailed to cancel:

```sql
update public.lv_event_registrations set status = 'cancelled'
where event_slug = 'vibe-a-thon-1' and lower(email) = lower('person@example.com');
```

Mark who showed up:

```sql
update public.lv_event_registrations set status = 'attended'
where event_slug = 'vibe-a-thon-1' and lower(email) in (lower('a@example.com'), lower('b@example.com'));
```

Submissions for judging:

```sql
select s.title, s.track, s.live_url, s.repo_url, s.story, s.feature_ok, r.name
from public.lv_event_submissions s
join public.lv_event_registrations r
  on r.event_slug = s.event_slug and lower(r.email) = lower(s.email)
where s.event_slug = 'vibe-a-thon-1'
order by s.created_at;
```

Delete a person's data on request:

```sql
delete from public.lv_event_submissions where event_slug = 'vibe-a-thon-1' and lower(email) = lower('person@example.com');
delete from public.lv_event_registrations where event_slug = 'vibe-a-thon-1' and lower(email) = lower('person@example.com');
```

To add a future event: add it to `src/lib/events.ts` and insert its capacity with `insert into public.lv_events (slug, capacity) values ('your-new-slug', 40);`
