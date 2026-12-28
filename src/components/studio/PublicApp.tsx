'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cleanEntry, type EntryResult } from '@/lib/studio';
import { AppFrame } from './AppFrame';

/**
 * A published app, as visitors see it. If the app wants to send something to its maker,
 * this page, not the app, shows the visitor exactly what it is and asks first.
 */
export function PublicApp({ slug, title, html, maker, collects }: { slug: string; title: string; html: string; maker: string; collects: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<((r: EntryResult) => void) | null>(null);
  const [data, setData] = useState<Record<string, string> | null>(null);
  const [busy, setBusy] = useState(false);

  const finish = useCallback((r: EntryResult) => {
    answer.current?.(r);
    answer.current = null;
    setData(null); setBusy(false);
  }, []);
  const onEntry = useCallback((raw: unknown) => new Promise<EntryResult>((resolve) => {
    if (!collects) return resolve({ ok: false, message: 'This app is not taking entries right now.' });
    if (answer.current) return resolve({ ok: false, message: 'Finish sending the last one first.' });
    const entry = cleanEntry(raw);
    if (!entry.ok) return resolve(entry);
    answer.current = resolve;
    setData(entry.data);
  }), [collects]);
  useEffect(() => { if (data) dialog.current?.showModal(); }, [data]);

  const send = async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/studio/entry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, data }) });
      const j = await r.json() as EntryResult;
      finish({ ok: j.ok === true, message: String(j.message) });
    } catch { finish({ ok: false, message: 'That did not send. Check your connection and try again.' }); }
  };

  return (
    <>
      <AppFrame html={html} storageKey={`p_${slug}`} title={title} onEntry={onEntry} className="block h-[calc(100dvh-8.5rem)] w-full bg-white" />
      {data && (
        <dialog ref={dialog} aria-labelledby="entry-title" onCancel={(e) => { if (busy) e.preventDefault(); }} onClose={() => { if (!busy) finish({ ok: false, message: 'Not sent.' }); }} className="w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line p-6 text-ink shadow-lift backdrop:bg-navy/50">
          <h2 id="entry-title" className="text-xl font-bold tracking-tight">Send this to {maker}?</h2>
          <p className="mt-1 text-sm text-muted">The person who made this app will be able to read it. LetsVibeAI does not check who they are.</p>
          <dl className="mt-4 max-h-64 space-y-3 overflow-y-auto rounded-xl bg-mist p-4 text-sm">
            {Object.entries(data).map(([k, v]) => <div key={k}><dt className="break-words font-semibold">{k}</dt><dd className="whitespace-pre-wrap break-words text-muted">{v || 'Left empty'}</dd></div>)}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={busy} onClick={() => void send()}>{busy ? 'Sending…' : 'Send'}</button>
            <button type="button" className="btn-ghost" disabled={busy} onClick={() => dialog.current?.close()}>Do not send</button>
          </div>
        </dialog>
      )}
    </>
  );
}
