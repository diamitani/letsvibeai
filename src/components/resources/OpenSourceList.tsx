'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Search, Star } from 'lucide-react';
import type { LicenseStatus, RepoCategory } from '@/lib/resources';
import { formatStars } from '@/lib/resources';

const groupsByLicense: { id: LicenseStatus; label: string; note: string }[] = [
  { id: 'open-source', label: 'Open source', note: 'These repositories list an OSI-approved license.' },
  { id: 'source-available', label: 'Source available', note: 'The code is visible, but the license adds restrictions.' },
  { id: 'unverified', label: 'License not verified', note: 'We could not confirm the license. Check the repo before using the code.' },
];

function when(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function OpenSourceList({ categories, asOf }: { categories: RepoCategory[]; asOf: string }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState<'stars' | 'recent'>('stars');
  const [license, setLicense] = useState<'all' | LicenseStatus>('all');

  const buckets = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return groupsByLicense.filter((b) => license === 'all' || license === b.id).map((b) => ({
      ...b,
      categories: categories.filter((c) => cat === 'all' || c.id === cat).map((c) => ({
        ...c,
        repos: c.repos.filter((r) => r.licenseStatus === b.id && words.every((w) => `${r.repo} ${r.description} ${r.language || ''} ${r.license || ''}`.toLowerCase().includes(w)))
          .sort((a, z) => sort === 'stars' ? z.stars - a.stars : Date.parse(z.lastCommit || '1970-01-01') - Date.parse(a.lastCommit || '1970-01-01')),
      })).filter((c) => c.repos.length),
    })).filter((b) => b.categories.length);
  }, [categories, q, cat, sort, license]);

  const total = buckets.reduce((sum, b) => sum + b.categories.reduce((n, c) => n + c.repos.length, 0), 0);

  return (
    <div>
      <div className="z-20 -mx-4 border-b border-line bg-white/95 px-4 py-4 backdrop-blur sm:sticky sm:top-16 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <label className="relative block">
          <span className="sr-only">Search repositories</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search repos, like ollama or vector" className="input pl-11" />
        </label>
        <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-sm text-muted">Category
            <select className="input mt-1 min-w-0 !py-2.5" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className="text-sm text-muted">License
            <select className="input mt-1 min-w-0 !py-2.5" value={license} onChange={(e) => setLicense(e.target.value as LicenseStatus | 'all')}>
              <option value="all">All license groups</option>
              {groupsByLicense.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </label>
          <label className="text-sm text-muted">Sort
            <select className="input mt-1 min-w-0 !py-2.5" value={sort} onChange={(e) => setSort(e.target.value as 'stars' | 'recent')}>
              <option value="stars">Most stars</option><option value="recent">Latest commit</option>
            </select>
          </label>
        </div>
      </div>

      <p className="mt-5 text-sm text-muted" aria-live="polite">{total} repos · GitHub snapshot from {when(asOf)}</p>

      {!total && (
        <div className="card mt-6 p-8 text-center">
          <p className="font-semibold">No repos match that search.</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => { setQ(''); setCat('all'); setLicense('all'); }}>Clear filters</button>
        </div>
      )}

      {buckets.map((b) => (
        <section key={b.id} className="mt-10 border-t border-line pt-6" aria-labelledby={`license-${b.id}`}>
          <h2 id={`license-${b.id}`} className="text-2xl font-bold tracking-tight">{b.label}</h2>
          <p className="mt-1 text-muted">{b.note}</p>
          {b.categories.map((c) => (
            <div key={c.id} className="mt-8">
              <h3 className="text-xl font-bold">{c.label}</h3>
              <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {c.repos.map((r) => (
                  <li key={r.repo} className="card flex min-w-0 flex-col p-5">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1.5 font-mono text-sm font-semibold hover:text-signal">
                      <span className="min-w-0 [overflow-wrap:anywhere]">{r.repo}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    {r.description && <p className="mt-2 flex-1 text-sm leading-6 text-muted">{r.description}</p>}
                    <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                      <div className="flex items-center gap-1 font-semibold text-ink">
                        <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden />
                        <dt className="sr-only">Stars</dt><dd>{formatStars(r.stars)}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">License</dt>
                        <dd>{r.licenseUrl ? <a href={r.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-signal underline">{r.license || 'Review license'}</a> : r.license || 'Not verified'}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">Last commit</dt><dd>{r.lastCommit ? `Last commit ${when(r.lastCommit)}` : 'Last commit not verified'}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
