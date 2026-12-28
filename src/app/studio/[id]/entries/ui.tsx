'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { studioOn } from '@/lib/site';
import { entriesCsv, entryColumns, fileName, type Entry } from '@/lib/studio';
import { deleteEntries, listEntries, loadProject, type Project } from '@/lib/studio-client';

export function EntriesClient({ id }: { id: string }) {
  const { user, ready, openAuth } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [note, setNote] = useState('');
  const uid = user?.id;
  const load = useCallback(async () => {
    const [{ project: p }, e] = await Promise.all([loadProject(id), listEntries(id)]);
    setProject(p); setEntries(e);
  }, [id]);
  useEffect(() => { if (uid && studioOn) load().catch((e: Error) => setNote(e.message)); }, [uid, load]);

  if (!studioOn) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Studio opens soon</h1></main>;
  if (ready && !user) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Sign in to see your entries</h1><button type="button" className="btn-primary mt-6" onClick={() => openAuth('signin')}>Sign in</button></main>;
  if (!project || !entries) return <main className="wrap py-20 text-center text-muted"><p role="status">{note || 'Loading entries…'}</p></main>;

  const columns = entryColumns(entries);
  const remove = async (which: number[] | null, question: string) => {
    if (!window.confirm(question)) return;
    try { await deleteEntries(id, which); await load(); setNote('Deleted.'); } catch (e) { setNote((e as Error).message); }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([entriesCsv(entries)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = fileName(project.title).replace(/\.html$/, '-entries.csv'); a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote('Downloaded. Open it in Excel, Numbers or Google Sheets.');
  };
  return (
    <main className="wrap py-10 sm:py-14">
      <Link href={`/studio/${id}`} className="text-sm font-semibold text-[#1D4ED8] hover:underline">Back to {project.title}</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-display">Entries</h1>
          <p className="mt-2 text-muted">{entries.length} of 500. {project.collects ? 'Your app is taking entries.' : 'Your app is not taking entries. Turn them on under Publish.'}</p>
        </div>
        {entries.length > 0 && <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={download}>Download for spreadsheets</button>
          <button type="button" className="btn-ghost" onClick={() => void remove(null, `Delete all ${entries.length} entries? This cannot be undone.`)}>Delete all</button>
        </div>}
      </div>
      <p role="status" className="my-3 min-h-6 text-sm text-muted">{note}</p>
      {entries.length ? (
        <div className="card relative overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="border-b border-line"><tr><th className="whitespace-nowrap px-4 py-3 font-semibold">Received</th>{columns.map((c) => <th key={c} className="px-4 py-3 font-semibold">{c}</th>)}<th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">{entries.map((e) => (
            <tr key={e.id} className="align-top"><td className="whitespace-nowrap px-4 py-3 text-muted">{new Date(e.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
              {columns.map((c) => <td key={c} className="min-w-32 max-w-sm whitespace-pre-wrap break-words px-4 py-3">{e.data[c] ?? ''}</td>)}
              <td className="px-4 py-1.5 text-right"><button type="button" className="min-h-11 px-2 font-semibold text-muted hover:text-ink" onClick={() => void remove([e.id], 'Delete this entry? This cannot be undone.')}>Delete</button></td></tr>
          ))}</tbody></table></div>
      ) : (
        <div className="card p-8 text-center"><p className="font-bold">Nothing sent yet</p><p className="mx-auto mt-1 max-w-md text-sm text-muted">Share your app&rsquo;s link. When a visitor sends a form, it appears here.</p></div>
      )}
      <p className="mt-6 max-w-2xl text-sm leading-6 text-muted">These are other people&rsquo;s details. Use them only for the reason people gave them to you, keep them private, and delete an entry when someone asks.</p>
    </main>
  );
}
