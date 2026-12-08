// Dezente Animationen (David, 08.12.): Einblenden beim Scrollen, Zahlen zählen hoch, Hero-Bild zoomt sanft.
// Ohne JS oder bei „Bewegung reduzieren“ bleibt alles sofort sichtbar.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduce && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion');

  const sel = [
    'main .section-head', 'main .statement', 'main .pcard', 'main .card', 'main .rows > li',
    'main .why-list > li', 'main .prob-list > li', 'main .how-list > li', 'main .seal-card',
    'main .stat', 'main .post', 'main .seal-row', 'main .trust', 'main .end-band', 'main .care',
    'main .problem-img', 'main .why-img', 'main .check-form',
  ].join(',');
  const els = [...document.querySelectorAll<HTMLElement>(sel)].filter((el) => !el.closest('.ph'));
  // Geschwister in einem Raster nacheinander einblenden
  els.forEach((el) => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => els.includes(c as HTMLElement)) : [];
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--rv-d', `${Math.min(i, 5) * 80}ms`);
    el.classList.add('rv');
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      e.target.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
      if ((e.target as HTMLElement).matches('[data-count]')) countUp(e.target as HTMLElement);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach((el) => io.observe(el));

  // Kennzahlen hochzählen: „16 %“, „80 %“, „2036“ … Datumsangaben bleiben stehen.
  document.querySelectorAll<HTMLElement>('.stat-n, .stats .n').forEach((n) => {
    const m = n.textContent?.trim().match(/^(\d{1,4})(\s?%)?$/);
    if (!m) return;
    n.dataset.count = m[1]; n.dataset.suffix = m[2] || '';
    n.textContent = (+m[1] > 1900 ? m[1] : '0') + (m[2] || '');
    if (!n.closest('.rv')) io.observe(n);
  });
}

function countUp(n: HTMLElement) {
  if (n.dataset.done) return; n.dataset.done = '1';
  const to = +(n.dataset.count || 0); const suf = n.dataset.suffix || '';
  if (to > 1900) return; // Jahreszahlen nicht zählen
  const t0 = performance.now(); const dur = 1100;
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / dur); const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
    n.textContent = v + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Bewegter Verlauf: beim Scrollen leicht mitziehen (nur Flächen mit .glow)
if (!reduce) {
  const glows = [...document.querySelectorAll<HTMLElement>('.glow')];
  if (glows.length) {
    let ticking = false;
    const upd = () => {
      ticking = false;
      const vh = innerHeight;
      glows.forEach((g) => {
        const r = g.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1
        g.style.setProperty('--gy', String(Math.round(p * -120)));
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
}

// Sprungmarken von anderen Seiten: Der Browser springt, bevor Bilder und Schriften geladen sind,
// danach verschiebt sich das Layout. Nach dem Laden noch einmal genau an das Ziel springen.
if (location.hash.length > 1) {
  const fix = () => {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) t.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
  };
  if (document.readyState === 'complete') fix(); else addEventListener('load', fix, { once: true });
  document.fonts?.ready.then(fix);
}
