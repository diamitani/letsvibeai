import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Calendar, Clock, MapPin, Ticket, Users } from 'lucide-react';
import { pageMeta } from '@/lib/seo';
import { siteUrl } from '@/lib/utils';
import { site } from '@/lib/site';
import { eventJsonLd, eventState, events, formatEventDate, formatEventTimes, getEvent, registrationOpen, submissionsOpen } from '@/lib/events';
import { RegisterForm } from './register-form';
import { SubmitForm } from './submit-form';

// Re-render every few minutes so registration and submission windows flip on time.
export const revalidate = 300;

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = getEvent(slug);
  if (!e) return {};
  return pageMeta({ title: e.title, description: `${e.tagline} ${e.summary}`, path: `/events/${e.slug}` });
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getEvent(slug);
  if (!e) notFound();

  const now = new Date();
  const state = eventState(e, now);
  const canRegister = registrationOpen(e, now);
  const canSubmit = submissionsOpen(e, now);
  const ld = JSON.stringify(eventJsonLd(e, siteUrl)).replace(/</g, '\\u003c');

  return (
    <div className="wrap py-14 sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Link href="/events" className="text-sm font-semibold text-signal hover:underline">← All events</Link>

      <header className="mt-5 max-w-3xl">
        <p className="eyebrow text-growth">{e.kind}</p>
        <h1 className="mt-3 text-display">{e.title}</h1>
        <p className="mt-4 text-xl leading-8 text-ink">{e.tagline}</p>
        <p className="mt-4 text-lg leading-7 text-muted">{e.summary}</p>
        {(canRegister || canSubmit) && (
          <a href="#sign-up" className="btn-primary mt-6 lg:hidden">{canRegister ? 'Reserve my free seat' : 'Submit my project'}</a>
        )}
      </header>

      <ul className="mt-8 grid gap-3 text-sm text-ink sm:grid-cols-2 lg:grid-cols-5">
        <li className="card flex items-center gap-2.5 p-4"><Calendar className="h-4 w-4 shrink-0 text-signal" aria-hidden /> {formatEventDate(e)}</li>
        <li className="card flex items-center gap-2.5 p-4"><Clock className="h-4 w-4 shrink-0 text-signal" aria-hidden /> {formatEventTimes(e)}</li>
        <li className="card flex items-center gap-2.5 p-4"><MapPin className="h-4 w-4 shrink-0 text-signal" aria-hidden /> {e.venue ?? `${e.city} · venue sent to registrants`}</li>
        <li className="card flex items-center gap-2.5 p-4"><Ticket className="h-4 w-4 shrink-0 text-signal" aria-hidden /> {e.price}</li>
        <li className="card flex items-center gap-2.5 p-4"><Users className="h-4 w-4 shrink-0 text-signal" aria-hidden /> {e.capacity} seats, then waitlist</li>
      </ul>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-14">
          <section aria-labelledby="who">
            <h2 id="who" className="text-2xl font-bold tracking-tight">Who it&apos;s for</h2>
            <p className="mt-3 leading-7 text-muted">{e.audience}</p>
            <h3 className="mt-6 font-semibold">You leave with</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted marker:text-growth">
              {e.leaveWith.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </section>

          <section aria-labelledby="tracks">
            <h2 id="tracks" className="text-2xl font-bold tracking-tight">Pick a track</h2>
            <p className="mt-3 leading-7 text-muted">
              Each track has a clear finish line, so you know when you are done. Want help scoping one first? Try the{' '}
              <Link href="/lab" className="font-semibold text-signal underline">LetsVibeAI Lab</Link> before the day.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {e.tracks.map((t) => (
                <div key={t.slug} className="card p-5">
                  <h3 className="font-bold">{t.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{t.brief}</p>
                  <p className="mt-3 border-t border-line pt-3 text-sm leading-6"><span className="font-semibold text-ink">Proof: </span><span className="text-muted">{t.proof}</span></p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="agenda">
            <h2 id="agenda" className="text-2xl font-bold tracking-tight">The day</h2>
            <ol className="mt-5 divide-y divide-line rounded-2xl border border-line bg-white">
              {e.agenda.map((a) => (
                <li key={a.time + a.title} className="grid gap-1 p-4 sm:grid-cols-[110px_1fr] sm:gap-4">
                  <span className="font-mono text-sm font-semibold text-signal">{a.time}</span>
                  <div>
                    <p className="font-semibold">{a.title}</p>
                    <p className="mt-0.5 text-sm leading-6 text-muted">{a.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="judging">
            <h2 id="judging" className="text-2xl font-bold tracking-tight">How projects are judged</h2>
            <p className="mt-3 leading-7 text-muted">Judges score what they can open and click. A working link beats a good pitch.</p>
            <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-mist text-xs uppercase tracking-wide text-muted">
                  <tr><th className="p-3">Points</th><th className="p-3">Criterion</th><th className="hidden p-3 sm:table-cell">What judges look for</th></tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {e.rubric.map((r) => (
                    <tr key={r.label}>
                      <td className="p-3 font-mono font-semibold text-signal">{r.points}</td>
                      <td className="p-3 font-semibold">{r.label}<span className="mt-1 block font-normal text-muted sm:hidden">{r.detail}</span></td>
                      <td className="hidden p-3 text-muted sm:table-cell">{r.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-muted">Winners and standout builds are featured on LetsVibeAI. Every shipped project can go straight into your portfolio.</p>
          </section>

          <section aria-labelledby="rules">
            <h2 id="rules" className="text-2xl font-bold tracking-tight">Rules of the day</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-muted marker:text-growth">
              {e.rules.map((r) => <li key={r}>{r}</li>)}
              <li>Everyone follows the <Link href="/events/code-of-conduct" className="font-semibold text-signal underline">code of conduct</Link>.</li>
            </ul>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className="text-2xl font-bold tracking-tight">Questions</h2>
            <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
              {e.faqs.map((f) => (
                <details key={f.q} className="group p-4">
                  <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}</summary>
                  <p className="mt-2 text-sm leading-6 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside id="sign-up" className="scroll-mt-24 space-y-6 lg:sticky lg:top-24" aria-label="Register or submit">
          {canRegister && (
            <div className="card p-6">
              <h2 className="text-xl font-bold tracking-tight">Reserve your free seat</h2>
              <div className="mt-4"><RegisterForm eventSlug={e.slug} eventTitle={e.title} capacity={e.capacity} /></div>
            </div>
          )}
          {canSubmit && (
            <div className="card p-6">
              <h2 className="text-xl font-bold tracking-tight">Submit your project</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Submit by 3:30 PM on the day to be scored for awards. Later submissions, up to 48 hours after the event ends, still go in the project showcase and your portfolio. Use the email you registered with. You can resubmit to update.</p>
              <div className="mt-4"><SubmitForm eventSlug={e.slug} tracks={e.tracks} /></div>
            </div>
          )}
          {state === 'past' && !canSubmit && (
            <div className="card p-6">
              <h2 className="text-xl font-bold tracking-tight">This event has ended</h2>
              <p className="mt-2 text-sm leading-6 text-muted">See what&apos;s next and join the following one.</p>
              <Link href="/events" className="btn-primary mt-4 w-full">See upcoming events</Link>
            </div>
          )}
          <div className="card p-6">
            <h2 className="text-lg font-bold tracking-tight">Bring</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted marker:text-growth">
              {e.bring.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <p className="mt-4 text-sm leading-6 text-muted">
              New to building with AI? Spend 30 minutes on{' '}
              <Link href="/courses/vibe-coding" className="font-semibold text-signal underline">Module 1 of Vibe Coding</Link> first. Questions: <a className="font-semibold text-signal underline" href={`mailto:${site.email}`}>{site.email}</a>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
