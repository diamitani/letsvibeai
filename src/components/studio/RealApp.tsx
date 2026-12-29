'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { realFiles, realPreview, realZip, type Project } from '@/lib/studio-client';

/** Runs a full app. The frame is on another site, so the app cannot reach this page or the member's account. */
export function RealFrame({ id, title }: { id: string; title: string }) {
  const [url, setUrl] = useState('');
  const [problem, setProblem] = useState('');
  const [round, setRound] = useState(0);
  const open = useCallback(() => {
    setProblem(''); setUrl('');
    realPreview(id).then((u) => { setUrl(u); setRound((r) => r + 1); }, (e: Error) => setProblem(e.message));
  }, [id]);
  useEffect(open, [open]);
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex justify-end border-b border-line px-2">
        <button type="button" onClick={open} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted hover:text-ink"><RotateCcw className="h-4 w-4" aria-hidden /> Reload app</button>
      </div>
      {url
        ? <iframe key={round} src={url} title={title} sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-downloads" className="min-h-0 w-full flex-1 bg-white" />
        : <p role={problem ? 'alert' : 'status'} className="grid flex-1 place-items-center p-6 text-center text-muted">{problem || 'Opening your app…'}</p>}
    </div>
  );
}

/** The project's files, to read. Changes are made by asking. */
export function RealCode({ id }: { id: string }) {
  const [files, setFiles] = useState<{ path: string; content: string }[] | null>(null);
  const [path, setPath] = useState('');
  const [problem, setProblem] = useState('');
  useEffect(() => {
    realFiles(id).then((all) => {
      const sorted = [...all].sort((a, b) => a.path.localeCompare(b.path));
      setFiles(sorted);
      setPath((sorted.find((f) => /(^|\/)app\/page\.tsx$/.test(f.path)) || sorted[0])?.path || '');
    }, (e: Error) => setProblem(e.message));
  }, [id]);
  if (!files) return <p role={problem ? 'alert' : 'status'} className="grid h-full place-items-center p-6 text-center text-muted">{problem || 'Getting your files…'}</p>;
  const file = files.find((f) => f.path === path);
  return (
    <div className="flex h-full flex-col bg-navy text-white/90">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/15 p-3">
        <label htmlFor="file" className="text-sm font-semibold">File</label>
        <select id="file" value={path} onChange={(e) => setPath(e.target.value)} className="min-h-10 min-w-0 flex-1 rounded-lg border border-white/25 bg-navy px-3 font-mono text-xs">
          {files.map((f) => <option key={f.path}>{f.path}</option>)}
        </select>
      </div>
      <pre tabIndex={0} aria-label={path} className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-6">{file?.content}</pre>
      <p className="border-t border-white/15 p-3 text-xs text-white/70">To change something, ask for it in the chat. Name the file if you know which one.</p>
    </div>
  );
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="real-title" className="w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line p-6 text-ink shadow-lift backdrop:bg-navy/50">
      <h2 id="real-title" className="text-xl font-bold tracking-tight">{title}</h2>
      {children}
      <button type="button" className="btn-ghost mt-4" onClick={() => ref.current?.close()}>Close</button>
    </dialog>
  );
}

export function RealDownload({ project, onClose }: { project: Project; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const download = async () => {
    setBusy(true); setNote('');
    try {
      const url = URL.createObjectURL(await realZip(project.id));
      const a = document.createElement('a');
      a.href = url; a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-app'}.zip`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote('Downloaded.');
    } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  };
  return (
    <Dialog title="Download your app" onClose={onClose}>
      <p className="mt-1 text-sm text-muted">You get every file of the project in one ZIP. It is a standard React project, so any developer or AI coding tool can carry on from it.</p>
      <button type="button" className="btn-primary mt-4" disabled={busy} onClick={() => void download()}>{busy ? 'Preparing…' : 'Download the ZIP'}</button>
      <p role="status" className="mt-3 min-h-5 text-sm text-muted">{note}</p>
    </Dialog>
  );
}

export function RealPublish({ onClose, onDownload }: { onClose: () => void; onDownload: () => void }) {
  return (
    <Dialog title="Publishing full apps is not ready yet" onClose={onClose}>
      <p className="mt-2 text-sm text-muted">Only you can open this app for now. To put it online today, download it and host it with a service such as Vercel. One-page apps can be published here.</p>
      <button type="button" className="btn-primary mt-4" onClick={onDownload}>Download the app</button>
    </Dialog>
  );
}
