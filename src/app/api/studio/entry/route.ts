import { NextResponse } from 'next/server';
import { callRpc, rateLimited } from '@/lib/event-api';
import { studioOn } from '@/lib/site';
import { cleanEntry } from '@/lib/studio';

const says: Record<string, [number, string]> = {
  saved: [200, 'Sent.'],
  closed: [409, 'This app is not taking entries right now.'],
  busy: [429, 'This app is getting a lot of entries. Try again later.'],
  full: [409, 'This app has no room for more entries. Contact its maker another way.'],
  bad: [400, 'That could not be sent. Check what you typed and try again.'],
};

/** A visitor to a published app sends what they typed to the person who made it. */
export async function POST(req: Request) {
  const reply = (status: number, message: string) => NextResponse.json({ ok: status === 200, message }, { status });
  if (!studioOn) return reply(503, 'Studio is not open yet.');
  // One classroom can share one address. The database also limits each app.
  if (rateLimited(req, 'studio-entry', 60)) return reply(429, 'Too many entries from here. Try again in ten minutes.');
  const body = await req.json().catch(() => null) as { slug?: unknown; data?: unknown } | null;
  const slug = typeof body?.slug === 'string' && /^[a-z0-9-]{3,60}$/.test(body.slug) ? body.slug : '';
  const entry = cleanEntry(body?.data);
  if (!slug || !entry.ok) return reply(400, entry.ok ? says.bad[1] : entry.message);
  const r = await callRpc('lv_public_submit', { p_slug: slug, p_data: entry.data });
  if (!r.ok) return reply(502, 'That did not send. Check your connection and try again.');
  return reply(...(says[String(r.value)] || says.bad));
}
