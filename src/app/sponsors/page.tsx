import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';
import { upcomingEvents } from '@/lib/events';

export const metadata = pageMeta({
  title: 'Sponsor an event',
  description: 'Fund free seats, put your tool in builders\' hands and meet people who ship real projects with AI. Sponsor a LetsVibeAI Vibe-a-thon.',
  path: '/sponsors',
});

const gets = [
  { title: 'Your name where builders look', body: 'Logo and link on the event page, the registration email and the recap page that lives on the site after the event.' },
  { title: 'A sponsored track', body: 'Write a build brief around your tool or API. Attendees can choose it as their track, and you see what people make with it.' },
  { title: 'Mentors in the room', body: 'Put your engineers or developer advocates next to builders for the day. Help with real problems and hear what blocks people.' },
  { title: 'Hire from the room', body: 'Take a judging seat. Attendees who opt in at registration can be contacted about jobs, tools and opportunities. Nobody else is ever shared.' },
  { title: 'An impact report', body: 'After the event: attendance, projects shipped, what people built and a gallery of live links. Plain numbers, no spin.' },
];

const levels = [
  { name: 'Community partner', body: 'Provide the room, food, coffee or prizes in kind. Great for libraries, colleges, coworking spaces and local businesses.' },
  { name: 'Event sponsor', body: 'Fund one event so every seat stays free. Includes a sponsored track and a mentor presence.' },
  { name: 'Series partner', body: 'Support a season of events with a recurring presence, a featured track and a quarterly impact report.' },
];

export default function SponsorsPage() {
  const next = upcomingEvents()[0];
  return (
    <div className="wrap max-w-5xl py-14 sm:py-20">
      <p className="eyebrow text-signal">Sponsors</p>
      <h1 className="mt-3 text-display">Fund free seats. Meet the people who ship.</h1>
      <p className="mt-4 max-w-3xl text-lg leading-7 text-muted">
        LetsVibeAI teaches people to build real projects with AI, for free. Our Vibe-a-thons put beginners, career changers and founders in a room with mentors for a day, and everyone leaves with something live. Sponsors keep it free for the people who need it most.
      </p>

      {next && (
        <p className="mt-6 rounded-2xl border border-line bg-mist p-5 text-sm leading-6 text-ink">
          <strong>Next up:</strong> <Link href={`/events/${next.slug}`} className="font-semibold text-signal underline">{next.title}</Link> in {next.city} with {next.capacity} seats. We are looking for sponsors and a venue partner now.
        </p>
      )}

      <h2 className="mt-14 text-2xl font-bold tracking-tight">What sponsors get</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {gets.map((g) => (
          <div key={g.title} className="card p-5">
            <h3 className="font-bold">{g.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{g.body}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-2xl font-bold tracking-tight">Ways to partner</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {levels.map((l) => (
          <div key={l.name} className="card p-5">
            <h3 className="font-bold">{l.name}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{l.body}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">We scope each partnership to your goals and budget. Tell us what you want to achieve and we will send a proposal.</p>

      <h2 className="mt-14 text-2xl font-bold tracking-tight">Our promises</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-muted marker:text-growth">
        <li>We never sell or hand over attendee data. Only people who opt in can be contacted by sponsors.</li>
        <li>We do not promise outcomes we cannot show. Reports use real counts of real projects.</li>
        <li>Every event follows a published <Link href="/events/code-of-conduct" className="font-semibold text-signal underline">code of conduct</Link>.</li>
        <li>Seats stay free for attendees.</li>
      </ul>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/contact?topic=Event%20sponsorship" className="btn-primary">Start a conversation</Link>
        <a href={`mailto:${site.email}?subject=${encodeURIComponent('Event sponsorship')}`} className="btn-ghost">{site.email}</a>
      </div>
    </div>
  );
}
