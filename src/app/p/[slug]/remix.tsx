'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { track } from '@/lib/analytics';
import { studioOn } from '@/lib/site';
import { rpc } from '@/lib/studio-client';

/** Copies a published app into the visitor's own Studio. Costs no build. */
export function RemixButton({ title, html }: { title: string; html: string }) {
  const { user, openAuth } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  if (!studioOn) return null;
  const remix = async () => {
    if (!user) return openAuth('signup', 'remix');
    setBusy(true);
    try {
      const p = await rpc<{ id: string }>('lv_studio_save', { p_project: null, p_title: `${title} remix`.slice(0, 80), p_prompt: `Remixed from "${title}"`, p_summary: 'This is your own copy. Change anything you like.', p_html: html });
      track('studio_remix');
      router.push(`/studio/${p.id}`);
    } catch (e) { setNote((e as Error).message); setBusy(false); }
  };
  return (
    <>
      <button type="button" className="btn-primary !px-4 !py-2.5" disabled={busy} onClick={() => void remix()}>{busy ? 'Copying…' : 'Remix this app'}</button>
      {note && <p role="alert" className="basis-full text-sm text-amber-900">{note}</p>}
    </>
  );
}
