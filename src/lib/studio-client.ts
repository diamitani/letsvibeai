'use client';

// Browser-side helpers for Studio: database calls as the signed-in learner,
// and the streaming build request.
import { liveReply, type Entry } from './studio';
import type { Step } from './real-app';
import { supabase } from './supabase';

export interface Project {
  id: string;
  title: string;
  description: string;
  version: number;
  slug: string | null;
  published_version: number | null;
  published_at: string | null;
  removed_at: string | null;
  /** The maker switched on entries from visitors. */
  collects: boolean;
  updated_at: string;
}
export interface Version {
  n: number;
  prompt: string;
  summary: string;
  html: string;
}
export interface Access {
  remaining: number;
  free_builds: number;
  plan_daily: number;
  /** The member's monthly AI allowance. Null for people who are not paying. */
  tokens: { limit: number; used: number; left: number; resets: string } | null;
  plan_tokens: number;
  paid: { label: string; daily_builds: number; expires_at: string } | null;
  card: { status: string; active: boolean; period_end: string | null; ending: boolean } | null;
  admin: boolean;
}
export interface Builder {
  handle: string;
  display_name: string;
  headline: string;
  bio: string;
  link: string;
  is_public: boolean;
}

const COLUMNS = 'id,title,description,version,slug,published_version,published_at,removed_at,collects,updated_at';

/** Every call throws one plain message the page can show. */
function need() {
  if (!supabase) throw new Error('Accounts are not connected on this site yet.');
  return supabase;
}
/** 2,950,000 reads as "2.95M", 16,033 as "16K". */
export const tokenText = (n: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(n);

export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await need().rpc(name, args);
  if (error) {
    const known: Record<string, string> = {
      removed: 'This app was taken down by an organizer. Write to hello@letsvibeai.com if you think that is a mistake.',
      too_many_projects: 'You have 50 projects, which is the limit. Delete one to start another.',
      not_found: 'That project could not be found.',
      not_allowed: 'This page is for LetsVibeAI organizers.',
    };
    throw new Error(known[error.message] || 'That did not save. Check your connection and try again.');
  }
  return data as T;
}
export async function listProjects(): Promise<Project[]> {
  const { data, error } = await need().from('lv_studio_projects').select(COLUMNS).order('updated_at', { ascending: false });
  if (error) throw new Error('Could not load your projects. Refresh to try again.');
  return data as Project[];
}
export async function listEntries(project: string): Promise<Entry[]> {
  const { data, error } = await need().from('lv_studio_entries').select('id,data,created_at').eq('project_id', project).order('created_at', { ascending: false }).limit(500);
  if (error) throw new Error('Could not load your entries. Refresh to try again.');
  return data as Entry[];
}
/** Pass null to delete every entry for the app. */
export async function deleteEntries(project: string, ids: number[] | null): Promise<void> {
  const all = need().from('lv_studio_entries').delete().eq('project_id', project);
  const { error } = await (ids ? all.in('id', ids) : all);
  if (error) throw new Error('That was not deleted. Check your connection and try again.');
}
export async function loadProject(id: string): Promise<{ project: Project; versions: Version[] }> {
  const db = need();
  const [p, v] = await Promise.all([
    db.from('lv_studio_projects').select(COLUMNS).eq('id', id).maybeSingle(),
    db.from('lv_studio_versions').select('n,prompt,summary,html').eq('project_id', id).order('n'),
  ]);
  if (p.error || v.error) throw new Error('Could not open that project. Refresh to try again.');
  if (!p.data || !v.data.length) throw new Error('That project could not be found. It may belong to another account.');
  return { project: p.data as Project, versions: v.data as Version[] };
}
export async function deleteProject(id: string) {
  const { error } = await need().from('lv_studio_projects').delete().eq('id', id);
  if (error) throw new Error('Could not delete that project. Try again.');
}
export async function myBuilder(): Promise<Builder | null> {
  const { data, error } = await need().from('lv_builders').select('handle,display_name,headline,bio,link,is_public').maybeSingle();
  if (error) throw new Error('Could not load your public page. Refresh to try again.');
  return data as Builder | null;
}

/** Monthly plan: opens checkout or the manage page, or re-checks the plan after paying. */
export async function billing(action: 'subscribe' | 'manage' | 'refresh'): Promise<{ url?: string; live?: boolean }> {
  const session = (await need().auth.getSession()).data.session;
  if (!session) throw new Error('Your session ended. Sign in again.');
  const res = await fetch('/api/studio/billing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ action }),
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok || !data) throw new Error(data?.error || 'That did not go through. Check your connection and try again.');
  return data;
}

/** A full app is a React project that v0 builds and runs. A one-page app is a single file. */
export type Kind = 'full' | 'page';

export type BuildEvent =
  | { type: 'progress'; chars: number; tail: string }
  | { type: 'thinking'; text: string }
  | { type: 'waiting' }
  /** A full app: what has been done so far, all of it each time. */
  | { type: 'steps'; steps: Step[]; thinking: string }
  | { type: 'done'; project: { id: string; title: string; version: number }; version: Version; remaining: number }
  | { type: 'answer'; text: string; remaining: number }
  | { type: 'error'; message: string; remaining?: number; upgrade?: boolean };

type Finished = Exclude<BuildEvent, { type: 'progress' | 'thinking' | 'waiting' | 'steps' }>;

/** Everything the page can show while the AI works. */
export interface Live {
  /** The reply so far, exactly as the AI is writing it. */
  text: string;
  thinking: string;
  /** The AI was busy and is being asked again. */
  waiting: boolean;
  steps: Step[];
}
export const NOTHING_YET: Live = { text: '', thinking: '', waiting: false, steps: [] };

/** How each version made in this visit came about, so the plan can be reread. Keyed by project and version. */
export const buildNotes = new Map<string, { plan: string[]; seconds: number }>();

export async function build(
  body: { projectId?: string; message: string; error?: string; skills?: string[]; mode?: 'build' | 'ask'; kind?: Kind },
  onLive: (live: Live) => void,
): Promise<Finished> {
  const started = Date.now();
  let live = NOTHING_YET;
  const lost = { type: 'error' as const, message: 'The connection dropped. Your app may still have finished, so refresh the page before you build again.' };
  try {
    const session = (await need().auth.getSession()).data.session;
    if (!session) return { type: 'error', message: 'Your session ended. Sign in again.' };
    const res = await fetch('/api/studio/build', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify(body),
    });
    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      return { type: 'error', message: data.error || 'The builder could not start. Try again.', remaining: data.remaining, upgrade: data.upgrade };
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      buffer += value || '';
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line) continue;
        const event = JSON.parse(line) as BuildEvent;
        // Each piece overlaps the one before, so put it where it belongs rather than on the end.
        if (event.type === 'progress') live = { ...live, waiting: false, text: live.text.slice(0, event.chars - event.tail.length) + event.tail };
        else if (event.type === 'thinking') live = { ...live, waiting: false, thinking: event.text };
        else if (event.type === 'steps') live = { ...live, steps: event.steps, thinking: event.thinking };
        else if (event.type === 'waiting') live = { ...live, waiting: true };
        else {
          if (event.type === 'done') buildNotes.set(`${event.project.id}:${event.version.n}`, { plan: live.steps.length ? live.steps.flatMap((s) => (s.kind === 'say' ? [s.text] : [])).slice(0, -1) : liveReply(live.text).plan, seconds: Math.round((Date.now() - started) / 1000) });
          return event;
        }
        onLive(live);
      }
      if (done) return lost;
    }
  } catch {
    return lost;
  }
}

/** Running, reading, downloading or going back a version of a full app. */
async function real(projectId: string, action: string, version?: number): Promise<Response> {
  const session = (await need().auth.getSession()).data.session;
  if (!session) throw new Error('Your session ended. Sign in again.');
  const res = await fetch('/api/studio/real', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ projectId, action, version }),
  }).catch(() => null);
  if (!res?.ok) throw new Error((await res?.json().catch(() => null))?.error || 'That did not go through. Check your connection and try again.');
  return res;
}
export const realPreview = async (id: string): Promise<string> => (await (await real(id, 'preview')).json()).url;
export const realFiles = async (id: string): Promise<{ path: string; content: string }[]> => (await (await real(id, 'files')).json()).files;
export const realZip = async (id: string) => (await real(id, 'download')).blob();
export const realRestore = async (id: string, version: number) => { await real(id, 'restore', version); };
