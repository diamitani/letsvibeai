'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface LessonTab {
  href: string;
  title: string;
  summary: string;
  duration: string;
  poster?: string;
}

/** Numbered lesson list with a detail panel for the one picked. */
export function LessonTabs({ lessons }: { lessons: LessonTab[] }) {
  const [at, setAt] = useState(0);
  const l = lessons[at];
  if (!l) return null;
  return (
    <div className="mt-10 grid overflow-hidden rounded-2xl border border-white/10 text-left md:grid-cols-[1fr_1.1fr]">
      <ol className="border-b border-white/10 md:border-b-0 md:border-r">
        {lessons.map((item, i) => (
          <li key={item.href} className="border-b border-white/10 last:border-b-0">
            <button
              type="button"
              onClick={() => setAt(i)}
              aria-pressed={i === at}
              className={`flex w-full items-center gap-5 border-l-2 px-5 py-4 transition ${i === at ? 'border-[#5B9BFF] bg-white/[0.04] text-white' : 'border-transparent text-white/60 hover:text-white'}`}
            >
              <span className="font-mono text-[11px] text-white/40">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-left font-serif text-lg leading-snug">{item.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-5 p-6 md:p-8">
        {l.poster && <img src={l.poster} alt="" className="aspect-video w-full rounded-xl border border-white/10 object-cover" />}
        <p className="font-serif text-2xl leading-snug text-white">{l.title}</p>
        {l.summary && <p className="text-sm leading-7 text-white/65">{l.summary}</p>}
        <Link href={l.href} className="inline-flex items-center gap-2 text-sm font-semibold text-[#8BB8FF] hover:underline">
          Open this lesson · {l.duration} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
