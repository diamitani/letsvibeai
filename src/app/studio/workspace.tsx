'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, Code2, Eye, Globe, Monitor, RotateCcw, Share, Smartphone } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { track } from '@/lib/analytics';
import { studioOn } from '@/lib/site';
import { MAX_HTML, fileName, githubNewRepo, handoffPrompt, nextSteps } from '@/lib/studio';
import { readPointer } from '@/lib/real-app';
import { NOTHING_YET, build, buildNotes, loadProject, realRestore, rpc, tokenText, type Access, type Live, type Project, type Version } from '@/lib/studio-client';
import { AppFrame } from '@/components/studio/AppFrame';
import { RealCode, RealDownload, RealFrame, RealPublish } from '@/components/studio/RealApp';
import { BuildChat, LiveCode, Plan } from '@/components/studio/LiveBuild';
import { OtherBuilders } from '@/components/studio/OtherBuilders';
import { PlanButton } from '@/components/studio/PlanButton';
import { PromptBox } from '@/components/studio/PromptBox';

function PublishDialog({ project, sends, onClose, onChange }: { project: Project; sends: boolean; onClose: () => void; onChange: () => Promise<void> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => { ref.current?.showModal(); }, []);
  const live = Boolean(project.published_at && project.slug && !project.removed_at);
  const link = project.slug ? `${typeof window === 'undefined' ? '' : window.location.origin}/p/${project.slug}` : '';

  const act = async (work: () => Promise<string>) => {
    setBusy(true); setNote('');
    try { const done = await work(); await onChange(); setNote(done); } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  };
  const publish = () => act(async () => {
    await rpc('lv_studio_rename', { p_project: project.id, p_title: title, p_description: description });
    await rpc('lv_studio_publish', { p_project: project.id, p_live: true });
    track('studio_publish');
    return 'Your app is live.';
  });
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="publish-title" className="w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line p-6 text-ink shadow-lift backdrop:bg-navy/50">
      <h2 id="publish-title" className="text-xl font-bold tracking-tight">{live ? 'Your app is published' : 'Publish your app'}</h2>
      <p className="mt-1 text-sm text-muted">Anyone with the link can use it and copy it to make their own. Check that it holds no private details.</p>
      {live && (
        <div className="mt-4 flex gap-2">
          <a href={link} target="_blank" rel="noreferrer" className="input min-w-0 truncate !py-2.5 text-[#1D4ED8]">{link}</a>
          <button type="button" className="btn-ghost shrink-0 !py-2.5" onClick={() => void navigator.clipboard.writeText(link).then(() => setNote('Link copied.'), () => setNote('Copy the link by hand.'))}>Copy</button>
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); void publish(); }}>
        <label className="mt-4 block text-sm font-semibold">Name<input className="input mt-1" required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label className="mt-3 block text-sm font-semibold">What it does, in a sentence<textarea className="input mt-1" rows={2} maxLength={280} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <div className="mt-4 rounded-xl border border-line p-4 text-sm">
          {sends || project.collects ? (
            <>
              <label className="flex items-start gap-3"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={project.collects} disabled={busy} onChange={(e) => { const on = e.target.checked; void act(async () => { await rpc('lv_studio_collect', { p_project: project.id, p_on: on }); return on ? 'Entries are on.' : 'Entries are off.'; }); }} /><span><strong className="block">Send me what visitors submit</strong><span className="text-muted">Visitors see exactly what is sent and agree first. Up to 500 entries.</span></span></label>
              <Link href={`/studio/${project.id}/entries`} className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#1D4ED8] hover:underline">See entries</Link>
            </>
          ) : <p className="text-muted">What visitors type stays in their own browser. To receive sign-ups or feedback, ask Studio: &ldquo;Send what people enter to me.&rdquo;</p>}
        </div>
        {live && project.published_version !== project.version && <p className="mt-3 text-sm text-amber-900">The live copy is version {project.published_version}. Your latest is version {project.version}.</p>}
        <p className="mt-3 text-sm text-muted">By publishing, you agree to the <Link href="/studio/rules" target="_blank" className="font-semibold text-[#1D4ED8] underline">publishing rules</Link>.</p>
        <p role="status" className="mt-3 min-h-5 text-sm text-muted">{note}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-primary" disabled={busy || !title.trim()}>{live ? 'Update live app' : 'Publish'}</button>
          {live && <button type="button" className="btn-ghost" disabled={busy} onClick={() => void act(async () => { await rpc('lv_studio_publish', { p_project: project.id, p_live: false }); return 'Your app is offline.'; })}>Take offline</button>}
          <button type="button" className="btn-ghost" onClick={() => ref.current?.close()}>Close</button>
        </div>
      </form>
    </dialog>
  );
}

function ExportDialog({ project, versions, html, onClose }: { project: Project; versions: Version[]; html: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState('');
  useEffect(() => { ref.current?.showModal(); }, []);
  const download = (name: string, done: string) => {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote(done);
  };
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="export-title" className="w-[min(36rem,calc(100vw-2rem))] rounded-2xl border border-line p-6 text-ink shadow-lift backdrop:bg-navy/50">
      <h2 id="export-title" className="text-xl font-bold tracking-tight">Take your app further</h2>
      <p className="mt-1 text-sm text-muted">The code is yours. Keep the file, or carry on in a builder that can add sign-in, a database or payments.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost !py-2.5" onClick={() => download(fileName(project.title), 'Downloaded. Open the file in any browser.')}>Download the file</button>
        <button type="button" className="btn-ghost !py-2.5" onClick={() => void navigator.clipboard.writeText(html).then(() => setNote('Code copied. Paste it into the other builder.'), () => setNote('Copying was blocked. Use Download instead.'))}>Copy the code</button>
      </div>
      <h3 className="mt-6 text-sm font-semibold">Continue in another builder</h3>
      <p className="mb-3 mt-1 text-sm text-muted">Opens with a description of your app already typed in. For the closest match, copy the code first and paste it there too. Those tools have their own accounts and prices.</p>
      <OtherBuilders text={handoffPrompt(project, versions.map((v) => v.prompt))} />
      <details className="group mt-5 rounded-xl border border-line px-4">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-2 text-sm font-semibold">Put it on GitHub, with its own free web address <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary>
        <p className="text-sm text-muted">GitHub is where developers keep their code, and employers often look there. You need a free GitHub account.</p>
        <ol className="mt-3 list-decimal space-y-3 pb-4 pl-5 text-sm leading-6 marker:font-semibold">
          <li>
            Save your app under the name GitHub looks for.
            <button type="button" className="btn-ghost mt-1 !flex w-fit !py-2" onClick={() => download('index.html', 'Saved as index.html.')}>Download index.html</button>
          </li>
          <li>
            Make a repository, which is a folder for one project. The name is filled in. Keep it public, turn on <strong>Add README</strong>, then select <strong>Create repository</strong>.
            <a href={githubNewRepo(project)} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-1 !flex w-fit !py-2">Open GitHub</a>
          </li>
          <li>In the repository, select <strong>Add file</strong>, then <strong>Upload files</strong>. Drop in index.html and select <strong>Commit changes</strong>, which means save.</li>
          <li>Open <strong>Settings</strong>, then <strong>Pages</strong>. Under Branch choose <strong>main</strong> and select <strong>Save</strong>. Your address appears there, usually within ten minutes.</li>
        </ol>
      </details>
      <p role="status" className="mt-3 min-h-5 text-sm text-muted">{note}</p>
      <button type="button" className="btn-ghost mt-2" onClick={() => ref.current?.close()}>Close</button>
    </dialog>
  );
}

function CodeEditor({ html, onSave }: { html: string; onSave: (html: string) => Promise<void> }) {
  const [draft, setDraft] = useState(html);
  const [saving, setSaving] = useState(false);
  useEffect(() => setDraft(html), [html]);
  return (
    <div className="flex h-full flex-col bg-navy">
      <label htmlFor="code-editor" className="sr-only">App code</label>
      <textarea id="code-editor" spellCheck={false} value={draft} maxLength={MAX_HTML} onChange={(e) => setDraft(e.target.value)} className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-6 text-white/90 outline-none" />
      <div className="flex flex-wrap items-center gap-3 border-t border-white/15 p-3">
        <button className="btn-primary !py-2.5 disabled:opacity-40" disabled={saving || draft === html || !draft.trim()} onClick={async () => { setSaving(true); await onSave(draft); setSaving(false); }}>Save changes</button>
        <p className="text-xs text-white/70">Try changing a word or a color. Saving makes a new version and does not use a build.</p>
      </div>
    </div>
  );
}

/** What the AI planned for a version made in this visit. */
function HowItWasBuilt({ note }: { note?: { plan: string[]; seconds: number } }) {
  if (!note?.plan.length) return null;
  return (
    <details className="mb-1 text-muted">
      <summary className="inline-flex min-h-8 cursor-pointer items-center font-semibold hover:text-ink">Built in {note.seconds} {note.seconds === 1 ? 'second' : 'seconds'}. See the plan</summary>
      <Plan lines={note.plan} />
    </details>
  );
}

function Workspace({ id }: { id: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const [showing, setShowing] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [ask, setAsk] = useState(false);
  const [answers, setAnswers] = useState<{ q: string; a: string }[]>([]);
  const [busy, setBusy] = useState<'build' | 'ask' | null>(null);
  const [live, setLive] = useState<Live>(NOTHING_YET);
  const [asked, setAsked] = useState('');
  const [problem, setProblem] = useState('');
  const [appError, setAppError] = useState('');
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  const [phone, setPhone] = useState(false);
  const [pane, setPane] = useState<'chat' | 'app'>('app');
  const [publishing, setPublishing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [tokens, setTokens] = useState<Access['tokens']>(null);
  const [upgrade, setUpgrade] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [failed, setFailed] = useState('');
  const chatEnd = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const loadAccess = useCallback(() => {
    rpc<Access>('lv_studio_my_access').then((a) => { setRemaining(a.remaining); setTokens(a.tokens); }, () => {});
  }, []);
  const load = useCallback(async () => {
    const { project: p, versions: v } = await loadProject(id);
    setProject(p); setVersions(v); setShowing(v[v.length - 1].n);
  }, [id]);
  useEffect(() => {
    load().catch((e: Error) => setFailed(e.message));
    loadAccess();
  }, [load, loadAccess]);
  const answer = busy === 'ask' ? live.text : '';
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'nearest' }); }, [versions.length, answers.length, busy, answer]);

  const latest = versions[versions.length - 1];
  const current = versions.find((v) => v.n === showing) || latest;
  // A full app has one running copy, always the latest. Older versions can be brought back but not run side by side.
  const full = Boolean(latest && readPointer(latest.html));
  const old = Boolean(current && latest && current.n !== latest.n);

  const send = async (text: string, extra: { error?: string } = {}) => {
    const asking = ask && !extra.error;
    setBusy(asking ? 'ask' : 'build'); setProblem(''); setUpgrade(false); setLive(NOTHING_YET); setAsked(text);
    if (!asking) setTab('preview');
    setPane('chat'); // on a phone, the plan and steps are what to watch
    track('studio_build', { kind: asking ? 'ask' : extra.error ? 'fix' : 'change' });
    const r = await build({ projectId: id, message: text, skills: picked, mode: asking ? 'ask' : 'build', ...extra }, setLive);
    setBusy(null);
    if (typeof r.remaining === 'number') setRemaining(r.remaining);
    loadAccess();
    if (r.type === 'error') { setProblem(r.message); setUpgrade(Boolean(r.upgrade)); setPane('chat'); return; }
    if (r.type === 'answer') { setAnswers((a) => [...a, { q: text, a: r.text }]); setMessage(''); return; }
    setAppError(''); setMessage(''); setPicked([]); setPane('app');
    setVersions((v) => [...v, r.version].slice(-30)); setShowing(r.version.n);
    setProject((p) => p && { ...p, version: r.version.n });
  };
  const save = async (html: string, prompt: string) => {
    try {
      await rpc('lv_studio_save', { p_project: id, p_title: '', p_prompt: prompt, p_summary: '', p_html: html });
      setAppError(''); setProblem('');
      await load();
    } catch (e) { setProblem((e as Error).message); setPane('chat'); }
  };
  const goBack = async (n: number) => {
    if (!full) return save(current.html, `Went back to version ${n}`);
    setProblem(''); setRestoring(true);
    try { await realRestore(id, n); await load(); } catch (e) { setProblem((e as Error).message); setPane('chat'); }
    setRestoring(false);
  };
  const onAppError = useCallback((m: string) => setAppError((was) => was || m), []);

  if (failed) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">{failed}</h1><Link href="/studio" className="btn-primary mt-6">Back to Studio</Link></main>;
  if (!project || !current) return <main className="wrap py-20 text-center text-muted">Opening your project…</main>;

  const toggle = (on: boolean) => `inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${on ? 'bg-navy/5 text-ink' : 'text-muted hover:text-ink'}`;
  const icon = 'grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-mist hover:text-ink';
  return (
    <main className="flex h-[calc(100dvh-4rem)] flex-col bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-2 py-2 sm:flex-nowrap sm:px-4">
        <Link href="/studio" aria-label="All apps" className={icon}><ArrowLeft className="h-4 w-4" aria-hidden /></Link>
        <h1 className="min-w-0 flex-1 truncate px-1 font-bold tracking-tight">{project.title}</h1>
        <div role="group" aria-label="View" className="order-last flex w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:justify-center sm:order-none sm:w-auto">
          <button type="button" aria-pressed={pane === 'chat'} onClick={() => setPane('chat')} className={`${toggle(pane === 'chat')} lg:!hidden`}>Chat</button>
          <button type="button" aria-pressed={pane === 'app' && tab === 'preview'} onClick={() => { setTab('preview'); setPane('app'); }} className={toggle(tab === 'preview' && pane === 'app')}><Eye className="hidden h-4 w-4 sm:block" aria-hidden /> App</button>
          <button type="button" aria-pressed={pane === 'app' && tab === 'code'} onClick={() => { setTab('code'); setPane('app'); }} className={toggle(tab === 'code' && pane === 'app')}><Code2 className="hidden h-4 w-4 sm:block" aria-hidden /> Code</button>
        </div>
        <button type="button" aria-label={phone ? 'Show desktop size' : 'Show phone size'} onClick={() => setPhone(!phone)} className={`${icon} !hidden lg:!grid`}>{phone ? <Monitor className="h-4 w-4" aria-hidden /> : <Smartphone className="h-4 w-4" aria-hidden />}</button>
        <button type="button" aria-label="Export or continue in another builder" onClick={() => setExporting(true)} className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted hover:bg-mist hover:text-ink"><Share className="h-4 w-4" aria-hidden /><span className="hidden lg:inline">Export</span></button>
        <button type="button" onClick={() => setPublishing(true)} className="btn-primary !px-4 !py-2.5"><Globe className="hidden h-4 w-4 sm:block" aria-hidden /> {project.published_at && !project.removed_at ? 'Published' : 'Publish'}</button>
      </div>

      <div className="flex min-h-0 flex-1">
        <section aria-label="Chat" className={`${pane === 'chat' ? 'flex' : 'hidden'} w-full flex-col border-line bg-mist lg:flex lg:w-[24rem] lg:shrink-0 lg:border-r`}>
          <ol className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
            {versions.map((v) => (
              <li key={v.n}>
                <p className="ml-6 whitespace-pre-wrap break-words rounded-2xl bg-white p-3 text-sm shadow-card">{v.prompt}</p>
                <div className="mt-2 text-sm leading-6">
                  <HowItWasBuilt note={buildNotes.get(`${id}:${v.n}`)} />
                  {v.summary && <p>{v.summary}</p>}
                  <button type="button" aria-pressed={v.n === current.n} onClick={() => { setShowing(v.n); setAppError(''); setTab('preview'); setPane('app'); }} className={`mt-1 inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-semibold ${v.n === current.n ? 'border-signal bg-signal/10 text-[#1D4ED8]' : 'border-line text-muted hover:text-ink'}`}>Version {v.n}</button>
                </div>
              </li>
            ))}
            {answers.map((x, i) => (
              <li key={`a${i}`}>
                <p className="ml-6 whitespace-pre-wrap break-words rounded-2xl bg-white p-3 text-sm shadow-card">{x.q}</p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{x.a}</p>
              </li>
            ))}
            {busy === 'build' && <li><BuildChat prompt={asked} live={live} full={full} /></li>}
            {busy === 'ask' && (
              <li>
                <p className="ml-6 whitespace-pre-wrap break-words rounded-2xl bg-white p-3 text-sm shadow-card">{asked}</p>
                {live.text ? <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{live.text}</p> : <p role="status" className="mt-2 text-sm text-muted">{live.waiting ? 'The AI is busy, trying again…' : 'Reading your app…'}</p>}
              </li>
            )}
            <li aria-hidden><div ref={chatEnd} /></li>
          </ol>
          <div className="border-t border-line p-3">
            {problem && <p role="alert" className="mb-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">{problem}</p>}
            {upgrade && <div className="mb-3"><PlanButton /></div>}
            <div role="group" aria-label="Mode" className="mb-2 flex items-center gap-1">
              <button type="button" aria-pressed={!ask} onClick={() => setAsk(false)} className={toggle(!ask)}>Build</button>
              <button type="button" aria-pressed={ask} onClick={() => setAsk(true)} className={toggle(ask)}>Ask</button>
              {remaining !== null && <span className="ml-auto text-xs text-muted">{tokens ? `${tokenText(tokens.left)} tokens left` : `${remaining} free left`}</span>}
            </div>
            {!busy && !message && (
              <div role="group" aria-label="Suggestions" className="mb-2 flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap">
                {nextSteps[ask ? 'ask' : 'build'].map((n) => (
                  <button key={n.label} type="button" onClick={() => { setMessage(n.text); box.current?.focus(); }} className="min-h-9 shrink-0 rounded-full border border-line bg-white px-3 text-xs font-semibold text-muted transition hover:border-signal hover:text-ink">{n.label}</button>
                ))}
              </div>
            )}
            <PromptBox boxRef={box} value={message} onChange={setMessage} onSubmit={() => void send(message.trim())} busy={Boolean(busy)} label={ask ? 'Ask about your app' : 'Describe a change'} placeholder={ask ? 'How does the total get worked out?' : 'Make the headline bigger and add a search box'} submitLabel={ask ? 'Ask' : 'Build'} picked={ask ? undefined : picked} onPick={ask ? undefined : setPicked} />
          </div>
        </section>

        <section aria-label="Your app" className={`${pane === 'app' ? 'flex' : 'hidden'} min-w-0 flex-1 flex-col lg:flex`}>
          {busy === 'build' && tab === 'preview' && <p className="border-b border-line bg-mist px-4 py-2 text-sm text-muted">{full ? 'Your app reloads here when the change is ready.' : `Version ${current.n} stays here until your change is ready.`}</p>}
          {old && !busy && (
            <div className="flex flex-wrap items-center gap-3 border-b border-line bg-mist px-4 py-2 text-sm">
              <span>{full ? `You picked version ${current.n}. The app below is still version ${latest.n}.` : `You are looking at version ${current.n}.`}</span>
              <button type="button" className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-[#1D4ED8]" disabled={restoring} onClick={() => void goBack(current.n)}><RotateCcw className="h-4 w-4" aria-hidden /> {restoring ? 'Going back…' : full ? `Go back to version ${current.n}` : 'Use this version'}</button>
              <button type="button" className="min-h-9 font-semibold text-muted hover:text-ink" onClick={() => setShowing(latest.n)}>Back to latest</button>
            </div>
          )}
          {appError && !busy && !old && (
            <div role="alert" className="flex flex-wrap items-center gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-950">
              <span className="min-w-0 break-words">Something in your app hit an error: {appError}</span>
              <button type="button" className="min-h-9 font-semibold underline" onClick={() => void send('Fix the error the app reported, and check nothing else broke.', { error: appError })}>{tokens ? 'Fix it' : 'Fix it (uses 1 build)'}</button>
              <button type="button" className="min-h-9 font-semibold" onClick={() => setAppError('')}>Dismiss</button>
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-auto bg-mist">
            {full ? (
              <>
                {/* Stays open behind the code, so the app does not start again. */}
                <div className={`mx-auto h-full ${tab === 'code' ? 'hidden' : phone ? 'w-[390px] border-x border-line shadow-lift' : 'w-full'}`}><RealFrame key={latest.n} id={id} title={project.title} /></div>
                {tab === 'code' && <RealCode key={latest.n} id={id} />}
              </>
            ) : busy === 'build' && tab === 'code' ? <LiveCode live={live} /> : tab === 'code' ? (
              <CodeEditor key={current.n} html={current.html} onSave={(h) => save(h, 'Edited the code by hand')} />
            ) : (
              <div className={`mx-auto h-full ${phone ? 'w-[390px] border-x border-line shadow-lift' : 'w-full'}`}>
                <AppFrame key={current.n} html={current.html} storageKey={id} title={`${project.title}, version ${current.n}`} onError={onAppError} className="h-full w-full bg-white" />
              </div>
            )}
          </div>
        </section>
      </div>
      {exporting && full && <RealDownload project={project} onClose={() => setExporting(false)} />}
      {publishing && full && <RealPublish onClose={() => setPublishing(false)} onDownload={() => { setPublishing(false); setExporting(true); }} />}
      {exporting && !full && <ExportDialog project={project} versions={versions.filter((v) => v.n <= current.n)} html={current.html} onClose={() => setExporting(false)} />}
      {publishing && !full && <PublishDialog project={project} sends={versions[versions.length - 1].html.includes('LetsVibe.submit')} onClose={() => setPublishing(false)} onChange={async () => { const { project: p } = await loadProject(id); setProject(p); }} />}
    </main>
  );
}

export function StudioProject({ id }: { id: string }) {
  const { user, ready, openAuth } = useAuth();
  if (!studioOn) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Studio opens soon</h1></main>;
  if (!ready) return <main className="wrap py-20 text-center text-muted">Checking your account…</main>;
  if (!user) return <main className="wrap py-20 text-center"><h1 className="text-2xl font-bold">Sign in to open this project</h1><button type="button" className="btn-primary mt-6" onClick={() => openAuth('signin')}>Sign in</button></main>;
  return <Workspace key={`${user.id}:${id}`} id={id} />;
}
