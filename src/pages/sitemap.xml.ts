import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, SITEMAP_PAGES } from '../lib/site';

export const GET: APIRoute = async () => {
  const posts = await getCollection('wissen', (p) => !p.data.draft);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  // Artikel tragen ihr Änderungsdatum, die Blog-Übersicht das jüngste davon.
  const newest = posts.map((p) => p.data.updated ?? p.data.date).sort((a, b) => +b - +a)[0];
  const urls: { loc: string; lastmod?: string }[] = [
    ...SITEMAP_PAGES.map((p) => ({ loc: p, lastmod: p === '/blog/' && newest ? iso(newest) : undefined })),
    ...posts.map((p) => ({ loc: `/blog/${p.id}/`, lastmod: iso(p.data.updated ?? p.data.date) })),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${SITE.url}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
      .join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
