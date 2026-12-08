# Bildliste je Seite

Vorschlag, welches Bild wo hingehört. Den Einbau machen die Seiten selbst. „Illu“ heißt `public/img/illus/<name>.webp` auf Lime-Kreis, „Foto“ heißt `<Foto name="…" />`.

## Startseite `/`

| Stelle | Bild |
|---|---|
| Hero | Foto `rundzellen-nah` als ruhiger Hintergrund mit Tiefgrün-Overlay, oder Illu `mensch-mit-grosser-batterie` |
| Problem | Foto `elektroschrott` und `tagebau-luftbild` (4:5 nebeneinander) |
| Zielgruppen | Illu `batteriewerk` (Hersteller), `maschine-mit-datenbox-schloss` (Recycler), `alte-batterien` (Endkunden) |
| Kreislauf | Illu `kreislaufpfeil` |

## Hersteller `/hersteller`

| Stelle | Bild |
|---|---|
| Hero | Foto `e-auto-batteriekomponenten` |
| Daten hinterlegen | Foto `ingenieurin-laptop` |
| Fertigung | Foto `fertigung-maschine` |
| Vertrauen / Recht | Illu `paragraf`, `eu-flagge` |
| Preise | Illu `euro-muenzen` |

## Recycler `/recycler`

| Stelle | Bild |
|---|---|
| Hero | Foto `industriebatterien-pruefung` |
| Prozess | Foto `recyclinganlage-foerderband`, `foerderband-arbeiter` |
| Wareneingang | Foto `altbatterien-handschuh` |
| Datenzugang | Foto `platine-nah`, Illu `maschine-mit-datenbox-schloss` |
| Rohstoffe | Illu `black-mass`, `lithium`, `graphit` |

## Akku-Check `/akku-check`

| Stelle | Bild |
|---|---|
| Einstieg | Foto `akku-sammelbox` |
| Ergebnis | Foto `elektroschrott` oder Illu `recycling-symbol` |

## Siegel `/siegel`

Siegel-SVG aus `src/components/Seal.astro`, dazu Illu `siegel-stempel-leer` oder `mensch-mit-grosser-batterie`.

## Über uns `/ueber-uns`

Foto `foerderband-arbeiter` (Problem), Illu `handschlag`, `weltkugel`. Keine Teamfotos aus Stock.

## Blog `/blog/<slug>` (Titelbilder fertig)

| Artikel | Titelbild |
|---|---|
| batteriepass-2027 | Illu `lfp-batterie` + `paragraf` + `lupe` |
| rezyklatanteil-batterien-2031 | Illu `alte-batterien` + `sanduhr` + `lithium` |
| lithium-recycling-quote | Illu `zentrifuge-separator` + `black-mass` + `lithium` |
| lfp-batterien-recycling | Illu `lfp-batterie` + `eisen` + `phosphor` |
| e-bike-akku-entsorgen | Illu `alte-batterien` + `gefahrensymbol` + `recycling-symbol` (bis es eine E-Bike-Illustration gibt) |
| built-for-recycling-siegel | Illu `mensch-mit-grosser-batterie` + Siegel Level 3 |

Im Artikeltext passen zusätzlich: Batteriepass → Foto `e-auto-batteriekomponenten`; Rezyklat → `tagebau-luftbild`, `e-auto-laden`; Lithium → `recyclinganlage-foerderband`, `verdunstungsbecken` (nur als „Rohstoffabbau“ beschriften); LFP → `rundzellen-nah`; E-Bike → `akku-sammelbox`.

## Social Media

Fotos 4:5 (`akku-sammelbox`, `elektroschrott`, `foerderband-arbeiter`, `tagebau-luftbild`) für Instagram, 16:9 für LinkedIn. Illustrationen auf Lime-Kreis für Wissens-Posts. Vorlagen in `docs/social/`.

## Feste Bildplätze für das Seitendesign

Zuschnitte aus den Stockfotos, gebaut mit `node scripts/bildwelt/plaetze.mjs <ordner-mit-jpgs>` aus `plaetze.json`. Je Platz `public/bilder/fotos/<name>.jpg` (≤ 300 KB) und `.webp`. Urheber und Lizenz stehen beim Quellfoto in `LIZENZEN.md`.

| Platz | Größe | Quellfoto |
|---|---|---|
| hero-start | 2400 × 1400 | recyclinganlage-foerderband (Himmel oben frei für die Wortmarke) |
| hero-hersteller | 2400 × 1400 | ingenieurin-laptop |
| hero-recycler | 2400 × 1400 | industriebatterien-pruefung |
| hero-akku-check | 2000 × 1167 | akku-sammelbox |
| karte-zelle | 1200 × 900 | rundzellen-nah |
| karte-modul | 1200 × 900 | e-auto-batteriekomponenten |
| karte-schwarzmasse | 1200 × 900 | foerderband-arbeiter |
| karte-labor | 1200 × 900 | labor-laptop |
| karte-logistik | 1200 × 900 | altbatterien-handschuh |
| karte-scan | 1200 × 900 | lager-scan |

Noch ohne passendes freies Foto: Zellfertigung/Modulmontage, Gitterboxen mit Altbatterien, E-Bike ohne Markenlogo. Kandidaten auf Unsplash sind dort fast alle Unsplash+ (nicht erlaubt).
