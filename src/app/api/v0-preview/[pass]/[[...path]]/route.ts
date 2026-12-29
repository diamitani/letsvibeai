import { previewOrigin, readPass, v0 } from '@/lib/v0-server';

// Runs a learner's full app. v0 keeps the app in a sandbox that needs a secret token to open, so the browser
// asks this route and this route asks the sandbox. Only ever served on the separate preview address.
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

type Preview = { url: string; token: string; expiresAt: string };
const known = new Map<string, Preview>();

async function previewOf(chat: string): Promise<Preview | null> {
  const have = known.get(chat);
  if (have && Date.parse(have.expiresAt) - Date.now() > 60_000) return have;
  const fresh = (await (await v0(`/chats/${chat}/preview`)).json().catch(() => null)) as Preview | null;
  if (known.size > 500) known.clear();
  if (fresh?.url) known.set(chat, fresh); else known.delete(chat);
  return fresh?.url ? fresh : null;
}

/** A small page inside the frame. While the app starts, it reloads itself. */
const note = (text: string, status: number, retry = false) => new Response(
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${retry ? '<meta http-equiv="refresh" content="2">' : ''}<title>${text}</title></head><body style="margin:0;display:grid;place-items:center;min-height:100vh;font:16px system-ui;color:#52617a;background:#f6f8fb"><p role="status">${text}</p></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
);

// Never passed on: sign-in details, and headers that describe this connection rather than the request.
const DROP_IN = /^(authorization|cookie|host|connection|content-length|forwarded|via|te|trailer|transfer-encoding|upgrade|keep-alive|proxy-.*|x-real-ip|x-(forwarded|vercel|now|envoy|middleware)-.*)$/;
const DROP_OUT = /^(set-cookie|content-encoding|content-length|connection|keep-alive|transfer-encoding|trailer|upgrade|service-worker-allowed|age|expires|.*cache.*)$/;

async function handler(req: Request, { params }: { params: Promise<{ pass: string; path?: string[] }> }) {
  const origin = new URL(previewOrigin());
  if ((req.headers.get('host') || '') !== origin.host) return new Response('Not found', { status: 404 });
  const { pass, path = [] } = await params;
  const chat = readPass(decodeURIComponent(pass));
  if (!chat) return note('This view has expired. Reload Studio to open your app again.', 403);
  const page = req.headers.get('sec-fetch-dest') === 'iframe' || req.headers.get('sec-fetch-dest') === 'document';
  const starting = () => (page ? note('Starting your app…', 200, true) : new Response(null, { status: 503 }));
  try {
    const preview = await previewOf(chat);
    if (!preview) return starting();
    const target = new URL(`/${path.map(encodeURIComponent).join('/')}`, preview.url);
    target.search = new URL(req.url).search;
    const headers = new Headers();
    req.headers.forEach((v, k) => { if (!DROP_IN.test(k)) headers.set(k, v); });
    headers.set('x-v0-preview-token', preview.token);
    const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await req.arrayBuffer();
    const open = () => fetch(target, { method: req.method, headers, redirect: 'manual', cache: 'no-store', body });
    let res = await open();
    // Next.js removes its own "_rsc" mark from addresses before this code sees them. An app that needs the mark
    // answers with a redirect to the same page that adds it, so follow that here or the browser would go in circles.
    const again = res.status === 307 && res.headers.get('location');
    if (again) {
      const to = new URL(again, target);
      if (to.origin === target.origin && to.pathname === target.pathname && to.searchParams.has('_rsc') && !target.searchParams.has('_rsc')) {
        target.search = to.search;
        res = await open();
      }
    }
    if (res.headers.get('x-v0-preview-refresh') === '1') { known.delete(chat); return starting(); }
    const out = new Headers();
    res.headers.forEach((v, k) => { if (!DROP_OUT.test(k)) out.append(k, v); });
    // Keep moves between the app's own pages on this address.
    const to = res.headers.get('location');
    if (to) { const next = new URL(to, target); if (next.origin === target.origin) out.set('location', `/api/v0-preview/${pass}${next.pathname}${next.search}${next.hash}`); }
    out.set('cache-control', 'private, no-store');
    out.set('referrer-policy', 'same-origin');
    out.set('x-robots-tag', 'noindex');
    // Backup for when the app changes its own address and the browser no longer says which app is asking.
    if (page) out.append('set-cookie', `lv_pass=${pass}; Path=/; Max-Age=14400; HttpOnly; Secure; SameSite=None; Partitioned`);
    return new Response(req.method === 'HEAD' || [204, 304].includes(res.status) ? null : res.body, { status: res.status, headers: out });
  } catch (e) {
    console.error('studio preview failed', e instanceof Error ? e.message : e);
    return page ? note('Your app is taking a while to start. Trying again…', 200, true) : new Response(null, { status: 502 });
  }
}
export { handler as DELETE, handler as GET, handler as HEAD, handler as OPTIONS, handler as PATCH, handler as POST, handler as PUT };
