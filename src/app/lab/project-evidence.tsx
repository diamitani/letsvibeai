'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ClipboardCheck } from 'lucide-react';
import type { ProjectScope } from '@/lib/agent-builder';
import { projectUrl, savePortfolio } from '@/lib/builder-portfolio';

const fields = [
  ['name','Project name',80], ['what','What did you actually build?',700], ['how','How did you build it?',700],
  ['tools','What tools did you use?',250], ['evidence','What did you test, and what happened?',700],
] as const;
export function ProjectEvidence({ uid,scope }: { uid:string; scope:ProjectScope }) {
  const [data,setData] = useState({name:'',what:'',how:'',tools:'',evidence:'',url:''});
  const [notice,setNotice] = useState('');
  const styles = 'input mt-1.5';
  return <form id="project-evidence" className="card mt-6 grid scroll-mt-24 gap-4 rounded-[24px] p-5 sm:p-7" onSubmit={e => {
    e.preventDefault();
    const url=projectUrl(data.url);
    if (url===null) {setNotice('Use a valid HTTPS demo link, or leave it blank.');return;}
    if (fields.some(([key]) => !data[key].trim())) {setNotice('Fill in what you actually built and tested.');return;}
    try {savePortfolio(uid,{ ...data,url,scope,kind:'project',id:crypto.randomUUID(),at:new Date().toISOString() });setNotice('Project notes saved in this browser.');}
    catch (err) {setNotice(err instanceof Error && err.message === 'portfolio_full' ? 'Portfolio is full. Download and remove an entry first.' : 'Could not save in this browser.');}
  }}>
    <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-growth/10 text-[#047857]"><ClipboardCheck size={20} aria-hidden /></span><div><p className="eyebrow text-[#047857]">Record evidence</p><h3 className="mt-1 text-xl font-bold tracking-tight">Add your build to your portfolio</h3></div></div>
    <p className="text-sm leading-relaxed text-muted">Describe what you built and tested in your own builder. These notes are self-reported; the Lab does not run or verify your external project. An OpenRouter test is optional.</p>
    <div className="grid gap-4 md:grid-cols-2">{fields.map(([key,label,len]) => <label key={key} className="text-sm font-semibold">{label}{key === 'name' || key === 'tools' ? <input required maxLength={len} className={styles} value={data[key]} onChange={e=>setData({...data,[key]:e.target.value})}/> : <textarea required rows={2} maxLength={len} className={styles} value={data[key]} onChange={e=>setData({...data,[key]:e.target.value})}/>}</label>)}
    <label className="text-sm font-semibold">Demo link (optional)<input type="url" inputMode="url" maxLength={600} className={styles} value={data.url} onChange={e=>setData({...data,url:e.target.value})}/></label></div>
    <div className="flex flex-wrap items-center gap-3"><button className="btn-primary">Save project notes</button><Link href="/portfolio" className="btn-ghost">Open my portfolio</Link></div>
    <p role="status" className="text-sm text-muted">{notice}</p>
  </form>;
}
