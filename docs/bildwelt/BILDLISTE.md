# Bildliste je Seite

Vorschlag, welches Bild wohin gehört. Z = technische Zeichnung (fertig in diesem PR), F = Stockfoto (Kandidat aus `fotos.json`, muss erst geladen und gesichtet werden), I = vorhandene Linienillustration.
Einbau in die Seiten machen die jeweiligen Seiten-Threads, damit niemand fremde Dateien überschreibt.

| Seite | Abschnitt | Bild | Art |
| --- | --- | --- | --- |
| Startseite `/` | Problem | `elektroschrott` oder `tagebau-luftbild` | F |
| | So funktioniert es | `datenfluss-siegel` | Z |
| | Siegel | `siegel-auf-batterie` | Z |
| | Social Proof ersetzen (keine Logos!) | `materialkreislauf` | Z |
| Hersteller `/hersteller/` | Hero | `e-auto-batteriekomponenten` oder `fertigung-maschine` | F |
| | Was das Siegel prüft | `batteriemodul-explodiert` (verschraubte Zellverbinder, Etikett) | Z |
| | Daten hinterlegen | `ingenieurin-laptop` | F |
| | Rücklauf / Rezyklat | `rezyklat-mindestanteile` | Z |
| Recycler `/recycler/` | Hero | `industriebatterien-pruefung` | F |
| | Wareneingang | `wareneingang-scan` | Z |
| | Prozess | `recyclingprozess-lfp` | Z |
| | Anlage | `recyclinganlage-foerderband` | F |
| Siegel `/siegel/` | Kopf | `siegel-auf-batterie` | Z |
| | Level 3 Kriterien | `lfp-zelle-prismatisch`, `batteriemodul-explodiert` | Z |
| Akku-Check `/akku-check/` | Einstieg | `akkus-im-alltag` | Z |
| | Ergebnis | `akku-sammelbox` | F |
| | Wissen | `ebike-akku-offen` | Z |
| Blog `/blog/` | Titelbilder | je Artikel, siehe unten | Z |
| Über uns | Problem | `foerderband-arbeiter` | F |
| | Team | keine Stockfotos als Team. Echte Fotos oder Initialen-Avatare. | – |

## Blog-Titelbilder (eingetragen)
| Artikel | Bild |
| --- | --- |
| batteriepass-2027 | `batteriepass-datenblatt` |
| rezyklatanteil-batterien-2031 | `rezyklat-mindestanteile` |
| lithium-recycling-quote | `recyclingprozess-lfp` |
| lfp-batterien-recycling | `lfp-zelle-schichtaufbau` |
| e-bike-akku-entsorgen | `ebike-akku-offen` |
| built-for-recycling-siegel | `siegel-auf-batterie` |

Im Artikeltext eignen sich zusätzlich: `lfp-zelle-prismatisch` (LFP-Artikel), `wareneingang-scan` (Batteriepass), `datenfluss-siegel` (Siegel-Artikel), `akkus-im-alltag` (E-Bike-Artikel).

## Social Media
| Format | Bild |
| --- | --- |
| Instagram „Wissen“ (4:5) | Raster von `lfp-zelle-schichtaufbau`, `recyclingprozess-lfp`, `rezyklat-mindestanteile` auf Nebel-Fläche |
| Instagram „Akku-Check“ | `akkus-im-alltag`, Foto `akku-sammelbox` |
| Instagram Quadrat | `materialkreislauf` (1080 × 1080, schon im Format) |
| LinkedIn Post | `datenfluss-siegel`, `siegel-auf-batterie`, `wareneingang-scan` |
