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

| Branch | Umgebung | Domain |
| --- | --- | --- |
| `main` | Production | nexloop.eu |
| `preview` | Vorschau für unveröffentlichte Änderungen | preview.nexloop.eu |

**Regel für alle:** Nie direkt auf `main` pushen (ist geschützt). Änderungen auf `preview` pushen (Standard-Branch) und auf preview.nexloop.eu ansehen. Veröffentlichen: Pull Request `preview` → `main` und mergen.
Vorschauen sind für Suchmaschinen gesperrt (`noindex`, eigene robots.txt).
Jeder weitere Branch bekommt über Cloudflare Previews automatisch eine eigene Vorschau unter `<branch>.nexloop.eu`.

## Cloudflare-Einstellungen (Workers Builds, Worker `nexloop`)

- Production (Branch `main`): Build `npm run build`, Deploy `npx wrangler deploy`
- Previews (alle anderen Branches): Build `npm run build`, Deploy `npx wrangler preview`
