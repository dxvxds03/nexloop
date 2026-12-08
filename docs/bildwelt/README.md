# Bildwelt NEXLOOP

Regeln für alle Bilder auf nexloop.eu, im Blog und auf Social Media. Ergänzt das Markenbuch (Farben, Schrift, Siegel). Zwei Bildarten, sonst nichts:

1. **Illustrationen** aus unserer eigenen Serie (Hauptbildart). Handgezeichnet wirkende schwarze Konturen, weiße Füllung, transparenter Hintergrund. Auf der Seite stehen sie immer auf einem Lime-Kreis (`.ill` in `src/styles/global.css`).
2. **Fotos** von Stockseiten mit freier Lizenz, für Realität: Anlagen, Hallen, Altbatterien, Rohstoffabbau.

Technische Zeichnungen, 3D-Renderings und KI-Fotos verwenden wir nicht.

## Illustrationen

- Liegen als WebP (max. 1000 px, Alpha) unter `public/img/illus/<motiv>.webp`.
- Quelle: Davids PNG-Serie (`batterie-grafiken/NN-<motiv>.png`). Neu umrechnen:
  `node scripts/bildwelt/illustrationen.mjs <ordner-mit-pngs>`
- Immer auf Lime-Kreis oder Nebel-Fläche, nie auf Fotos.
- Pro Fläche ein Hauptmotiv, höchstens zwei kleine Nebenmotive.
- Neue Motive im selben Stil generieren, Prompts in `PROMPTS.md`.
- Alt-Text: „Illustration: …“ beschreibt, was zu sehen ist. Rein schmückende Bilder bekommen `alt=""`.

## Blog-Titelbilder

- 16:9, 1920 × 1080 WebP unter `public/img/wissen/<slug>.webp`, im Frontmatter `image` und `imageAlt`.
- Aufbau: Nebel-Hintergrund, großer Lime-Kreis, 1 Hauptmotiv plus 1 bis 2 Nebenmotive aus der Serie. Beim Siegel-Artikel das echte Siegel (Level 3).
- Zusammenstellung und Alt-Texte in `scripts/bildwelt/titelbilder.mjs`, bauen mit
  `node scripts/bildwelt/titelbilder.mjs` (Playwright + sharp).

## Fotos

- Kandidaten, Alt-Texte, Fotografen und Lizenzen in `fotos.json`. Daraus entsteht `LIZENZEN.md`.
- Nur Unsplash-Lizenz (nicht Unsplash+) oder Pexels-Lizenz. Namensnennung freiwillig, wir führen sie trotzdem in `LIZENZEN.md`.
- Keine erkennbaren Marken oder Logos, keine Gesichter in Nahaufnahme, kein Foto als Kunde, Partner oder Team ausgeben.
- Bildunterschriften beschreiben nur, was zu sehen ist. Nie behaupten, das sei unsere Anlage.
- Ausgabe unter `public/bilder/fotos/<datei>-{800,1600}.{avif,webp}` plus `-1600.jpg`. Einbau mit `src/bildwelt/Foto.astro`:
  `<Foto name="recyclinganlage-foerderband" sizes="(min-width: 900px) 50vw, 100vw" />`
- Laden: unsplash.com und pexels.com sind aus der Claude-Cloud gesperrt. Auf einem eigenen Rechner:
  `node scripts/bildwelt/fotos-holen.mjs` (lädt und rechnet um) oder mit bereits geladenen JPEGs
  `node scripts/bildwelt/fotos-holen.mjs --aus <ordner>` (Datei je Foto `<datei>.jpg`).
- Text auf Fotos nur mit Tiefgrün-Overlay, sonst Fotos unverändert lassen.

## Farben

Tiefgrün #14261C, Lime #B5E34B (nur Fläche), Blattgrün #2E7D4F (Geld), GEA-Blau #0303B0 (nur Daten), Nebel #EEF3E6. Das Siegel heißt „Built for Recycling“; auf Batterien klebt es auf silberner Glitzerfolie.
