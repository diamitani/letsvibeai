'use client';

import { useEffect, useRef, useState } from 'react';
import { appParts } from '@/lib/studio';

/** Names the real parts of the app as the AI writes them, so waiting is part of the lesson. */
export function BuildProgress({ chars, tail }: { chars: number; tail: string }) {
  const [seconds, setSeconds] = useState(0);
  const [parts, setParts] = useState<string[]>([]);
  const code = useRef<HTMLPreElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    code.current?.scrollTo(0, code.current.scrollHeight);
    if (!tail) { setParts([]); return; } // a fresh attempt starts the list again
    setParts((was) => { const fresh = appParts(tail).filter((p) => !was.includes(p)); return fresh.length ? [...was, ...fresh] : was; });
  }, [tail]);
  useEffect(() => { list.current?.scrollTo(0, list.current.scrollHeight); }, [parts]);

  const stage = chars ? 'Writing the code' : seconds < 15 ? 'Reading your request' : 'Planning your app';
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <div className="flex h-full flex-col bg-white lg:flex-row">
      <div className="flex min-h-0 flex-1 flex-col p-6 sm:p-10">
        <div className="flex items-baseline justify-between gap-4">
          <p role="status" className="text-2xl font-bold tracking-tight">{stage}</p>
          <p aria-hidden className="tabular-nums text-muted">{time}</p>
        </div>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
          {chars ? 'These are the parts of your app, named as the AI writes them.' : 'The AI thinks first, then writes quickly. This can take a few minutes, so keep this page open.'}
        </p>
        <ul ref={list} className="mt-6 min-h-0 flex-1 overflow-y-auto">
          {parts.map((p) => {
            const [kind, name] = p.split(': ');
            return <li key={p} className="flex gap-4 border-b border-line py-2.5 text-sm"><span className="w-20 shrink-0 text-muted">{kind}</span><span className="min-w-0 break-words font-semibold">{name}</span></li>;
          })}
        </ul>
      </div>
      <pre ref={code} aria-hidden className="h-40 shrink-0 overflow-hidden whitespace-pre-wrap break-all bg-navy p-5 font-mono text-xs leading-5 text-white/60 lg:h-auto lg:w-[42%]">{tail}</pre>
    </div>
  );
}
