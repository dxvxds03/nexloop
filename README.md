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

## Cloudflare-Einstellungen (Workers Builds)

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`
