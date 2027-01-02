'use client';

import { useEffect, useState } from 'react';
import { Check, Loader2, RotateCcw } from 'lucide-react';

const ask = 'A reading log. I add books with an author and mark them finished.';
const change = 'Change the title to Books I Finished';
const books = [
  ['The Left Hand of Darkness', 'Ursula K. Le Guin'],
  ['Braiding Sweetgrass', 'Robin Wall Kimmerer'],
  ['Kindred', 'Octavia E. Butler'],
];
const parts = ['A form to add a book', 'The list of books', 'A button to mark one finished'];

// 0 typing, 1-3 parts written, 4 app ready, 5 change asked, 6 changed
const holds = [2600, 900, 900, 900, 2600, 1400, 5000];

/** A short replay of one Studio session: the request, the parts being written, the app, then a change. */
export function StudioReplay() {
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState<number[]>([0]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAt(6);
      setTyped(ask.length);
    }
  }, []);

  useEffect(() => {
    if (at === 0 && typed < ask.length) {
      const t = setTimeout(() => setTyped((n) => n + 1), 32);
      return () => clearTimeout(t);
    }
    if (at === 6) return;
    const t = setTimeout(() => setAt((n) => n + 1), at === 0 ? 500 : holds[at]);
    return () => clearTimeout(t);
  }, [at, typed]);

  const ready = at >= 4;
  const title = at >= 6 ? 'Books I Finished' : 'Reading Log';

  return (
    <figure className="mx-auto mt-12 w-full max-w-5xl">
      <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#fff] text-left text-[#0B1F44] shadow-lift md:grid-cols-[19rem_1fr]">
        <div className="flex min-h-[15rem] flex-col gap-3 border-b border-[#E3E9F2] bg-[#F3F6FA] p-4 text-sm md:border-b-0 md:border-r">
          <p className="ml-6 rounded-2xl bg-[#fff] p-3">
            {ask.slice(0, typed)}
            {typed < ask.length && <span className="animate-pulse">|</span>}
          </p>
          {at >= 1 && (
            <ul className="space-y-1.5">
              {parts.slice(0, at).map((p) => (
                <li key={p} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden /> {p}</li>
              ))}
            </ul>
          )}
          {at >= 5 && <p className="ml-6 rounded-2xl bg-[#fff] p-3">{change}</p>}
          {at >= 6 && <p>Changed the title.</p>}
          <p className="mt-auto flex items-center gap-2 text-xs font-semibold text-[#5A6B86]">
            {at === 6 ? (
              <button type="button" onClick={() => { setTyped(0); setDone([0]); setAt(0); }} className="inline-flex items-center gap-1.5 hover:text-[#0B1F44]">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Play again
              </button>
            ) : (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                {at === 0 ? 'Describe it' : at < 4 ? 'Writing the code' : at === 4 ? 'App ready' : 'Making the change'}
              </>
            )}
          </p>
        </div>
        <div className="min-h-[19rem] bg-[#F4F2E4] p-5 sm:p-8">
          {!ready ? (
            <p className="grid h-full place-items-center text-sm text-[#5A6B86]">Your app appears here as it is written.</p>
          ) : (
            <>
              <p className="font-serif text-3xl font-semibold text-[#1F2A1F]">{title}</p>
              <p className="mt-1 text-sm text-[#5A6B86]">{done.length} of {books.length} finished · try it</p>
              <ul className="mt-4 divide-y divide-[#ddd8c4]">
                {books.map(([name, author], i) => {
                  const on = done.includes(i);
                  return (
                    <li key={name} className="flex items-center justify-between gap-3 py-3">
                      <span>
                        <span className={`block text-sm font-semibold ${on ? 'text-[#8a8f82] line-through' : ''}`}>{name}</span>
                        <span className="block text-xs text-[#5A6B86]">{author}</span>
                      </span>
                      <button type="button" onClick={() => setDone((d) => (on ? d.filter((x) => x !== i) : [...d, i]))} className="rounded-md border border-[#2F6B3F] px-3 py-1.5 text-xs font-semibold text-[#2F6B3F]">
                        {on ? 'Reopen' : 'Finish'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">A short replay of a Studio session, sped up. The app on the right works: try the buttons.</figcaption>
    </figure>
  );
}
