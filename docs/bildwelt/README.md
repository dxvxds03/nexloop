# Bildwelt NEXLOOP

Regeln für alle Bilder auf nexloop.eu, im Blog und auf Social Media. Ergänzt das Markenbuch (Farben, Schrift, Siegel).

## Drei Bildarten

| Art | Wofür | Wo |
| --- | --- | --- |
| **Technische Zeichnung** (Hauptbildart) | Erklären: Zellaufbau, Modul, Recyclingprozess, Datenfluss, Siegel | `public/bilder/zeichnungen/*.svg`, Quelle `scripts/bildwelt/zeichnungen.mjs` |
| **Linienillustration** (vorhanden) | Menschen und Szenen mit Witz, auf Lime-Kreis (`.ill`) | `public/img/*.webp` |
| **Stockfoto** | Realität zeigen: Anlagen, Altbatterien, E-Mobilität, Rohstoffabbau | `public/bilder/fotos/`, Liste `docs/bildwelt/fotos.json` |

Faustregel je Seitenabschnitt: höchstens eine Bildart. Zeichnung erklärt, Foto beweist, dass es das Thema wirklich gibt.

## Technische Zeichnungen
- Isometrisch (30°), Konturen Tiefgrün `#14261C`, 2,2 px. Flächen weiß, Schattenseiten Nebel `#EEF3E6`.
- Lime `#B5E34B` nur als Akzent (eine Fläche oder ein Kreis je Zeichnung), nie als Schriftfarbe.
- GEA-Blau `#0303B0` ausschließlich für Daten: gestrichelte Pfeile, Datenpillen, BMS.
- Blattgrün `#2E7D4F` gepunktet für Geld.
- Beschriftung in IBM Plex Mono 13 px mit Führungslinie und Ankerpunkt, Fachbegriffe auf Deutsch.
- Siegel heißt **Built for Recycling** (mit T). Auf Batterien klebt es immer auf **silberner Glitzerfolie** (`url(#glitzer)`).
- Fakten in Zeichnungen nur mit Quelle (z. B. Rezyklatquoten: VO (EU) 2023/1542, Art. 8). Schematisch heißt: „nicht maßstäblich“ dazuschreiben.
- Auf der Website inline einbinden, damit die Schriften greifen: `<Zeichnung name="recyclingprozess-lfp" />` (`src/bildwelt/Zeichnung.astro`). Für OG und Web-Raster: `public/bilder/zeichnungen/raster/` (WebP, AVIF in 2-facher Auflösung). PNG für Social-Uploads liegen in `docs/bildwelt/raster/`.

## Stockfotos
- Nur Unsplash-Lizenz oder Pexels-Lizenz, **keine** Unsplash+-Bilder, keine KI-Bilder.
- Keine erkennbaren Marken oder Logos im Bild, keine Personen, die wie Kundschaft oder Team wirken sollen. Fotos sind Themenbilder, keine Belege.
- Bildsprache: Tageslicht oder kühles Hallenlicht, ruhige Flächen, nah am Material. Keine Symbolbilder (grüne Glühbirne, Hand mit Erdkugel).
- Ausgabe: `node scripts/bildwelt/fotos-holen.mjs` lädt alle Fotos aus `fotos.json`, schneidet sie auf das Format zu und schreibt je 800 und 1600 px in AVIF und WebP plus JPEG. Danach `LIZENZEN.md` prüfen und jedes Foto ansehen, Status in `fotos.json` auf „geprüft“ setzen.
- Einbinden: `<Foto name="industriebatterien-pruefung" />` (`src/bildwelt/Foto.astro`), Hero mit `eager`.
- Urheber im Impressum unter „Bildnachweise“ nennen (Liste aus `LIZENZEN.md`).

## Alt-Texte
- Jedes Bild bekommt einen Alt-Text, der den Inhalt beschreibt, nicht „Bild von“. Zeichnungen: was dargestellt ist und welche Aussage sie trägt.
- Rein dekorative Bilder: `alt=""` bzw. `<Zeichnung dekorativ />`.
- Alt-Texte der Zeichnungen stehen in `scripts/bildwelt/zeichnungen.mjs` und landen beim Bauen in `src/bildwelt/zeichnungen.json`.

## Formate
| Einsatz | Format | Größe |
| --- | --- | --- |
| Blog-Titelbild | 16:9 WebP | 1920 × 1080 (`public/img/wissen/<slug>.webp`) |
| Hero Zielgruppenseite | 16:9 oder 4:3 | 1600 px breit, AVIF + WebP |
| Karte / Teaser | 3:2 | 800 px |
| Instagram Feed | 4:5 | 1080 × 1350 |
| LinkedIn Post | 1,91:1 | 1200 × 627 |

## Neu bauen
```bash
npm install
node scripts/bildwelt/bauen.mjs            # alle Zeichnungen + Raster + Blog-Titelbilder (Raster brauchen Playwright)
node scripts/bildwelt/bauen.mjs --nur datenfluss-siegel
node scripts/bildwelt/fotos-holen.mjs      # Stockfotos (braucht Internetzugang zu unsplash.com und pexels.com)
```
