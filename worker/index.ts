// NEXLOOP-Worker: liefert die statische Astro-Seite aus und nimmt unter /api/lead Formulare an.
// Gespeichert wird in D1 (Tabelle leads, siehe migrations/). Newsletter-Adressen kommen hier nie an.

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
}

const FORMS = new Set(['pilot-hersteller', 'pilot-recycler', 'akku-check', 'kontakt']);
const SEGMENTS = new Set(['hersteller', 'recycler', 'endkunde', 'allgemein']);
const MAX_BODY = 16 * 1024;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : null);

async function handleLead(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);

  // Nur Anfragen von der eigenen Seite (nexloop.eu oder Vorschau-Subdomain) annehmen.
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== url.host) return json({ ok: false, error: 'origin' }, 403);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ ok: false, error: 'size' }, 413);

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'json' }, 400);
  }

  // Honeypot: Bots füllen das versteckte Feld "website" aus. Wir antworten freundlich und speichern nichts.
  if (str(body.website)) return json({ ok: true });

  const form = str(body.form, 40);
  if (!form || !FORMS.has(form)) return json({ ok: false, error: 'form' }, 400);
  const segment = str(body.segment, 20);
  const fields = body.fields && typeof body.fields === 'object' ? body.fields : {};
  const utm = (body.utm && typeof body.utm === 'object' ? body.utm : {}) as Record<string, unknown>;

  await env.DB.prepare(
    `INSERT INTO leads (form, segment, variant, page, utm_source, utm_medium, utm_campaign, utm_content, data, host)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      form,
      segment && SEGMENTS.has(segment) ? segment : null,
      str(body.variant, 20),
      str(body.page, 200),
      str(utm.utm_source, 100),
      str(utm.utm_medium, 100),
      str(utm.utm_campaign, 100),
      str(utm.utm_content, 100),
      JSON.stringify(fields).slice(0, 8000),
      url.host,
    )
    .run();

  return json({ ok: true });
}

// Videos mit Byte-Ranges ausliefern: Static Assets antworten auf Range-Anfragen nur mit 200,
// Safari und iOS spielen MP4 aber nur bei 206-Antworten ab.
async function handleVideo(request: Request, env: Env): Promise<Response> {
  const res = await env.ASSETS.fetch(new Request(request.url, { method: 'GET' }));
  if (!res.ok) return res;
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const headers = new Headers({
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
  });
  const range = request.headers.get('Range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (m[1] === '' && m[2] === '')) {
    headers.set('Content-Length', String(size));
    return new Response(request.method === 'HEAD' ? null : buf, { status: 200, headers });
  }
  let start: number, end: number;
  if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), { status: 206, headers });
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/lead' || pathname === '/api/lead/') {
      try {
        return await handleLead(request, env);
      } catch (err) {
        console.error('lead failed', err);
        return json({ ok: false, error: 'server' }, 500);
      }
    }
    if (pathname.startsWith('/videos/') && pathname.endsWith('.mp4')) return handleVideo(request, env);
    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404);
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
