'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { OtherBuilders } from '@/components/studio/OtherBuilders';
import { track } from '@/lib/analytics';
import { MAX_ANSWER, buildBrief, planQuestions, popPrompt, type Plan } from '@/lib/plan';
import { IDEA_KEY, studioOn } from '@/lib/site';

const KEY = 'lv_plan';

export function PlanForm() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>({});
  const [loaded, setLoaded] = useState(false);
  const [note, setNote] = useState('');

  // Answers stay in this browser, so closing the page loses nothing.
  useEffect(() => {
    try { setPlan(JSON.parse(localStorage.getItem(KEY) || '{}') || {}); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) { try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch {} }
  }, [plan, loaded]);

  const brief = buildBrief(plan);
  const copy = async (text: string, done: string, cta: string) => {
    try { await navigator.clipboard.writeText(text); setNote(done); track('cta_click', { cta }); }
    catch { setNote('Copying did not work. Select the text in the brief and copy it yourself.'); }
  };

  return (
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
      <ol className="space-y-7">
        {planQuestions.map((q, i) => (
          <li key={q.id}>
            <label htmlFor={`plan-${q.id}`} className="block text-lg font-bold leading-6 tracking-tight">{i + 1}. {q.question}</label>
            <p id={`plan-${q.id}-hint`} className="mt-1 text-sm text-muted">{q.hint} For example: {q.example}</p>
            <textarea id={`plan-${q.id}`} aria-describedby={`plan-${q.id}-hint`} rows={3} maxLength={MAX_ANSWER} value={plan[q.id] || ''} onChange={(e) => { setPlan({ ...plan, [q.id]: e.target.value }); setNote(''); }} className="input mt-2 block w-full" />
          </li>
        ))}
      </ol>

      <section aria-labelledby="brief" className="rounded-2xl bg-navy p-5 text-white sm:p-6 lg:sticky lg:top-24">
        <h2 id="brief" className="text-xl font-bold tracking-tight">Your build brief</h2>
        {brief ? (
          <pre tabIndex={0} className="mt-4 max-h-[22rem] overflow-y-auto whitespace-pre-wrap break-words font-sans text-sm leading-6 text-white/85">{brief}</pre>
        ) : (
          <p className="mt-4 text-sm leading-6 text-white/70">It writes itself as you answer. Start with question 1.</p>
        )}
        {brief && (
          <div className="mt-5 flex flex-wrap gap-2">
            {studioOn && <button type="button" className="btn-primary" onClick={() => { try { sessionStorage.setItem(IDEA_KEY, brief); } catch {} track('cta_click', { cta: 'plan_to_studio' }); router.push('/studio'); }}>Use in Studio</button>}
            <button type="button" className={studioOn ? 'btn-ghost' : 'btn-primary'} onClick={() => void copy(brief, 'Brief copied. Paste it into any app builder.', 'plan_copy_brief')}>Copy brief</button>
            <button type="button" className="btn-ghost" onClick={() => void copy(popPrompt(plan), 'Copied. Paste it into Claude with the POP skill added.', 'plan_copy_claude')}>Copy for Claude</button>
          </div>
        )}
        <p role="status" className="mt-3 min-h-5 text-sm text-white/85">{note}</p>
        <p className="mt-2 text-sm text-white/70">Want a full plan with goals and a build guide? <Link href="/courses/pop/01-get-pop" className="font-semibold text-white underline">Add POP to Claude</Link></p>
      </section>

      {brief && (
        <div className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-bold tracking-tight">Or open your brief in another builder</h2>
          <OtherBuilders text={brief} />
        </div>
      )}
    </div>
  );
}
