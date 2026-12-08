// Feste Bildplätze der Seiten (hero-*, karte-*) aus den Stockfotos zuschneiden.
// Eingabe: docs/bildwelt/plaetze.json, Fotos als <foto>.jpg im Ordner aus argv[2].
// Ausgabe: public/bilder/fotos/<name>.jpg (≤ 300 KB) und <name>.webp
import { readFile, stat } from 'node:fs/promises';
import sharp from 'sharp';
const aus = process.argv[2];
if (!aus) throw new Error('Aufruf: node scripts/bildwelt/plaetze.mjs <ordner-mit-jpgs>');
const plaetze = JSON.parse(await readFile('docs/bildwelt/plaetze.json', 'utf8'));
const fotos = JSON.parse(await readFile('docs/bildwelt/fotos.json', 'utf8'));
for (const p of plaetze) {
  const f = fotos.find((x) => x.datei === p.foto);
  if (!f) throw new Error(`${p.foto} fehlt in fotos.json`);
  let buf = await readFile(`${aus}/${p.foto}.jpg`);
  if (f.beschnitt) {
    const m = await sharp(buf).metadata();
    const dx = Math.round(m.width * f.beschnitt), dy = Math.round(m.height * f.beschnitt);
    buf = await sharp(buf).extract({ left: dx, top: dy, width: m.width - 2 * dx, height: m.height - 2 * dy }).toBuffer();
  }
  const base = sharp(buf).rotate().resize(p.w, p.h, { fit: 'cover', position: p.pos || 'centre' });
  const ziel = `public/bilder/fotos/${p.name}`;
  let q = 80;
  for (;;) {
    await base.clone().jpeg({ quality: q, mozjpeg: true, progressive: true }).toFile(`${ziel}.jpg`);
    if ((await stat(`${ziel}.jpg`)).size <= 300_000 || q <= 50) break;
    q -= 5;
  }
  for (let wq = 72; ; wq -= 6) {
    await base.clone().webp({ quality: wq }).toFile(`${ziel}.webp`);
    if ((await stat(`${ziel}.webp`)).size <= 300_000 || wq <= 40) break;
  }
  console.log(p.name, p.w + 'x' + p.h, 'jpg q' + q, Math.round((await stat(`${ziel}.jpg`)).size / 1024) + ' KB',
    Math.round((await stat(`${ziel}.webp`)).size / 1024) + ' KB webp');
}
