import type { MetadataRoute } from 'next';

import { POST_BODIES } from '@/content/posts';
import { INDUSTRIES_FULL } from '@/lib/content/industries';
import { SERVICES_FULL } from '@/lib/content/services';
import { SITE } from '@/lib/content/site';
import { WORKS } from '@/lib/content/works';

/**
 * /sitemap.xml, made from the same lists the routes are made from, so a new
 * work, service, industry or written post is in it the moment it is a page.
 * Blog posts come from POST_BODIES, as in app/blog/[slug]: a post without a
 * body is not a route. D-070.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE.url}${path}`,
    priority,
  });

  return [
    page('/', 1),
    page('/works', 0.9),
    ...WORKS.map((work) => page(`/works/${work.slug}`, work.slug === 'tomevoice' ? 0.9 : 0.7)),
    page('/apps', 0.9),
    page('/services', 0.8),
    ...SERVICES_FULL.map((service) => page(`/services/${service.slug}`, 0.7)),
    ...INDUSTRIES_FULL.map((industry) => page(`/industries/${industry.slug}`, 0.6)),
    page('/about', 0.8),
    page('/blog', 0.6),
    ...Object.keys(POST_BODIES).map((slug) => page(`/blog/${slug}`, 0.6)),
    page('/contact', 0.7),
    page('/privacy', 0.3),
    page('/terms', 0.3),
    page('/refund-policy', 0.3),
  ];
}
