import type { NextConfig } from 'next';

// Which sites may appear inside a frame on LetsVibeAI. This also stops a learner's
// Studio app from sending its own frame to an outside (possibly fake) page.
// To embed another service, add its address here.
const frames = "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // Old or guessed addresses that people still open.
  async redirects() {
    return ['/product', '/products'].map((source) => ({ source, destination: '/pricing', permanent: false }));
  },
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy', value: frames }] }];
  },
};

export default nextConfig;
