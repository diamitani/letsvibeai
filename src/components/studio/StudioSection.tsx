import Link from 'next/link';
import { studioPlan } from '@/lib/site';
import { HomePrompt } from './HomeStudio';

const steps = [
  { title: 'Describe it', body: 'Say who it is for and what it should do. You see each part named as it is written, then the app itself.' },
  { title: 'Change it', body: 'Ask for changes, switch on expert skills like Phone first, or edit the code by hand. Every version is kept.' },
  { title: 'Understand it', body: 'Use Ask mode to find out how any part works, then go deeper in the courses.' },
  { title: 'Publish it', body: 'Get a link anyone can open and a public page for your work, or carry on in Lovable, v0 or Google AI Studio.' },
];

/** Home page section. Sits after the courses: learn first, then practice. */
export function StudioSection() {
  return (
    <section id="studio" className="scroll-mt-16 border-t border-line py-16 sm:py-20">
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-display text-ink">Practice in Studio.<br /><span className="text-muted/70">Describe an app. Build it.</span></h2>
          <p className="mt-3 text-muted">Put what you learn to work. Type an idea in plain English and get a working app in your browser. Your first builds are free.</p>
        </div>
        <HomePrompt />
        {/* Real screenshot of Studio with a sample app open. */}
        <img src="/images/studio-workspace.webp" width={1440} height={860} loading="lazy" alt="LetsVibeAI Studio: a chat on the left asking for a reading log, and the finished app running on the right" className="mx-auto mt-12 h-auto w-full max-w-5xl rounded-2xl border border-line shadow-lift" />
        <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-signal pt-4">
              <h3 className="text-lg font-bold tracking-tight">{i + 1}. {s.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-center text-sm text-muted">
          Courses are free. Studio is ${studioPlan.price} a month after your free builds. <Link href="/pricing" className="font-semibold text-[#1D4ED8] hover:underline">See plans</Link>
          {' '}or <Link href="/lab" className="font-semibold text-[#1D4ED8] hover:underline">plan an AI agent instead</Link>.
        </p>
      </div>
    </section>
  );
}
