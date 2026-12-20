'use client';

import { useState } from 'react';
import { ProjectGuide } from './guide';
import { ProjectEvidence } from './project-evidence';
import Link from 'next/link';
import { makeSpec, type AgentSpec, type RunReceipt, type ProjectScope } from '@/lib/agent-builder';
import { savePortfolio, type PortfolioEntry } from '@/lib/builder-portfolio';
import { projectChallenges } from '@/lib/project-challenges';
import { supabase } from '@/lib/supabase';

const fields = [
  ['goal', '1. What should this project do?', 'Describe one job your site or app should help someone do.', 1500],
  ['name', 'Give it a short name', 'Name the task so the project makes sense in your portfolio.', 80],
  ['audience', 'Who is it for?', 'Name the person who will use the output.', 180],
  ['method', '2. Give it a method', 'List the steps you would take and a boundary it should respect.', 800],
  ['success', 'What would a good result contain?', 'Pick something you can check rather than “make it good.”', 450],
] as const;
const seed: AgentSpec = { name:'', goal:'', audience:'', method:'', success:'', scope:'directory' };
const styles = 'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-ink';

export function AgentBuilder({ uid, signIn }: { uid: string | null; signIn: () => void }) {
  const [scope,setScope] = useState<ProjectScope>('directory');
  const [drafts,setDrafts] = useState<Partial<Record<ProjectScope,AgentSpec>>>({});
  const draft = drafts[scope] || { ...seed, scope };
  const setDraft = (next:AgentSpec) => setDrafts(prev => ({...prev,[scope]:next}));
  const [sample, setSample] = useState('');
  const [key, setKey] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<Omit<PortfolioEntry,'assessment'> | null>(null);
  const [assessment, setAssessment] = useState('');
  const [notice, setNotice] = useState('');
  const guide = projectChallenges[scope];
  const spec = makeSpec(draft);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!uid || !spec || busy || !consent || !key.trim() || !sample.trim()) return;
    setBusy(true); setNotice(''); setOutput(null); setAssessment('');
    const oneTimeKey = key; setKey(''); setConsent(false);
    try {
      const { data } = (await supabase?.auth.getSession()) ?? {};
      const session = data?.session;
      if (!session || session.user.id !== uid) throw new Error('Please sign in again.');
      const r = await fetch('/api/lab/run', { method:'POST', cache:'no-store', headers:{ authorization:`Bearer ${session.access_token}`, 'content-type':'application/json' }, body:JSON.stringify({ spec, sample, key:oneTimeKey, consent:true }) });
      const payload = await r.json();
      if (!r.ok || !payload.receipt) throw new Error(payload.error || 'No run was confirmed.');
      setOutput({ spec, sample, receipt:payload.receipt as RunReceipt });
    } catch (err) { setNotice(err instanceof Error ? err.message : 'The run did not complete.'); }
    finally { setBusy(false); }
  }

  return <section id="agent-builder" data-signed-in={Boolean(uid)} className="group scroll-mt-24">
    <ProjectGuide scope={scope} onPick={setScope} />
    {uid && <ProjectEvidence key={scope} uid={uid} scope={scope} />}
    {!uid ? <button className="btn-primary mt-5" onClick={signIn}>Sign in to save your work</button> : <>
      <details className="card mt-6 overflow-hidden p-5 sm:p-7"><summary className="cursor-pointer text-sm font-bold">Optional: test the instructions with a text model</summary><form onSubmit={run} className="mt-5 grid gap-4">
        <button type="button" className="btn-ghost w-fit" onClick={() => setDraft({ scope:draft.scope, ...guide.starter })}>Use starter instructions for this project</button>
        {fields.map(([id,label,hint,max]) => <label key={id} className="text-sm font-semibold">{label}<small className="block font-normal text-muted">{hint}</small>{id === 'goal' || id === 'method' ? <textarea className={styles} rows={2} required maxLength={max} value={draft[id]} onChange={e => setDraft({ ...draft, [id]:e.target.value })} /> : <input className={styles} required maxLength={max} value={draft[id]} onChange={e => setDraft({ ...draft, [id]:e.target.value })} />}</label>)}
        <div className="rounded-xl border border-line p-4 text-sm">Your stack: <strong>LetsVibeAI Lab + OpenRouter free-model router</strong>. The instructions give the model a job and a boundary; a sample and success rule let you test whether it followed both.</div>
        <label className="text-sm font-semibold">3. Test with a short, invented example<textarea className={styles} rows={3} required maxLength={1500} value={sample} onChange={e => setSample(e.target.value)} /></label>
        <label className="text-sm font-semibold">Your OpenRouter key for this run<input className={styles} required type="password" autoComplete="off" value={key} onChange={e => setKey(e.target.value)} /></label>
        <label className="flex items-start gap-2 text-sm text-muted"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> Send only non-sensitive instructions and sample text to OpenRouter and its model provider. The key is passed for this run and not saved by the Lab.</label>
        <button type="submit" className="btn-primary w-fit" disabled={busy || !spec || !consent || !sample.trim() || !key.trim()}>{busy ? 'Testing…' : 'Run free-model test'}</button>
      </form>
      {output && <section className="mt-6 rounded-xl border border-line p-4" aria-label="Run receipt">
        <h3 className="font-bold">4. Review the actual output</h3>
        <p className="mt-1 break-words text-xs text-muted">Model: {output.receipt.model} · Run: {output.receipt.id}</p>
        <div className="mt-3 whitespace-pre-wrap break-words text-sm">{output.receipt.output}</div>
        <label className="mt-4 block text-sm font-semibold">Did it meet your success rule? What would you change?<textarea className={styles} rows={2} maxLength={600} value={assessment} onChange={e => setAssessment(e.target.value)} /></label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="btn-primary" disabled={!assessment.trim()} onClick={() => { try { savePortfolio(uid, { ...output, assessment }); setNotice('Saved to your portfolio in this browser.'); } catch (err) { setNotice(err instanceof Error && err.message === 'portfolio_full' ? 'Portfolio is full. Download and remove an entry first.' : 'Could not save in this browser.'); } }}>Save reviewed run</button>
          <Link href="/portfolio" className="btn-ghost">Open my portfolio</Link>
        </div>
      </section>}</details>
    </>}
    <p className="mt-4 text-sm text-muted" role="status">{notice}</p>
  </section>;
}
