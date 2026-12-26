'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useProgress } from '@/lib/progress';
import { useLabState } from '@/lib/lab';
import { flagshipMissions } from '@/lib/missions';
import { studioOn } from '@/lib/site';
import type { SlimCourse } from '@/lib/catalog';
import { hoursLabel } from '@/lib/catalog-client';

function useCourseProgress(course: SlimCourse) {
  const { done } = useProgress(course.slug);
  const n = course.lessons.filter((l) => done.includes(l.slug)).length;
  const next = course.lessons.find((l) => !done.includes(l.slug)) || null;
  const pct = course.lessons.length ? Math.round((n / course.lessons.length) * 100) : 0;
  return { n, next, pct };
}

function ProgressCard({ course }: { course: SlimCourse }) {
  const { n, pct } = useCourseProgress(course);
  return (
    <div className="card flex items-center gap-4 p-4">
      <img src={course.poster} alt="" className="h-16 w-28 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold tracking-tight">{course.title}</p>
        <p className="mt-0.5 text-xs text-muted">
          {n} of {course.lessonCount} {course.unit.toLowerCase()}s · {hoursLabel(course.minutes)}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-gradient-to-r from-signal via-violet to-growth" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <span className="text-sm font-bold text-muted">{pct}%</span>
    </div>
  );
}

function Missions({ uid }: { uid: string | null }) {
  const { state, update } = useLabState(uid);
  const toggle = (id: string) =>
    update((prev) => ({ missionDone: { ...prev.missionDone, [id]: !prev.missionDone[id] } }));
  const doneCount = flagshipMissions.filter((m) => state.missionDone[m.id]).length;
  const upcoming = flagshipMissions.filter((m) => !state.missionDone[m.id]).slice(0, 3);
  const finished = flagshipMissions.filter((m) => state.missionDone[m.id]).slice(-2);
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">Missions</h2>
        <span className="rounded-full bg-growth/10 px-3 py-1 text-xs font-bold text-growth">
          {doneCount} of {flagshipMissions.length} done
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">One hands-on task per flagship module. Check them off as you ship them.</p>
      <ul className="mt-4 space-y-3">
        {[...upcoming, ...finished].map((m) => {
          const done = Boolean(state.missionDone[m.id]);
          return (
            <li key={m.id}>
              <button type="button" onClick={() => toggle(m.id)} className="flex w-full items-start gap-3 rounded-xl border border-line p-3 text-left transition hover:border-signal/40">
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 text-[11px] font-bold ${done ? 'border-growth bg-growth text-white' : 'border-line text-transparent'}`}>
                  ✓
                </span>
                <span>
                  <span className={`block text-sm font-semibold ${done ? 'text-muted line-through' : ''}`}>
                    {!done && <span className="mr-1.5 rounded bg-signal/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-signal">Next</span>}
                    Module {m.module}: {m.title}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">{m.detail}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function LabCard({ uid }: { uid: string | null }) {
  const { state, setupSteps, setupDone } = useLabState(uid);
  return (
    <section className="card border-violet/20 bg-gradient-to-br from-white to-violet/5 p-6">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet to-signal text-lg font-extrabold text-white">
          {(state.agentName || 'L')[0].toUpperCase()}
        </span>
        <div className="flex-1">
          <h2 className="text-lg font-bold tracking-tight">Your agent plan{state.agentName ? `: ${state.agentName}` : ''}</h2>
          <p className="mt-0.5 text-sm text-muted">
            {setupDone === 4
              ? 'Plan complete. Your first guided lab is ready.'
              : `Plan ${setupDone} of 4 steps done · finish the plan to start Lab 1`}
          </p>
        </div>
        <div className="hidden gap-1 sm:flex">
          {setupSteps.map((ok, i) => (
            <span key={i} className={`h-1.5 w-7 rounded-full ${ok ? 'bg-violet' : 'bg-line'}`} />
          ))}
        </div>
        <Link href="/lab" className="btn-primary !py-2.5 text-sm">Open lab →</Link>
      </div>
    </section>
  );
}

export function DashboardClient({ courses }: { courses: SlimCourse[] }) {
  const { user, ready, openAuth, configured } = useAuth();
  const uid = user?.id ?? null;
  const flagship = courses.find((c) => c.slug === 'vibe-coding') || courses[0];
  return (
    <div className="wrap py-14 sm:py-16">
      <p className="eyebrow text-signal">Dashboard</p>
      <h1 className="mt-3 text-display">{user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Your learning dashboard'}</h1>
      <p className="mt-3 max-w-xl text-muted">
        Pick up right where you left off.
        {!configured && ' In this local preview, progress is stored in this browser only until Supabase is connected.'}
      </p>
      {ready && !user && (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => openAuth('signup')} className="btn-primary">Create your free account</button>
          <button type="button" onClick={() => openAuth('signin')} className="btn-ghost">Sign in</button>
        </div>
      )}

      <ContinueCard flagship={flagship} courses={courses} />
      {studioOn && (
        <section className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="max-w-2xl">
            <h2 className="text-lg font-bold tracking-tight">Build something in Studio</h2>
            <p className="mt-1 text-sm text-muted">Describe an app, watch it get built, then publish it to your public page.</p>
          </div>
          <div className="flex flex-wrap gap-3"><Link href="/studio" className="btn-primary">Open Studio</Link><Link href="/portfolio" className="btn-ghost">My public page</Link></div>
        </section>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-lg font-bold tracking-tight">My courses</h2>
          <div className="space-y-4">
            {courses.slice(0, 4).map((c) => <ProgressCard key={c.slug} course={c} />)}
          </div>
          <Link href="/courses" className="mt-4 inline-block text-sm font-semibold text-signal hover:underline">
            Browse all {courses.length} courses →
          </Link>
        </section>
        <Missions uid={uid} />
      </div>

      <section className="card mt-8 p-6">
        <h2 className="text-lg font-bold">Build and keep a real result</h2>
        <p className="mt-1 text-sm text-muted">Choose a directory, portfolio, storefront or marketplace lab. Use its build prompts, record what you tested and keep the result in your browser portfolio.</p>
        <div className="mt-4 flex flex-wrap gap-3"><Link href="/lab#agent-builder" className="btn-primary">Start a build</Link><Link href="/portfolio" className="btn-ghost">My portfolio</Link></div>
      </section>
      <div className="mt-8">
        <LabCard uid={uid} />
      </div>
    </div>
  );
}

function ContinueCard({ flagship }: { flagship: SlimCourse; courses: SlimCourse[] }) {
  const { n, next, pct } = useCourseProgress(flagship);
  const lesson = next || flagship.lessons[0];
  const started = n > 0;
  return (
    <section className="mt-8 flex flex-col items-start gap-6 rounded-3xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
      <Link href={`/courses/${flagship.slug}/${lesson.slug}`} className="relative block w-full overflow-hidden rounded-2xl sm:w-72">
        <img src={flagship.poster} alt="" className="aspect-video w-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-ink shadow-lg">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z" /></svg>
          </span>
        </span>
        {lesson.duration && <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px]">{lesson.duration}</span>}
      </Link>
      <div className="flex-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-growth">{started ? 'Continue learning' : 'Start here'}</p>
        <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">{flagship.title}</h2>
        <p className="mt-1 text-sm text-white/60">
          {started ? `Next up: ${flagship.unit} ${lesson.number} · ${lesson.title}` : `${flagship.unit} 1: ${lesson.title} · your first lesson takes about two minutes`}
        </p>
        <div className="mt-4 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-gradient-to-r from-signal to-growth" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-white/50">{pct}% complete · {n} of {flagship.lessonCount} {flagship.unit.toLowerCase()}s</p>
      </div>
      <Link href={`/courses/${flagship.slug}/${lesson.slug}`} className="btn bg-signal text-white hover:bg-[#2b6fe0]">
        {started ? 'Resume →' : 'Start lesson 1 →'}
      </Link>
    </section>
  );
}
