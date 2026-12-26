'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, Braces, Download, FlaskConical, FolderKanban, LockKeyhole, Plus, Wrench } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { portfolioText } from '@/lib/agent-builder';
import { entryId, projectUrl, readPortfolio, removePortfolio, type SavedEntry } from '@/lib/builder-portfolio';
import { projectChallenges } from '@/lib/project-challenges';
import { studioOn } from '@/lib/site';
import { PublicPage } from './public-page';

function download(text:string,name:string) { const url=URL.createObjectURL(new Blob([text],{type:'text/plain'})); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); }

const detailIcons = [FolderKanban, Braces, Wrench, FlaskConical, BookOpen];
function Entry({ e, remove }: { e:SavedEntry; remove:() => void }) {
  const isProject = 'kind' in e;
  const title = isProject ? e.name : e.spec.name;
  const challenge = isProject ? projectChallenges[e.scope].label : `${e.spec.scope} challenge`;
  const rows = isProject ? [['What you built',e.what],['How you built it',e.how],['Tools used',e.tools],['What you tested',e.evidence]] :
    [['What you built',e.spec.goal],['How you built it',e.spec.method],['Tools used',`LetsVibeAI Lab, OpenRouter (${e.receipt.model})`],['Success criterion',e.spec.success],['Your review',e.assessment]];
  return <article className="card overflow-hidden rounded-[24px]">
    <header className="border-b border-line bg-gradient-to-br from-white to-signal/5 p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-2"><span className="eyebrow rounded-full bg-signal/10 px-3 py-1.5 text-[#1D4ED8]">{challenge}</span><span className="rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-muted">{isProject?'Learner-reported':'Reviewed text run'}</span></div>
      <h3 className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-3xl">{title}</h3>
    </header>
    <div className="p-5 sm:p-7">
      <dl className="grid gap-3 sm:grid-cols-2">{rows.map(([label,value],i)=>{const Icon=detailIcons[i];return <div key={label} className="min-w-0 rounded-xl border border-line bg-mist/60 p-4"><dt className="flex items-center gap-2 text-xs font-bold text-ink"><Icon size={15} aria-hidden className="shrink-0 text-[#1D4ED8]" />{label}</dt><dd className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">{value}</dd></div>;})}</dl>
      {isProject ? (e.url && projectUrl(e.url) && <a className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1D4ED8]" href={e.url} rel="noopener noreferrer" target="_blank">Open learner-provided demo <ArrowUpRight size={16} aria-hidden /></a>) :
        <details className="mt-4 rounded-xl border border-line px-4 text-sm"><summary className="flex min-h-11 cursor-pointer items-center font-semibold">Review the sample and test output</summary><p className="mb-3 whitespace-pre-wrap break-words">{e.sample}</p><p className="mb-4 whitespace-pre-wrap break-words">{e.receipt.output}</p></details>}
    </div>
    <footer className="flex flex-wrap items-center gap-3 border-t border-line bg-mist/50 px-5 py-4 sm:px-7">
      <button className="btn-primary" onClick={() => isProject ? download([e.name,'Learner-reported project',e.what,e.how,e.tools,e.evidence,e.url].join('\n\n'),'project-portfolio.txt') : download(portfolioText(e.spec,e.sample,e.receipt,e.assessment),'agent-portfolio.txt')}><Download size={16} aria-hidden /> Download</button>
      <button className="min-h-11 px-3 text-sm font-semibold text-muted hover:text-ink" onClick={remove}>Remove entry</button>
    </footer>
  </article>;
}

function Entries({ uid }: { uid: string }) {
  const [items, setItems] = useState<SavedEntry[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => setItems(readPortfolio(uid)), [uid]);
  const remove = (e:SavedEntry) => {try {setItems(removePortfolio(uid,entryId(e)));setNotice('Removed from this browser.');} catch {setNotice('Could not remove this entry.');}};
  return <section className="mt-8 sm:mt-10"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-bold tracking-tight">{studioOn ? 'Lab journal' : 'Your builds'}</h2><span className="shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-muted">{items.length} saved {items.length===1?'entry':'entries'}</span></div>
    {!items.length ? <div className="card rounded-[24px] p-7 text-center sm:p-10"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-signal/10 text-[#1D4ED8]"><FolderKanban aria-hidden /></div><p className="mt-3 font-bold">No saved projects or runs in this browser.</p><p className="mt-1 text-sm text-muted">Start with one project and bring back something you can show.</p><Link href="/lab#agent-builder" className="btn-primary mt-4">Open the project labs</Link></div> :
      <div className="grid gap-5">{items.map(e=><Entry key={entryId(e)} e={e} remove={()=>remove(e)} />)}</div>}
    <p role="status" className="mt-4 text-sm text-muted">{notice}</p>
  </section>;
}
export function Portfolio() {
  const { user, ready, openAuth } = useAuth();
  return <main className="wrap py-10 sm:py-14">
    <header className="hero-bg relative isolate overflow-hidden rounded-[28px] p-6 text-white shadow-card sm:p-10"><div aria-hidden className="ribbons opacity-60" />
      <div className="relative flex flex-wrap items-end justify-between gap-6"><div className="min-w-0"><p className="eyebrow inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5"><FolderKanban size={15} /> Build journal</p><h1 className="mt-4 text-4xl font-bold tracking-[-.05em] sm:text-5xl">My portfolio</h1><p className="mt-3 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">Keep the project, the process and the proof together.</p><p className="mt-4 flex items-center gap-2 text-xs text-white/80"><LockKeyhole size={14} aria-hidden /> {studioOn ? 'Lab journal entries stay in this browser. Only what you publish is public.' : 'In this browser. Not published or synced.'}</p></div>
        {user?<Link href="/lab#agent-builder" className="btn bg-white text-ink hover:bg-blue-50"><Plus size={16} aria-hidden /> Start a project</Link>:ready?<button type="button" className="btn bg-white text-ink hover:bg-blue-50" onClick={()=>openAuth('signin')}>Sign in to view</button>:<p className="text-sm text-white/80">Checking your account…</p>}</div>
    </header>{user && studioOn && <PublicPage key={`public-${user.id}`} />}{user && <Entries key={user.id} uid={user.id} />}
  </main>;
}
