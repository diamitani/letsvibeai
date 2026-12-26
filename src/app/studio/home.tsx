'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { track } from '@/lib/analytics';
import { starters } from '@/lib/studio';
import { IDEA_KEY, billingOn, studioOn } from '@/lib/site';
import { billing, build, deleteProject, listProjects, rpc, tokenText, type Access, type Project } from '@/lib/studio-client';
import { PromptBox } from '@/components/studio/PromptBox';
import { BuildProgress } from '@/components/studio/BuildProgress';
import { OtherBuilders } from '@/components/studio/OtherBuilders';
import { PlanButton } from '@/components/studio/PlanButton';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** One plain sentence on what this person has. */
function planText(a: Access) {
  if (a.card?.status === 'past_due') return 'Your last card payment did not go through. Update your card to keep your plan.';
  if (a.card?.active && a.card.period_end) return `Studio monthly: ${tokenText(a.plan_tokens)} AI tokens a month, up to ${a.plan_daily} builds a day. ${a.card.ending ? 'Ends' : 'Renews'} ${day(a.card.period_end)}.`;
  if (a.paid) return `${a.paid.label}: up to ${a.paid.daily_builds} builds a day until ${day(a.paid.expires_at)}.`;
  return `Everyone gets ${a.free_builds} free ${a.free_builds === 1 ? 'build' : 'builds'} to try Studio. The monthly plan buys you ${tokenText(a.plan_tokens)} AI tokens every month. Courses, editing code by hand, downloading and publishing are always free.`;
}

function AccessPanel({ access, refresh }: { access: Access; refresh: () => void }) {
  const [code, setCode] = useState('');
  const [note, setNote] = useState('');
  const redeem = async () => {
    try {
      const r = await rpc<string>('lv_studio_redeem', { p_code: code });
      const text: Record<string, string> = { saved: 'Code added. Your new daily builds are ready.', used: 'You have already used this code.', full: 'Every seat on this code is taken. Ask whoever gave it to you.', invalid: 'That code was not recognized. Check it and try again.' };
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
          <progress className="mt-3 h-2 w-full accent-[#1D4ED8]" max={access.tokens.limit} value={access.tokens.left} aria-label="Tokens left" />
          <p className="mt-1 text-xs text-muted">Refills {day(`${access.tokens.resets}T12:00:00Z`)}. A new app uses about 16K. {access.remaining} builds left today.</p>
        </>
      )}
      <p className="mt-1 text-sm text-muted">
        {planText(access)}
      </p>
      {access.card?.active || access.card?.status === 'past_due' ? <div className="mt-4"><PlanButton manage className="btn-ghost" /></div> : !access.paid && <div className="mt-4"><PlanButton /></div>}
      <form onSubmit={(e) => { e.preventDefault(); void redeem(); }} className="mt-4 flex gap-2">
        <label htmlFor="code" className="sr-only">Access code</label>
        <input id="code" className="input min-w-0 !py-2.5" placeholder="Access code" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-ghost shrink-0 !py-2.5" disabled={!code.trim()}>Add code</button>
      </form>
      <p role="status" className="mt-2 text-sm text-muted">{note}</p>
      {!access.paid && <Link href="/contact?topic=Teams%20%26%20Programs" className="text-sm font-semibold text-[#1D4ED8] hover:underline">Need seats for a team?</Link>}
      {access.admin && <p className="mt-2"><Link href="/admin" className="text-sm font-semibold text-[#1D4ED8] hover:underline">Open the owner dashboard</Link></p>}
    </section>
  );
}

export function StudioHome() {
  const { user, ready, openAuth } = useAuth();
  const router = useRouter();
  const [idea, setIdea] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState<{ chars: number; tail: string } | null>(null);
  const [problem, setProblem] = useState('');
  const [upgrade, setUpgrade] = useState(false);
  const [notice, setNotice] = useState('');
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [access, setAccess] = useState<Access | null>(null);
  const uid = user?.id;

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
      if (plan === 'started') setNotice(live ? 'Your Studio plan is active. Happy building.' : 'Your payment is still processing. Refresh this page in a minute.');
      return refresh();
    }).catch((e: Error) => setProblem(e.message));
  }, [uid, refresh]);

  const start = async () => {
    if (!user) return openAuth('signup', 'studio');
    setProblem(''); setNotice(''); setUpgrade(false); setBusy({ chars: 0, tail: '' });
    track('studio_build', { kind: 'new' });
    const r = await build({ message: idea.trim(), skills: picked }, setBusy);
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
      </main>
    );
  }
  if (busy) return <main className="h-[calc(100dvh-4rem)]"><BuildProgress {...busy} /></main>;

  return (
    <main className="wrap py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-center text-display">What do you want to build?</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted">Describe it like you would to a friend. You get a working app you can change, publish and show people.</p>
        <div className="mt-8">
          <PromptBox value={idea} onChange={setIdea} onSubmit={() => void start()} label="Describe your app" placeholder="A packing list for camping trips that remembers what I already own…" submitLabel="Build it" picked={picked} onPick={setPicked} />
        </div>
        {notice && <p role="status" className="mt-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold">{notice}</p>}
        {problem && <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">{problem}</p>}
        {upgrade && <div className="mt-3"><PlanButton /></div>}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {starters.map((s) => (
            <button key={s.id} type="button" title={s.hint} onClick={() => setIdea(s.prompt)} className="min-h-10 rounded-full border border-line bg-white px-4 text-sm font-medium text-muted transition hover:border-signal/40 hover:text-ink">{s.label}</button>
          ))}
        </div>
        {idea.trim() && (
          <section aria-labelledby="elsewhere" className="mt-8">
            <h2 id="elsewhere" className="text-center text-sm font-semibold text-muted">Or take this idea to another builder</h2>
            <div className="mt-3"><OtherBuilders text={idea} /></div>
          </section>
        )}
      </div>

      {ready && user && (
        <div className="mt-14 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <section aria-labelledby="mine">
            <div className="flex items-center justify-between gap-3">
              <h2 id="mine" className="text-xl font-bold tracking-tight">Your apps</h2>
              <Link href="/portfolio" className="text-sm font-semibold text-[#1D4ED8] hover:underline">Your public page</Link>
            </div>
            {projects === null ? <p className="mt-4 text-sm text-muted">Loading…</p> : !projects.length ? (
              <p className="card mt-4 p-6 text-sm text-muted">Nothing here yet. Your first app will show up as soon as you build it.</p>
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
    </main>
  );
}
