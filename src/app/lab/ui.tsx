'use client';

import { AgentBuilder } from './builder';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useLabState } from '@/lib/lab';
import { labOne } from '@/lib/missions';

const MODELS = ['Claude Sonnet', 'GPT-4o', 'Gemini 2.5 Pro', 'Grok 4'];
const TOOLS = ['Web search', 'File writer', 'Image generation', 'Code runner'];
const KEY_CHECKS = [
  'I got an API key from my provider (free tier first)',
  'I stored it in my own password manager',
  'I set a spend limit or billing alert on it',
];

function Setup({ uid }: { uid: string | null }) {
  const { state, update, setupSteps } = useLabState(uid);
  return (
    <section className="card p-6 sm:p-8">
      <p className="eyebrow text-violet">One-time setup</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight">Plan your agent setup</h2>
      <p className="mt-1 text-sm text-muted">Four steps, each explained as you go. This is a guided exercise: no agent runs here. When you connect real tools in the tool courses, this plan is your checklist.</p>

      <div className="mt-6 space-y-6">
        <div className="flex gap-4">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${setupSteps[0] ? 'border-growth bg-growth text-white' : 'border-signal text-signal'}`}>
            {setupSteps[0] ? '✓' : '1'}
          </span>
          <div className="flex-1">
            <p className="font-semibold">Name your agent</p>
            <p className="mt-0.5 text-sm text-muted">What should we call it? You can rename it any time.</p>
            <input
              className="input mt-2 max-w-xs"
              placeholder="e.g. Nova"
              value={state.agentName}
              onChange={(e) => update({ agentName: e.target.value })}
            />
          </div>
        </div>

        <div className="flex gap-4">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${setupSteps[1] ? 'border-growth bg-growth text-white' : 'border-line text-muted'}`}>
            {setupSteps[1] ? '✓' : '2'}
          </span>
          <div className="flex-1">
            <p className="font-semibold">Pick a model</p>
            <p className="mt-0.5 text-sm text-muted">The brain your agent will use when you connect it in the tool courses. Plans and prices change, so check the provider&rsquo;s current details before you start.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {MODELS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => update({ model: m })}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${state.model === m ? 'border-signal bg-signal/10 text-signal' : 'border-line text-muted hover:border-signal/40'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${setupSteps[2] ? 'border-growth bg-growth text-white' : 'border-line text-muted'}`}>
            {setupSteps[2] ? '✓' : '3'}
          </span>
          <div className="flex-1">
            <p className="font-semibold">Get your API key, keep it yours</p>
            <p className="mt-0.5 text-sm text-muted">
              Your key is yours: the lab never asks for it, sees it or stores it. You paste it straight into your own
              tools when a course calls for it. A spend limit keeps early experiments cheap. Check each step when done:
            </p>
            <div className="mt-2 space-y-2">
              {KEY_CHECKS.map((label, i) => (
                <label key={label} className="flex cursor-pointer items-start gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-[#34D399]"
                    checked={state.keyChecklist[i] || false}
                    onChange={(e) => {
                      const next = [...state.keyChecklist];
                      while (next.length < KEY_CHECKS.length) next.push(false);
                      next[i] = e.target.checked;
                      update({ keyChecklist: next });
                    }}
                  />
                  <span className={state.keyChecklist[i] ? 'text-muted line-through' : ''}>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${setupSteps[3] ? 'border-growth bg-growth text-white' : 'border-line text-muted'}`}>
            {setupSteps[3] ? '✓' : '4'}
          </span>
          <div className="flex-1">
            <p className="font-semibold">Choose its tools</p>
            <p className="mt-0.5 text-sm text-muted">Start simple. You connect these yourself in the tool courses; this list is your plan.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TOOLS.map((t) => {
                const on = state.tools.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update({ tools: on ? state.tools.filter((x) => x !== t) : [...state.tools, t] })}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? 'border-violet bg-violet/10 text-violet' : 'border-line text-muted hover:border-violet/40'}`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LabOne({ uid }: { uid: string | null }) {
  const { state, update } = useLabState(uid);
  const doneCount = labOne.steps.filter((s) => state.missionDone[s.id]).length;
  const toggle = (id: string) => update((prev) => ({ missionDone: { ...prev.missionDone, [id]: !prev.missionDone[id] } }));
  return (
    <section className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-growth">Current mission</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight">{labOne.title}</h2>
        </div>
        <span className="rounded-full bg-growth/10 px-3 py-1 text-xs font-bold text-growth">{doneCount} of {labOne.steps.length} steps</span>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">{labOne.intro}</p>
      <div className="mt-2 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-gradient-to-r from-signal to-growth" style={{ width: `${(doneCount / labOne.steps.length) * 100}%` }} />
      </div>

      <ol className="mt-6 space-y-5">
        {labOne.steps.map((s, i) => {
          const done = Boolean(state.missionDone[s.id]);
          const work = state.missionWork[s.id] || '';
          return (
            <li key={s.id} className={`rounded-2xl border p-5 ${done ? 'border-growth/30 bg-growth/5' : 'border-line'}`}>
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">
                  <span className="mr-2 text-muted">{i + 1}.</span>
                  <span className={done ? 'text-muted line-through' : ''}>{s.title}</span>
                </p>
                <button
                  type="button"
                  onClick={() => toggle(s.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${done ? 'bg-growth text-white' : 'border border-line text-muted hover:border-growth hover:text-growth'}`}
                >
                  {done ? 'Done ✓' : 'Mark done'}
                </button>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.prompt}</p>
              <textarea
                className="input mt-3 min-h-20 font-mono text-sm"
                placeholder={s.placeholder}
                value={work}
                onChange={(e) => update((prev) => ({ missionWork: { ...prev.missionWork, [s.id]: e.target.value } }))}
              />
            </li>
          );
        })}
      </ol>

      <div className="mt-6 rounded-2xl bg-ink p-5 text-white sm:flex sm:items-center sm:gap-4">
        <div className="flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-growth">When every step is done</p>
          <p className="mt-1 text-sm text-white/80">
            You hold a complete plan any AI builder can execute. Module 9 of Vibe Coding walks the build itself.
          </p>
        </div>
        <Link href="/courses/vibe-coding/09-build-process" className="btn mt-3 bg-growth text-ink hover:brightness-110 sm:mt-0">
          Go to the build module →
        </Link>
      </div>
    </section>
  );
}

export function LabClient() {
  const { user, ready, openAuth, configured } = useAuth();
  const uid = user?.id ?? null;
  return (
    <div className="wrap py-14 sm:py-16">
      <p className="eyebrow text-violet">My lab</p>
      <h1 className="mt-3 text-display">Learn by building, with your own agent</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Plan your agent setup once, then work through guided labs. Everything you write here is saved to your own learner
        record in this browser{user ? ' under your account' : ''}. The setup exercises do not run or deploy anything.
        {!configured && ' Cloud sync arrives with the learner-record milestone.'}
      </p>
      {ready && !user && configured && (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => openAuth('signup')} className="btn-primary">Create your free account</button>
          <button type="button" onClick={() => openAuth('signin')} className="btn-ghost">Sign in</button>
        </div>
      )}
      <AgentBuilder key={uid || 'signed-out'} uid={uid} signIn={() => openAuth('signin')} />
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-2">
        <Setup uid={uid} />
        <LabOne uid={uid} />
      </div>
    </div>
  );
}
