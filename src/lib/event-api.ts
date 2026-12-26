// Server-only helpers for the event registration and submission routes.
// Same approach as /api/enterprise-lead: the public anon key plus
// SECURITY DEFINER functions that can only insert. No service-role key.

const buckets = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 10 * 60 * 1000;

/** Small in-memory limiter (per server instance). Pair it with the honeypot. */
export function rateLimited(req: Request, scope: string, max: number): boolean {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  b.count += 1;
  return b.count > max;
}

export type RpcResult = { ok: true; value: unknown } | { ok: false; status: number; error: string };

export async function callRpc(fn: string, args: Record<string, unknown>): Promise<RpcResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { ok: false, status: 503, error: 'unconfigured' };
  try {
    const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      body: JSON.stringify(args),
      cache: 'no-store',
    });
    if (!res.ok) return { ok: false, status: 502, error: 'upstream' };
    return { ok: true, value: await res.json() };
  } catch {
    return { ok: false, status: 502, error: 'upstream' };
  }
}
