// Liefert den Prototyp als statische Seite aus. Offener Link, aber nie in Suchmaschinen:
// jede Antwort bekommt X-Robots-Tag noindex, robots.txt sperrt alles.
interface Env { ASSETS: { fetch(req: Request): Promise<Response> } }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const res = await env.ASSETS.fetch(request);
    const h = new Headers(res.headers);
    h.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    h.set('X-Content-Type-Options', 'nosniff');
    h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    h.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    h.set('X-Frame-Options', 'SAMEORIGIN');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
};
