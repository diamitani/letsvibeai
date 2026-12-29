import { createClient } from '@supabase/supabase-js';
import { rateLimited } from '@/lib/event-api';
import { MAX_HTML, MAX_PROMPT, buildMessages, pickSkills, readReply, type Turn } from '@/lib/studio';
import { closingWords, describeParts, pointerPage, readPointer, wroteFiles } from '@/lib/real-app';
import { ModelError, askModel, modelKey, wantsWholeApp } from '@/lib/studio-server';
import { askV0, ownChat, realAppsOn } from '@/lib/v0-server';

export const maxDuration = 800;
export const dynamic = 'force-dynamic';

const MAX_BODY = 24_000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const fail = (status: number, error: string, extra: object = {}) =>
  Response.json({ error, ...extra }, { status, headers: { 'Cache-Control': 'private, no-store' } });

const LIMIT_TEXT: Record<string, string> = {
  free_used: 'You have used your free builds. Get the monthly plan to keep building. Editing the code by hand, downloading and publishing stay free.',
  user_limit: 'You have used all your builds for today. They reset at midnight UTC. You can still edit the code by hand, download and publish.',
  site_limit: 'Studio has reached its community limit for today. Your work is saved. Builds reset at midnight UTC.',
  tokens_used: 'You have used this month’s tokens. Your Studio page shows the date they refill. You can still edit the code by hand, download and publish.',
  signed_out: 'Your session ended. Sign in again, then retry.',
  off: 'Studio builds are paused right now. Your work is saved.',
};
const MODEL_TEXT = {
  credit: 'Studio is out of building credit right now. Your work is safe. Please try again later.',
  busy: 'The builder is very busy. Wait a minute, then try again.',
  daily: 'Studio has used up its AI requests for today. Your work is saved. They reset at midnight UTC.',
  failed: 'The builder stopped before it finished. Please try again.',
};
const WHOLE_APP = '\n\nReply with the complete <app> file this time, not <edit> blocks.';
const REPLY_TEXT = {
  truncated: 'That app was too big to finish in one go. Ask for a smaller first version, then add to it.',
  edit_failed: 'The builder could not apply that change cleanly, so nothing was altered. Try describing it another way.',
  empty: 'The builder did not return an app. Try describing it another way.',
  declined: 'The builder could not make that. Try a different idea.',
};

/** One build: check the learner, take one build from today's allowance, ask the model, save a version. */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const key = modelKey(req);
  if (process.env.NEXT_PUBLIC_STUDIO !== '1' || !url || !anon || !(key || realAppsOn())) return fail(503, 'Studio is not switched on yet.');
  // Counts everyone on one Wi-Fi together, so it must fit a full workshop. The database sets each person's limit.
  if (rateLimited(req, 'studio-build', 1000)) return fail(429, 'Too many requests. Wait a few minutes.');

  const session = req.headers.get('authorization')?.match(/^Bearer ([a-zA-Z0-9._-]{20,4000})$/)?.[1];
  if (!session) return fail(401, 'Sign in to build.');

  const raw = await req.text();
  if (raw.length > MAX_BODY) return fail(413, 'That request is too long. Shorten it and try again.');
  let body: { projectId?: unknown; message?: unknown; error?: unknown; skills?: unknown; mode?: unknown; kind?: unknown };
  try { body = JSON.parse(raw) || {}; } catch { return fail(400, 'Could not read that request.'); }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const projectId = typeof body.projectId === 'string' ? body.projectId : null;
  const appError = typeof body.error === 'string' ? body.error : undefined;
  const chosen = pickSkills(body.skills);
  const ask = body.mode === 'ask';
  if (!message) return fail(400, 'Describe what you want to build.');
  if (message.length > MAX_PROMPT) return fail(413, `Keep your request under ${MAX_PROMPT.toLocaleString('en-US')} characters.`);
  if (ask && !projectId) return fail(400, 'Build something first, then ask about it.');
  if (projectId && !UUID.test(projectId)) return fail(404, 'Project not found.');

  // Every database call below runs as the learner, so row security decides what they can reach.
  const db = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${session}` } },
  });
  const { data: auth, error: authError } = await db.auth.getUser(session);
  if (authError || !auth.user) return fail(401, 'Your session expired. Sign in again.');

  let html = '';
  let history: Turn[] = [];
  if (projectId) {
    const { data, error } = await db.from('lv_studio_versions').select('prompt,summary,n').eq('project_id', projectId).order('n', { ascending: false }).limit(6);
    if (error) return fail(502, 'Could not open that project. Try again.');
    if (!data.length) return fail(404, 'Project not found.');
    const latest = await db.from('lv_studio_versions').select('html').eq('project_id', projectId).eq('n', data[0].n).single();
    if (latest.error) return fail(502, 'Could not open that project. Try again.');
    html = latest.data.html;
    history = [...data].reverse();
  }

  // A project stays the kind it started as.
  const pointer = readPointer(html);
  const real = projectId ? Boolean(pointer) : body.kind === 'full';
  if (real && !realAppsOn()) return fail(503, 'Full apps are paused right now. Your work is saved.');
  if (!real && !key) return fail(503, 'One-page apps are paused right now. Your work is saved.');
  if (pointer) try { await ownChat(pointer.chat, auth.user.id); } catch (e) {
    console.error('studio chat check failed', e instanceof Error ? e.message : e);
    return fail(502, 'Could not open that project. Try again.');
  }

  const { data: spend, error: spendError } = await db.rpc('lv_studio_spend');
  if (spendError || !spend) return fail(502, 'Could not check your builds for today. Try again.');
  if (!spend.ok) return fail(429, LIMIT_TEXT[spend.reason] || LIMIT_TEXT.off, { remaining: spend.remaining ?? 0, upgrade: spend.reason === 'free_used' });

  const savedPrompt = chosen.length ? `${message}\n\nSkills: ${chosen.map((s) => s.label).join(', ')}` : message;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // If the learner closes the tab, writing fails but the build still finishes and saves.
      const send = (value: object) => { try { controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`)); } catch {} };
      const giveBack = async (text: string) => {
        const { data } = await db.rpc('lv_studio_refund');
        send({ type: 'error', message: text, remaining: typeof data === 'number' ? data : spend.remaining });
      };
      let last = 0;
      let sent = 0;
      const progress = (soFar: string) => {
        if (Date.now() - last < 250) return;
        last = Date.now();
        // Send everything new, with a little overlap, so the screen never misses a part of the app.
        send({ type: 'progress', chars: soFar.length, tail: soFar.slice(Math.max(0, Math.min(soFar.length - 600, sent - 120))) });
        sent = soFar.length;
      };
      let thoughtAt = 0;
      const thinking = (soFar: string) => {
        if (Date.now() - thoughtAt < 250) return;
        thoughtAt = Date.now();
        send({ type: 'thinking', text: soFar.slice(-600) });
      };
      // Members get the paid model. Every call is counted against their monthly tokens.
      let tokens = 0;
      const use = { paid: Boolean(spend.paid), onTokens: (n: number) => { tokens += n; }, onThought: thinking, onWait: () => send({ type: 'waiting' }) };
      const count = async () => {
        if (!tokens) return;
        const n = tokens;
        tokens = 0;
        const { error } = await db.rpc('lv_studio_use_tokens', { p_tokens: n });
        if (error) console.error('studio token count failed', error.message);
      };
      const save = async (title: string, summary: string, file: string) => {
        const { data, error } = await db.rpc('lv_studio_save', { p_project: projectId, p_title: title, p_prompt: savedPrompt, p_summary: summary, p_html: file });
        if (error || !data) {
          console.error('studio save failed', error?.message);
          await giveBack(error?.message === 'too_many_projects' ? 'You have 50 projects, which is the limit. Delete one to start another.' : 'Your app was built but could not be saved. Please try again.');
        } else {
          send({ type: 'done', project: data, version: { n: data.version, prompt: savedPrompt, summary, html: file }, remaining: spend.remaining });
        }
      };
      try {
        if (real) {
          let stepsAt = 0;
          const onParts = (parts: unknown) => {
            if (Date.now() - stepsAt < 300) return;
            stepsAt = Date.now();
            send({ type: 'steps', ...describeParts(parts) });
          };
          const skillText = chosen.length ? `\n\nApply these skills:\n${chosen.map((s) => `- ${s.label}: ${s.instruction}`).join('\n')}` : '';
          const text = ask
            ? `Answer this question about the app in plain English for a beginner, in under 200 words. Do not change any files.\n\n${message}`
            : message + skillText;
          const made = await askV0({ chat: pointer?.chat, text, user: auth.user.id, paid: use.paid }, onParts, AbortSignal.timeout(770_000));
          tokens += made.tokens;
          await count();
          const words = closingWords(made.parts, ask ? 1500 : 600);
          if (ask) {
            if (words) send({ type: 'answer', text: words, remaining: spend.remaining });
            else await giveBack('No answer came back. Please ask again.');
          } else if (!wroteFiles(made.parts)) {
            // Nothing was made: v0 said no, or only talked. Its own words explain it best.
            send({ type: 'error', message: words || REPLY_TEXT.declined, remaining: spend.remaining });
          } else {
            await save((made.title || message).slice(0, 80), words, pointerPage({ chat: made.chat, message: made.message }));
          }
          return;
        }
        if (!key) return;
        const signal = AbortSignal.timeout(280_000);
        const messages = buildMessages({ message, html, history, error: appError, skills: ask ? [] : chosen, ask });
        if (ask) {
          const answer = (await askModel(key, messages, progress, signal, use)).trim();
          await count();
          if (!answer) await giveBack('No answer came back. Please ask again.');
          else send({ type: 'answer', text: answer.slice(0, 4000), remaining: spend.remaining });
          return;
        }
        const whole = Boolean(html) && wantsWholeApp(use.paid);
        if (whole) messages[messages.length - 1].content += WHOLE_APP;
        let result = readReply(await askModel(key, messages, progress, signal, use), html);
        if (!result.ok && result.reason === 'edit_failed' && !whole) {
          // The edit did not match the file. Ask once for the whole file instead.
          const again = messages.map((m) => ({ ...m }));
          again[again.length - 1].content += WHOLE_APP;
          sent = 0;
          send({ type: 'progress', chars: 0, tail: '' });
          result = readReply(await askModel(key, again, progress, signal, use), html);
        }
        await count();
        if (!result.ok) {
          const text = result.reason === 'declined' && result.summary ? result.summary : REPLY_TEXT[result.reason];
          if (result.reason === 'declined') send({ type: 'error', message: text, remaining: spend.remaining });
          else await giveBack(text);
        } else if (result.html.length > MAX_HTML) {
          await giveBack(REPLY_TEXT.truncated);
        } else {
          await save(result.name, result.summary, result.html);
        }
      } catch (e) {
        console.error('studio build failed', e instanceof Error ? e.message : e);
        await count();
        await giveBack(MODEL_TEXT[e instanceof ModelError ? e.kind : 'failed']);
      } finally {
        try { controller.close(); } catch {}
      }
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Accel-Buffering': 'no' } });
}
