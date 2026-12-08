// NEXLOOP App-Prototyp auf app.nexloop.eu: Login über Supabase Auth (E-Mail + Passwort),
// danach liefert der Worker die statischen Seiten aus dist/ aus. Ohne gültige Sitzung geht
// jede Anfrage auf /login. Neue Konten gibt es nur über das Supabase-Dashboard (Registrierung aus).

interface Env {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  SUPABASE_KEY: string; // Publishable Key (sb_publishable_…)
}

const AT = 'nx_at'; // Access Token (JWT, ca. 1 h)
const RT = 'nx_rt'; // Refresh Token
const RT_MAX_AGE = 60 * 60 * 24 * 30;

// Ohne Login erreichbar: Login-Seite und was sie zum Anzeigen braucht.
const PUBLIC = [/^\/login\/?$/, /^\/logout\/?$/, /^\/fonts\//, /^\/favicon\./, /^\/icon-/, /^\/apple-touch-icon\.png$/, /^\/robots\.txt$/, /^\/app\.webmanifest$/];

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    let res: Response;

    if (!env.SUPABASE_URL || !env.SUPABASE_KEY) {
      res = new Response('Login ist noch nicht eingerichtet (SUPABASE_URL / SUPABASE_KEY fehlen).', { status: 503 });
    } else if (path === '/login' || path === '/login/') {
      res = req.method === 'POST' ? await login(req, env, url) : loginPage(safeNext(url.searchParams.get('next')));
    } else if (path === '/logout' || path === '/logout/') {
      res = await logout(req, env);
    } else if (PUBLIC.some((r) => r.test(path))) {
      res = await env.ASSETS.fetch(req);
    } else {
      const session = await checkSession(req, env);
      if (!session.ok) {
        res = redirect(`/login?next=${encodeURIComponent(path + url.search)}`, clearCookies());
      } else {
        const asset = await env.ASSETS.fetch(req);
        res = new Response(asset.body, asset);
        res.headers.set('Cache-Control', 'private, no-store');
        for (const c of session.setCookies) res.headers.append('Set-Cookie', c);
      }
    }

    res = new Response(res.body, res);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Referrer-Policy', 'same-origin');
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('X-Frame-Options', 'DENY');
    return res;
  },
} satisfies ExportedHandler<Env>;

// ---------- Sitzung ----------

type Session = { ok: true; setCookies: string[] } | { ok: false };

async function checkSession(req: Request, env: Env): Promise<Session> {
  const cookies = parseCookies(req.headers.get('Cookie'));
  const at = cookies[AT];
  if (at && (await verifyJwt(at, env))) return { ok: true, setCookies: [] };
  const rt = cookies[RT];
  if (!rt) return { ok: false };
  const tokens = await auth(env, 'token?grant_type=refresh_token', { refresh_token: rt });
  if (!tokens) return { ok: false };
  return { ok: true, setCookies: sessionCookies(tokens) };
}

async function login(req: Request, env: Env, url: URL): Promise<Response> {
  const form = await req.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const next = safeNext(String(form.get('next') ?? url.searchParams.get('next') ?? '/'));
  if (!email || !password) return loginPage(next, 'Bitte E-Mail und Passwort eingeben.', email, 400);
  const tokens = await auth(env, 'token?grant_type=password', { email, password });
  if (!tokens) return loginPage(next, 'E-Mail oder Passwort stimmt nicht.', email, 401);
  return redirect(next, sessionCookies(tokens));
}

async function logout(req: Request, env: Env): Promise<Response> {
  const at = parseCookies(req.headers.get('Cookie'))[AT];
  if (at) {
    await fetch(`${env.SUPABASE_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${at}` },
    }).catch(() => {});
  }
  return redirect('/login', clearCookies());
}

type Tokens = { access_token: string; refresh_token: string; expires_in: number };

async function auth(env: Env, endpoint: string, body: unknown): Promise<Tokens | null> {
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/${endpoint}`, {
    method: 'POST',
    headers: { apikey: env.SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!r?.ok) return null;
  const t = (await r.json()) as Tokens;
  return t.access_token && t.refresh_token ? t : null;
}

const cookie = (name: string, value: string, maxAge: number) =>
  `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
const sessionCookies = (t: Tokens) => [cookie(AT, t.access_token, t.expires_in || 3600), cookie(RT, t.refresh_token, RT_MAX_AGE)];
const clearCookies = () => [cookie(AT, '', 0), cookie(RT, '', 0)];

function parseCookies(h: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (h ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

function redirect(to: string, setCookies: string[] = []): Response {
  const res = new Response(null, { status: 303, headers: { Location: to, 'Cache-Control': 'no-store' } });
  for (const c of setCookies) res.headers.append('Set-Cookie', c);
  return res;
}

// Nur Pfade auf dieser Domain, keine fremden Weiterleitungen.
function safeNext(n: string | null): string {
  return n && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/\\') && !n.startsWith('/login') ? n : '/';
}

// ---------- JWT prüfen (Supabase signiert mit ES256/RS256, Schlüssel aus JWKS) ----------

type Jwk = JsonWebKey & { kid?: string; alg?: string };
let jwks: { keys: Jwk[]; at: number } | null = null;

async function getKeys(env: Env): Promise<Jwk[]> {
  if (jwks && Date.now() - jwks.at < 10 * 60 * 1000) return jwks.keys;
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/.well-known/jwks.json`).catch(() => null);
  const keys = r?.ok ? (((await r.json()) as { keys?: Jwk[] }).keys ?? []) : [];
  jwks = { keys, at: Date.now() };
  return keys;
}

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));

async function verifyJwt(token: string, env: Env): Promise<boolean> {
  try {
    const [h, p, s] = token.split('.');
    if (!h || !p || !s) return false;
    const header = JSON.parse(new TextDecoder().decode(b64url(h))) as { alg: string; kid?: string };
    const payload = JSON.parse(new TextDecoder().decode(b64url(p))) as { exp?: number; aud?: string | string[]; role?: string };
    if (!payload.exp || payload.exp * 1000 < Date.now() + 5000) return false;
    if (payload.role !== 'authenticated') return false;

    const jwk = (await getKeys(env)).find((k) => k.kid === header.kid);
    if (!jwk) {
      // Älteres Projekt mit HS256-Secret: Token bei Supabase prüfen lassen.
      const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_KEY, Authorization: `Bearer ${token}` } });
      return r.ok;
    }
    const algo =
      header.alg === 'ES256'
        ? { import: { name: 'ECDSA', namedCurve: 'P-256' }, verify: { name: 'ECDSA', hash: 'SHA-256' } }
        : header.alg === 'RS256'
          ? { import: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, verify: { name: 'RSASSA-PKCS1-v1_5' } }
          : null;
    if (!algo) return false;
    const key = await crypto.subtle.importKey('jwk', jwk, algo.import, false, ['verify']);
    return await crypto.subtle.verify(algo.verify, key, b64url(s), new TextEncoder().encode(`${h}.${p}`));
  } catch {
    return false;
  }
}

// ---------- Login-Seite ----------

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function loginPage(next: string, error = '', email = '', status = 200): Response {
  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anmelden – NEXLOOP Prototyp</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#14261C">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<style>
@font-face { font-family: "Bricolage Grotesque"; font-weight: 200 800; font-display: swap; src: url(/fonts/bricolage-latin.woff2) format("woff2"); }
@font-face { font-family: "IBM Plex Mono"; font-weight: 500; font-display: swap; src: url(/fonts/plexmono-500-latin.woff2) format("woff2"); }
:root { --ink: #14261C; --lime: #B5E34B; --bg: #fff; --fg: #14261C; --muted: #5C6B62; --line: #DCE4D3; color-scheme: light dark }
@media (prefers-color-scheme: dark) { :root { --bg: #0F1C15; --fg: #EAF2E3; --muted: #A3B3A8; --line: #2A3C31 } }
* { box-sizing: border-box }
body { margin: 0; min-height: 100svh; display: grid; place-items: center; background: var(--bg); color: var(--fg); font-family: "Bricolage Grotesque", Arial, sans-serif; padding: 24px }
main { width: 100%; max-width: 380px }
.wm { font-weight: 800; font-size: 44px; letter-spacing: -0.035em; display: inline-flex; align-items: baseline }
.wm svg { height: .78em; width: 1.53em; margin: 0 .06em 0 .03em; overflow: visible }
.wm path { fill: none; stroke: currentColor; stroke-width: 21; stroke-linejoin: round }
.wm circle { fill: var(--lime) }
.eyebrow { font-family: "IBM Plex Mono", monospace; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted) }
p { color: var(--muted); line-height: 1.5 }
form { display: grid; gap: 14px; margin-top: 24px }
label { display: grid; gap: 6px; font-weight: 600 }
input { font: inherit; padding: 12px 14px; border: 1px solid var(--line); border-radius: 10px; background: transparent; color: inherit }
input:focus { outline: 2px solid var(--lime); outline-offset: 1px }
button { font: inherit; font-weight: 700; padding: 13px 18px; border: 0; border-radius: 999px; background: var(--lime); color: var(--ink); cursor: pointer; margin-top: 6px }
.err { background: #fde8e4; color: #7a1d0c; padding: 10px 14px; border-radius: 10px; margin: 0 }
a { color: inherit }
</style>
</head>
<body>
<main>
  <span class="wm" role="img" aria-label="NEXLOOP">NEXL<svg viewBox="-4 -4 212 108" aria-hidden="true"><path d="M100 50 C 84 22, 66 12, 50 12 C 26 12, 11 30, 11 50 C 11 70, 26 88, 50 88 C 66 88, 84 78, 100 50 C 116 22, 134 12, 150 12 C 174 12, 189 30, 189 50 C 189 70, 174 88, 150 88 C 134 88, 116 78, 100 50 Z"/><circle cx="189" cy="50" r="12.5"/></svg>P</span>
  <p class="eyebrow">Prototyp · nur für eingeladene Nutzer</p>
  <form method="post" action="/login">
    ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}
    <input type="hidden" name="next" value="${esc(next)}">
    <label>E-Mail<input type="email" name="email" autocomplete="username" required value="${esc(email)}" autofocus></label>
    <label>Passwort<input type="password" name="password" autocomplete="current-password" required></label>
    <button type="submit">Anmelden</button>
  </form>
  <p style="font-size:14px;margin-top:28px">Kein Zugang? Der Prototyp ist ein Studienprojekt mit fiktiven Daten. Mehr auf <a href="https://nexloop.eu/">nexloop.eu</a>.</p>
</main>
</body>
</html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
