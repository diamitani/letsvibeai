'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { FRAME_SANDBOX, LIVE_DOCUMENT, appParts, drawable, liveReply, sandboxDocument } from '@/lib/studio';
import type { Step } from '@/lib/real-app';
import type { Live } from '@/lib/studio-client';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The left side while the AI works: the request, its plan, then each part as it is written. */
export function BuildChat({ prompt, live, full = false }: { prompt: string; live: Live; full?: boolean }) {
  const [seconds, setSeconds] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const { plan, code, finished } = useMemo(() => liveReply(live.text), [live.text]);
  const parts = useMemo(() => appParts(code), [code]);
  const thinking = !live.text && live.thinking;
  const lastStep = live.steps[live.steps.length - 1];
  const writing = code !== '';
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [plan.length, parts.length, live.steps, thinking, writing]);

  const stage = live.waiting ? 'The AI is busy, trying again'
    : finished ? 'Saving your app'
    : code ? 'Writing the code'
    : live.text ? 'Planning'
    : thinking ? 'Thinking'
    : lastStep ? (lastStep.kind === 'did' ? DOING[lastStep.verb] || 'Working on your app' : 'Working on your app') : 'Reading your request';
  return (
    <div>
      <p className="ml-6 whitespace-pre-wrap break-words rounded-2xl bg-white p-3 text-sm shadow-card">{prompt}</p>
      <div className="mt-4 flex items-center gap-2 text-sm">
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-signal motion-reduce:animate-none" aria-hidden />
        <p role="status" className="font-semibold">{stage}</p>
        <p aria-hidden className="ml-auto tabular-nums text-muted">{clock(seconds)}</p>
      </div>
      <Steps steps={live.steps} />
      {thinking && <p aria-hidden className="mt-2 line-clamp-6 whitespace-pre-wrap break-words text-sm leading-6 text-muted">{live.thinking.length > 320 ? `…${live.thinking.slice(-320).replace(/^\S*\s/, '')}` : live.thinking}</p>}
      {!live.text && !thinking && !live.steps.length && seconds > 3 && <p className="mt-2 text-sm text-muted">{full ? 'A full app takes a few minutes. You can leave this page open and come back.' : 'Most apps take about a minute.'}</p>}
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

const DOING: Record<string, string> = { Wrote: 'Writing the code', Changed: 'Changing the code', Read: 'Reading the code', 'Looked up': 'Looking something up', Ran: 'Checking that it works' };

/** What v0 has said and done so far on a full app. */
function Steps({ steps }: { steps: Step[] }) {
  if (!steps.length) return null;
  return (
    <ul className="mt-3 space-y-2.5 text-sm leading-6">
      {steps.map((s, i) => s.kind === 'say'
        ? <li key={i} className="whitespace-pre-wrap break-words">{s.text.replace(/\*\*|`/g, '')}</li>
        : (
          <li key={i} className="flex items-start gap-2">
            <Check className="mt-1 h-4 w-4 shrink-0 text-signal" aria-hidden />
            <span className="min-w-0 break-words"><span className="text-muted">{s.verb}</span> {s.items.slice(0, 6).join(', ')}{s.items.length > 6 ? ` and ${s.items.length - 6} more` : ''}</span>
          </li>
        ))}
    </ul>
  );
}

/** The right side while a full app is built for the first time: its files as they appear. */
export function LiveFiles({ live }: { live: Live }) {
  const files = [...new Set(live.steps.flatMap((s) => (s.kind === 'did' && (s.verb === 'Wrote' || s.verb === 'Changed') ? s.items : [])))];
  return (
    <div className="grid h-full place-items-center overflow-y-auto bg-mist p-6">
      <div className="w-full max-w-sm">
        <p className="font-semibold">{files.length ? `${files.length} ${files.length === 1 ? 'file' : 'files'} written so far` : 'Setting up a place to run your app'}</p>
        <p className="mt-1 text-sm text-muted">Your app opens here, running for real, as soon as it is ready.</p>
        {files.length > 0 && <ul className="mt-4 space-y-1.5 border-t border-line pt-4 font-mono text-xs">{files.slice(-14).map((f) => <li key={f} className="truncate">{f}</li>)}</ul>}
      </div>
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
