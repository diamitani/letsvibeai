import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Event code of conduct',
  description: 'How we treat each other at LetsVibeAI events: respect, safety, honest work and consent for photos.',
  path: '/events/code-of-conduct',
});

const sections = [
  {
    title: 'The short version',
    body: 'Be kind. Help each other. Do honest work. Everyone is here to learn and build, from first-timers to people who build with AI every day, and all of them belong in the room.',
  },
  {
    title: 'What we expect',
    list: [
      'Treat everyone with respect, in person and online, whatever their background, identity, age, ability or experience level.',
      'Assume people are trying their best. Answer beginner questions kindly, and ask yours without apology.',
      'Share credit. Say what you built, what the AI built and what you borrowed.',
      'Respect the space: venue rules, shared equipment, other teams\' focus time and the volunteers helping you.',
    ],
  },
  {
    title: 'What is not okay',
    list: [
      'Harassment, intimidation or discrimination of any kind, including unwelcome comments, jokes or attention.',
      'Photographing or recording someone who has asked not to be (see photos below).',
      'Sharing someone\'s private information without their permission.',
      'Submitting work that is not yours, faking results, or using other people\'s content without permission.',
      'Pushing passwords, API keys or private data into public repositories or demos.',
      'Sales pitches aimed at attendees outside a sponsor\'s agreed slot or table.',
    ],
  },
  {
    title: 'Honest work',
    body: 'Using AI is the point. Passing off made-up results, fake customers or someone else\'s project as yours is not. Judges score what they can open and verify. Disqualification is possible for dishonest submissions.',
  },
  {
    title: 'Photos and video',
    body: 'We photograph and film some events to show what the community builds. Registration asks for your consent. If you say no, you get a no-photo badge sticker and our photographers skip you. You can change your mind at any time by telling an organizer or emailing us, and we remove photos of you from our channels on request.',
  },
  {
    title: 'Reporting a problem',
    body: `Tell any organizer at the event, or email ${site.email}. We take every report seriously, treat it privately and will not retaliate against anyone who reports in good faith. At the event, an organizer will make sure you are safe first and then decide what to do.`,
  },
  {
    title: 'What happens next',
    body: 'Organizers may warn someone, ask them to stop, or remove them from the event without a refund where one applies. For anything involving safety or the law, we will help you contact venue security or the authorities.',
  },
];

export default function ConductPage() {
  return (
    <div className="wrap max-w-3xl py-14 sm:py-20">
      <p className="eyebrow text-signal">Events</p>
      <h1 className="mt-3 text-display">Code of conduct</h1>
      <p className="mt-5 text-lg leading-7 text-muted">
        This applies to every LetsVibeAI event, online or in person, for attendees, mentors, judges, sponsors and organizers. Registering means you agree to it.
      </p>
      <div className="mt-10 space-y-9">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl font-bold tracking-tight">{s.title}</h2>
            {s.body && <p className="mt-2 leading-7 text-muted">{s.body}</p>}
            {s.list && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted marker:text-growth">
                {s.list.map((x) => <li key={x}>{x}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
      <p className="mt-12 text-sm text-muted">Last updated December 2026. <Link href="/events" className="font-semibold text-signal underline">Back to events</Link></p>
    </div>
  );
}
