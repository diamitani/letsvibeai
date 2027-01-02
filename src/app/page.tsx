import Link from 'next/link';
import { ArrowRight, Check, Clapperboard, Hammer, PlayCircle, Rocket } from 'lucide-react';
import { CourseCard } from '@/components/CourseCard';
import { LessonTabs } from '@/components/home/LessonTabs';
import { JoinButton } from '@/components/JoinButton';
import { NewsStrip } from '@/components/NewsStrip';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { VideoPlayer } from '@/components/VideoPlayer';
import { catalog, posterSrc, readingCatalog, totalVideoLessons, videoCourses, videoMinutesTotal } from '@/lib/catalog';
import { faqs, offers, processSteps, site, studioOn, studioPlan } from '@/lib/site';
import { StudioSection } from '@/components/studio/StudioSection';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  description:
    'Never written code? Start here. Learn how modern software fits together, direct AI agents step by step, and ship a real app. Free curriculum.',
  path: '/',
});

const stats: Array<[string, string]> = [
  [String(catalog.length), 'free courses'],
  [String(totalVideoLessons), 'video lessons'],
  [`${videoMinutesTotal} min`, 'of focused video'],
  ['100%', 'open curriculum'],
];

export default function HomePage() {
  const preview = videoCourses.flatMap((c) =>
    c.lessons
      .filter((l) => l.number > 0 && l.videoId)
      .slice(0, 3)
      .map((l) => ({ c, l })),
  );
  const [flagship, ...moreVideo] = videoCourses;
  const moduleSteps = flagship.lessons
    .filter((l) => l.number > 0)
    .map((l) => ({
      href: `/courses/${flagship.slug}/${l.slug}`,
      title: l.title,
      summary: l.summary,
      duration: l.duration,
      poster: l.videoId ? posterSrc(l.videoId) : undefined,
    }));

  return (
    <div className="lv-dark">
      {/* Hero: one action */}
      <section className="wrap pb-20 pt-16 text-center sm:pt-24">
        <p className="eyebrow text-signal">Learn AI. Ship an app.</p>
        <h1 className="mx-auto mt-5 max-w-4xl text-hero text-ink">
          You bring the idea.
          <br />
          We guide you to <span className="lv-accent">ship it.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg">
          Never written code? Start free. Learn how modern software fits together, direct AI agents step by
          step, and ship a real app you can show people — in 10 hands-on modules, on Lovable, Bolt, v0, Cursor, Claude
          Code, Windsurf, and the platforms that host it.
        </p>
        <div className="mt-8 flex justify-center">
          <JoinButton className="btn-primary !rounded-lg !px-7 !py-3.5 text-base" />
        </div>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
          {['No experience needed', 'Every course is free', 'Finish with a real app, shipped'].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-signal" /> {t}
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border border-line shadow-lift">
          <VideoPlayer
            src="/videos/letsvibeai-course-vibe-coding.mp4"
            poster="/images/course-vibe-coding-poster.jpg"
            title="Vibe Coding: Idea to Shipped App"
          />
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted">
          <PlayCircle className="h-4 w-4 text-signal" /> Watch the Vibe Coding trailer · 100% free curriculum
        </p>
      </section>

      {/* Stats */}
      <section className="border-b border-line bg-white">
        <dl className="wrap grid grid-cols-2 gap-y-6 py-8 text-center md:grid-cols-4">
          {stats.map(([n, label]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{n}</dd>
              <dd className="mt-1 text-sm text-muted">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Problem */}
      <section className="wrap py-16 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-signal">The problem</p>
          <h2 className="mt-3 text-display text-ink">You don&apos;t need to learn to code. You need to learn how software fits together.</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-muted">
            There is always a new model or tool you are supposedly behind on, and watching more demos does not get your
            idea built. What lasts is knowing the parts of an app, describing what you want, and checking what the AI gives
            back. You are the film director; the AI agent is your crew.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-white py-16 sm:py-20">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow inline-flex rounded-full border border-line bg-mist px-3 py-1 text-signal">How it works</p>
            <h2 className="mt-4 text-display text-ink">Watch, do the mission, ship</h2>
            <p className="mt-3 text-muted">Every lesson follows the same simple rhythm. No jargon, no fluff.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { icon: Clapperboard, title: 'Watch', body: 'A two-minute video explains one idea with a real-world analogy. No jargon, no fluff.' },
              { icon: Hammer, title: 'Do the mission', body: 'Every lesson ends with a hands-on task. Open Claude next to the video and try it right away.' },
              { icon: Rocket, title: 'Ship', body: 'Stack the lessons and you have a working setup, real automations and a skill you can show at work.' },
            ].map(({ icon: Icon, title, body }, i) => (
              <div key={title} className="card p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-signal/40 bg-signal/10 text-signal">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-muted">Step {i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mechanism: the course as numbered steps */}
      <section className="wrap max-w-5xl py-16 text-center sm:py-20">
        <p className="eyebrow text-signal">The course</p>
        <h2 className="mt-3 text-display text-ink">Ten steps from idea to shipped app</h2>
        <LessonTabs lessons={moduleSteps} />
      </section>

      {/* Studio: practice what the courses teach */}
      {studioOn && <StudioSection />}

      {/* The path — four moves */}
      <section className="wrap py-16 sm:py-20">
        <p className="eyebrow text-signal">The path</p>
        <h2 className="mt-3 max-w-2xl text-display">From typist to director in four moves</h2>
        <p className="mt-3 max-w-2xl text-muted">The method from the curriculum, in the order you will actually work.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((s, i) => (
            <div key={s.title} className="card p-6">
              <span className="font-mono text-xs text-muted">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-bold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{s.body}</p>
            </div>
          ))}
        </div>
        <Link href="/paths" className="btn-ghost mt-8">
          Walk the full journey <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Course picker — Talkee-style grid, beginner first */}
      <section className="wrap py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow inline-flex rounded-full border border-line bg-white px-3 py-1 text-signal shadow-card">Courses</p>
          <h2 className="mt-4 text-display text-ink">
            Choose your first build.
            <br />
            <span className="text-muted/70">Grow from there.</span>
          </h2>
          <p className="mt-3 text-muted">
            Start with the flagship Vibe Coding course — it assumes zero experience. When you’re ready, level up into
            specialized agent training, all free.
          </p>
        </div>

        <div className="mt-10">
          <p className="eyebrow text-signal">Start here, then keep going</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative">
              <span className="absolute -top-3 right-5 z-10 rounded-full bg-signal px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-card">
                Best first course
              </span>
              <CourseCard course={flagship} />
            </div>
            {moreVideo.map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </div>
        </div>

        <div className="mt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <p className="eyebrow text-signal">Go deeper when you’re ready — labs &amp; written courses</p>
            <Link href="/courses" className="btn-ghost self-start sm:self-auto">
              All {catalog.length} courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {readingCatalog.map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </div>
        </div>
      </section>

      {/* Lesson preview */}
      <section className="wrap py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-signal">Watch now</p>
            <h2 className="mt-3 text-display">Every lesson is one click away</h2>
          </div>
          <Link href="/courses" className="btn-ghost self-start sm:self-auto">
            All courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map(({ c, l }) => (
            <Link key={c.slug + l.slug} href={`/courses/${c.slug}/${l.slug}`} className="group">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-navy shadow-card">
                <img src={posterSrc(l.videoId!)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-navy">
                    <PlayCircle className="h-6 w-6" />
                  </span>
                </span>
                <span className="absolute bottom-2 right-2 rounded bg-navy/85 px-1.5 py-0.5 font-mono text-[11px] text-white">{l.duration}</span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-muted">
                {c.short} · Lesson {l.number}
              </p>
              <p className="mt-0.5 font-semibold tracking-tight text-ink group-hover:text-signal">{l.title}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Proof: what you leave with */}
      {studioOn && (
        <section className="wrap grid max-w-5xl items-center gap-10 py-16 sm:py-20 md:grid-cols-2">
          <div>
            <p className="eyebrow text-signal">Your proof</p>
            <h2 className="mt-3 text-display text-ink">Leave with a portfolio, not a certificate</h2>
            <p className="mt-5 leading-8 text-muted">
              Publish what you build and it gets its own link. Your public page collects your apps and a line about you,
              so you have one address to send an employer, a client or a friend.
            </p>
            <Link href="/portfolio" className="btn-ghost mt-6">
              See your portfolio <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <figure className="card p-6">
            <p className="font-mono text-xs text-muted">letsvibeai.com/b/your-name</p>
            <p className="mt-4 font-serif text-2xl text-ink">Your name</p>
            <p className="text-sm text-muted">One line about you</p>
            <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
              {['Your first app', 'Your second app', 'Your third app'].map((t) => (
                <li key={t} className="flex items-center justify-between py-3 text-ink">
                  {t} <ArrowRight className="h-4 w-4 text-signal" />
                </li>
              ))}
            </ul>
            <figcaption className="mt-4 text-xs text-muted">Example layout. Only what you publish appears.</figcaption>
          </figure>
        </section>
      )}

      {/* Operators — teachers section */}
      <section className="border-y border-line bg-white py-16 sm:py-20">
        <div className="wrap grid items-center gap-10 md:grid-cols-[auto_1fr]">
          <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-3xl bg-signal/30 p-px shadow-lift sm:h-56 sm:w-56">
            <div className="flex h-full w-full items-center justify-center rounded-[22px] bg-navy-900 p-8">
              <img src="/brand/app-icon.svg" alt="LetsVibeAI Academy" className="h-full w-full object-contain" />
            </div>
          </div>
          <div className="max-w-2xl">
            <p className="eyebrow text-signal">The LetsVibeAI Standard</p>
            <h2 className="mt-3 text-display">Built by Operators for Builders</h2>
            <p className="mt-1 text-muted">Practical AI Curriculum & Architecture · {site.location}</p>
            <p className="mt-5 leading-7 text-ink/80">
              Our curriculum is crafted by engineers and go-to-market operators who have built more than 150 production
              AI workflows and web applications. We teach the architecture-first approach: you learn by shipping real things,
              not by memorizing syntax. You are the film director; the AI agent is your crew.
            </p>
            <p className="mt-4 text-sm text-muted">100% open curriculum. Real code, real databases, real deployments.</p>
          </div>
        </div>
      </section>

      {/* Offer */}
      <section className="wrap max-w-5xl py-16 text-center sm:py-20">
        <p className="eyebrow text-signal">The offer</p>
        <h2 className="mt-3 text-display text-ink">Every course is free</h2>
        <p className="mx-auto mt-4 max-w-2xl leading-7 text-muted">
          One free account opens all {catalog.length} courses.{studioOn ? ` Your first Studio builds are free too, then Studio is $${studioPlan.price} a month if you want to keep building there.` : ''} Live help is optional.
        </p>
        <JoinButton className="btn-primary mt-8 !rounded-lg !px-7 !py-3.5 text-base" />
      </section>

      {/* Workshops */}
      <section id="workshops" className="scroll-mt-20 wrap py-16 sm:py-20">
        <p className="eyebrow text-signal">Live programs</p>
        <h2 className="mt-3 text-display">Workshops & Private Mentorship</h2>
        <p className="mt-3 max-w-2xl text-muted">
          The curriculum is 100% free online. When you want a live room, 1:1 project coaching or private workforce training for your team, explore our programs.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {offers.map((o) => (
            <div key={o.title} className="card flex flex-col p-6">
              <span className="eyebrow self-start rounded-full bg-signal/10 px-2.5 py-1 text-signal">{o.badge}</span>
              <h3 className="mt-4 text-lg font-bold tracking-tight">{o.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted">{o.description}</p>
              <div className="mt-5 border-t border-line/70 pt-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-signal">{o.format}</span>
              </div>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent(o.title)}`} className="btn-ghost mt-4">
                Inquire & Apply
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ — beginner questions */}
      <section className="border-t border-line bg-white py-16 sm:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow inline-flex rounded-full border border-line bg-mist px-3 py-1 text-signal">FAQ</p>
            <h2 className="mt-4 text-display text-ink">
              Questions every beginner asks
            </h2>
            <p className="mt-3 text-muted">
              Straight answers before you start. Anything else, write to us at{' '}
              <a href={`mailto:${site.email}`} className="font-semibold text-signal">{site.email}</a>.
            </p>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="card group p-5 open:shadow-lift">
                <summary className="cursor-pointer list-none font-semibold tracking-tight text-ink marker:hidden">
                  {f.q}
                </summary>
                <p className="mt-3 text-sm leading-6 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <NewsStrip />

      <section className="wrap py-10">
        <NewsletterSignup source="home" />
      </section>

      {/* Dark closing CTA */}
      <section className="wrap py-16 sm:py-20">
        <div className="hero-bg relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="ribbons" aria-hidden />
          <div className="relative">
            <h2 className="text-display">Your first lesson takes about two minutes.</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/70">
              Master vibe coding and AI agent directing. One free account unlocks all video lessons, transcripts, and missions.
            </p>
            <JoinButton className="btn-primary mt-8 !rounded-lg !px-7 !py-3.5 text-base" />
            <p className="mt-6 text-xs font-semibold tracking-[0.32em] text-white/50">LEARN • BUILD • GROW</p>
          </div>
        </div>
      </section>
    </div>
  );
}
