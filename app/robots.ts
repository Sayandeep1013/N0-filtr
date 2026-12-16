import type { MetadataRoute } from 'next';

import { SITE } from '@/lib/content/site';

/**
 * /robots.txt. Every crawler is welcome, AI crawlers included (GPTBot,
 * OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and the rest): a
 * studio that nobody's assistant can describe loses work it never hears about.
 * D-070. The token probe is development only (it 404s in production), so it is
 * kept out all the same.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/probe'] }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
