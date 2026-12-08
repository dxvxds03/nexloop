# NEXLOOP App-Prototyp (app.nexloop.eu)

Der alte Batterie-Datenbank-Prototyp (fiktive Daten) als eigenes Projekt, getrennt von der Website.
Quelle war der Branch `archiv-2026-12` (`src/pages/app/*`), Pfade laufen jetzt ab `/` statt `/app/`.

- Astro, statischer Build nach `dist/`
- Cloudflare Worker **nexloop-app** (`wrangler.jsonc`), Custom Domain `app.nexloop.eu`
- Jede Anfrage läuft durch `worker/index.ts`: ohne gültige Supabase-Sitzung geht es auf `/login`
- Login mit E-Mail und Passwort über Supabase Auth, Sitzung in HttpOnly-Cookies (`nx_at`, `nx_rt`)
- Überall `noindex` (Meta, `X-Robots-Tag`, `robots.txt`)

## Nutzer einladen
Supabase-Dashboard → Authentication → Users → **Add user → Create new user** (E-Mail + Passwort, „Auto Confirm User“ an).
Unter Authentication → Sign In / Providers muss **„Allow new users to sign up“ aus** sein, sonst könnte sich jeder selbst ein Konto anlegen.

## Lokal
```sh
cd apps/app
npm install
npm run build
npx wrangler dev --local
```
`SUPABASE_URL` und `SUPABASE_KEY` (Publishable Key) stehen in `wrangler.jsonc` unter `vars`.

## Deploy
Workers Builds mit Root-Verzeichnis `apps/app`, Build `npm run build`, Deploy `npx wrangler deploy`, Produktions-Branch `main`.
