// Rendert alle Rahmen aus social.html als PNG nach ../bilder/. Vorher: python3 build.py
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1, viewport: { width: 1700, height: 1000 } });
  await p.goto('file://' + path.join(__dirname, 'social.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const out = path.join(__dirname, '..', 'bilder'); fs.mkdirSync(out, { recursive: true });
  for (const n of fs.readFileSync(path.join(__dirname, 'frames.txt'), 'utf8').split('\n')) await p.locator('#' + n).screenshot({ path: path.join(out, n + '.png') });
  await b.close();
})();
