'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { portfolioText } from '@/lib/agent-builder';
import { entryId, projectUrl, readPortfolio, removePortfolio, type SavedEntry } from '@/lib/builder-portfolio';
import { projectChallenges } from '@/lib/project-challenges';

function download(text:string,name:string) { const url=URL.createObjectURL(new Blob([text],{type:'text/plain'})); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); }

function Entries({ uid }: { uid: string }) {
  const [items, setItems] = useState<SavedEntry[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => setItems(readPortfolio(uid)), [uid]);
  const remove = (e:SavedEntry) => {try {setItems(removePortfolio(uid,entryId(e)));setNotice('Removed from this browser.');} catch {setNotice('Could not remove this entry.');}};
  return <><p className="mt-3 text-muted">Project notes and reviewed text runs from this browser. Nothing is published or synced. Keep a copy with Download.</p>
    {!items.length && <p className="card mt-6 p-5">No saved projects or runs in this browser. <Link href="/lab#agent-builder" className="font-semibold text-signal">Open the project labs</Link>.</p>}
    <div className="mt-6 space-y-5">{items.map(e => 'kind' in e ? <article key={e.id} className="card p-6">
      <p className="eyebrow text-violet">{projectChallenges[e.scope].label} · learner-reported</p><h2 className="mt-2 text-xl font-bold">{e.name}</h2>
      <dl className="mt-4 space-y-3 text-sm">{[['What you built',e.what],['How you built it',e.how],['Tools used',e.tools],['What you tested',e.evidence]].map(([t,v]) => <div key={t}><dt className="font-bold">{t}</dt><dd className="whitespace-pre-wrap break-words text-muted">{v}</dd></div>)}</dl>
      {e.url && projectUrl(e.url) && <a className="mt-3 block font-semibold text-signal" href={e.url} rel="noopener noreferrer" target="_blank">Open learner-provided demo</a>}
      <div className="mt-4 flex flex-wrap gap-3"><button className="btn-primary" onClick={() => download([e.name,'Learner-reported project',e.what,e.how,e.tools,e.evidence,e.url].join('\n\n'),'project-portfolio.txt')}>Download</button><button className="btn-ghost" onClick={() => remove(e)}>Remove entry</button></div>
    </article> : <article key={e.receipt.id} className="card p-6">
      <p className="eyebrow text-violet">{e.spec.scope} challenge · reviewed run</p><h2 className="mt-2 text-xl font-bold">{e.spec.name}</h2>
      <dl className="mt-4 space-y-3 text-sm">{[['What you built',e.spec.goal],['How you built it',e.spec.method],['Tools used',`LetsVibeAI Lab, OpenRouter (${e.receipt.model})`],['Success criterion',e.spec.success],['Your review',e.assessment]].map(([t,v]) => <div key={t}><dt className="font-bold">{t}</dt><dd className="whitespace-pre-wrap break-words text-muted">{v}</dd></div>)}</dl>
      <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Review the sample and test output</summary><p className="mt-2 whitespace-pre-wrap break-words">{e.sample}</p><p className="mt-2 whitespace-pre-wrap break-words">{e.receipt.output}</p></details>
      <div className="mt-4 flex flex-wrap gap-3"><button className="btn-primary" onClick={() => download(portfolioText(e.spec,e.sample,e.receipt,e.assessment),'agent-portfolio.txt')}>Download</button>
      <button className="btn-ghost" onClick={() => remove(e)}>Remove entry</button></div>
    </article>)}</div><p role="status" className="mt-4 text-sm text-muted">{notice}</p></>;
}
export function Portfolio() {
  const { user, ready, openAuth } = useAuth();
  return <main className="wrap py-14"><h1 className="text-display">My portfolio</h1>{user ? <Entries key={user.id} uid={user.id} /> : ready ? <button type="button" className="btn-primary mt-5" onClick={() => openAuth('signin')}>Sign in to view</button> : <p>Checking your account…</p>}</main>;
}
