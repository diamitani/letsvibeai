'use client';

import { useEffect, useRef, useState } from 'react';
import { FRAME_SANDBOX, cleanStorage, sandboxDocument } from '@/lib/studio';

/**
 * Runs a learner's app in a locked frame. The app has no access to this site.
 * Its only way out is two small messages: "save my data" and "I hit an error".
 */
export function AppFrame({ html, storageKey, title, onError, className }: { html: string; storageKey: string; title: string; onError?: (message: string) => void; className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const report = useRef(onError);
  report.current = onError;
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
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [key]);

  return <iframe ref={frame} title={title} srcDoc={doc} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" className={className} />;
}
