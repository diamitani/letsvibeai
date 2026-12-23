'use client';

import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { Tool } from '@/lib/resources';

const PAGE = 24;
const JOBS: [string, string][] = [
  ['Build & code', 'Build & ship'], ['Productivity & automation', 'Automate work'],
  ['AI assistants', 'Use AI assistants'], ['Design & images', 'Design & create'],
  ['Writing & editing', 'Write & edit'], ['Video & animation', 'Make video'],
  ['Audio & podcasts', 'Make audio'], ['Marketing & sales', 'Market & sell'],
  ['Education & research', 'Learn & research'], ['Jobs & hiring', 'Find work'],
  ['Other tools', 'Other tools'],
];
const labels = new Map(JOBS);
const order = new Map(JOBS.map(([id], i) => [id, i]));

export function ToolsDirectory({ tools, categories }: { tools: Tool[]; categories: { name: string; count: number }[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('directory');
  const [limit, setLimit] = useState(PAGE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get('q') || '');
    const c = p.get('category');
    if (c && categories.some((x) => x.name === c)) setCat(c);
    const s = p.get('sort');
    if (s === 'az' || s === 'za') setSort(s);
    setReady(true);
  }, [categories]);

  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams(window.location.search);
    if (q) p.set('q', q); else p.delete('q');
    if (cat !== 'All') p.set('category', cat); else p.delete('category');
    if (sort !== 'directory') p.set('sort', sort); else p.delete('sort');
    const s = p.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`);
  }, [q, cat, sort, ready]);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const found = tools.filter((t) => {
      if (cat !== 'All' && t.category !== cat) return false;
      if (!words.length) return true;
      const hay = `${t.name} ${t.summary || ''} ${t.category} ${labels.get(t.category) ?? ''}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    if (sort !== 'directory') found.sort((a, b) => (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name));
    return found;
  }, [tools, q, cat, sort]);

  useEffect(() => setLimit(PAGE), [q, cat, sort]);
  const shown = results.slice(0, limit);

  return (
    <div>
      <div className="sm:sticky sm:top-16 z-20 -mx-4 border-b border-line bg-white/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">What do you want to do?</legend>
          <div className="flex flex-wrap gap-2">
            {[{ name: 'All', count: tools.length }, ...[...categories].sort((a, b) => (order.get(a.name) ?? 99) - (order.get(b.name) ?? 99))].map((c) => (
              <button type="button" key={c.name} aria-pressed={cat === c.name} onClick={() => setCat(c.name)}
                className={`min-h-11 rounded-full border px-3 py-2 text-sm font-semibold ${cat === c.name ? 'border-signal bg-mist text-signal' : 'border-line text-muted hover:border-signal'}`}>
                {labels.get(c.name) || c.name} <span className="opacity-80">{c.count}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="relative block min-w-0 flex-1" style={{ flexBasis: '12rem' }}>
            <span className="sr-only">Search tools</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or task" className="input pl-11" />
          </label>
          <label className="text-sm text-muted">
            <span className="sr-only">Sort tools</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input min-h-11">
              <option value="directory">Default</option><option value="az">Name A to Z</option><option value="za">Name Z to A</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-sm text-muted">
        <p aria-live="polite">{results.length === 0 ? 'No tools match.' : `Showing ${shown.length} of ${results.length.toLocaleString()} ${results.length === 1 ? 'tool' : 'tools'}`}</p>
        {(q || cat !== 'All' || sort !== 'directory') && <button type="button" className="btn-ghost min-h-11" onClick={() => { setQ(''); setCat('All'); setSort('directory'); }}>Clear filters</button>}
      </div>

      {results.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <p className="font-semibold">Nothing matches that search.</p>
          <p className="mt-1 text-sm text-muted">Try fewer words, or clear the category filter.</p>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => (
            <li key={t.id} className="card flex min-w-0 flex-col p-4">
              <div className="flex items-start gap-3">
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist font-bold text-signal">
                  {t.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h3 className="break-words text-base font-bold tracking-tight [overflow-wrap:anywhere]">{t.name}</h3>
                  <p className="eyebrow text-muted">{t.category}</p>
                </div>
              </div>
              {t.summary && <p className="mt-3 text-sm leading-6 text-muted">{t.summary}</p>}
              <a
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-signal hover:underline"
              >
                Visit site<span className="sr-only">: {t.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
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
