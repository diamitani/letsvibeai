// Server-only: talks to the AI model for Studio through Vercel AI Gateway.
// On Vercel the project's own identity token is used, so no key is stored in the code.
// To use a separate key (or test elsewhere), set AI_GATEWAY_API_KEY.

const BASE = process.env.AI_GATEWAY_BASE_URL || 'https://ai-gateway.vercel.sh/v1';
export const STUDIO_MODEL = process.env.STUDIO_MODEL || 'anthropic/claude-haiku-5.5';
const MAX_OUTPUT_TOKENS = 40_000;

export function gatewayKey(req: Request): string | null {
  return process.env.AI_GATEWAY_API_KEY || req.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN || null;
}

/** `kind` decides what the learner is told. `detail` is only for the server log. */
export class ModelError extends Error {
  constructor(public kind: 'credit' | 'busy' | 'failed', detail: string) {
    super(detail);
  }
}

/** Ask the model for a reply, calling onText with the full text so far as it arrives. */
export async function askModel(
  key: string,
  messages: { role: string; content: string }[],
  onText: (soFar: string) => void,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: STUDIO_MODEL, messages, stream: true, max_tokens: MAX_OUTPUT_TOKENS }),
    signal,
  });
  if (!res.ok || !res.body) {
    const detail = `gateway ${res.status}: ${(await res.text().catch(() => '')).slice(0, 300)}`;
    throw new ModelError(res.status === 402 ? 'credit' : res.status === 429 || res.status === 503 ? 'busy' : 'failed', detail);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  const readLine = (line: string) => {
    if (!line.startsWith('data:')) return;
    const data = line.slice(5).trim();
    if (!data || data === '[DONE]') return;
    let chunk: { error?: { message?: string }; choices?: { delta?: { content?: string } }[] };
    try { chunk = JSON.parse(data); } catch { return; }
    if (chunk.error) throw new ModelError('failed', `gateway stream: ${chunk.error.message || 'unknown'}`);
    const part = chunk.choices?.[0]?.delta?.content;
    if (part) { text += part; onText(text); }
  };
  for (;;) {
    const { done, value } = await reader.read();
    buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = done ? '' : lines.pop() || '';
    lines.forEach(readLine);
    if (done) return text;
  }
}
