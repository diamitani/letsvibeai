'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { track } from '@/lib/analytics';
import { billingOn, studioPlan } from '@/lib/site';
import { billing } from '@/lib/studio-client';

/** Starts the monthly plan, or opens the page to manage it. */
export function PlanButton({ manage = false, className = 'btn-primary' }: { manage?: boolean; className?: string }) {
  const { user, openAuth } = useAuth();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  if (!billingOn) return manage ? null : <Link href="/contact?topic=Studio%20Plan" className={className}>Ask about Studio</Link>;

  const go = async () => {
    if (!user) return openAuth('signup', 'studio_plan');
    setBusy(true); setProblem('');
    if (!manage) track('cta_click', { cta: 'studio_subscribe' });
    try {
      const { url } = await billing(manage ? 'manage' : 'subscribe');
      if (!url) throw new Error('Checkout could not open. Please try again.');
      window.location.assign(url);
    } catch (e) { setProblem((e as Error).message); setBusy(false); }
  };
  return (
    <div>
      <button type="button" className={className} disabled={busy} onClick={() => void go()}>{busy ? 'Opening…' : manage ? 'Manage or cancel plan' : `Get Studio, $${studioPlan.price} a month`}</button>
      {!manage && <p className="mt-2 text-xs text-muted">Renews every month until you cancel.</p>}
      {problem && <p role="alert" className="mt-2 text-sm text-amber-900">{problem}</p>}
    </div>
  );
}
