# NEXLOOP App-Prototyp für Recycler

Klickbarer Prototyp auf **app.nexloop.eu**. Offener Link ohne Login, aber nicht indexiert
(`X-Robots-Tag: noindex` aus `worker/index.ts`, `robots.txt` sperrt alles). Alle Daten sind fiktiv (`src/data.ts`).

| Adresse | Inhalt |
|---|---|
| `/` | Geführte Präsentation: Intro, 9 Schritte, die echte App spielt mit. Überspringen: Knopf 3 s gedrückt halten. |
| `/app` | Die App direkt: Leitstand, Chargen (Kern: `CH-2612-07`), Batterien, Anlage |
| `/scanner` | Ansicht für Handgerät/Handy, mit echter Kamera (QR, jsQR, lokal) |

Technik: Vite, React, TypeScript, eigenes CSS im NEXLOOP-CI. Statischer Build in `dist/`,
ausgeliefert vom Worker `nexloop-app` (Static Assets, SPA-Fallback). Deploy über Workers Builds
(Trigger „nexloop-app main“, Root `apps/app`, `npm run build` + `npx wrangler deploy`).

```sh
npm install
npm run dev      # lokal
npm run build    # Typprüfung + Build
```
