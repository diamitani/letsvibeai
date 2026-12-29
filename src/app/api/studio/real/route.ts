import { createClient } from '@supabase/supabase-js';
import { rateLimited } from '@/lib/event-api';
import { pointerPage, readPointer } from '@/lib/real-app';
import { makePass, ownChat, previewOrigin, realAppsOn, restoreMessage, trustPreviewHost, v0 } from '@/lib/v0-server';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const headers = { 'Cache-Control': 'private, no-store' };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

/** Everything a full app needs besides building: run it, show its files, download it, go back a version. */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (process.env.NEXT_PUBLIC_STUDIO !== '1' || !url || !anon || !realAppsOn()) return fail(503, 'Full apps are paused right now. Your work is saved.');
  if (rateLimited(req, 'studio-real', 2000)) return fail(429, 'Too many requests. Wait a few minutes.');
  const session = req.headers.get('authorization')?.match(/^Bearer ([a-zA-Z0-9._-]{20,4000})$/)?.[1];
  if (!session) return fail(401, 'Sign in to open this app.');
  let body: { projectId?: unknown; action?: unknown; version?: unknown };
  try { body = JSON.parse((await req.text()).slice(0, 2000)) || {}; } catch { return fail(400, 'Could not read that request.'); }
  const projectId = typeof body.projectId === 'string' && UUID.test(body.projectId) ? body.projectId : null;
  if (!projectId) return fail(404, 'Project not found.');

  // Runs as the learner, so row security decides what they can reach.
  const db = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${session}` } },
  });
  const { data: auth } = await db.auth.getUser(session);
  if (!auth?.user) return fail(401, 'Your session expired. Sign in again.');
  let query = db.from('lv_studio_versions').select('n,html').eq('project_id', projectId);
  if (body.action === 'restore') query = query.eq('n', Number(body.version) || 0);
  const { data: version } = await query.order('n', { ascending: false }).limit(1).maybeSingle();
  const app = version && readPointer(version.html);
  if (!app) return fail(404, 'Project not found.');

  try {
    await ownChat(app.chat, auth.user.id);
    if (body.action === 'preview') {
      await trustPreviewHost();
      return Response.json({ url: `${previewOrigin()}/api/v0-preview/${makePass(app.chat)}` }, { headers });
    }
    if (body.action === 'files') {
      const { files } = await (await v0(`/chats/${app.chat}/files`)).json();
      const text = (files as { path: string; content: string; encoding: string }[]).filter((f) => f.encoding === 'utf8');
      return Response.json({ files: text.map((f) => ({ path: f.path, content: f.content.slice(0, 200_000) })) }, { headers });
    }
    if (body.action === 'download') {
      const zip = await v0(`/chats/${app.chat}/files/download`);
      return new Response(zip.body, { headers: { ...headers, 'Content-Type': 'application/zip' } });
    }
    if (body.action === 'restore') {
      const message = await restoreMessage(app.chat, app.message);
      const { error } = await db.rpc('lv_studio_save', { p_project: projectId, p_title: '', p_prompt: `Went back to version ${version.n}`, p_summary: '', p_html: pointerPage({ chat: app.chat, message }) });
      if (error) throw new Error(error.message);
      return Response.json({ ok: true }, { headers });
    }
    return fail(400, 'Could not read that request.');
  } catch (e) {
    console.error('studio real app failed', body.action, e instanceof Error ? e.message : e);
    return fail(502, 'That did not go through. Your app is safe. Try again in a minute.');
  }
}
