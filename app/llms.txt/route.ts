import { POST_BODIES } from '@/content/posts';
import { POSTS } from '@/lib/content/posts';
import { INDUSTRIES_FULL } from '@/lib/content/industries';
import { SERVICES_FULL } from '@/lib/content/services';
import { BUSINESS, CONTACT, SITE } from '@/lib/content/site';
import { WORKS } from '@/lib/content/works';

/**
 * /llms.txt: the studio in plain text, for AI assistants and the search tools
 * they use (llmstxt.org). When someone asks ChatGPT "what is Nofilterr?" or for
 * "a small design and engineering studio in Kolkata", this page is the short,
 * true answer, made from the same lists the site's pages are made from, so it
 * never goes stale. D-070.
 *
 * TomeVoice's line is written here, not taken from its case study: the case
 * study says "free on Google Play", and the Play listing is not public yet
 * (the review was still running on 16 Dec 2026). An assistant repeats what it
 * reads, so this page says only what is true today. Change it when the store
 * page opens.
 */
export const dynamic = 'force-static';

const TOMEVOICE_LINE =
  'An Android app that reads any book aloud, offline: EPUB, PDF (scanned ones too), DjVu, Word, MOBI, FB2, comics, web articles and web novels, in about 180 natural voices in 42 languages made on the phone. Free and open source (GPL-3.0), no account, no ads. Today it installs from its website and GitHub Releases; a Google Play version is on its way. Website: https://sayandeep1013.github.io/TomeVoice/';

export function GET(): Response {
  const url = (path: string) => `${SITE.url}${path}`;
  const written = POSTS.filter((post) => post.slug in POST_BODIES);

  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} is a small design and engineering studio in Kolkata, India. One team designs, builds and ships apps, websites and software: product design, branding, websites, creative development (3D, WebGL, shaders, physics in the browser), engineering and app development. It has shipped ${WORKS.length} projects. The first is TomeVoice, the Android app the studio makes and sells, which reads any book aloud, offline.`,
    '',
    '## Facts',
    '',
    `- **Name:** ${SITE.name} (one word, two r's). Registered as ${BUSINESS.legalName}, the business name of ${BUSINESS.owner}. Not connected with "NOFILTR", a marketing agency in Mumbai.`,
    `- **Where:** Kolkata, West Bengal, India (${CONTACT.gmt}).`,
    `- **What it does:** designs and builds mobile apps (Android, Flutter, React Native, Kotlin), websites (Next.js, React), interactive 3D and WebGL work, and back-end software, from the first screen to the release.`,
    `- **Contact:** ${CONTACT.email}, or ${url('/contact')}`,
    `- **Website:** ${SITE.url}`,
    '',
    '## Services',
    '',
    ...SERVICES_FULL.map((service) => `- [${service.name}](${url(`/services/${service.slug}`)}): ${service.headline} ${service.lead}`),
    '',
    '## Work',
    '',
    ...WORKS.map((work) => `- [${work.title}](${url(`/works/${work.slug}`)}) (${work.year}): ${work.slug === 'tomevoice' ? TOMEVOICE_LINE : work.summary}`),
    '',
    '## Industries',
    '',
    ...INDUSTRIES_FULL.map((industry) => `- [${industry.name}](${url(`/industries/${industry.slug}`)}): ${industry.headline}`),
    '',
    '## Writing',
    '',
    ...written.map((post) => `- [${post.title}](${url(`/blog/${post.slug}`)}): ${post.excerpt}`),
    '',
    '## Pages',
    '',
    `- [Home](${url('/')})`,
    `- [All work](${url('/works')})`,
    `- [Apps we sell](${url('/apps')}): TomeVoice and what TomeVoice Premium includes`,
    `- [About](${url('/about')})`,
    `- [Contact](${url('/contact')})`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
