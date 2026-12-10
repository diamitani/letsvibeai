import type { Metadata } from 'next';
import { EnterpriseForm } from './form';

export const metadata: Metadata = {
  title: 'Enterprise AI Training | LetsVibeAI',
  description:
    'Team training that turns AI curiosity into one workflow your whole company actually uses. Taught by operators, scoped to your stack.',
};

const pillars = [
  {
    title: 'Adoption that sticks',
    body: 'Most AI rollouts die as a slide deck. We train teams on one real workflow at a time, inside the tools they already use, until the habit holds without us.',
  },
  {
    title: 'Taught by operators',
    body: 'Every instructor builds with these tools daily: agentic coding, AI-assisted operations, automation. Your team learns from people who ship, not from a certification script.',
  },
  {
    title: 'Scoped to your stack',
    body: 'No generic curriculum. We map your team\'s actual work, pick the tools that fit it, and build the training around your repos, your documents and your constraints.',
  },
];

const steps = [
  { n: '01', title: 'Tell us the goal', body: 'One conversation about what you want to change: faster shipping, leaner support, a team that stops copy-pasting into chat boxes.' },
  { n: '02', title: 'We scope the training', body: 'A written proposal: audience, format, the workflows we will train, and what your people will be able to do at the end. No obligation.' },
  { n: '03', title: 'Your team trains', body: 'Live sessions built around hands-on exercises on real work, with take-home references your team keeps.' },
  { n: '04', title: 'We measure the change', body: 'Adoption check-ins after the training: what stuck, what did not, and the next workflow worth tackling.' },
];

export default function EnterprisePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-growth">Enterprise training</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        AI adoption your team actually keeps
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/70">
        LetsVibeAI trains teams to work with AI tools in the workflows they already have. Practical,
        hands-on, and measured by what your people do differently the week after, not by attendance.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {pillars.map((p) => (
          <div key={p.title} className="rounded-xl border border-ink/10 bg-white p-5">
            <h2 className="font-semibold text-ink">{p.title}</h2>
            <p className="mt-2 text-sm text-ink/70">{p.body}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-16 text-2xl font-bold text-ink">How it works</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {steps.map((s) => (
          <div key={s.n} className="rounded-xl bg-mist p-5">
            <p className="text-sm font-bold text-growth">{s.n}</p>
            <h3 className="mt-1 font-semibold text-ink">{s.title}</h3>
            <p className="mt-2 text-sm text-ink/70">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-2xl border border-ink/10 bg-white p-6 sm:p-10">
        <h2 className="text-2xl font-bold text-ink">Request team training</h2>
        <p className="mt-2 text-sm text-ink/70">
          Tell us about your team and what you want to change. A real person replies within two
          business days with a proposed scope and next step.
        </p>
        <div className="mt-6">
          <EnterpriseForm />
        </div>
      </div>
    </main>
  );
}
