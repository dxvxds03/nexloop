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

`preview` ist der Live-Branch: jeder Push auf `preview` geht direkt auf nexloop.eu (und zusätzlich auf preview.nexloop.eu).
Jeder andere Branch bekommt über Cloudflare Previews eine eigene Vorschau unter `<branch>.nexloop.eu`, die für Suchmaschinen gesperrt ist.
Für größere Änderungen also einen eigenen Branch anlegen, auf `<branch>.nexloop.eu` prüfen und dann nach `preview` mergen.

Ob ein Build Production ist, steuert die Build-Variable `NEXLOOP_ENV=production` (nur im Produktions-Build gesetzt, siehe `src/lib/env.ts`).

## Cloudflare-Einstellungen (Workers Builds, Worker `nexloop`)

- Production (Branch `preview`, Build-Variable `NEXLOOP_ENV=production`): Build `npm run build`, Deploy `npx wrangler deploy`
- Previews (alle anderen Branches): Build `npm run build`, Deploy `npx wrangler preview`
