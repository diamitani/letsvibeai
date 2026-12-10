import { NextResponse } from 'next/server';

const buckets = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || b.reset < now) {
    buckets.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  b.count += 1;
  return b.count > MAX_PER_WINDOW;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Insert-only path: the public anon key plus a SECURITY DEFINER function
  // (submit_enterprise_lead) that can only insert into enterprise_leads.
  // No service-role key is required or used anywhere on this site.
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return NextResponse.json({ ok: false, error: 'unconfigured' }, { status: 503 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  // Honeypot: real users never see or fill this field.
  if (typeof body.website === 'string' && body.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
  const company = String(body.company || '').trim().slice(0, 200);
  const teamSize = String(body.team_size || '').trim().slice(0, 40);
  const interest = String(body.interest || '').trim().slice(0, 200);
  const message = String(body.message || '').trim().slice(0, 4000);

  if (!name || !company || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 });
  }

  const res = await fetch(`${url}/rest/v1/rpc/submit_enterprise_lead`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      p_name: name,
      p_email: email,
      p_company: company,
      p_team_size: teamSize,
      p_interest: interest,
      p_message: message,
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ ok: false, error: 'store_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
