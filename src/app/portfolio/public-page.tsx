'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { listProjects, myBuilder, rpc, type Builder, type Project } from '@/lib/studio-client';

/** The learner's shareable portfolio: a short profile plus their published Studio apps. */
export function PublicPage() {
  const { user } = useAuth();
  const [form, setForm] = useState<Builder | null>(null);
  const [saved, setSaved] = useState<Builder | null>(null);
  const [apps, setApps] = useState<Project[]>([]);
  const [note, setNote] = useState('');
  const name = user?.name || '';

  useEffect(() => {
    Promise.all([myBuilder(), listProjects()]).then(([b, p]) => {
      setSaved(b);
      setForm(b || { handle: '', display_name: name, headline: '', bio: '', link: '', is_public: true });
      setApps(p.filter((x) => x.published_at && !x.removed_at));
    }, (e: Error) => setNote(e.message));
  }, [name]);

  const save = async () => {
    if (!form) return;
    try {
      const r = await rpc<string>('lv_builder_save', { p_handle: form.handle, p_name: form.display_name, p_headline: form.headline, p_bio: form.bio, p_link: form.link, p_public: form.is_public });
      const text: Record<string, string> = {
        saved: form.is_public ? 'Saved. Your page is public.' : 'Saved. Your page is hidden.',
        taken: 'That address is taken. Try another.',
        bad_handle: 'Use 3 to 30 lowercase letters, numbers or dashes for your address.',
        bad_name: 'Add your name.',
        bad_link: 'Your link needs to start with https://',
        signed_out: 'Your session ended. Sign in again.',
      };
      setNote(text[r] || 'That did not save. Try again.');
      if (r === 'saved') setSaved({ ...form, handle: form.handle.trim().toLowerCase() });
    } catch (e) { setNote((e as Error).message); }
  };
  if (!form) return <p role="status" className="mt-8 text-sm text-muted">{note || 'Loading your public page…'}</p>;
  const field = (k: 'handle' | 'display_name' | 'headline' | 'link', label: string, max: number, hint?: string) => (
    <label className="block text-sm font-semibold">{label}
      <input className="input mt-1" maxLength={max} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      {hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
  return (
    <section className="mt-8 grid items-start gap-6 sm:mt-10 lg:grid-cols-[1fr_20rem]" aria-labelledby="public-page">
      <form className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-7" onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <div className="sm:col-span-2">
          <h2 id="public-page" className="text-xl font-bold tracking-tight">Your public page</h2>
          <p className="mt-1 text-sm text-muted">One link to send to an employer, client or friend. It shows this profile and the Studio apps you publish.</p>
        </div>
        {field('display_name', 'Name', 60)}
        {field('handle', 'Page address', 30, `letsvibeai.com/b/${form.handle.toLowerCase() || 'your-name'}`)}
        {field('headline', 'One line about you', 120)}
        {field('link', 'Your website or profile', 300, 'Starts with https://')}
        <label className="block text-sm font-semibold sm:col-span-2">About<textarea className="input mt-1" rows={4} maxLength={600} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
        <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2"><input type="checkbox" className="h-5 w-5" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} /> Anyone can see this page</label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button className="btn-primary">Save page</button>
          {saved?.is_public && <Link href={`/b/${saved.handle}`} className="btn-ghost">View my page</Link>}
          <p role="status" className="text-sm text-muted">{note}</p>
        </div>
      </form>
      <div className="card p-5 sm:p-6">
        <h2 className="font-bold tracking-tight">{apps.length} published {apps.length === 1 ? 'app' : 'apps'}</h2>
        <ul className="mt-2 divide-y divide-line text-sm">{apps.map((a) => <li key={a.id}><Link href={`/studio/${a.id}`} className="block truncate py-2.5 font-semibold hover:text-[#1D4ED8]">{a.title}</Link></li>)}</ul>
        <Link href="/studio" className="btn-ghost mt-4 w-full">{apps.length ? 'Open Studio' : 'Build your first app'}</Link>
      </div>
    </section>
  );
}
