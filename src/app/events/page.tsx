import Link from 'next/link';
import { Calendar, MapPin, Users } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import { formatEventDate, formatEventTimes, pastEvents, upcomingEvents } from '@/lib/events';

export const revalidate = 300;

export const metadata = pageMeta({
  title: 'Events: Vibe-a-thons, build nights and workshops',
  description: 'Free build days, hands-on workshops and team training in Chicago. Ship a real project with AI and add it to your portfolio.',
  path: '/events',
});

const formats = [
  {
    title: 'Vibe-a-thons',
    price: 'Free',
    body: 'A one-day build event. Pick a track, direct an AI assistant, and ship a live project by the end of the day. Sponsor-supported so anyone can attend.',
    href: '#upcoming',
    cta: 'See the next one',
  },
  {
    title: 'Build Nights & workshops',
    price: 'Paid',
    body: 'Guided, hands-on sessions with a mentor in the room. Bring your own project or follow along with ours.',
    href: '/workshops',
    cta: 'View workshops',
  },
  {
    title: 'Team & workforce training',
    price: 'Custom',
    body: 'Training for your company, school or workforce program, including a private team Vibe-a-thon where your team builds a real internal tool in a day.',
    href: '/contact?topic=Team%20Vibe-a-thon',
    cta: 'Plan one for your team',
  },
];

export default function EventsPage() {
  const upcoming = upcomingEvents();
  const past = pastEvents();

  return (
    <div className="wrap py-14 sm:py-20">
      <p className="eyebrow text-signal">Events</p>
      <h1 className="mt-3 text-display">Build with other people. Ship something real.</h1>
      <p className="mt-4 max-w-2xl text-lg leading-7 text-muted">
        Every course on LetsVibeAI is free to learn online. Our events are where you build in a room with mentors, finish something you are proud of, and leave with a live link for your portfolio.
      </p>

      <section id="upcoming" className="mt-12 scroll-mt-24" aria-labelledby="up-h">
        <h2 id="up-h" className="text-2xl font-bold tracking-tight">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-line bg-mist p-6 text-muted">
            The next event is being scheduled. Tell us you&apos;re interested at <a className="font-semibold text-signal underline" href={`mailto:${site.email}?subject=Notify%20me%20about%20events`}>{site.email}</a> and we will email you first.
          </p>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {upcoming.map((e) => (
              <Link key={e.slug} href={`/events/${e.slug}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="eyebrow self-start rounded-full bg-growth/10 px-2.5 py-1 text-growth">{e.kind}</span>
                <h3 className="mt-4 text-xl font-bold tracking-tight">{e.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted">{e.tagline}</p>
                <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-ink">
                  <li className="flex items-center gap-2"><Calendar className="h-4 w-4 text-signal" aria-hidden /> {formatEventDate(e)} · {formatEventTimes(e)}</li>
                  <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-signal" aria-hidden /> {e.venue ?? `${e.city} · venue sent to registrants`}</li>
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-signal" aria-hidden /> {e.price} · {e.capacity} seats</li>
                </ul>
                <span className="mt-5 text-sm font-semibold text-signal group-hover:underline">Details & registration →</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mt-16" aria-labelledby="formats-h">
        <h2 id="formats-h" className="text-2xl font-bold tracking-tight">Ways to join in</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {formats.map((f) => (
            <div key={f.title} className="card flex flex-col p-6">
              <span className="eyebrow self-start rounded-full bg-violet/10 px-2.5 py-1 text-violet">{f.price}</span>
              <h3 className="mt-4 text-lg font-bold tracking-tight">{f.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted">{f.body}</p>
              <Link href={f.href} className="btn-ghost mt-5">{f.cta}</Link>
            </div>
          ))}
        </div>
      </section>

      {past.length > 0 && (
        <section className="mt-16" aria-labelledby="past-h">
          <h2 id="past-h" className="text-2xl font-bold tracking-tight">Past events</h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {past.map((e) => (
              <li key={e.slug}>
                <Link href={`/events/${e.slug}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-mist">
                  <span className="font-semibold">{e.title}</span>
                  <span className="text-sm text-muted">{formatEventDate(e)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16 grid gap-5 md:grid-cols-2" aria-label="Host or sponsor">
        <div className="card p-6">
          <h2 className="text-xl font-bold tracking-tight">Sponsor an event</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Fund free seats for your community, put your tool in builders&apos; hands and meet the people shipping with it.</p>
          <Link href="/sponsors" className="btn-primary mt-4">Become a sponsor</Link>
        </div>
        <div className="card p-6">
          <h2 className="text-xl font-bold tracking-tight">Host us</h2>
          <p className="mt-2 text-sm leading-6 text-muted">A library, college, coworking space or company with a room for 40 people? We bring the program, mentors and projects.</p>
          <Link href="/contact?topic=Host%20an%20event" className="btn-ghost mt-4">Offer a venue</Link>
        </div>
      </section>
    </div>
  );
}
