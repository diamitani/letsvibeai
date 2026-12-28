'use client';

import { useEffect, useRef, useState } from 'react';
import { FRAME_SANDBOX, cleanStorage, sandboxDocument, type EntryResult } from '@/lib/studio';

/**
 * Runs a learner's app in a locked frame. The app has no access to this site.
 * Its only way out is three small messages: "save my data", "I hit an error" and
 * "may I send this to my maker?". Without onEntry, as in the Studio preview, nothing is sent.
 */
export function AppFrame({ html, storageKey, title, onError, onEntry, className }: { html: string; storageKey: string; title: string; onError?: (message: string) => void; onEntry?: (data: unknown) => Promise<EntryResult>; className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const report = useRef(onError);
  report.current = onError;
  const entry = useRef(onEntry);
  entry.current = onEntry;
  const key = `lv_app_${storageKey}`;
  const [doc, setDoc] = useState('');

  useEffect(() => {
    let saved = {};
    try { saved = cleanStorage(JSON.parse(localStorage.getItem(key) || '{}')) || {}; } catch {}
    setDoc(sandboxDocument(html, saved));
  }, [html, key]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!frame.current || e.source !== frame.current.contentWindow || !e.data) return;
      if (e.data.type === 'lv-storage') {
        const data = cleanStorage(e.data.data);
        if (data) try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
      } else if (e.data.type === 'lv-error') {
        report.current?.(String(e.data.message).slice(0, 500));
      } else if (e.data.type === 'lv-entry' && typeof e.data.id === 'number') {
        const { id, data } = e.data as { id: number; data: unknown };
        const app = e.source as Window;
        // The frame has no address of its own, so the reply cannot name one. It holds nothing private.
        void (entry.current ? entry.current(data) : Promise.resolve({ ok: true, message: 'This is a preview, so nothing was sent. It works once your app is published.' }))
          .then((r) => app.postMessage({ type: 'lv-entry-result', id, ok: r.ok, message: r.message }, '*'));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [key]);

  return <iframe ref={frame} title={title} srcDoc={doc} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" className={className} />;
}
