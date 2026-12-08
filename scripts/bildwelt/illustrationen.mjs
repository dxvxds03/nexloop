// Übernimmt die Linienillustrationen (schwarze Kontur, weiße Füllung, transparenter Grund)
// aus dem Codex-Ordner und legt sie web-optimiert unter public/img/illus/<name>.webp ab.
// Quelle (Davids Mac): ~/Documents/Codex/2026-10-28/ich-brauche-grafiken-in-so-einem-15/outputs/batterie-grafiken/
// Aufruf: node scripts/bildwelt/illustrationen.mjs <ordner-mit-pngs>
import { readdir, mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const quelle = process.argv[2];
if (!quelle) { console.error('Ordner mit den PNGs angeben'); process.exit(1); }
const ZIEL = 'public/img/illus';
await mkdir(ZIEL, { recursive: true });
for (const f of (await readdir(quelle)).filter((x) => /^\d\d-.*\.png$/.test(x))) {
  const name = f.replace(/^\d\d-/, '').replace(/\.png$/, '');
  await sharp(`${quelle}/${f}`).trim().resize(1000, 1000, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 90 }).toFile(`${ZIEL}/${name}.webp`);
  console.log('ok', name);
}
