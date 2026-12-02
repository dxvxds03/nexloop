import type { APIRoute } from 'astro';

// Vorschau-Builds (jeder Branch außer main) sperren Suchmaschinen komplett aus.
const isProduction = (process.env.WORKERS_CI_BRANCH ?? 'main') === 'main';

export const GET: APIRoute = () =>
  new Response(
    isProduction
      ? 'User-agent: *\nAllow: /\n\nSitemap: https://nexloop.eu/sitemap.xml\n'
      : 'User-agent: *\nDisallow: /\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
