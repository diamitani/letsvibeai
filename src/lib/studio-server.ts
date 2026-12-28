// Server-only: talks to the AI model for Studio. Two services work:
//   * OpenRouter, used whenever OPENROUTER_API_KEY is set. Members use a paid model. Free tries use free
//     models first, then the cheap paid one if they are busy.
//   * Vercel AI Gateway otherwise (paid credit). On Vercel it signs in by itself.
// No key is stored in the code.

const list = (value: string) => value.split(',').map((m) => m.trim()).filter(Boolean);

function service(paid = false) {
  const openRouter = process.env.OPENROUTER_API_KEY;
  if (openRouter) {
    // Tried in order: if one is busy or down, OpenRouter moves to the next. It accepts three.
    // NVIDIA's free models are left out on purpose: their terms allow trial use only, not a live site.
    // Members have paid for tokens, so they get a paid model that answers reliably.
    const models = list(paid
      ? process.env.OPENROUTER_PAID_MODELS || 'anthropic/claude-haiku-5.5'
      : process.env.OPENROUTER_MODELS || 'z-ai/glm-5.3:free,google/gemma-4-31b-it:free,anthropic/claude-haiku-5.5').slice(0, 3);
    return {
      key: openRouter,
      base: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
      // Free hosts may keep and train on what learners type. The idea box and privacy page say so.
      body: { models, max_tokens: 32_000, reasoning: { effort: 'low' } },
    };
  }
  return {
    key: process.env.AI_GATEWAY_API_KEY,
    base: process.env.AI_GATEWAY_BASE_URL || 'https://ai-gateway.vercel.sh/v1',
    body: { model: process.env.STUDIO_MODEL || 'anthropic/claude-haiku-5.5', max_tokens: 40_000, stream_options: { include_usage: true } },
  };
}

export function modelKey(req: Request): string | null {
  if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY;
  return service().key || req.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN || null;
}

/** `kind` decides what the learner is told. `detail` is only for the server log. */
export class ModelError extends Error {
  constructor(public kind: 'credit' | 'daily' | 'busy' | 'failed', detail: string) {
    super(detail);
  }
}

/** OpenRouter's free models stop for the day after a set number of requests. */
function kindOf(status: number, detail: string) {
  if (status === 402) return 'credit';
  if (status === 429) return /per[- ]day/i.test(detail) ? 'daily' : 'busy';
  return status === 503 ? 'busy' : 'failed';
}

/**
 * Ask the model for a reply, calling onText with the full text so far as it arrives.
 * `paid` picks the members' model. onTokens reports what the call used, even if it failed part way.
 */
export async function askModel(
  key: string,
  messages: { role: string; content: string }[],
  onText: (soFar: string) => void,
  signal: AbortSignal,
  { paid = false, onTokens }: { paid?: boolean; onTokens?: (tokens: number) => void } = {},
): Promise<string> {
  const { base, body } = service(paid);
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ ...body, messages, stream: true }),
    signal,
  });
  if (!res.ok || !res.body) {
    const detail = `gateway ${res.status}: ${(await res.text().catch(() => '')).slice(0, 300)}`;
    throw new ModelError(kindOf(res.status, detail), detail);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let used = 0;
  const readLine = (line: string) => {
    if (!line.startsWith('data:')) return;
    const data = line.slice(5).trim();
    if (!data || data === '[DONE]') return;
    let chunk: { error?: { code?: number | string; message?: string }; choices?: { delta?: { content?: string } }[]; usage?: { total_tokens?: number } };
    try { chunk = JSON.parse(data); } catch { return; }
    if (chunk.usage?.total_tokens) used = chunk.usage.total_tokens;
    if (chunk.error) {
      const detail = `gateway stream: ${chunk.error.message || 'unknown'}`;
      throw new ModelError(kindOf(Number(chunk.error.code) || 0, detail), detail);
    }
    const part = chunk.choices?.[0]?.delta?.content;
    if (part) { text += part; onText(text); }
  };
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = done ? '' : lines.pop() || '';
      lines.forEach(readLine);
      if (done) return text;
    }
  } finally {
    // If the service never sent a count (a cut-off reply), estimate about four characters to a token.
    if (!used && text) used = Math.ceil((messages.reduce((n, m) => n + m.content.length, 0) + text.length) / 4);
    if (used) onTokens?.(used);
  }
}
