'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { ProjectScope } from '@/lib/agent-builder';
import { projectUrl, savePortfolio } from '@/lib/builder-portfolio';

const fields = [
  ['name','Project name',80], ['what','What did you actually build?',700], ['how','How did you build it?',700],
  ['tools','What tools did you use?',250], ['evidence','What did you test, and what happened?',700],
] as const;
export function ProjectEvidence({ uid,scope }: { uid:string; scope:ProjectScope }) {
  const [data,setData] = useState({name:'',what:'',how:'',tools:'',evidence:'',url:''});
  const [notice,setNotice] = useState('');
  const styles = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-ink';
  return <form className="mt-7 grid gap-3 rounded-xl border border-line p-4" onSubmit={e => {
    e.preventDefault();
    const url=projectUrl(data.url);
    if (url===null) {setNotice('Use a valid HTTPS demo link, or leave it blank.');return;}
    if (fields.some(([key]) => !data[key].trim())) {setNotice('Fill in what you actually built and tested.');return;}
    try {savePortfolio(uid,{ ...data,url,scope,kind:'project',id:crypto.randomUUID(),at:new Date().toISOString() });setNotice('Project notes saved in this browser.');}
    catch (err) {setNotice(err instanceof Error && err.message === 'portfolio_full' ? 'Portfolio is full. Download and remove an entry first.' : 'Could not save in this browser.');}
  }}>
    <h3 className="font-bold">Add your build to your portfolio</h3>
    <p className="text-sm text-muted">Describe what you built and tested in your own builder. These notes are self-reported; the Lab does not run or verify your external project. An OpenRouter test is optional.</p>
    {fields.map(([key,label,len]) => <label key={key} className="text-sm font-semibold">{label}{key === 'name' || key === 'tools' ? <input required maxLength={len} className={styles} value={data[key]} onChange={e=>setData({...data,[key]:e.target.value})}/> : <textarea required rows={2} maxLength={len} className={styles} value={data[key]} onChange={e=>setData({...data,[key]:e.target.value})}/>}</label>)}
    <label className="text-sm font-semibold">Demo link (optional)<input type="url" inputMode="url" maxLength={600} className={styles} value={data.url} onChange={e=>setData({...data,url:e.target.value})}/></label>
    <div className="flex flex-wrap items-center gap-3"><button className="btn-primary">Save project notes</button><Link href="/portfolio" className="btn-ghost">Open my portfolio</Link></div>
    <p role="status" className="text-sm text-muted">{notice}</p>
  </form>;
}
