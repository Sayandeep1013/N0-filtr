import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // The verification harness reads the build manifest; keep output deterministic.
  productionBrowserSourceMaps: false,

  // verify:visual screenshots the dev server. The dev tools indicator paints a
  // floating badge over the bottom-left corner of every capture, which at 390
  // lands on top of real content. Off, so the contact sheet shows the page.
  devIndicators: false,

  /* D-067. The site lived at n0-filtr.vercel.app before it had a domain, and
     that address is in links and search results. Send it — every path — to the
     same page on nofilterr.in, permanently. Matched on that one host only, so
     Vercel's per-deploy preview URLs (n0-filtr-<hash>-….vercel.app) still serve
     the preview instead of bouncing to production. */
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'n0-filtr.vercel.app' }],
        destination: 'https://nofilterr.in/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
