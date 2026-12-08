# NEXLOOP Website

Smoke-Test-Website für NEXLOOP (fiktives Projekt). Neubau auf Branch `relaunch`, Konventionen in [docs/KONVENTIONEN.md](docs/KONVENTIONEN.md).

- Astro (statisch, `dist/`) + Cloudflare Worker `nexloop` (`worker/index.ts`): liefert die Seite aus, `/api/lead` speichert Formulare in D1 `nexloop-leads` (EU).
- Plausible nur im Produktions-Build (`NEXLOOP_ENV=production`), Vorschauen loggen Events in die Konsole.
- `main` ist der Live-Branch (nexloop.eu). Branch-Vorschauen sind abgeschaltet, nur nexloop.eu und app.nexloop.eu.

```sh
npm install
npm run dev                                   # Astro lokal (ohne /api)
npx wrangler d1 migrations apply nexloop-leads --local
npm run preview                               # Build + Worker lokal inkl. /api/lead
```

Formulardaten exportieren:
```sh
npx wrangler d1 execute nexloop-leads --remote --command "SELECT * FROM leads WHERE host='nexloop.eu'" --json
```
