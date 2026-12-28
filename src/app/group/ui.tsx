'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { site, studioOn } from '@/lib/site';
import { rpc } from '@/lib/studio-client';

interface Group {
  code: string; label: string; seats: number; days: number; daily_builds: number;
  joined: number; started: number; shipped: number; made: number;
  apps: { title: string; slug: string; published_at: string }[];
}

// The database decides which groups come back. This page only shows them.
export function GroupClient() {
  const { user, ready, openAuth } = useAuth();
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [note, setNote] = useState('');
  const uid = user?.id;
  useEffect(() => {
    if (!uid || !studioOn) return;
    let current = true;
    setGroups(null); setNote('');
    rpc<Group[]>('lv_studio_my_groups').then((g) => { if (current) setGroups(g); }, () => { if (current) setNote('Your group could not be loaded. Refresh to try again.'); });
    return () => { current = false; };
  }, [uid]);

  if (!studioOn) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Studio opens soon</h1></main>;
  if (ready && !user) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Sign in to see your group</h1><button type="button" className="btn-primary mt-6" onClick={() => openAuth('signin')}>Sign in</button></main>;
  if (!groups) return <main className="wrap py-20 text-center text-muted"><p role="status">{note || 'Loading your group…'}</p></main>;
  if (!groups.length) return (
    <main className="wrap max-w-xl py-20 text-center">
      <h1 className="text-2xl font-bold">You are not an organizer yet</h1>
      <p className="mt-3 text-muted">This page is for people who bought Studio seats for a group. If that is you, email <a className="font-semibold text-[#1D4ED8] underline" href={`mailto:${site.email}`}>{site.email}</a> from the address you signed in with.</p>
      <Link href="/contact?topic=Teams%20%26%20Programs" className="btn-ghost mt-6">Ask about seats</Link>
    </main>
  );
  return (
    <main className="wrap space-y-8 py-10 sm:py-14">
      <h1 className="text-display">{groups.length === 1 ? groups[0].label : 'My groups'}</h1>
      {groups.map((g) => <GroupCard key={g.code} group={g} solo={groups.length === 1} />)}
      <p className="max-w-2xl text-sm leading-6 text-muted">You see totals and the apps members chose to publish. Emails and unpublished work stay private, and a name shows only on apps from members who made their own page public. Work is counted while each person&rsquo;s seat is active.</p>
    </main>
  );
}

function GroupCard({ group: g, solo }: { group: Group; solo: boolean }) {
  const [copied, setCopied] = useState('');
  const invite = `Join ${g.label} on LetsVibeAI Studio:\n1. Make a free account at ${window.location.origin}/studio\n2. Open Studio and enter this access code: ${g.code}\nYou get up to ${g.daily_builds} builds a day for ${g.days} days.`;
  const steps = [['Joined', g.joined, `of ${g.seats} seats`], ['Started an app', g.started, g.started === 1 ? 'person' : 'people'], ['Published', g.shipped, g.shipped === 1 ? 'person' : 'people'], ['Apps made', g.made, 'in total']] as const;
  return (
    <section className="card p-6 sm:p-8" aria-label={g.label}>
      {!solo && <h2 className="mb-5 text-xl font-bold tracking-tight">{g.label}</h2>}
      <dl className="grid grid-cols-2 gap-y-6 sm:grid-cols-4">
        {steps.map(([label, n, unit]) => <div key={label}><dt className="text-sm text-muted">{label}</dt><dd><span className="text-3xl font-bold tracking-tight tabular-nums">{n}</span> <span className="text-sm text-muted">{unit}</span></dd></div>)}
      </dl>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <p className="mr-auto text-sm">Access code <strong className="font-mono">{g.code}</strong></p>
        <button type="button" className="btn-ghost !py-2.5" onClick={() => void navigator.clipboard.writeText(invite).then(() => setCopied('Invitation copied.'), () => setCopied('Copying was blocked. Share the code by hand.'))}>Copy an invitation</button>
        <p role="status" className="text-sm text-muted empty:hidden">{copied}</p>
      </div>
      <h3 className="mt-6 font-bold tracking-tight">Published apps</h3>
      {g.apps.length ? (
        <ul className="mt-2 divide-y divide-line">{g.apps.map((a) => (
          <li key={a.slug}><Link href={`/p/${a.slug}`} className="flex min-h-11 items-center gap-4 py-2 hover:text-[#1D4ED8]"><span className="min-w-0 flex-1 truncate font-semibold">{a.title}</span><span className="shrink-0 text-sm text-muted">{new Date(a.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></Link></li>
        ))}</ul>
      ) : <p className="mt-2 text-sm text-muted">Nothing published yet. A good first goal is one published app each.</p>}
    </section>
  );
}
