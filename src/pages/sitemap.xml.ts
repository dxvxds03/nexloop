import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, SITEMAP_PAGES } from '../lib/site';

export const GET: APIRoute = async () => {
  const posts = await getCollection('wissen', (p) => !p.data.draft);
  const urls = [...SITEMAP_PAGES, ...posts.map((p) => `/wissen/${p.id}/`)];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((p) => `  <url><loc>${SITE.url}${p}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
