// Server-only: talks to v0, which builds real React apps and runs each one in its own sandbox.
// Switched on by V0_API_KEY. Requests are never repeated on failure: a repeat could start, and bill, a second build.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { create } from 'jsondiffpatch';
import { ModelError } from './studio-server';

/** Apps run here, on a different site from LetsVibeAI, so nothing in them can reach a member's account. */
export const previewOrigin = () => process.env.STUDIO_PREVIEW_ORIGIN || 'https://letsvibeai-inky.vercel.app';
export const realAppsOn = () => Boolean(process.env.V0_API_KEY);

const base = () => process.env.V0_BASE_URL || 'https://api.v0.dev/v2';
/** v0 reports cost in dollars. Members' plans count tokens, valued here at $2 a million. */
const TOKENS_PER_DOLLAR = 500_000;

const RULES = `You are the builder inside LetsVibeAI Studio, where beginners who cannot code make apps by describing them.
- Start by telling the person, in two to five short plain sentences, what you are about to make or change. No jargon or library names.
- Build a complete, working app. Every control must work. Use sample data where real data is missing, and label it as sample.
- Work without accounts, keys, databases or paid services. Save what people enter in the browser with localStorage unless told otherwise.
- It must work on a 360px wide phone, by keyboard, and with readable contrast. Give it a clear visual idea that suits the subject.
- Never invent testimonials, customers, reviews or statistics.
- Refuse to build pages that imitate a real company's sign-in or payment page, collect passwords, card numbers, government IDs or medical records, or help deceive or harm people. Say why in one sentence and suggest something else.
- Finish with one to three short plain sentences: what you built, and one thing to try next.`;

const failure = (status: number, detail: string) =>
  new ModelError(status === 402 ? 'credit' : status === 429 ? (/credit|billing|daily/i.test(detail) ? 'credit' : 'busy') : status === 503 ? 'busy' : 'failed', `v0 ${status}: ${detail.slice(0, 300)}`);

export async function v0(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${base()}${path}`, {
    ...init,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.V0_API_KEY}`, 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw failure(res.status, await res.text().catch(() => ''));
  return res;
}

/** Only chats that this site opened for this person. Throws for anyone else's. */
export async function ownChat(chat: string, user: string): Promise<void> {
  const data = await (await v0(`/chats/${chat}`)).json();
  if (data?.metadata?.lv_user !== user) throw new ModelError('failed', 'chat belongs to someone else');
}

const patcher = create({});
/** Apply one of v0's updates to the work so far. Adding text to the end has its own short form: [[path…, text], 9, 9]. */
export function applyDelta(parts: unknown, delta: unknown): unknown {
  if (!delta) return parts;
  if (Array.isArray(delta) && delta[1] === 9 && delta[2] === 9 && Array.isArray(delta[0])) {
    const path = delta[0].slice(0, -1);
    const key = path.pop();
    let at = parts as Record<string | number, unknown>;
    for (const k of path) at = at?.[k] as Record<string | number, unknown>;
    if (key !== undefined && typeof at?.[key] === 'string') at[key] = at[key] + String(delta[0][delta[0].length - 1]);
    return parts;
  }
  try { return patcher.patch(parts, structuredClone(delta) as Parameters<typeof patcher.patch>[1]); } catch { return parts; }
}

interface Usage { creditsCost?: { total?: number }; tokens?: { input?: number; output?: number; cacheRead?: number; cacheWrite?: number } }
/** What to take from a member's monthly tokens. */
export function tokensFor(usage?: Usage): number {
  const cost = Number(usage?.creditsCost?.total) || 0;
  if (cost > 0) return Math.ceil(cost * TOKENS_PER_DOLLAR);
  const t = usage?.tokens;
  return Math.ceil((t?.input || 0) + (t?.output || 0) + (t?.cacheWrite || 0) + (t?.cacheRead || 0) / 10);
}

export interface RealResult { chat: string; message: string; title: string; parts: unknown; tokens: number }

/** Start an app (no chat), or send the next message to one. onParts gets all the work so far as it grows. */
export async function askV0(
  { chat, text, user, paid, title }: { chat?: string; text: string; user: string; paid: boolean; title?: string },
  onParts: (parts: unknown) => void,
  signal: AbortSignal,
): Promise<RealResult> {
  const body = {
    message: text,
    systemPrompt: RULES,
    modelConfiguration: { modelId: (paid && process.env.V0_PAID_MODEL) || process.env.V0_MODEL || 'v0-mini', imageGenerations: false },
    // Nobody is there to answer a pause, so v0 uses its own judgment.
    interaction: { planMode: false, questions: false, integrations: false },
    mcpServerIds: [],
    ...(chat ? {} : { privacy: 'private', ...(title ? { title } : {}), metadata: { lv_user: user } }),
  };
  const res = await v0(chat ? `/chats/${chat}/messages/stream` : '/chats/stream', { method: 'POST', body: JSON.stringify(body), signal });
  if (!res.body) throw new ModelError('failed', 'v0 sent nothing');

  const out: RealResult = { chat: chat || '', message: '', title: '', parts: [], tokens: 0 };
  let finished = false;
  const read = (line: string) => {
    if (!line.startsWith('data:')) return;
    let e: { object?: string; id?: string; title?: string; delta?: unknown; parts?: unknown; role?: string; usage?: Usage; message?: string; code?: string };
    try { e = JSON.parse(line.slice(5)); } catch { return; }
    if (e.object === 'chat') { out.chat = e.id || out.chat; out.title = e.title || out.title; }
    else if (e.object === 'chat.title') out.title = typeof e.delta === 'string' ? e.delta : out.title;
    else if (e.object === 'message' && e.role !== 'user') { out.message = e.id || out.message; if (e.parts) { out.parts = e.parts; onParts(out.parts); } }
    else if (e.object === 'message.parts.chunk') { out.message = e.id || out.message; out.parts = applyDelta(out.parts, e.delta); onParts(out.parts); }
    else if (e.object === 'message.usage') { out.message = e.id || out.message; out.tokens = tokensFor(e.usage); finished = true; }
    else if (e.object === 'error') throw new ModelError(/credit|billing/i.test(`${e.code} ${e.message}`) ? 'credit' : 'failed', `v0 stream: ${e.message}`);
  };
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = done ? '' : lines.pop() || '';
      lines.forEach(read);
      if (done) break;
    }
  } catch (e) {
    // v0 carries on working if the line drops, so look for the finished message below.
    if (e instanceof ModelError || signal.aborted || !out.message) throw e;
  }
  while (!finished) {
    if (!out.chat || !out.message) throw new ModelError('failed', 'v0 stopped early');
    signal.throwIfAborted();
    const m = await (await v0(`/chats/${out.chat}/messages/${out.message}`, { signal })).json();
    if (m.finishReason) { out.parts = m.parts; out.tokens = tokensFor(m.usage); finished = true; }
    else { onParts(m.parts); await new Promise((r) => setTimeout(r, 4000)); }
  }
  return out;
}

export async function restoreMessage(chat: string, message: string): Promise<string> {
  const data = await (await v0(`/chats/${chat}/restore-message`, { method: 'POST', body: JSON.stringify({ messageId: message }) })).json();
  const made = (data.messages as { id: string; role: string }[]).filter((m) => m.role === 'assistant').pop();
  if (!made) throw new ModelError('failed', 'restore returned no message');
  return made.id;
}

// ── Preview passes ───────────────────────────────────────────
// The frame that runs an app is on another site, so it cannot carry the member's sign-in. It carries a pass
// instead: this one app, for a few hours, signed so it cannot be made up or changed.
const sign = (text: string) => createHmac('sha256', `lv-preview:${process.env.V0_API_KEY}`).update(text).digest('base64url');
export function makePass(chat: string, now = Date.now()): string {
  const text = `${chat}~${Math.floor(now / 1000) + 4 * 3600}`;
  return `${text}~${sign(text)}`;
}
export function readPass(pass: string, now = Date.now()): string | null {
  const [chat, until, sig, ...rest] = pass.split('~');
  if (rest.length || !chat || !until || !sig || !realAppsOn()) return null;
  const good = Buffer.from(sign(`${chat}~${until}`));
  const given = Buffer.from(sig);
  return good.length === given.length && timingSafeEqual(good, given) && Number(until) * 1000 > now ? chat : null;
}

let trusted: Promise<void> | null = null;
/** v0 only shows previews on addresses its account trusts. Adds ours once, and leaves any others alone. */
export function trustPreviewHost(): Promise<void> {
  trusted ||= (async () => {
    const host = new URL(previewOrigin()).hostname;
    const { hosts } = await (await v0('/settings/preview-hosts')).json();
    if (!hosts?.includes(host)) await v0('/settings/preview-hosts', { method: 'PATCH', body: JSON.stringify({ hosts: [host] }) });
  })().catch((e) => { trusted = null; throw e; });
  return trusted;
}
