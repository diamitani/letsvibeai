import Link from 'next/link';
import { ArrowRight, Check, Minus } from 'lucide-react';
import { JoinButton } from '@/components/JoinButton';
import { LessonTabs } from '@/components/home/LessonTabs';
import { VideoPlayer } from '@/components/VideoPlayer';
import { catalog, posterSrc, totalVideoLessons, videoCourses, videoMinutesTotal } from '@/lib/catalog';
import { toolCount } from '@/lib/home';
import { faqs, offers, site, studioOn } from '@/lib/site';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  description:
    'Never written code? Start here. Learn how modern software fits together, direct AI agents step by step, and ship a real app. Free curriculum.',
  path: '/',
});

const h2 = 'mx-auto max-w-3xl text-center font-serif text-3xl font-medium leading-tight text-white sm:text-[2.6rem]';
const band = 'border-y border-white/5 bg-white/[0.025]';
const cta = 'btn-primary !rounded-lg !px-7 !py-3.5 text-base';

const audiences = [
  { title: 'Beginners and career changers', body: 'You have never written code and want to build something real, in plain English.' },
  { title: 'Founders and operators', body: 'You have an idea or a process that eats your week, and you want to direct AI agents to build the tool.' },
  { title: 'Creators and teams', body: 'You want AI to do the repetitive work while your judgment and taste stay in charge.' },
];

const ours = ['Every course free to read and follow', 'Start today, at your own pace', 'Written notes alongside every lesson', 'Live help is there only if you want it'];
const theirs = ['Paid before you see the material', 'Fixed dates and live calls', 'Moves at the group’s pace', 'Help is tied to the cohort'];

export default function HomePage() {
  const [flagship] = videoCourses;
  const lessons = flagship.lessons
    .filter((l) => l.number > 0)
    .slice(0, 6)
    .map((l) => ({
      href: `/courses/${flagship.slug}/${l.slug}`,
      title: l.title,
      summary: l.summary,
      duration: l.duration,
      poster: l.videoId ? posterSrc(l.videoId) : undefined,
    }));
  const others = catalog.filter((c) => c.slug !== flagship.slug);

  const beyond = [
    { href: '/resources/tools', title: `${toolCount.toLocaleString('en-US')} AI tools`, body: 'A searchable directory, plus a list of open-source repos worth knowing.' },
    { href: studioOn ? '/studio' : '/lab', title: studioOn ? 'Studio' : 'Agent lab', body: studioOn ? 'Describe an app and get it working in your browser. First builds are free.' : 'Plan and test an AI agent before you build it.' },
    { href: '/news', title: 'AI news', body: 'What changed, written up so you can tell what matters.' },
  ];

  return (
    <div className="bg-[#090D17] text-white/90">
      {/* Hero */}
      <section className="wrap pb-20 pt-16 text-center sm:pt-24">
        <h1 className="mx-auto max-w-4xl font-serif text-[clamp(2.5rem,5.6vw,4rem)] font-medium leading-[1.08] tracking-tight text-white">
          Learn to direct AI and <span className="text-[#5B9BFF]">ship your first app</span>, even if you have never written code
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
          Short, plain-English lessons that take you from an idea to a live product you can show people.
        </p>
        <div className="mt-8 flex justify-center">
          <JoinButton className={cta} />
        </div>
        <p className="mt-4 text-sm font-semibold text-white">Free. No card needed.</p>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/65">
          {[`${catalog.length} courses`, `${totalVideoLessons} video lessons`, `${videoMinutesTotal} minutes of video`, `${toolCount.toLocaleString('en-US')}-tool directory`].map((t) => (
            <li key={t} className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#34D399]" /> {t}
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border border-white/10 shadow-[0_40px_80px_-40px_rgba(59,130,246,.5)]">
          <VideoPlayer src="/videos/letsvibeai-course-vibe-coding.mp4" poster="/images/course-vibe-coding-poster.jpg" title="Vibe Coding: Idea to Shipped App" />
        </div>
      </section>

      {/* Why */}
      <section className="wrap py-20">
        <h2 className={h2}>You don&apos;t need to learn to code. You need to learn how software fits together.</h2>
        <div className="mx-auto mt-8 max-w-2xl space-y-5 text-base leading-8 text-white/65">
          <p>Every week there is a new model, a new tool and a new thing you are supposedly behind on. Chasing all of it gets you nowhere.</p>
          <p>What lasts is knowing the parts of an app, how to describe what you want, and how to check what the AI gives back. That is what these courses teach.</p>
          <p>You are the director. The AI agent is your crew.</p>
        </div>
      </section>

      {/* Flagship course */}
      <section className={`${band} py-20`}>
        <div className="wrap max-w-5xl">
          <h2 className={h2}>Start with Vibe Coding: idea to shipped app</h2>
          <LessonTabs lessons={lessons} />
          <p className="mt-8 text-center">
            <Link href={`/courses/${flagship.slug}`} className="text-sm font-semibold text-[#8BB8FF] hover:underline">
              See the whole course
            </Link>
          </p>
        </div>
      </section>

      {/* Other courses */}
      <section className="wrap max-w-5xl py-20">
        <h2 className={h2}>Then go further</h2>
        <ul className="mt-10 grid gap-x-10 md:grid-cols-2">
          {others.map((c) => (
            <li key={c.slug} className="border-b border-white/10">
              <Link href={`/courses/${c.slug}`} className="group flex items-center justify-between gap-4 py-4">
                <span>
                  <span className="block font-serif text-lg leading-snug text-white group-hover:text-[#8BB8FF]">{c.title}</span>
                  <span className="mt-1 block font-mono text-[11px] uppercase text-white/40">{c.kind === 'video' ? 'Video' : 'Reading'} · {c.level}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-white/30 group-hover:text-[#8BB8FF]" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Beyond the lessons */}
      <section className={`${band} py-20`}>
        <div className="wrap max-w-5xl">
          <h2 className={h2}>Tools for after the lesson</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {beyond.map((b) => (
              <Link key={b.href} href={b.href} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-[#5B9BFF]/60">
                <span className="block font-serif text-2xl text-white">{b.title}</span>
                <span className="mt-3 block text-sm leading-6 text-white/60">{b.body}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Who it is for */}
      <section className="wrap max-w-5xl py-20">
        <h2 className={h2}>Who this is for</h2>
        <div className="mt-10 grid divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {audiences.map((a) => (
            <div key={a.title} className="px-2 py-6 md:px-6 md:py-2">
              <h3 className="font-serif text-xl text-white">{a.title}</h3>
              <p className="mt-3 text-sm leading-7 text-white/60">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className={`${band} py-20`}>
        <div className="wrap max-w-4xl">
          <h2 className={h2}>Learn first. Pay only if you want someone in the room.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6">
              <p className="font-serif text-xl text-white">LetsVibeAI courses</p>
              <p className="mt-1 text-sm font-semibold text-white">Free</p>
              <ul className="mt-5 space-y-3 text-sm text-white/80">
                {ours.map((t) => (
                  <li key={t} className="flex gap-3"><Check className="h-4 w-4 shrink-0 text-[#34D399]" /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 p-6">
              <p className="font-serif text-xl text-white/60">A typical paid cohort</p>
              <p className="mt-1 text-sm text-white/40">Paid</p>
              <ul className="mt-5 space-y-3 text-sm text-white/45">
                {theirs.map((t) => (
                  <li key={t} className="flex gap-3"><Minus className="h-4 w-4 shrink-0" /> {t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Workshops and teams */}
      <section id="workshops" className="wrap max-w-5xl scroll-mt-20 py-20">
        <h2 className={h2}>Live workshops and team training</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {offers.map((o) => (
            <div key={o.title} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="font-serif text-xl text-white">{o.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-white/60">{o.description}</p>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent(o.title)}`} className="mt-5 text-sm font-semibold text-[#8BB8FF] hover:underline">
                Ask about this
              </a>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center">
          <Link href="/enterprise" className="text-sm font-semibold text-[#8BB8FF] hover:underline">AI adoption for companies</Link>
        </p>
      </section>

      {/* FAQ */}
      <section className={`${band} py-20`}>
        <div className="wrap max-w-2xl">
          <h2 className={h2}>FAQ</h2>
          <div className="mt-8 divide-y divide-white/10">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white">
                  {f.q}
                  <span className="text-xl text-white/40 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-white/60">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="wrap py-24 text-center">
        <h2 className={h2}>Your first lesson takes about two minutes.</h2>
        <div className="mt-8 flex justify-center">
          <JoinButton className={cta} />
        </div>
      </section>
    </div>
  );
}
