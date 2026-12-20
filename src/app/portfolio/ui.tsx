'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { portfolioText } from '@/lib/agent-builder';
import { readPortfolio, removePortfolio, type PortfolioEntry } from '@/lib/builder-portfolio';

function Entries({ uid }: { uid: string }) {
  const [items, setItems] = useState<PortfolioEntry[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => setItems(readPortfolio(uid)), [uid]);
  return <><p className="mt-3 text-muted">Reviewed test runs from this browser. Nothing is published or synced. Keep a copy with Download.</p>
    {!items.length && <p className="card mt-6 p-5">No saved runs in this browser. <Link href="/lab#agent-builder" className="font-semibold text-signal">Build and test an agent</Link>.</p>}
    <div className="mt-6 space-y-5">{items.map(e => <article key={e.receipt.id} className="card p-6">
      <p className="eyebrow text-violet">{e.spec.scope} challenge · reviewed run</p><h2 className="mt-2 text-xl font-bold">{e.spec.name}</h2>
      <dl className="mt-4 space-y-3 text-sm">{[['What you built',e.spec.goal],['How you built it',e.spec.method],['Tools used',`LetsVibeAI Lab, OpenRouter (${e.receipt.model})`],['Success criterion',e.spec.success],['Your review',e.assessment]].map(([t,v]) => <div key={t}><dt className="font-bold">{t}</dt><dd className="whitespace-pre-wrap break-words text-muted">{v}</dd></div>)}</dl>
      <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Review the sample and test output</summary><p className="mt-2 whitespace-pre-wrap break-words">{e.sample}</p><p className="mt-2 whitespace-pre-wrap break-words">{e.receipt.output}</p></details>
      <div className="mt-4 flex flex-wrap gap-3"><button className="btn-primary" onClick={() => {const b=new Blob([portfolioText(e.spec,e.sample,e.receipt,e.assessment)],{type:'text/plain'});const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download='agent-portfolio.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Download</button>
      <button className="btn-ghost" onClick={() => {try {setItems(removePortfolio(uid,e.receipt.id));setNotice('Removed from this browser.');} catch {setNotice('Could not remove this entry.');}}}>Remove entry</button></div>
    </article>)}</div><p role="status" className="mt-4 text-sm text-muted">{notice}</p></>;
}
export function Portfolio() {
  const { user, ready, openAuth } = useAuth();
  return <main className="wrap py-14"><h1 className="text-display">My portfolio</h1>{user ? <Entries key={user.id} uid={user.id} /> : ready ? <button type="button" className="btn-primary mt-5" onClick={() => openAuth('signin')}>Sign in to view</button> : <p>Checking your account…</p>}</main>;
}
