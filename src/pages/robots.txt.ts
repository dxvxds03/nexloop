import type { APIRoute } from 'astro';

import { isProduction } from '../lib/env';

export const GET: APIRoute = () =>
  new Response(
    isProduction
      ? 'User-agent: *\nAllow: /\n\nSitemap: https://nexloop.eu/sitemap.xml\n'
      : 'User-agent: *\nDisallow: /\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
