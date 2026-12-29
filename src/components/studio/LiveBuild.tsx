'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { FRAME_SANDBOX, LIVE_DOCUMENT, appParts, drawable, liveReply, sandboxDocument } from '@/lib/studio';
import type { Live } from '@/lib/studio-client';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The left side while the AI works: the request, its plan, then each part as it is written. */
export function BuildChat({ prompt, live }: { prompt: string; live: Live }) {
  const [seconds, setSeconds] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const { plan, code, finished } = useMemo(() => liveReply(live.text), [live.text]);
  const parts = useMemo(() => appParts(code), [code]);
  const thinking = !live.text && live.thinking;
  const writing = code !== '';
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [plan.length, parts.length, thinking, writing]);

  const stage = live.waiting ? 'The AI is busy, trying again'
    : finished ? 'Saving your app'
    : code ? 'Writing the code'
    : live.text ? 'Planning'
    : thinking ? 'Thinking' : 'Reading your request';
  return (
    <div>
      <p className="ml-6 whitespace-pre-wrap break-words rounded-2xl bg-white p-3 text-sm shadow-card">{prompt}</p>
      <div className="mt-4 flex items-center gap-2 text-sm">
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-signal motion-reduce:animate-none" aria-hidden />
        <p role="status" className="font-semibold">{stage}</p>
        <p aria-hidden className="ml-auto tabular-nums text-muted">{clock(seconds)}</p>
      </div>
      {thinking && <p aria-hidden className="mt-2 line-clamp-6 whitespace-pre-wrap break-words text-sm leading-6 text-muted">{live.thinking.length > 320 ? `…${live.thinking.slice(-320).replace(/^\S*\s/, '')}` : live.thinking}</p>}
      {!live.text && !thinking && seconds > 3 && <p className="mt-2 text-sm text-muted">Most apps take about a minute.</p>}
      {plan.length > 0 && <Plan lines={plan} />}
      {code && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="flex justify-between gap-3 text-sm"><span className="font-semibold">Parts of your app</span><span className="tabular-nums text-muted">{code.split('\n').length} lines of code</span></p>
          <ul className="mt-2 space-y-1.5">
            {parts.map((p) => {
              const [kind, name] = p.split(': ');
              return <li key={p} className="flex items-start gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden /><span className="min-w-0 break-words"><span className="text-muted">{kind}</span> {name}</span></li>;
            })}
          </ul>
        </div>
      )}
      <div ref={end} aria-hidden />
    </div>
  );
}

export function Plan({ lines }: { lines: string[] }) {
  return <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 marker:text-muted">{lines.map((l, i) => <li key={i} className="break-words">{l}</li>)}</ul>;
}

/** The code as it is typed. */
export function LiveCode({ live }: { live: Live }) {
  const box = useRef<HTMLPreElement>(null);
  const { code } = useMemo(() => liveReply(live.text), [live.text]);
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [code]);
  return <pre ref={box} aria-label="Code being written" tabIndex={0} className="h-full overflow-auto whitespace-pre-wrap break-words bg-navy p-5 font-mono text-xs leading-5 text-white/80">{code || 'The code appears here once the plan is ready.'}</pre>;
}

/** The app drawing itself while the AI writes it. Buttons start working when the finished version replaces this one. */
export function LivePreview({ live }: { live: Live }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const port = useRef<MessagePort | null>(null);
  const drawn = useRef('');
  const [ready, setReady] = useState(false);
  const { code, whole } = useMemo(() => liveReply(live.text), [live.text]);
  const html = whole ? drawable(code) : '';
  const [round, setRound] = useState(0);

  useEffect(() => {
    // A second attempt starts a new app, so it needs a clean page.
    if (!html.startsWith(drawn.current)) { drawn.current = ''; port.current = null; setReady(false); setRound((r) => r + 1); return; }
    if (!ready || !port.current || html.length === drawn.current.length) return;
    port.current.postMessage(drawn.current ? html.slice(drawn.current.length) : sandboxDocument(html));
    drawn.current = html;
  }, [html, ready]);

  const connect = () => {
    if (port.current || !frame.current?.contentWindow) return;
    const channel = new MessageChannel();
    // The frame has no address of its own, so this cannot name one. It carries only the app being drawn.
    frame.current.contentWindow.postMessage('draw', '*', [channel.port2]);
    port.current = channel.port1;
    setReady(true);
  };
  return (
    <div className="relative h-full bg-white">
      <iframe key={round} ref={frame} title="Your app, being built" srcDoc={LIVE_DOCUMENT} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" tabIndex={-1} onLoad={connect} className="pointer-events-none h-full w-full bg-white" />
      {!html && <p className="absolute inset-0 grid place-items-center bg-mist p-6 text-center text-muted">Your app appears here as the AI writes it.</p>}
    </div>
  );
}
