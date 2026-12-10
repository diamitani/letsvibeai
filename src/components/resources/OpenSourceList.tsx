'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Search, Star } from 'lucide-react';
import type { RepoCategory } from '@/lib/resources';
import { formatStars, monthsSince } from '@/lib/resources';

function when(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function OpenSourceList({ categories, asOf, live }: { categories: RepoCategory[]; asOf: string; live: boolean }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState<'stars' | 'recent'>('stars');
  const now = useMemo(() => Date.now(), []);

  const groups = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return categories
      .filter((c) => cat === 'all' || c.id === cat)
      .map((c) => ({
        ...c,
        repos: c.repos
          .filter((r) => !words.length || words.every((w) => `${r.repo} ${r.description} ${r.language || ''}`.toLowerCase().includes(w)))
          .sort((a, b) => (sort === 'stars' ? b.stars - a.stars : +new Date(b.lastCommit) - +new Date(a.lastCommit))),
      }))
      .filter((c) => c.repos.length);
  }, [categories, q, cat, sort]);

  const total = groups.reduce((n, g) => n + g.repos.length, 0);

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-white/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block flex-1">
            <span className="sr-only">Search repos</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search repos, like ollama or vector" className="input pl-11" />
          </label>
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as 'stars' | 'recent')} className="input !w-auto !py-2.5">
              <option value="stars">Most stars</option>
              <option value="recent">Latest commit</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
          {[{ id: 'all', label: 'All' }, ...categories].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              aria-pressed={cat === c.id}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                cat === c.id ? 'border-signal bg-signal text-white' : 'border-line bg-white text-ink hover:border-signal/40'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-sm text-muted" aria-live="polite">
        {total} repos · {live ? `refreshed ${when(asOf)}` : `numbers as of ${when(asOf)}`}
      </p>

      {groups.length === 0 && (
        <div className="card mt-6 p-8 text-center">
          <p className="font-semibold">No repos match that search.</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => { setQ(''); setCat('all'); }}>
            Clear filters
          </button>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.id} className="mt-12" aria-labelledby={`h-${g.id}`}>
          <h2 id={`h-${g.id}`} className="text-2xl font-bold tracking-tight">{g.label}</h2>
          <p className="mt-1 text-muted">{g.blurb}</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {g.repos.map((r) => {
              const quiet = monthsSince(r.lastCommit, now) > 12;
              return (
                <li key={r.repo} className="card flex flex-col p-5">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 break-all font-mono text-sm font-semibold hover:text-signal">
                    {r.repo}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <p className="mt-2 flex-1 text-sm leading-6 text-muted">{r.description || 'No description on GitHub.'}</p>
                  <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <div className="flex items-center gap-1 font-semibold text-ink">
                      <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden />
                      <dt className="sr-only">Stars</dt>
                      <dd>{formatStars(r.stars)}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">License</dt>
                      <dd>{r.license || 'Custom license, see repo'}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">Last commit</dt>
                      <dd className={quiet ? 'font-medium text-amber-700' : ''}>
                        {quiet ? 'Quiet since ' : 'Updated '}
                        {when(r.lastCommit)}
                      </dd>
                    </div>
                    {r.language && (
                      <div>
                        <dt className="sr-only">Language</dt>
                        <dd>{r.language}</dd>
                      </div>
                    )}
                  </dl>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
