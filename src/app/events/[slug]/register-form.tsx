'use client';

import { useState } from 'react';
import { site } from '@/lib/site';

const EXPERIENCE = [
  'Brand new to AI',
  'I use AI chat tools',
  'I have built a few things with AI',
  'I build with AI regularly',
];

type Status = 'registered' | 'waitlisted' | 'already';

export function RegisterForm({ eventSlug, eventTitle, capacity }: { eventSlug: string; eventTitle: string; capacity: number }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error' | 'full' | 'closed' | Status>('idle');
  const [honeypot, setHoneypot] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', experience: EXPERIENCE[0], goal: '', access: '',
    conduct: false, photo: false, sponsor: false,
  });

  // Registration writes to the database only once the events migration is applied
  // and NEXT_PUBLIC_EVENTS_REGISTRATION=1 is set. Until then, register by email.
  if (process.env.NEXT_PUBLIC_EVENTS_REGISTRATION !== '1') {
    const subject = `Register: ${eventTitle}`;
    const body = 'Name:\nEmail:\nExperience with AI (new / use chat tools / built a few things / build regularly):\nWhat I want to build:\nAnything we should know to make the day work for you:\n\nI have read and agree to the code of conduct: yes';
    return (
      <div className="space-y-3">
        <p className="text-sm leading-6 text-muted">
          Reserve a seat by email while online registration is being finished. We reply to confirm your seat or waitlist spot.
        </p>
        <a className="btn-primary w-full" href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}>
          Reserve my seat by email
        </a>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      const res = await fetch('/api/event-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: eventSlug, ...form, website: honeypot }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; status?: Status; error?: string };
      if (res.ok && data.ok && data.status) return setState(data.status);
      setState(data.error === 'closed' ? 'closed' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'registered')
    return <Notice tone="good" title="You're in." body="We'll email the venue and everything you need about a week before. Watch for it, and check spam." />;
  if (state === 'waitlisted')
    return <Notice tone="good" title="You're on the waitlist." body={`All ${capacity} seats are taken. If one opens we'll email you right away.`} />;
  if (state === 'already')
    return <Notice tone="good" title="You're already registered." body="That email already has a seat or a waitlist spot. Nothing more to do." />;
  if (state === 'closed')
    return <Notice tone="warn" title="Registration is closed." body="This event has started or the registration window has ended. Check the events page for the next one." />;

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="ev-name">Your name</label>
        <input id="ev-name" required maxLength={120} className="input" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="ev-email">Email</label>
        <input id="ev-email" type="email" required maxLength={200} className="input" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="ev-exp">Experience with AI</label>
        <select id="ev-exp" className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })}>
          {EXPERIENCE.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="ev-goal">What do you want to build? (optional)</label>
        <textarea id="ev-goal" rows={3} maxLength={1000} className="input" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" htmlFor="ev-access">Accessibility or dietary needs (optional)</label>
        <textarea id="ev-access" rows={2} maxLength={1000} className="input" value={form.access} onChange={(e) => setForm({ ...form, access: e.target.value })} />
      </div>

      <fieldset className="grid gap-3 text-sm leading-6 text-ink">
        <legend className="sr-only">Agreements</legend>
        <label className="flex items-start gap-2">
          <input type="checkbox" required className="mt-1.5 h-4 w-4 accent-signal" checked={form.conduct} onChange={(e) => setForm({ ...form, conduct: e.target.checked })} />
          <span>I am 18 or older and agree to the <a className="font-semibold text-signal underline" href="/events/code-of-conduct" target="_blank" rel="noreferrer">code of conduct</a>. (Required)</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1.5 h-4 w-4 accent-signal" checked={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.checked })} />
          <span>You may photograph and film me at the event and use it to promote LetsVibeAI. (Optional. If unchecked, you get a no-photo badge sticker.)</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1.5 h-4 w-4 accent-signal" checked={form.sponsor} onChange={(e) => setForm({ ...form, sponsor: e.target.checked })} />
          <span>Event sponsors may contact me about jobs, tools and opportunities. (Optional. We share your details with no one otherwise.)</span>
        </label>
      </fieldset>

      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />

      {state === 'error' && (
        <p role="alert" className="text-sm font-semibold text-red-600">
          Something went wrong. Please try again, or email {site.email} and we will register you by hand.
        </p>
      )}
      <button type="submit" disabled={state === 'busy'} className="btn-primary w-full disabled:opacity-50">
        {state === 'busy' ? 'Reserving…' : 'Reserve my free seat'}
      </button>
      <p className="text-xs leading-5 text-muted">Free. {capacity} seats. If we are full, you join the waitlist.</p>
    </form>
  );
}

function Notice({ tone, title, body }: { tone: 'good' | 'warn'; title: string; body: string }) {
  return (
    <div role="status" className={`rounded-xl border p-5 ${tone === 'good' ? 'border-growth/40 bg-growth/5' : 'border-line bg-mist'}`}>
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}
