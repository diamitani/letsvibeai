import { NextResponse } from 'next/server';
import { callRpc, rateLimited } from '@/lib/event-api';
import { cleanText, getEvent, registrationOpen, validEmail } from '@/lib/events';

export async function POST(req: Request) {
  // One venue shares one address, so leave room for sign-ups at the door.
  if (rateLimited(req, 'event-register', 150)) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  // Honeypot: real people never see or fill this field.
  if (typeof body.website === 'string' && body.website.length > 0) {
    return NextResponse.json({ ok: true, status: 'registered' });
  }

  const event = getEvent(cleanText(body.event, 80));
  if (!event) return NextResponse.json({ ok: false, error: 'unknown_event' }, { status: 404 });
  if (!registrationOpen(event)) return NextResponse.json({ ok: false, error: 'closed' }, { status: 409 });

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 200).toLowerCase();
  if (!name || !validEmail(email)) return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
  if (body.conduct !== true) return NextResponse.json({ ok: false, error: 'conduct_required' }, { status: 400 });

  const result = await callRpc('submit_event_registration', {
    p_event: event.slug,
    p_name: name,
    p_email: email,
    p_experience: cleanText(body.experience, 60),
    p_goal: cleanText(body.goal, 1000),
    p_access: cleanText(body.access, 1000),
    p_photo: body.photo === true,
    p_sponsor: body.sponsor === true,
  });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });

  const status = String(result.value);
  if (status === 'registered' || status === 'waitlisted' || status === 'already') {
    return NextResponse.json({ ok: true, status });
  }
  return NextResponse.json({ ok: false, error: 'closed' }, { status: 409 });
}
