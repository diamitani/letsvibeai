'use client';

import { useState } from 'react';


const TEAM_SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'];
const INTERESTS = [
  'AI adoption fundamentals for the whole team',
  'Agentic coding tools (Claude Code, Codex, Antigravity)',
  'Custom training built around our stack',
  'Not sure yet - help us scope it',
];

export function EnterpriseForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [honeypot, setHoneypot] = useState('');
  const [form, setForm] = useState({ name: '', email: '', company: '', size: TEAM_SIZES[0], interest: INTERESTS[0], message: '' });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    try {
      const res = await fetch('/api/enterprise-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, website: honeypot }),
      });
      if (!res.ok) {
        setState('error');
        return;
      }
      setState('done');
    } catch {
      setState('error');
    }
  }

  const field =
    'w-full rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-growth focus:outline-none';
  const label = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-ink/60';

  if (process.env.NEXT_PUBLIC_ENTERPRISE_INTAKE !== '1') {
    return (
      <div className="rounded-xl border border-ink/10 bg-mist p-6">
        <p className="font-semibold text-ink">Requests open shortly.</p>
        <p className="mt-1 text-sm text-ink/70">
          The training request form is being finished. In the meantime, reach us through the contact page and mention team training.
        </p>
      </div>
    );
  }

  if (state === 'done') {
    return (
      <div className="rounded-xl border border-growth/40 bg-growth/5 p-6">
        <p className="font-semibold text-ink">Request received.</p>
        <p className="mt-1 text-sm text-ink/70">
          We read every request personally and reply within two business days with a proposed scope and next step.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="ent-name">Your name</label>
          <input id="ent-name" required className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className={label} htmlFor="ent-email">Work email</label>
          <input id="ent-email" type="email" required className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="ent-company">Company</label>
          <input id="ent-company" required className={field} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        </div>
        <div>
          <label className={label} htmlFor="ent-size">Team size</label>
          <select id="ent-size" className={field} value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>
            {TEAM_SIZES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="ent-interest">What kind of training?</label>
        <select id="ent-interest" className={field} value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })}>
          {INTERESTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="ent-message">What are you trying to change? (optional)</label>
        <textarea
          id="ent-message"
          rows={4}
          className={field}
          placeholder="Example: our engineers are curious about AI agents but nothing has stuck. We want one workflow the whole team actually uses."
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
      </div>
      {state === 'error' && (
        <p className="text-sm font-semibold text-red-600">Something went wrong sending that. Please try again, or email us from the contact page.</p>
      )}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        name="website"
      />
      <button
        type="submit"
        disabled={state === 'busy'}
        className="rounded-lg bg-growth px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {state === 'busy' ? 'Sending...' : 'Request team training'}
      </button>
    </form>
  );
}
