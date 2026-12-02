# NEXLOOP Website

Smoketest-Website für NEXLOOP (Uni-Projekt Corporate Entrepreneurship II, Universität Paderborn).
Aktuell: „Diese Website entsteht gerade“-Seite im NEXLOOP-CI.

- Astro (statischer Build nach `dist/`), Seiten in `src/pages/`, Layout in `src/layouts/Base.astro`. Schriften selbst gehostet in `public/fonts/` (keine Google-Fonts-Abrufe, keine Cookies, kein Tracking).
- Hosting: Cloudflare Workers (Static Assets), Worker `nexloop` (Account NEXLOOP), Domains `nexloop.eu` und `www.nexloop.eu` (sobald die Zone aktiv ist).

## Deploy

```sh
npm install
npm run dev      # lokal
npm run deploy   # Build + Deploy auf Cloudflare
```

## Weitere Inhalte

- `prototyp/`: klickbarer Prototyp der Recycling-Datenbank (für Kundeninterviews), eigene Anleitung in `prototyp/README.md`. Wird nicht mit der Website ausgeliefert.

## Branches und Umgebungen

| Branch | Umgebung | Worker | Domain |
| --- | --- | --- | --- |
| `main` | Production | `nexloop` | nexloop.eu, www.nexloop.eu |
| `preview` | Vorschau für unveröffentlichte Änderungen | `nexloop-preview` | preview.nexloop.eu |

Arbeiten: Änderungen auf `preview` pushen und auf preview.nexloop.eu ansehen. Veröffentlichen: `preview` nach `main` mergen.

## Cloudflare-Einstellungen (Workers Builds)

Worker `nexloop` (Production branch `main`):
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

Worker `nexloop-preview` (gleiches Repo, Production branch `preview`):
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy --name nexloop-preview`
