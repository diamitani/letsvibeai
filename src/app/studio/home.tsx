'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { track } from '@/lib/analytics';
import { IDEA_KEY, billingOn, studioOn, studioPlan } from '@/lib/site';
import { NOTHING_YET, billing, build, deleteProject, listProjects, rpc, tokenText, type Access, type Kind, type Live, type Project } from '@/lib/studio-client';
import { PromptBox } from '@/components/studio/PromptBox';
import { BuildChat, LiveCode, LiveFiles, LivePreview } from '@/components/studio/LiveBuild';
import { ExampleApps } from '@/components/studio/ExampleApps';
import { OtherBuilders } from '@/components/studio/OtherBuilders';
import { PlanButton } from '@/components/studio/PlanButton';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** Tokens mean little to a beginner, so say it in builds too. Rounded down, with room for changes to bigger apps. */
const buildsFor = (tokens: number) => Math.floor(tokens / studioPlan.tokensPerBuild);

/** One plain sentence on what this person has. */
function planText(a: Access) {
  if (a.card?.status === 'past_due') return 'Your last card payment did not go through. Update your card to keep your plan.';
  if (a.card?.active && a.card.period_end) return a.card.ending ? `Your plan ends ${day(a.card.period_end)}. You can use it until then.` : `Refills to ${tokenText(a.plan_tokens)} when your plan renews on ${day(a.card.period_end)}.`;
  if (a.paid) return `${a.paid.label}: up to ${a.paid.daily_builds} builds a day until ${day(a.paid.expires_at)}.`;
  return `The monthly plan gives you ${tokenText(a.plan_tokens)} AI tokens, enough for about ${buildsFor(a.plan_tokens)} builds. Courses, editing code by hand, downloading and publishing stay free.`;
}

function AccessPanel({ access, refresh }: { access: Access; refresh: () => void }) {
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const redeem = async () => {
    try {
      const r = await rpc<string>('lv_studio_redeem', { p_code: code });
      const text: Record<string, string> = { saved: 'Code added. Your AI tokens are ready to use.', used: 'You have already used this code.', full: 'Every seat on this code is taken. Ask whoever gave it to you.', invalid: 'That code was not recognized. Check it and try again.' };
      setNote(text[r] || 'Sign in again, then retry.');
      if (r === 'saved') { setCode(''); refresh(); track('studio_code_redeemed'); }
    } catch (e) { setNote((e as Error).message); }
  };
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="access">
      <h2 id="access" className="font-bold tracking-tight">
        {access.tokens ? `${tokenText(access.tokens.left)} of ${tokenText(access.tokens.limit)} tokens left` : `${access.remaining} free ${access.remaining === 1 ? 'build' : 'builds'} left`}
      </h2>
      {access.tokens && (
        <>
          <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-signal" style={{ width: `${(100 * access.tokens.left) / access.tokens.limit}%` }} /></div>
          <p className="mt-3 text-sm">Enough for about {buildsFor(access.tokens.left)} builds. You can make {access.remaining} more today.</p>
          {!access.card?.active && <p className="mt-1 text-sm text-muted">Refills {day(`${access.tokens.resets}T12:00:00Z`)}.</p>}
        </>
      )}
      <p className="mt-1 text-sm text-muted">
        {planText(access)}
      </p>
      <details className="mt-2 text-sm text-muted">
        <summary className="cursor-pointer font-semibold text-ink">What is a token?</summary>
        <p className="mt-1">A small piece of text, about four letters. The AI reads and writes in tokens, so bigger apps and longer requests use more.</p>
      </details>
      {access.card?.active || access.card?.status === 'past_due' ? <div className="mt-4"><PlanButton manage className="btn-ghost" /></div> : !access.paid && <div className="mt-4"><PlanButton /></div>}
      <form onSubmit={(e) => { e.preventDefault(); void redeem(); }} className="mt-4 flex gap-2">
        <label htmlFor="code" className="sr-only">Access code</label>
        <input id="code" className="input min-w-0 !py-2.5" placeholder="Access code" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-ghost shrink-0 !py-2.5" disabled={!code.trim()}>Add code</button>
      </form>
      <p className="mt-2 text-xs leading-5 text-muted">Whoever runs your group sees totals and the apps you publish, never your email or private work.</p>
      <p role="status" className="mt-2 text-sm text-muted">{note}</p>
      {!access.paid && <Link href="/contact?topic=Teams%20%26%20Programs" className="text-sm font-semibold text-[#1D4ED8] hover:underline">Need seats for a team?</Link>}
      {access.admin && <p className="mt-2"><Link href="/admin" className="text-sm font-semibold text-[#1D4ED8] hover:underline">Open the owner dashboard</Link></p>}
    </section>
  );
}

export function StudioHome({ full }: { full: boolean }) {
  const { user, ready, openAuth } = useAuth();
  const router = useRouter();
  const [idea, setIdea] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState<Live | null>(null);
  const [tab, setTab] = useState<'app' | 'code'>('app');
  const [problem, setProblem] = useState('');
  const [upgrade, setUpgrade] = useState(false);
  const [notice, setNotice] = useState('');
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [access, setAccess] = useState<Access | null>(null);
  const [kind, setKind] = useState<Kind>(full ? 'full' : 'page');
  const uid = user?.id;
  const box = useRef<HTMLTextAreaElement>(null);

  // An idea typed on the home page arrives here.
  useEffect(() => {
    try { const saved = sessionStorage.getItem(IDEA_KEY); if (saved) { setIdea(saved); sessionStorage.removeItem(IDEA_KEY); } } catch {}
  }, []);
  const refresh = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([listProjects(), rpc<Access>('lv_studio_my_access')]);
      setProjects(p); setAccess(a);
    } catch (e) { setProblem((e as Error).message); }
  }, []);
  useEffect(() => { if (uid && studioOn) void refresh(); else { setProjects(null); setAccess(null); } }, [uid, refresh]);
  // Back from the payment page: check with Stripe right away instead of waiting for its message.
  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get('plan');
    if (!uid || !billingOn || !plan) return;
    window.history.replaceState(null, '', '/studio');
    billing('refresh').then(({ live }) => {
      if (plan === 'started') setNotice(live ? 'Your Studio plan is active. Describe your next app above.' : 'Your payment is still processing. Refresh this page in a minute.');
      return refresh();
    }).catch((e: Error) => setProblem(e.message));
  }, [uid, refresh]);

  const start = async () => {
    if (!user) return openAuth('signup', 'studio');
    setProblem(''); setNotice(''); setUpgrade(false); setBusy(NOTHING_YET); setTab('app');
    track('studio_build', { kind: kind === 'full' ? 'new_full' : 'new' });
    const r = await build({ message: idea.trim(), skills: picked, kind }, setBusy);
    if (r.type === 'done') return router.push(`/studio/${r.project.id}`);
    setBusy(null);
    if (r.type === 'error') { setProblem(r.message); setUpgrade(Boolean(r.upgrade)); }
    void refresh();
  };
  const remove = async (p: Project) => {
    if (!window.confirm(`Delete "${p.title}" and all its versions? This cannot be undone.`)) return;
    try { await deleteProject(p.id); await refresh(); } catch (e) { setProblem((e as Error).message); }
  };

  if (!studioOn) {
    return (
      <main className="wrap py-20 text-center">
        <h1 className="text-display">Studio opens soon</h1>
        <p className="mx-auto mt-4 max-w-lg text-muted">You will describe an app in plain English, watch it appear, and publish it to your portfolio. Until then, start with a guided project.</p>
        <Link href="/lab" className="btn-primary mt-6">Open the project labs</Link>
        <p className="mt-3 text-sm text-muted">Or <Link href="/plan" className="font-semibold text-[#1D4ED8] hover:underline">plan your app now</Link>, so it is ready to build.</p>
        <section aria-labelledby="soon" className="mt-16 text-left">
          <h2 id="soon" className="mb-5 text-xl font-bold tracking-tight">Apps you will be able to start from</h2>
          <ExampleApps />
        </section>
      </main>
    );
  }
  if (busy) {
    const toggle = (on: boolean) => `inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold ${on ? 'bg-navy/5 text-ink' : 'text-muted hover:text-ink'}`;
    return (
      <main className="flex h-[calc(100dvh-4rem)] flex-col bg-white">
        <div className="flex items-center gap-1 border-b border-line px-4 py-2">
          <h1 className="min-w-0 flex-1 truncate font-bold tracking-tight">New app</h1>
          <div role="group" aria-label="View" className={kind === 'full' ? 'hidden' : 'flex'}>
            <button type="button" aria-pressed={tab === 'app'} onClick={() => setTab('app')} className={toggle(tab === 'app')}>App</button>
            <button type="button" aria-pressed={tab === 'code'} onClick={() => setTab('code')} className={toggle(tab === 'code')}>Code</button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <section aria-label="Chat" className="h-1/2 overflow-y-auto border-b border-line bg-mist p-4 lg:h-auto lg:w-[24rem] lg:shrink-0 lg:border-b-0 lg:border-r"><BuildChat prompt={idea.trim()} live={busy} full={kind === 'full'} /></section>
          <section aria-label="Your app" className="min-h-0 min-w-0 flex-1">
            {kind === 'full' ? <LiveFiles live={busy} /> : <>
            {/* Kept in place while the code is open, so the drawing carries on. */}
            <div className={tab === 'app' ? 'h-full' : 'hidden'}><LivePreview live={busy} /></div>
            {tab === 'code' && <LiveCode live={busy} />}
            </>}
          </section>
        </div>
      </main>
    );
  }

  const examples = (
    <section aria-labelledby="examples" className="mt-14">
      <h2 id="examples" className="text-xl font-bold tracking-tight">Start from an example</h2>
      <p className="mb-5 mt-1 text-sm text-muted">Pick one to fill in the box, then change the words to fit your idea.</p>
      <ExampleApps onPick={(prompt) => { setIdea(prompt); box.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }} />
    </section>
  );
  // People who already have apps see those first. Everyone else sees what is possible.
  const hasApps = Boolean(user && projects?.length);

  return (
    <main className="wrap py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-center text-display">What do you want to build?</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted">Say who it is for and what it should do. You get a working app you can {kind === 'full' ? 'use, change and download' : 'change and publish'}.</p>
        {full && (
          <fieldset className="mt-8 flex flex-wrap justify-center gap-2">
            <legend className="sr-only">What kind of app?</legend>
            {([['full', 'Full app', 'Several pages, built in React. Takes a few minutes.'], ['page', 'One-page app', 'A single screen in about a minute. You can publish it here.']] as const).map(([id, name, hint]) => (
              <label key={id} className={`flex w-full max-w-xs cursor-pointer items-start gap-3 rounded-xl border bg-white px-4 py-3 text-left text-sm has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-signal/25 ${kind === id ? 'border-signal' : 'border-line hover:border-muted'}`}>
                <input type="radio" name="kind" value={id} checked={kind === id} onChange={() => setKind(id)} className="mt-1 h-4 w-4 shrink-0" />
                <span><span className="block font-semibold">{name}</span><span className="text-muted">{hint}</span></span>
              </label>
            ))}
          </fieldset>
        )}
        <div className={full ? 'mt-4' : 'mt-8'}>
          <PromptBox boxRef={box} value={idea} onChange={setIdea} onSubmit={() => void start()} label="Describe your app" placeholder="A packing list for camping trips that remembers what I already own…" submitLabel="Build it" picked={picked} onPick={setPicked} />
        </div>
        {notice && <p role="status" className="mt-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold">{notice}</p>}
        {problem && <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">{problem}</p>}
        {upgrade && <div className="mt-3"><PlanButton /></div>}
        <p className="mt-4 text-center text-sm text-muted">Not sure what to ask for? <Link href="/plan" className="font-semibold text-[#1D4ED8] hover:underline">Answer five questions first</Link></p>
        {ready && !user && <p className="mt-2 text-center text-sm text-muted">Your first builds are free. After that, Studio is ${studioPlan.price} a month. <Link href="/pricing" className="font-semibold text-[#1D4ED8] hover:underline">See plans</Link></p>}
        {idea.trim() && (
          <section aria-labelledby="elsewhere" className="mt-8">
            <h2 id="elsewhere" className="text-center text-sm font-semibold text-muted">Or take this idea to another builder</h2>
            <div className="mt-3"><OtherBuilders text={idea} /></div>
          </section>
        )}
      </div>

      {!hasApps && examples}
      {ready && user && (
        <div className="mt-14 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <section aria-labelledby="mine">
            <div className="flex items-center justify-between gap-3">
              <h2 id="mine" className="text-xl font-bold tracking-tight">Your apps</h2>
              <Link href="/portfolio" className="text-sm font-semibold text-[#1D4ED8] hover:underline">Your public page</Link>
            </div>
            {projects === null ? <p className="mt-4 text-sm text-muted">Loading…</p> : !projects.length ? (
              <p className="card mt-4 p-6 text-sm text-muted">No apps yet. Describe one above, or start from an example. It is saved here as soon as it is built.</p>
            ) : (
              <ul className="card mt-4 divide-y divide-line">
                {projects.map((p) => (
                  <li key={p.id} className="flex items-center gap-2 px-4 py-3 sm:px-5">
                    <Link href={`/studio/${p.id}`} className="min-w-0 flex-1 py-1">
                      <span className="block truncate font-semibold hover:text-[#1D4ED8]">{p.title}</span>
                      <span className="block text-xs text-muted">Version {p.version} · {new Date(p.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{p.removed_at ? ' · Taken down' : p.published_at ? ' · Published' : ''}</span>
                    </Link>
                    {p.published_at && !p.removed_at && p.slug && <Link href={`/p/${p.slug}`} aria-label={`View ${p.title} live`} className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-mist hover:text-ink"><ExternalLink className="h-4 w-4" aria-hidden /></Link>}
                    <button type="button" aria-label={`Delete ${p.title}`} onClick={() => void remove(p)} className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-mist hover:text-ink"><Trash2 className="h-4 w-4" aria-hidden /></button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {access && <AccessPanel access={access} refresh={() => void refresh()} />}
        </div>
      )}
      {hasApps && examples}
    </main>
  );
}
