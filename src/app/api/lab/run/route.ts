import { createClient } from '@supabase/supabase-js';
import { runBuilder } from '@/lib/agent-builder-server';

const reply = (status: number, value: object) => Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } });
const MAX = 16384;
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return reply(503, { error: 'Learner accounts are not configured on this deployment.' });
  const session = req.headers.get('authorization')?.match(/^Bearer ([a-zA-Z0-9._-]{20,4000})$/)?.[1];
  if (!session) return reply(401, { error: 'Sign in first.' });
  try {
    const auth = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const { data, error } = await auth.auth.getUser(session);
    if (error || !data.user) return reply(401, { error: 'Your session expired. Sign in again.' });
  } catch { return reply(503, { error: 'Could not verify the learner session.' }); }
  const reader = req.body?.getReader();
  if (!reader) return reply(400, { error: 'Missing test input.' });
  let text = '', total = 0;
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX) { void reader.cancel(); return reply(413, { error: 'Shorten your test input.' }); }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    const parsed: unknown = JSON.parse(text);
    const result = await runBuilder(parsed, fetch);
    return reply(result.status, result);
  } catch { return reply(400, { error: 'Could not read the test input.' }); }
}
