'use client';

import { useEffect, useRef, useState } from 'react';

/** Shows the code as it is written, so waiting is part of the lesson. */
export function BuildProgress({ chars, tail }: { chars: number; tail: string }) {
  const [seconds, setSeconds] = useState(0);
  const box = useRef<HTMLPreElement>(null);
  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [tail]);
  const stage = !chars ? 'Reading your request' : chars < 1500 ? 'Setting up the page' : 'Writing the code';
  return (
    <div className="flex h-full flex-col bg-navy p-5 text-white sm:p-8">
      <p role="status" className="text-lg font-bold tracking-tight">{stage}…</p>
      <p className="mt-1 text-sm text-white/70"><span aria-hidden>{seconds}s · </span>{chars.toLocaleString('en-US')} characters written. Most apps take under two minutes.</p>
      <pre ref={box} aria-hidden className="mt-5 min-h-0 flex-1 overflow-hidden whitespace-pre-wrap break-all font-mono text-xs leading-5 text-white/50">{tail}</pre>
    </div>
  );
}
