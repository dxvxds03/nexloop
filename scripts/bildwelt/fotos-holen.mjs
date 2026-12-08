// Lädt die Stockfotos aus docs/bildwelt/fotos.json und legt sie optimiert unter public/bilder/fotos/ ab.
// Je Foto: <datei>-{800,1600}.{avif,webp} plus <datei>-1600.jpg als Rückfall,
// zugeschnitten auf das Seitenverhältnis aus der Liste. Schreibt docs/bildwelt/LIZENZEN.md neu.
//
// Aufruf (im Repo, nach npm install):  node scripts/bildwelt/fotos-holen.mjs  [--aus <ordner-mit-jpgs>]
// Unsplash sperrt automatische Downloads über /download; dann die Bilder im Browser laden und --aus nutzen.
// Schon vorhandene Fotos werden übersprungen, mit --alle neu erzeugt.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import sharp from 'sharp';

const LISTE = 'docs/bildwelt/fotos.json';
const ZIEL = 'public/bilder/fotos';
const BREITEN = [800, 1600];
const nurNeu = !process.argv.includes('--alle');
// --aus <ordner>: Fotos nicht laden, sondern <datei>.jpg aus einem lokalen Ordner nehmen
const aus = process.argv.includes('--aus') ? process.argv[process.argv.indexOf('--aus') + 1] : null;

const fotos = JSON.parse(await readFile(LISTE, 'utf8'));
await mkdir(ZIEL, { recursive: true });

function quelleUrl(f) {
  if (f.quelle === 'unsplash') {
    const id = f.seite.split('/photos/')[1].split(/[/?#]/)[0].split('-').pop();
    return `https://unsplash.com/photos/${id}/download?force=true`;
  }
  if (f.quelle === 'pexels') {
    const id = f.seite.replace(/\/$/, '').split('-').pop();
    return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=3000`;
  }
  throw new Error(`Unbekannte Quelle ${f.quelle}`);
}

const fehler = [];
for (const f of fotos) {
  if (nurNeu) {
    try { await access(`${ZIEL}/${f.datei}-1600.avif`); continue; } catch {}
  }
  try {
    let buf;
    if (aus) buf = await readFile(`${aus}/${f.datei}.jpg`);
    else {
      const res = await fetch(quelleUrl(f), { redirect: 'follow', headers: { 'User-Agent': 'nexloop-bildwelt/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
    }
    if (f.beschnitt) {
      const m = await sharp(buf).metadata();
      const dx = Math.round(m.width * f.beschnitt), dy = Math.round(m.height * f.beschnitt);
      buf = await sharp(buf).extract({ left: dx, top: dy, width: m.width - 2 * dx, height: m.height - 2 * dy }).toBuffer();
    }
    const [rw, rh] = (f.format || '3:2').split(':').map(Number);
    for (const w of BREITEN) {
      const h = Math.round((w * rh) / rw);
      const base = sharp(buf).rotate().resize(w, h, { fit: 'cover', position: f.fokus || 'attention' });
      await base.clone().avif({ quality: 52, effort: 6 }).toFile(`${ZIEL}/${f.datei}-${w}.avif`);
      await base.clone().webp({ quality: 74 }).toFile(`${ZIEL}/${f.datei}-${w}.webp`);
      if (w === 1600) await base.clone().jpeg({ quality: 78, mozjpeg: true }).toFile(`${ZIEL}/${f.datei}-${w}.jpg`);
    }
    console.log('ok      ', f.datei);
  } catch (e) {
    console.error('FEHLER  ', f.datei, e.message);
    fehler.push(f.datei);
  }
}

const zeilen = fotos.map((f) =>
  `| \`${f.datei}\` | ${f.motiv} | ${f.fotograf} | [${f.quelle}](${f.seite}) | ${f.lizenz} | ${f.verwendung.join(', ')} |`);
await writeFile('docs/bildwelt/LIZENZEN.md', `# Fotonachweise

Automatisch erzeugt aus \`fotos.json\` durch \`scripts/bildwelt/fotos-holen.mjs\`. Nicht von Hand bearbeiten.

Alle Fotos stehen unter der [Unsplash-Lizenz](https://unsplash.com/license) oder der [Pexels-Lizenz](https://www.pexels.com/license/):
kostenlos, auch kommerziell nutzbar, Namensnennung nicht vorgeschrieben. Wir nennen die Urheberinnen und Urheber trotzdem
unter „Bildnachweise“ im Impressum. Nicht erlaubt: Fotos unverändert weiterverkaufen, abgebildete Personen, Marken oder
Produkte so zeigen, als würden sie NEXLOOP unterstützen. Keine Unsplash+-Bilder verwenden (andere Lizenz).

| Datei | Motiv | Urheber/in | Quelle | Lizenz | Verwendung |
| --- | --- | --- | --- | --- | --- |
${zeilen.join('\n')}
`);

if (fehler.length) { console.error(`\n${fehler.length} Foto(s) fehlgeschlagen.`); process.exitCode = 1; }
else console.log(`\nFertig. ${fotos.length} Fotos in ${ZIEL}.`);
