# Prompts für neue Illustrationen

Jedes neue Motiv einzeln generieren: Stil-Prompt + eine Zeile „Subject“. Ergebnis als PNG mit Nummer ablegen (`NN-<motiv>.png`) und mit `node scripts/bildwelt/illustrationen.mjs <ordner>` umrechnen.

## Stil-Prompt (immer davor)

```
Use case: illustration-story. ONE standalone asset for an educational battery recycling illustration series. Charming minimal hand-drawn editorial cartoon style: bold slightly wobbly rounded black ink contours, organic shapes, sparse details, friendly character. People have tiny dot eyes and relaxed smiles. Solid opaque WHITE fill inside every shape. Black strokes and sparse black details ONLY; no colors, gray, gradients or hatching. Genuine transparent alpha background. Center entire subject with generous transparent padding, nothing clipped. No text, no letters, no logos. One isolated motif, not a sheet.
```

## Fehlende Motive

| Datei | Subject | Wofür |
|---|---|---|
| `e-bike` | Subject: a modern e-bike seen from the side, with a visible battery pack on the down tube. | Blog E-Bike, Akku-Check |
| `e-bike-akku` | Subject: a removable e-bike battery pack lying on its side, with a small handle and a charging port. | Blog E-Bike, Akku-Check |
| `akkuschrauber` | Subject: a cordless drill with its battery pack slightly pulled out at the bottom. | Akku-Check |
| `smartphone-akku` | Subject: an opened smartphone seen from the back, with the flat battery visible inside. | Akku-Check |
| `sammelbox-hand` | Subject: a hand dropping a small used battery into a battery collection box with a slot. | Akku-Check, Blog E-Bike |
| `gitterbox-altbatterien` | Subject: a metal mesh pallet box filled with used battery packs, as delivered to a recycling plant. | Recycler Wareneingang |
| `handscanner-batterie` | Subject: a hand holding a barcode scanner, scanning a square QR code sticker on a battery pack. | Recycler, Siegel |
| `batteriepass-tablet` | Subject: a tablet showing a simple data sheet with a few lines and a small battery icon. | Blog Batteriepass, Hersteller |
| `recyclerin` | Subject: a female recycling plant worker with safety helmet and gloves, holding a clipboard. | Recycler |
| `shredder` | Subject: an industrial shredder with a hopper on top and small pieces falling out below. | Recycler, Blog Lithium |
| `batterie-mit-siegel` | Subject: a large battery pack with a round blank sticker on its front, the sticker drawn with a few small sparkle marks to suggest shiny foil. | Siegel, Hersteller |
| `hersteller-ingenieur` | Subject: an engineer at a workbench placing a round sticker on a battery module. | Hersteller |

Beim Siegel-Motiv bleibt der Aufkleber leer. Das echte Siegel setzen wir danach als SVG darauf, damit Text und Stufe stimmen.
