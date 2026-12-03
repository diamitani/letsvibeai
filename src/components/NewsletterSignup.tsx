'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export function NewsletterSignup({ source = 'site', dark = false }: { source?: string; dark?: boolean }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setState('error');
      return;
    }
    setState('busy');
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: email.trim().toLowerCase(), source });
    // 23505 = already subscribed, which is fine for the reader
    if (error && error.code !== '23505') {
      setState('error');
      return;
    }
    setState('done');
  }

  const text = dark ? 'text-white' : 'text-ink';
  if (state === 'done') {
    return <p className={`text-sm font-semibold ${text}`}>You are in. The Daily Vibe lands in your inbox. Free, always.</p>;
  }
  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <p className={`mb-2 text-sm font-semibold ${text}`}>Get the Daily Vibe, free in your inbox</p>
      <div className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          aria-label="Email address"
          className="min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black"
        />
        <button type="submit" disabled={state === 'busy'} className="btn-primary !px-5 !py-2 text-sm">
          {state === 'busy' ? 'Joining...' : 'Subscribe'}
        </button>
      </div>
      {state === 'error' && (
        <p className="mt-2 text-xs text-red-500">Something went wrong. Try again in a minute.</p>
      )}
    </form>
  );
}
