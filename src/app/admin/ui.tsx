'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { rpc } from '@/lib/studio-client';

interface Overview {
  limits: { enabled: boolean; free_builds: number; plan_daily: number; global_daily: number };
  learners: number; active_7d: number; projects: number; published: number; portfolios: number; subscribers: number; code_members: number; tokens_30d: number;
  days: { day: string; builds: number }[];
  apps: { slug: string; title: string; published_at: string | null; removed: boolean }[];
  codes: { code: string; label: string; daily_builds: number; days: number; uses: number; used: number; started: number; shipped: number }[];
}

// The database checks who is an organizer on every call. This page only shows what it returns.
export function AdminClient() {
  const { user, ready, openAuth } = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [limits, setLimits] = useState({ enabled: true, free_builds: 0, plan_daily: 1, global_daily: 0 });
  const [code, setCode] = useState({ label: '', daily: 50, days: 30, uses: 10 });
  const [organizers, setOrganizers] = useState<{ code: string; email: string }[]>([]);
  const [person, setPerson] = useState({ code: '', email: '' });
  const [note, setNote] = useState('');
  const load = useCallback(async () => {
    const d = await rpc<Overview>('lv_admin_overview');
    setData(d); setLimits(d.limits);
    setOrganizers(await rpc<{ code: string; email: string }[]>('lv_admin_organizers').catch(() => []));
  }, []);
  useEffect(() => { if (user) load().catch((e: Error) => setNote(e.message)); }, [user, load]);
  const act = async (work: () => Promise<string>) => {
    try { const done = await work(); await load(); setNote(done); } catch (e) { setNote((e as Error).message); }
  };

  const setOrganizer = (c: string, email: string, on: boolean) => act(async () => {
    const r = await rpc<string>('lv_admin_set_organizer', { p_code: c, p_email: email, p_on: on });
    if (r !== 'saved') return 'No confirmed account uses that email. Ask them to join free first, then try again.';
    if (on) setPerson({ code: '', email: '' });
    return on ? `${email} can now see this group at ${window.location.origin}/group` : `${email} can no longer see that group.`;
  });

  if (ready && !user) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Sign in to continue</h1><button className="btn-primary mt-6" onClick={() => openAuth('signin')}>Sign in</button></main>;
  if (!data) return <main className="wrap py-20 text-center text-muted">{note || 'Loading…'}</main>;
  const today = data.days[data.days.length - 1].builds;
  const top = Math.max(1, ...data.days.map((d) => d.builds));
  const number = (label: string, value: number, set: (n: number) => void, min: number, max: number) => (
    <label className="block text-sm font-semibold">{label}<input className="input mt-1" type="number" required min={min} max={max} value={Number.isNaN(value) ? '' : value} onChange={(e) => set(e.target.valueAsNumber)} /></label>
  );
  const th = 'px-3 py-2 text-left font-semibold';
  const td = 'px-3 py-2 align-top';
  return (
    <main className="wrap space-y-8 py-10 sm:py-14">
      <div>
        <h1 className="text-display">Owner dashboard</h1>
        <p role="status" className="mt-2 min-h-6 text-sm font-semibold text-[#1D4ED8]">{note}</p>
      </div>

      <dl className="card grid grid-cols-2 gap-y-6 p-6 sm:grid-cols-3 lg:grid-cols-7">
        {([['Builders', data.learners], ['Active, 7 days', data.active_7d], ['Apps made', data.projects], ['Apps live', data.published], ['Public pages', data.portfolios], ['Monthly members', data.subscribers], ['Code members', data.code_members], ['AI tokens, 30 days', data.tokens_30d]] as const).map(([l, n]) => (
          <div key={l}><dt className="text-sm text-muted">{l}</dt><dd className="text-3xl font-bold tracking-tight tabular-nums">{n.toLocaleString('en-US')}</dd></div>
        ))}
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-lg font-bold tracking-tight">Builds, last 14 days</h2>
          <p className="text-sm text-muted">{today} today, of {data.limits.global_daily} allowed for free members.</p>
          <ol className="mt-5 flex h-36 items-end gap-1.5">
            {data.days.map((d) => (
              <li key={d.day} className="flex h-full flex-1 flex-col justify-end text-center" title={`${d.day}: ${d.builds}`}>
                <span className="text-[11px] tabular-nums text-muted">{d.builds || ''}</span>
                <span aria-hidden className="rounded-t bg-signal" style={{ height: `${(d.builds / top) * 75}%`, minHeight: 2 }} />
                <span className="mt-1 text-[11px] tabular-nums text-muted"><span className="sr-only">{d.day}, {d.builds} builds</span><span aria-hidden>{Number(d.day.slice(8))}</span></span>
              </li>
            ))}
          </ol>
        </section>

        <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); void act(async () => { await rpc('lv_admin_set_limits', { p_enabled: limits.enabled, p_free: limits.free_builds, p_plan: limits.plan_daily, p_global: limits.global_daily }); return 'Limits saved.'; }); }}>
          <h2 className="text-lg font-bold tracking-tight">Spending limits</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {number('Free builds per person, in total', limits.free_builds, (n) => setLimits({ ...limits, free_builds: n }), 0, 500)}
            {number('Builds a day on the monthly plan', limits.plan_daily, (n) => setLimits({ ...limits, plan_daily: n }), 1, 500)}
            {number('Free builds for the whole site, per day', limits.global_daily, (n) => setLimits({ ...limits, global_daily: n }), 0, 100000)}
          </div>
          <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5" checked={limits.enabled} onChange={(e) => setLimits({ ...limits, enabled: e.target.checked })} /> Building is switched on (turn off to stop all AI spending)</label>
          <button className="btn-primary">Save limits</button>
        </form>
      </div>

      <section className="card p-6">
        <h2 className="text-lg font-bold tracking-tight">Access codes</h2>
        <p className="mt-1 text-sm text-muted">Make one code per customer, cohort or event. Send it after they pay. Progress is counted for everyone who used it.</p>
        <form className="mt-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); void act(async () => { const c = await rpc<string>('lv_admin_create_code', { p_label: code.label, p_daily: code.daily, p_days: code.days, p_uses: code.uses }); setCode({ ...code, label: '' }); return `New code: ${c}`; }); }}>
          <label className="block text-sm font-semibold">Customer or group<input className="input mt-1" required maxLength={80} value={code.label} onChange={(e) => setCode({ ...code, label: e.target.value })} /></label>
          {number('Builds a day', code.daily, (n) => setCode({ ...code, daily: n }), 1, 500)}
          {number('Days', code.days, (n) => setCode({ ...code, days: n }), 1, 366)}
          {number('Seats', code.uses, (n) => setCode({ ...code, uses: n }), 1, 5000)}
          <button className="btn-primary">Make code</button>
        </form>
        {data.codes.length > 0 && (
          <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[40rem] text-sm"><thead className="border-b border-line"><tr><th className={th}>Group</th><th className={th}>Code</th><th className={th}>Access</th><th className={th}>Seats used</th><th className={th}>Started an app</th><th className={th}>Published</th></tr></thead>
            <tbody className="divide-y divide-line">{data.codes.map((c) => <tr key={c.code}><td className={`${td} font-semibold`}>{c.label}</td><td className={`${td} font-mono`}>{c.code}</td><td className={td}>{c.daily_builds} a day, {c.days} days</td><td className={td}>{c.used} of {c.uses}</td><td className={td}>{c.started}</td><td className={td}>{c.shipped}</td></tr>)}</tbody></table></div>
        )}
        {data.codes.length > 0 && (
          <div className="mt-6 border-t border-line pt-6">
            <h3 className="font-bold tracking-tight">Group organizers</h3>
            <p className="mt-1 text-sm text-muted">Let the buyer see their own group: seats used, apps started and published apps. They need a free account first.</p>
            <form className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); void setOrganizer(person.code, person.email.trim(), true); }}>
              <label className="block text-sm font-semibold">Group<select className="input mt-1" required value={person.code} onChange={(e) => setPerson({ ...person, code: e.target.value })}><option value="">Choose a group</option>{data.codes.map((c) => <option key={c.code} value={c.code}>{c.label} ({c.code})</option>)}</select></label>
              <label className="block text-sm font-semibold">Their account email<input className="input mt-1" type="email" required maxLength={254} value={person.email} onChange={(e) => setPerson({ ...person, email: e.target.value })} /></label>
              <button className="btn-primary">Add organizer</button>
            </form>
            {organizers.length > 0 && <ul className="mt-4 divide-y divide-line text-sm">{organizers.map((o) => (
              <li key={`${o.code}:${o.email}`} className="flex flex-wrap items-center gap-3 py-2"><span className="min-w-0 flex-1 break-words"><strong>{o.email}</strong> sees {data.codes.find((c) => c.code === o.code)?.label || o.code}</span><button type="button" className="btn-ghost !px-4 !py-2" onClick={() => void setOrganizer(o.code, o.email, false)}>Remove</button></li>
            ))}</ul>}
          </div>
        )}
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold tracking-tight">Published apps</h2>
        {!data.apps.length ? <p className="mt-2 text-sm text-muted">Nothing published yet.</p> : (
          <ul className="mt-3 divide-y divide-line">{data.apps.map((a) => (
            <li key={a.slug} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1 truncate">{a.removed ? <span className="text-muted">{a.title} (taken down)</span> : <Link href={`/p/${a.slug}`} className="font-semibold hover:text-[#1D4ED8]">{a.title}</Link>}</span>
              <button type="button" className="btn-ghost !px-4 !py-2" onClick={() => { if (a.removed || window.confirm(`Take down "${a.title}"? The public link stops working right away.`)) void act(async () => { await rpc('lv_admin_takedown', { p_slug: a.slug, p_removed: !a.removed }); return a.removed ? 'App restored.' : 'App taken down.'; }); }}>{a.removed ? 'Restore' : 'Take down'}</button>
            </li>))}</ul>
        )}
      </section>
    </main>
  );
}
