import { NextResponse, type NextRequest } from 'next/server';

// The preview address runs learners' full apps and nothing else. Apps ask for files by plain addresses such as
// /_next/app.js, so each request is matched to its app by the page it came from. Everyone else goes to the main site.
const APP = /^\/api\/v0-preview\/([^/]+)(?:\/|$)/;
const PASS = /^[A-Za-z0-9_%~-]{20,400}$/;

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (APP.test(pathname)) return NextResponse.next();
  const host = req.headers.get('host');
  let pass: string | undefined;
  try { const from = new URL(req.headers.get('referer') || ''); if (from.host === host) pass = from.pathname.match(APP)?.[1]; } catch {}
  // A person typing the address in is a visitor. A frame or a file request belongs to an app.
  if (!pass && req.headers.get('sec-fetch-dest') !== 'document') pass = req.cookies.get('lv_pass')?.value;
  if (!pass || !PASS.test(pass)) return NextResponse.redirect(`https://letsvibeai.com${pathname}${search}`, 307);
  const scheme = host?.startsWith('preview.localhost') ? 'http' : 'https';
  return new NextResponse(null, { status: 307, headers: { Location: `${scheme}://${host}/api/v0-preview/${pass}${pathname}${search}` } });
}

// Runs only on the preview address, so the main site is not slowed down. preview.localhost is for tests.
export const config = {
  matcher: [{ source: '/:path*', has: [{ type: 'host', value: '(letsvibeai-inky\\.vercel\\.app|preview\\.localhost)' }] }],
};
