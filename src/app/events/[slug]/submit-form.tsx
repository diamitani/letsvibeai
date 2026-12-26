'use client';

import { useState } from 'react';
import { site } from '@/lib/site';
import type { EventTrack } from '@/lib/events';

export function SubmitForm({ eventSlug, tracks }: { eventSlug: string; tracks: EventTrack[] }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'not_registered' | 'closed' | 'invalid' | 'error'>('idle');
  const [honeypot, setHoneypot] = useState('');
  const [form, setForm] = useState({ email: '', track: tracks[0]?.slug ?? 'open', title: '', liveUrl: '', repoUrl: '', story: '', prompts: '', feature: false });

  if (process.env.NEXT_PUBLIC_EVENTS_REGISTRATION !== '1') {
    const body = 'Project title:\nLive link (https):\nRepository link (optional):\nTrack:\nWhat it is, who it helps, how I know it works (three sentences):\nPrompts I used (optional):\nYou may feature my project: yes / no';
    return (
      <div className="space-y-3">
        <p className="text-sm leading-6 text-muted">Online submission is being finished. Email your project and we will add it.</p>
        <a className="btn-primary w-full" href={`mailto:${site.email}?subject=${encodeURIComponent('Vibe-a-thon project submission')}&body=${encodeURIComponent(body)}`}>
          Submit by email
        </a>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      const res = await fetch('/api/event-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: eventSlug, ...form, website: honeypot }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) return setState('done');
      if (data.error === 'not_registered') return setState('not_registered');
      if (data.error === 'closed') return setState('closed');
      setState(data.error === 'invalid' ? 'invalid' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'done')
    return (
      <div role="status" className="rounded-xl border border-growth/40 bg-growth/5 p-5">
        <p className="font-semibold text-ink">Project received. Nice work.</p>
        <p className="mt-1 text-sm leading-6 text-muted">You can resubmit with the same email to update it until the window closes. Add it to your portfolio next.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-email">Email you registered with</label>
        <input id="sb-email" type="email" required maxLength={200} className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-track">Track</label>
        <select id="sb-track" className="input" value={form.track} onChange={(e) => setForm({ ...form, track: e.target.value })}>
          {tracks.map((t) => <option key={t.slug} value={t.slug}>{t.label}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-title">Project title</label>
        <input id="sb-title" required maxLength={140} className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-live">Live link (https)</label>
        <input id="sb-live" type="url" required placeholder="https://" maxLength={500} className="input" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-repo">Repository link (optional)</label>
        <input id="sb-repo" type="url" placeholder="https://" maxLength={500} className="input" value={form.repoUrl} onChange={(e) => setForm({ ...form, repoUrl: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-story">In three sentences: what it is, who it helps, how you know it works</label>
        <textarea id="sb-story" required rows={4} maxLength={1200} className="input" value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="sb-prompts">Key prompts you used (optional)</label>
        <textarea id="sb-prompts" rows={3} maxLength={3000} className="input" value={form.prompts} onChange={(e) => setForm({ ...form, prompts: e.target.value })} />
      </div>
      <label className="flex items-start gap-2 text-sm leading-6 text-ink">
        <input type="checkbox" className="mt-1.5 h-4 w-4 accent-signal" checked={form.feature} onChange={(e) => setForm({ ...form, feature: e.target.checked })} />
        <span>LetsVibeAI may feature my project and name on the site. (Optional)</span>
      </label>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      {state === 'not_registered' && <p role="alert" className="text-sm font-semibold text-red-600">That email is not registered for this event. Use the email you registered with.</p>}
      {state === 'closed' && <p role="alert" className="text-sm font-semibold text-red-600">The submission window has closed.</p>}
      {state === 'invalid' && <p role="alert" className="text-sm font-semibold text-red-600">Check your links. They must start with https:// and open publicly.</p>}
      {state === 'error' && <p role="alert" className="text-sm font-semibold text-red-600">Something went wrong. Try again, or email {site.email}.</p>}
      <button type="submit" disabled={state === 'busy'} className="btn-primary w-full disabled:opacity-50">
        {state === 'busy' ? 'Submitting…' : 'Submit my project'}
      </button>
    </form>
  );
}
