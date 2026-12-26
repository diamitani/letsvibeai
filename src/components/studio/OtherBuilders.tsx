'use client';

import { ExternalLink } from 'lucide-react';
import { track } from '@/lib/analytics';
import { builderLink, otherBuilders } from '@/lib/studio';

/** Links that open another AI builder with the text already typed in. */
export function OtherBuilders({ text }: { text: string }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {otherBuilders.map((b) => (
        <li key={b.id}>
          <a href={builderLink(b.url, text)} target="_blank" rel="noopener noreferrer" onClick={() => track('cta_click', { cta: `open_in_${b.id}` })} className="flex h-full flex-col rounded-xl border border-line bg-white px-4 py-3 text-left transition hover:border-signal">
            <span className="flex items-center justify-between gap-2 text-sm font-semibold">{b.label}<ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden /></span>
            <span className="mt-0.5 text-xs text-muted">{b.hint}<span className="sr-only"> (opens in a new tab)</span></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
