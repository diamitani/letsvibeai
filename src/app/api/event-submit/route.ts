import { NextResponse } from 'next/server';
import { callRpc, rateLimited } from '@/lib/event-api';
import { cleanText, getEvent, submissionsOpen, validEmail, validHttpsUrl } from '@/lib/events';

export async function POST(req: Request) {
  // One venue shares one address, and everyone submits at the deadline.
  if (rateLimited(req, 'event-submit', 150)) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  if (typeof body.website === 'string' && body.website.length > 0) {
    return NextResponse.json({ ok: true, status: 'submitted' });
  }

  const event = getEvent(cleanText(body.event, 80));
  if (!event) return NextResponse.json({ ok: false, error: 'unknown_event' }, { status: 404 });
  if (!submissionsOpen(event)) return NextResponse.json({ ok: false, error: 'closed' }, { status: 409 });

  const email = cleanText(body.email, 200).toLowerCase();
  const title = cleanText(body.title, 140);
  const liveUrl = cleanText(body.liveUrl, 500);
  const repoUrl = cleanText(body.repoUrl, 500);
  const story = cleanText(body.story, 1200);
  if (!validEmail(email) || !title || !story || !validHttpsUrl(liveUrl) || (repoUrl && !validHttpsUrl(repoUrl))) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
  }
  const track = event.tracks.find((t) => t.slug === cleanText(body.track, 40))?.slug ?? 'open';

  const result = await callRpc('submit_event_project', {
    p_event: event.slug,
    p_email: email,
    p_track: track,
    p_title: title,
    p_live_url: liveUrl,
    p_repo_url: repoUrl,
    p_story: story,
    p_prompts: cleanText(body.prompts, 3000),
    p_feature_ok: body.feature === true,
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });

  const status = String(result.value);
  if (status === 'submitted') return NextResponse.json({ ok: true, status });
  if (status === 'not_registered') return NextResponse.json({ ok: false, error: 'not_registered' }, { status: 403 });
  return NextResponse.json({ ok: false, error: 'closed' }, { status: 409 });
}
