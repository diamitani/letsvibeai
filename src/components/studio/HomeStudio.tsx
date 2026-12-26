'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { starters } from '@/lib/studio';
import { IDEA_KEY } from '@/lib/site';
import { track } from '@/lib/analytics';
import { PromptBox } from './PromptBox';

/** The prompt box on the home page. Carries the idea over to Studio. */
export function HomePrompt() {
  const router = useRouter();
  const [idea, setIdea] = useState('');
  const go = () => {
    try { sessionStorage.setItem(IDEA_KEY, idea.trim()); } catch {}
    track('cta_click', { cta: 'home_prompt' });
    router.push('/studio');
  };
  return (
    <div className="mx-auto mt-8 max-w-2xl">
      <PromptBox value={idea} onChange={setIdea} onSubmit={go} label="Describe the app you want" placeholder="A price calculator for my barbershop, with services and a running total…" submitLabel="Start building" />
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {starters.slice(0, 5).map((s) => (
          <button key={s.id} type="button" title={s.hint} onClick={() => setIdea(s.prompt)} className="min-h-10 rounded-full border border-line bg-white px-4 text-sm font-medium text-muted transition hover:border-signal/40 hover:text-ink">{s.label}</button>
        ))}
      </div>
    </div>
  );
}
