// Blog-Titelbilder (16:9, 1920 × 1080) aus den Linienillustrationen in public/img/illus/.
// Aufbau wie im CI: Nebel-Fläche, Lime-Kreis hinter dem Hauptmotiv, Nebenmotive frei daneben.
// Aufruf: node scripts/bildwelt/titelbilder.mjs   (braucht Playwright)
// x/y/b in Prozent der Bildfläche (Mittelpunkt, Breite). kreis: Durchmesser in % der Höhe.
export const TITEL = [
  { slug: 'batteriepass-2027', kreis: { x: 50, y: 52, d: 78 },
    motive: [{ n: 'lfp-batterie', x: 50, y: 54, b: 34 }, { n: 'paragraf', x: 22, y: 40, b: 12 }, { n: 'lupe', x: 76, y: 34, b: 16, r: 12 }],
    alt: 'Illustration: Eine LFP-Batterie auf einem hellgrünen Kreis, daneben ein Paragrafenzeichen und eine Lupe als Sinnbild für die Pflichten des Batteriepasses.' },
  { slug: 'rezyklatanteil-batterien-2031', kreis: { x: 44, y: 52, d: 80 },
    motive: [{ n: 'alte-batterien', x: 42, y: 55, b: 36 }, { n: 'sanduhr', x: 80, y: 40, b: 11 }, { n: 'lithium', x: 76, y: 74, b: 15 }],
    alt: 'Illustration: Ein Haufen gebrauchter Batterien auf einem hellgrünen Kreis, daneben eine Sanduhr und ein Lithium-Brocken als Sinnbild für die kommenden Rezyklatquoten.' },
  { slug: 'lithium-recycling-quote', kreis: { x: 38, y: 50, d: 76 },
    motive: [{ n: 'zentrifuge-separator', x: 38, y: 52, b: 28 }, { n: 'black-mass', x: 72, y: 70, b: 22 }, { n: 'lithium', x: 76, y: 30, b: 14 }],
    alt: 'Illustration: Eine Recyclinganlage mit Zentrifuge auf einem hellgrünen Kreis, daneben ein Haufen Schwarzmasse und ein Lithium-Brocken.' },
  { slug: 'lfp-batterien-recycling', kreis: { x: 40, y: 52, d: 80 },
    motive: [{ n: 'lfp-batterie', x: 40, y: 54, b: 34 }, { n: 'eisen', x: 76, y: 36, b: 15 }, { n: 'phosphor', x: 78, y: 72, b: 14 }],
    alt: 'Illustration: Eine LFP-Batterie auf einem hellgrünen Kreis, daneben ein Eisenbarren und Phosphorbrocken, die Rohstoffe von Lithium-Eisenphosphat.' },
  { slug: 'e-bike-akku-entsorgen', kreis: { x: 46, y: 52, d: 78 },
    motive: [{ n: 'alte-batterien', x: 46, y: 55, b: 34 }, { n: 'gefahrensymbol', x: 18, y: 34, b: 11 }, { n: 'recycling-symbol', x: 80, y: 36, b: 14 }],
    alt: 'Illustration: Ein Haufen alter Akkus auf einem hellgrünen Kreis, daneben ein Warnzeichen und das Recyclingsymbol.' },
  { slug: 'built-for-recycling-siegel', kreis: { x: 36, y: 52, d: 86 },
    motive: [{ n: 'mensch-mit-grosser-batterie', x: 36, y: 54, b: 34 }, { n: 'SIEGEL', x: 74, y: 48, b: 26 }],
    alt: 'Illustration: Ein Mann trägt eine große Batterie, daneben das Siegel Built for Recycling der Stufe 3.' },
];

if (import.meta.url === `file://${process.argv[1]}`) {
  const { createRequire } = await import('node:module');
  const { readFile, mkdir } = await import('node:fs/promises');
  const sharp = (await import('sharp')).default;
  const { chromium } = createRequire(import.meta.url)('playwright');
  const b64 = async (p) => (await readFile(p)).toString('base64');
  const seal = await readFile(process.env.SIEGEL_SVG || 'scripts/bildwelt/siegel-level3.svg', 'utf8');
  const font = await b64('public/fonts/bricolage-latin.woff2');
  await mkdir('public/img/wissen', { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.2 });
  for (const t of TITEL) {
    const k = t.kreis;
    let html = `<style>@font-face{font-family:'Bricolage Grotesque';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}
html,body{margin:0}body{width:1600px;height:900px;background:#EEF3E6;position:relative;overflow:hidden}
.k{position:absolute;border-radius:50%;background:#B5E34B}.m{position:absolute;transform:translate(-50%,-50%)}.m img,.m svg{width:100%;height:auto;display:block}</style>`;
    html += `<div class="k" style="left:${k.x * 16 - k.d * 4.5}px;top:${k.y * 9 - k.d * 4.5}px;width:${k.d * 9}px;height:${k.d * 9}px"></div>`;
    for (const m of t.motive) {
      const inner = m.n === 'SIEGEL' ? seal.replace(/ width="\d+" height="\d+"/, '') : `<img src="data:image/webp;base64,${await b64(`public/img/illus/${m.n}.webp`)}">`;
      html += `<div class="m" style="left:${m.x * 16}px;top:${m.y * 9}px;width:${m.b * 16}px;${m.r ? `rotate:${m.r}deg;` : ''}${m.n === 'SIEGEL' ? 'filter:drop-shadow(0 18px 30px rgba(20,38,28,.18))' : ''}">${inner}</div>`;
    }
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const png = await page.screenshot();
    await sharp(png).resize(1920, 1080).webp({ quality: 86 }).toFile(`public/img/wissen/${t.slug}.webp`);
    console.log('ok', t.slug);
  }
  await browser.close();
}
