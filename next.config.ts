import type { NextConfig } from 'next';

// Which sites may appear inside a frame on LetsVibeAI. This also stops a learner's
// Studio app from sending its own frame to an outside (possibly fake) page.
// To embed another service, add its address here.
// The preview address runs learners' full apps, on a separate site from this one (see src/middleware.ts).
const preview = process.env.STUDIO_PREVIEW_ORIGIN || 'https://letsvibeai-inky.vercel.app';
const frames = `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com ${preview}`;
// On the preview address, addresses such as /products belong to the learner's app.
const missing = [{ type: 'host' as const, value: new URL(preview).hostname.replaceAll('.', '\\.') }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets src/middleware.ts pass on a learner's app's requests exactly as they were asked.
  skipMiddlewareUrlNormalize: true,
  images: { unoptimized: true },
  // Old or guessed addresses that people still open.
  async redirects() {
    return ['/product', '/products'].map((source) => ({ source, destination: '/pricing', permanent: false, missing }));
  },
  async headers() {
    return [{ source: '/:path*', missing, headers: [{ key: 'Content-Security-Policy', value: frames }] }];
  },
};

export default nextConfig;
