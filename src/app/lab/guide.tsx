'use client';
import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Braces, Check, ChevronDown, Clipboard, FolderKanban, Layers3, LayoutTemplate, ShoppingBag, Store } from 'lucide-react';
import { PROJECT_SCOPES, type ProjectScope } from '@/lib/agent-builder';
import { projectChallenges } from '@/lib/project-challenges';

const cards = {
  directory: { title:'Directory', hint:'Search and browse', icon:Layers3 },
  portfolio: { title:'Portfolio', hint:'Show your work', icon:LayoutTemplate },
  storefront: { title:'Storefront', hint:'Catalog and cart', icon:ShoppingBag },
  marketplace: { title:'Marketplace', hint:'Seller listings', icon:Store },
};
const steps = ['Define it', 'Build it', 'Prove it'];

export function ProjectGuide({scope,onPick}:{scope:ProjectScope;onPick:(s:ProjectScope)=>void}) {
  const [copied,setCopied] = useState('');
  const guide = projectChallenges[scope];
  return <>
    <header className="hero-bg relative isolate grid overflow-hidden rounded-[28px] px-6 py-8 text-white shadow-card sm:px-10 sm:py-11 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-10">
      <div aria-hidden className="ribbons opacity-60" />
      <div className="relative">
        <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white/90"><Braces size={14} /> My lab / Project studio</p>
        <h1 className="mt-5 max-w-xl text-4xl font-bold leading-[1.04] tracking-[-.05em] sm:text-5xl">Build a real project with guided prompts</h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">Pick a project, then copy its prompts into your builder. Test what you built and keep the proof in your portfolio.</p>
      </div>
      <ol className="relative mt-7 grid grid-cols-3 gap-1.5 sm:gap-2 lg:mt-0" aria-label="Lab workflow">{steps.map((s,i)=><li key={s} className="rounded-xl border border-white/15 bg-white/10 p-2.5 backdrop-blur-sm sm:p-3.5"><span className="font-mono text-xs font-bold text-blue-200">0{i+1}</span><span className="mt-2 block text-xs font-semibold sm:text-sm">{s}</span></li>)}</ol>
    </header>

    <section aria-label="Pick a project challenge" className="mt-8 sm:mt-10">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><h2 className="text-xl font-bold tracking-tight">Choose what to build</h2><span className="text-sm text-muted">Four projects, one clear outcome each</span></div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">{PROJECT_SCOPES.map(s=>{const item=cards[s];const active=s===scope;return <button key={s} type="button" aria-pressed={active} onClick={()=>{onPick(s);setCopied('');}} className={`min-w-0 rounded-2xl border p-3 text-left transition sm:p-4 ${active?'border-signal bg-signal/5 shadow-[0_8px_22px_-16px_rgba(59,130,246,.8)] ring-1 ring-signal/30':'border-line bg-white hover:border-signal/50'}`}><span className="flex items-start justify-between gap-1"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${active?'bg-[#1D4ED8] text-white':'bg-mist text-[#1D4ED8]'}`}><item.icon size={17} aria-hidden /></span>{active&&<Check size={17} aria-hidden className="shrink-0 text-[#1D4ED8]" />}</span><span className="mt-3 block break-words text-sm font-bold text-ink">{item.title}</span><span className="mt-0.5 block text-xs leading-snug text-muted">{item.hint}</span></button>;})}</div>
    </section>

    <section className="card mt-5 overflow-hidden rounded-[24px]" aria-label={guide.label}>
      <div className="border-b border-line bg-gradient-to-br from-white to-signal/5 p-5 sm:p-7">
        <p className="eyebrow text-[#1D4ED8]">Project brief</p><h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{guide.label}</h2>
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-white p-3.5 text-sm leading-relaxed text-muted"><Layers3 className="mt-0.5 shrink-0 text-[#1D4ED8]" size={17} aria-hidden /><p><strong className="text-ink">Suggested stack:</strong> {guide.stack}</p></div>
      </div>
      <ol className="grid gap-3 p-5 sm:p-7 lg:grid-cols-3">{guide.steps.map((step,i)=><li key={step.title} className="min-w-0 rounded-xl border border-line bg-white p-4">
        <div className="mb-3 flex items-center gap-2 text-[#1D4ED8]"><span className="grid h-7 w-7 place-items-center rounded-md bg-signal/10 font-mono text-xs font-semibold">0{i+1}</span><span className="eyebrow">{steps[i]}</span></div>
        <h3 className="text-base font-bold tracking-tight">{step.title}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted">{step.principle}</p>
        <details className="group mt-3 rounded-lg bg-mist px-3"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">Build prompt<ChevronDown size={15} aria-hidden className="transition-transform group-open:rotate-180" /></summary>
          <p className="select-text pb-2 text-sm leading-relaxed text-ink">{step.prompt}</p><button type="button" className="btn-ghost mb-3 !px-3" onClick={async()=>{try{await navigator.clipboard.writeText(step.prompt);setCopied(`Step ${i+1} prompt copied.`);}catch{setCopied('Select the prompt text to copy it.');}}}><Clipboard size={15} aria-hidden /> Copy step {i+1} prompt</button>
        </details>
      </li>)}</ol>
      <div className="flex flex-wrap items-start gap-3 border-t border-line bg-mist/60 p-5 text-sm leading-relaxed sm:p-7"><FolderKanban size={18} className="mt-0.5 shrink-0 text-[#1D4ED8]" aria-hidden /><p className="min-w-0 flex-1"><strong>Portfolio proof:</strong> {guide.finish}</p><a href="#project-evidence" className="hidden items-center gap-1 font-semibold text-[#1D4ED8] group-data-[signed-in=true]:inline-flex">Add evidence <ArrowDown size={15} aria-hidden /></a></div>
    </section>
    <p aria-live="polite" className="sr-only">{copied}</p>
    {copied && <p className="mt-2 text-sm text-muted">{copied}</p>}
    <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted"><ArrowUpRight size={14} className="shrink-0" aria-hidden /> You build in your own tool. This Lab does not run project code, publish a site or process payments.</p>
  </>;
}
