'use client';

import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { Tool } from '@/lib/resources';

const PAGE = 48;

export function ToolsDirectory({ tools, categories }: { tools: Tool[]; categories: { name: string; count: number }[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get('q') || '');
    const c = p.get('category');
    if (c && categories.some((x) => x.name === c)) setCat(c);
  }, [categories]);

  useEffect(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (cat !== 'All') p.set('category', cat);
    const s = p.toString();
    window.history.replaceState(null, '', s ? `?${s}` : window.location.pathname);
  }, [q, cat]);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return tools.filter((t) => {
      if (cat !== 'All' && t.category !== cat) return false;
      if (!words.length) return true;
      const hay = `${t.name} ${t.summary} ${t.category}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [tools, q, cat]);

  useEffect(() => setLimit(PAGE), [q, cat]);
  const shown = results.slice(0, limit);

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-white/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <label className="relative block">
          <span className="sr-only">Search tools</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${tools.length} tools, like "resume", "podcast" or "logo"`}
            className="input pl-11"
          />
        </label>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
          {[{ name: 'All', count: tools.length }, ...categories].map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setCat(c.name)}
              aria-pressed={cat === c.name}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                cat === c.name ? 'border-signal bg-signal text-white' : 'border-line bg-white text-ink hover:border-signal/40'
              }`}
            >
              {c.name} <span className={cat === c.name ? 'text-white/80' : 'text-muted'}>{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-sm text-muted" aria-live="polite">
        {results.length === 0 ? 'No tools match.' : `Showing ${shown.length} of ${results.length} tools`}
      </p>

      {results.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <p className="font-semibold">Nothing matches that search.</p>
          <p className="mt-1 text-sm text-muted">Try fewer words, or clear the category filter.</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => { setQ(''); setCat('All'); }}>
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => (
            <li key={t.id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist font-bold text-signal">
                  {t.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold tracking-tight">{t.name}</h3>
                  <p className="eyebrow text-muted">{t.category}</p>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm leading-6 text-muted">{t.summary}</p>
              <a
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-signal hover:underline"
              >
                Visit {t.name}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {shown.length < results.length && (
        <div className="mt-8 text-center">
          <button type="button" className="btn-ghost" onClick={() => setLimit((n) => n + PAGE)}>
            Show {Math.min(PAGE, results.length - shown.length)} more
          </button>
        </div>
      )}
    </div>
  );
}
