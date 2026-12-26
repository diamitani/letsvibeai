// ─────────────────────────────────────────────────────────────
// LetsVibeAI — community events (Vibe-a-thons, build nights, workshops)
// Edit this file to change dates, capacity, agenda, rules and FAQs.
// Pages, the sitemap and the registration API all read from here.
// Keep this file dependency-free so tests can load it directly.
// ─────────────────────────────────────────────────────────────

export type EventState = 'upcoming' | 'live' | 'past';

export interface AgendaItem {
  time: string;
  title: string;
  detail: string;
}

export interface EventTrack {
  slug: string;
  label: string;
  brief: string;
  proof: string; // what a judge must be able to open and see
}

export interface RubricItem {
  points: number;
  label: string;
  detail: string;
}

export interface CommunityEvent {
  slug: string;
  kind: 'Vibe-a-thon' | 'Build Night' | 'Workshop';
  title: string;
  tagline: string;
  summary: string;
  startsAt: string; // ISO with offset
  endsAt: string;
  timezone: string;
  city: string;
  venue: string | null; // null = shared with registrants before the event
  capacity: number;
  price: string;
  audience: string;
  leaveWith: string[];
  bring: string[];
  tracks: EventTrack[];
  agenda: AgendaItem[];
  rubric: RubricItem[];
  rules: string[];
  faqs: { q: string; a: string }[];
}

export const events: CommunityEvent[] = [
  {
    slug: 'vibe-a-thon-1',
    kind: 'Vibe-a-thon',
    title: 'Vibe-a-thon #1: Build and ship in one day',
    tagline: 'One day. One project. A live link for your portfolio.',
    summary:
      'A free, beginner-friendly build day in Chicago. Pick a track or bring your own idea, direct an AI assistant to build it, and leave with something live on the internet that you can show people.',
    startsAt: '2027-01-23T09:00:00-06:00',
    endsAt: '2027-01-23T17:15:00-06:00',
    timezone: 'America/Chicago',
    city: 'Chicago, IL',
    venue: null,
    capacity: 40,
    price: 'Free',
    audience:
      'Beginners, career changers, founders, operators and creators. You do not need to know how to code. You do need to be 18 or older for this first event.',
    leaveWith: [
      'A project with a public link anyone can open',
      'A short write-up of what you built and how you directed the AI',
      'A portfolio piece you can add to your LetsVibeAI portfolio and share',
      'Feedback from builders and mentors in the room',
    ],
    bring: [
      'A laptop and charger',
      'Free accounts ready before the day: GitHub, Vercel, and one AI assistant (ChatGPT, Claude or Gemini free tiers work)',
      'Optional: one idea you care about, written in two sentences',
    ],
    tracks: [
      {
        slug: 'directory',
        label: 'Directory',
        brief: 'Help one audience find one thing fast: a searchable list with filters and a detail page.',
        proof: 'One search that finds a match, one search with no matches, and one listing detail page.',
      },
      {
        slug: 'portfolio',
        label: 'Portfolio page',
        brief: 'Publish a case study of a real build: the problem, your decisions, the evidence and what you learned.',
        proof: 'One finished project page with a screenshot or working demo and clear attribution.',
      },
      {
        slug: 'storefront',
        label: 'Storefront (no live payments)',
        brief: 'Build a one-product store with a catalog and a cart. Payment stays disabled.',
        proof: 'A visitor can find the product, add and remove it, and see the correct total.',
      },
      {
        slug: 'marketplace',
        label: 'Community marketplace (advanced)',
        brief: 'Sellers publish listings; drafts stay private; another seller cannot edit yours.',
        proof: 'A draft becomes visible when published, and a second account is blocked from editing it.',
      },
      {
        slug: 'open',
        label: 'Bring your own idea',
        brief: 'Build a small, useful tool for your own work or community.',
        proof: 'A live link plus one sentence on who it helps and how you know it works.',
      },
    ],
    agenda: [
      { time: '9:00 AM', title: 'Doors, check-in, setup', detail: 'Find a seat, connect to wifi and meet your team.' },
      { time: '9:30 AM', title: 'Kickoff: direction beats guessing', detail: 'A 15-minute mini-lesson on directing an AI assistant, then the rules of the day.' },
      { time: '10:00 AM', title: 'Spec it', detail: 'Pick a track and write a one-page spec before you build. A short spec saves hours.' },
      { time: '10:30 AM', title: 'Build block 1', detail: 'Mentors circulate. Get a first version running.' },
      { time: '12:30 PM', title: 'Lunch break', detail: 'Step away from the screen. Lunch arrangements are confirmed in your registration email.' },
      { time: '1:15 PM', title: 'Build block 2', detail: 'Deploy early, test the real link, fix what breaks.' },
      { time: '3:30 PM', title: 'Submission deadline', detail: 'Submit your live link, repository, a three-sentence story and the prompts you used.' },
      { time: '4:00 PM', title: 'Demos', detail: 'Two minutes each. Show it working, not slides.' },
      { time: '4:45 PM', title: 'Scoring and awards', detail: 'Judges score what they can open and click.' },
      { time: '5:00 PM', title: 'Next steps', detail: 'How to keep building, add your project to your portfolio and join the next event.' },
    ],
    rubric: [
      { points: 30, label: 'Shipped and live', detail: 'A public link that works for someone who is not you.' },
      { points: 25, label: 'Useful', detail: 'It solves a real problem for a specific person.' },
      { points: 20, label: 'Direction and spec', detail: 'A clear spec and prompts that show you directed the AI instead of guessing.' },
      { points: 15, label: 'Polish', detail: 'It works on a phone, the empty states make sense and nothing obvious is broken.' },
      { points: 10, label: 'Demo', detail: 'A clear two-minute demonstration of the real thing.' },
    ],
    rules: [
      'Teams of one to three people.',
      'Start your project on the day. Notes, specs and ideas beforehand are welcome; a pre-built app is not.',
      'Any AI tools are allowed. You are responsible for what you submit.',
      'Never commit passwords, API keys or private data to a public repository.',
      'Use only facts, content and images you own or have permission to use. Do not invent results, reviews or customers.',
      'No live payments and no real customer data.',
      'Be kind and follow the code of conduct. Organizers may remove anyone who does not.',
      'Judges\' decisions are final.',
    ],
    faqs: [
      { q: 'I have never coded. Can I come?', a: 'Yes. The day is built for beginners. You will write a plain-English spec and direct an AI assistant to build from it. Mentors help you get unstuck.' },
      { q: 'What does it cost?', a: 'Nothing. The event is free. It is designed to work with the free tiers of the tools above, so you do not need a paid plan.' },
      { q: 'Where is it?', a: 'Chicago. We confirm the venue with registered attendees about a week before the event.' },
      { q: 'Is food provided?', a: 'Lunch arrangements are confirmed in your registration email. Bring water and anything you need for dietary restrictions.' },
      { q: 'What happens if the event is full?', a: 'You join the waitlist. We email waitlisted attendees if a seat opens. Register even if you are not sure; you can cancel by email.' },
      { q: 'Will you take photos?', a: 'Possibly. The form asks for your photo and video consent, and you can say no. We give anyone who says no a badge sticker so photographers skip them.' },
      { q: 'Can I come with friends or coworkers?', a: 'Yes. Teams of up to three. Each person should register so we have a seat for everyone.' },
      { q: 'I need an accessibility accommodation.', a: 'Tell us on the registration form or email hello@letsvibeai.com. We will work with the venue to meet your needs.' },
    ],
  },
];

export function getEvent(slug: string): CommunityEvent | undefined {
  return events.find((e) => e.slug === slug);
}

export function eventState(e: Pick<CommunityEvent, 'startsAt' | 'endsAt'>, now: Date = new Date()): EventState {
  const t = now.getTime();
  if (t < new Date(e.startsAt).getTime()) return 'upcoming';
  if (t <= new Date(e.endsAt).getTime()) return 'live';
  return 'past';
}

export function upcomingEvents(now: Date = new Date()): CommunityEvent[] {
  return events
    .filter((e) => eventState(e, now) !== 'past')
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

export function pastEvents(now: Date = new Date()): CommunityEvent[] {
  return events
    .filter((e) => eventState(e, now) === 'past')
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
}

/** Registration closes when the event starts. */
export function registrationOpen(e: Pick<CommunityEvent, 'startsAt' | 'endsAt'>, now: Date = new Date()): boolean {
  return eventState(e, now) === 'upcoming';
}

/** Project submissions are accepted from the start of the event until 48 hours after it ends. */
export function submissionsOpen(e: Pick<CommunityEvent, 'startsAt' | 'endsAt'>, now: Date = new Date()): boolean {
  const t = now.getTime();
  return t >= new Date(e.startsAt).getTime() && t <= new Date(e.endsAt).getTime() + 48 * 3600 * 1000;
}

export function formatEventDate(e: Pick<CommunityEvent, 'startsAt' | 'timezone'>): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: e.timezone }).format(new Date(e.startsAt));
}

export function formatEventTimes(e: Pick<CommunityEvent, 'startsAt' | 'endsAt' | 'timezone'>): string {
  const f = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: e.timezone, timeZoneName: 'short' });
  const start = f.format(new Date(e.startsAt));
  const end = f.format(new Date(e.endsAt));
  return `${start.replace(/ [A-Z]{2,4}$/, '')} – ${end}`;
}

/** schema.org Event, used for search-engine rich results. */
export function eventJsonLd(e: CommunityEvent, siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    description: e.summary,
    startDate: e.startsAt,
    endDate: e.endsAt,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.venue || `${e.city} (venue shared with registered attendees)`, address: { '@type': 'PostalAddress', addressLocality: 'Chicago', addressRegion: 'IL', addressCountry: 'US' } },
    organizer: { '@type': 'Organization', name: 'LetsVibeAI', url: siteUrl },
    isAccessibleForFree: e.price.toLowerCase() === 'free',
    maximumAttendeeCapacity: e.capacity,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: `${siteUrl}/events/${e.slug}` },
    url: `${siteUrl}/events/${e.slug}`,
  };
}

// ── validation shared by the API routes ──────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanText(value: unknown, max: number): string {
  return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

export function validEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= 200;
}

export function validHttpsUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && Boolean(u.hostname.includes('.'));
  } catch {
    return false;
  }
}
