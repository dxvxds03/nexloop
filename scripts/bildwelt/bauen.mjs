// Baut die technischen Zeichnungen: SVG für die Website, dazu PNG/WebP/AVIF (2-fach) für Social Media und OG-Bilder.
// Aufruf:  node scripts/bildwelt/bauen.mjs [--nur datei1,datei2] [--ohne-raster]
// Raster braucht Playwright (Chromium), damit die CI-Schriften greifen. Ohne Playwright nur SVG.
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import Z from './zeichnungen.mjs';
import { svg } from './lib.mjs';
import { TITEL } from './titelbilder.mjs';

const ZIEL = 'public/bilder/zeichnungen';
const RASTER = 'public/bilder/zeichnungen/raster';
const PNG = 'docs/bildwelt/raster'; // PNG für Social-Uploads, nicht ausgeliefert
const args = process.argv.slice(2);
const nur = args.includes('--nur') ? args[args.indexOf('--nur') + 1].split(',') : null;
const ohneRaster = args.includes('--ohne-raster');

await mkdir(ZIEL, { recursive: true });
await mkdir(RASTER, { recursive: true });
await mkdir(PNG, { recursive: true });
const liste = Z.filter((z) => !nur || nur.includes(z.datei));
for (const z of liste) {
  await writeFile(`${ZIEL}/${z.datei}.svg`, svg(z.w, z.h, z.body, { title: z.titel, desc: z.alt }));
}
console.log(`${liste.length} SVG geschrieben`);

// Katalog für die Website (Alt-Texte, Maße)
const katalog = Z.map(({ datei, titel, alt, w, h }) => ({ datei, titel, alt, w, h }));
await writeFile('src/bildwelt/zeichnungen.json', JSON.stringify(katalog, null, 2) + '\n');

if (!ohneRaster) {
  let chromium;
  try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch { console.log('Playwright fehlt, Raster übersprungen'); process.exit(0); }
  const font = async (f) => (await readFile(`public/fonts/${f}`)).toString('base64');
  const css = `@font-face{font-family:'Bricolage Grotesque';src:url(data:font/woff2;base64,${await font('bricolage-latin.woff2')}) format('woff2');font-weight:200 800}
@font-face{font-family:'IBM Plex Mono';src:url(data:font/woff2;base64,${await font('plexmono-500-latin.woff2')}) format('woff2');font-weight:400 600}
html,body{margin:0;background:#fff}`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (const z of liste) {
    const s = await readFile(`${ZIEL}/${z.datei}.svg`, 'utf8');
    await page.setViewportSize({ width: z.w, height: z.h });
    await page.setContent(`<style>${css}</style>${s}`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.locator('svg').first().screenshot({ omitBackground: false });
    await writeFile(`${PNG}/${z.datei}.png`, png);
    await sharp(png).webp({ quality: 88 }).toFile(`${RASTER}/${z.datei}.webp`);
    await sharp(png).avif({ quality: 60 }).toFile(`${RASTER}/${z.datei}.avif`);
  }
  console.log(`${liste.length} Raster geschrieben`);

  // Titelbilder 16:9 für den Blog
  await mkdir('public/img/wissen', { recursive: true });
  await page.setViewportSize({ width: 1600, height: 900 });
  for (const t of TITEL) {
    if (nur && !nur.includes(t.zeichnung)) continue;
    const z = Z.find((q) => q.datei === t.zeichnung);
    const s = await readFile(`${ZIEL}/${z.datei}.svg`, 'utf8');
    const kreis = { rechts: '<div class="k" style="right:-140px;bottom:-220px"></div>', links: '<div class="k" style="left:-180px;top:-260px"></div>', keiner: '' }[t.kreis];
    await page.setContent(`<style>${css}
body{width:1600px;height:900px;background:#EEF3E6;position:relative;overflow:hidden;display:grid;place-items:center}
.k{position:absolute;width:720px;height:720px;border-radius:50%;background:#B5E34B}
svg{position:relative;max-width:1500px;max-height:800px;width:auto;height:auto;background:#fff;border-radius:22px;padding:28px;box-shadow:0 1px 2px rgba(20,38,28,.06),0 18px 40px rgba(20,38,28,.10)}
${t.vollflaechig ? 'svg{max-width:none;max-height:none;width:1600px;height:900px;padding:0;border-radius:0;box-shadow:none}' : ''}</style>${kreis}${t.vollflaechig ? s.replace('viewBox="0 0 1200 760"', 'viewBox="0 42 1200 675" preserveAspectRatio="xMidYMid slice"') : s}`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1600, height: 900 } });
    await sharp(png).resize(1920, 1080).webp({ quality: 84 }).toFile(`public/img/wissen/${t.slug}.webp`);
  }
  await browser.close();
  console.log('Titelbilder geschrieben');
}
