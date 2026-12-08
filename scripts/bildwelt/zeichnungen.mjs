// Technische Zeichnungen der NEXLOOP-Bildwelt. Jede Zeichnung: datei, titel (kurz), alt (Alt-Text), w, h, body.
// Bauen: node scripts/bildwelt/bauen.mjs  → public/bilder/zeichnungen/<datei>.svg (+ .png/.webp/.avif für Social)
import { C, SW, MONO, DISPLAY, isoProj, poly, line, path, box, cyl, label, labels, text, badge, arrow, qr, miniSeal, pts } from './lib.mjs';
import { pack, gitterbox, fabrik, anlage, datenraum, scanner, tablet } from './symbole.mjs';

const Z = [];

/* ---------- 1  Schichtaufbau einer LFP-Zelle (explodierter Elektrodenstapel) ---------- */
{
  const p = isoProj(330, 330, 1);
  const W = 290, D = 150;
  const layers = [
    { z: 0, h: 7, top: '#FFFFFF', name: 'Kupferfolie', sub: 'Stromableiter Anode, ~8 µm' },
    { z: 72, h: 20, top: 'url(#dots)', name: 'Anode: Graphit', sub: 'Binder CMC/SBR, wasserbasiert' },
    { z: 152, h: 8, top: C.white, dash: true, name: 'Separator', sub: 'PE/PP, porös, ~12–20 µm' },
    { z: 222, h: 22, top: 'url(#dots-lime)', name: 'Kathode: LiFePO₄ (LFP)', sub: 'Binder PVDF, Leitruß' },
    { z: 304, h: 7, top: '#FFFFFF', name: 'Aluminiumfolie', sub: 'Stromableiter Kathode, ~15 µm' },
  ];
  let b = '';
  // Schatten
  b += poly([p(0, 0, -30), p(W, 0, -30), p(W, D, -30), p(0, D, -30)].map(([x, y]) => [x + 10, y + 10]), { fill: C.mist, stroke: 'none' });
  for (const L of layers) {
    b += box(p, 0, 0, L.z - 30, W, D, L.h, { top: L.top, right: C.white, left: C.mist });
    if (L.dash) b += poly([p(14, 14, L.z - 30 + L.h), p(W - 14, 14, L.z - 30 + L.h), p(W - 14, D - 14, L.z - 30 + L.h), p(14, D - 14, L.z - 30 + L.h)], { fill: 'none', sw: 1.2, extra: 'stroke-dasharray="4 4"' });
  }
  // Lithium-Ionen zwischen Kathode und Anode (beim Laden Richtung Anode)
  for (const [x, y] of [[70, 40], [150, 95], [230, 40]]) {
    const a = p(x, y, 222 - 30 - 6), c = p(x, y, 72 - 30 + 20 + 8);
    b += arrow(`M${a[0]},${a[1]} L${c[0]},${c[1]}`, 'material', { sw: 1.6 });
    const m = p(x, y, 132);
    b += `<circle cx="${m[0] + 16}" cy="${m[1] - 6}" r="11" fill="${C.lime}" stroke="${C.ink}" stroke-width="1.4"/>` + text(m[0] + 16, m[1] - 2, 'Li⁺', { size: 10.5, anchor: 'middle' });
  }
  // Beschriftungen rechts
  b += labels(layers.map((L) => ({ at: p(W * 0.55, D, L.z - 30 + L.h / 2), text: L.name, sub: L.sub })), { x: 760, gap: 62, top: 70 });
  b += text(40, 630, 'Schematisch, nicht maßstäblich. Ladevorgang: Li⁺ wandert von der Kathode zur Anode.', { size: 12, color: C.muted });
  Z.push({
    datei: 'lfp-zelle-schichtaufbau', w: 1100, h: 660, titel: 'Schichtaufbau einer LFP-Zelle',
    alt: 'Explodierte technische Zeichnung des Elektrodenstapels einer LFP-Batteriezelle: unten Kupferfolie und Graphit-Anode, in der Mitte der poröse Separator, darüber die Kathode aus Lithium-Eisenphosphat mit PVDF-Binder und oben die Aluminiumfolie. Lithium-Ionen wandern beim Laden von der Kathode zur Anode.',
    body: b,
  });
}

/* ---------- 2  Prismatische LFP-Zelle, explodiert ---------- */
{
  const p = isoProj(380, 560, 0.78);
  const W = 170, D = 56, H = 230;
  let b = '';
  b += poly([p(0, 0, 0), p(W, 0, 0), p(W, D, 0), p(0, D, 0)].map(([x, y]) => [x + 12, y + 14]), { fill: C.mist, stroke: 'none' });
  // Gehäuse (offen)
  b += box(p, 0, 0, 0, W, D, H, { top: C.mist, right: C.white, left: '#F6F8F2' });
  b += poly([p(5, 5, H), p(W - 5, 5, H), p(W - 5, D - 5, H), p(5, D - 5, H)], { fill: C.shade, sw: 1.4 });
  // Aufkleber/Siegel auf der Gehäuse-Breitseite (y-Seite)
  const s0 = p(W * 0.18, D, H * 0.62), s1 = p(W * 0.82, D, H * 0.62), s2 = p(W * 0.82, D, H * 0.22), s3 = p(W * 0.18, D, H * 0.22);
  b += poly([s0, s1, s2, s3], { fill: 'url(#glitzer)', sw: 1.4 });
  const sc = p(W * 0.36, D, H * 0.42);
  b += `<g transform="translate(${sc[0]},${sc[1]}) skewY(30)">${miniSeal(0, 0, 20, 3)}</g>`;
  const q = p(W * 0.56, D, H * 0.54);
  b += `<g transform="translate(${q[0]},${q[1]}) skewY(30)">${qr(0, 0, 32, 11, { bg: 'transparent' })}</g>`;
  // Elektrodenwickel (herausgezogen)
  const zw = H + 70, Hw = 200;
  b += box(p, 8, 9, zw, W - 16, D - 18, Hw, { top: C.lime, right: C.white, left: C.mist });
  for (let i = 1; i < 9; i++) {
    const zz = zw + (Hw * i) / 9;
    b += line(p(8, D - 9, zz), p(W - 8, D - 9, zz), { sw: 0.9, stroke: C.muted });
  }
  // Ableiterfahnen
  b += box(p, 22, 16, zw + Hw, 34, D - 32, 18, { top: C.white, right: C.white, left: C.shade, sw: 1.6 });
  b += box(p, W - 56, 16, zw + Hw, 34, D - 32, 18, { top: C.white, right: C.white, left: C.shade, sw: 1.6 });
  // Deckel mit Polen und Berstventil
  const zd = zw + Hw + 80;
  b += box(p, 0, 0, zd, W, D, 10, { top: C.white, right: C.white, left: C.mist });
  b += cyl(p, 38, D / 2, zd + 10, 13, 16, { top: C.white, side: C.mist });
  b += cyl(p, W - 38, D / 2, zd + 10, 13, 16, { top: C.ink, side: C.mist });
  const v = p(W / 2, D / 2, zd + 10);
  b += `<ellipse cx="${v[0]}" cy="${v[1]}" rx="17" ry="9.5" fill="${C.white}" stroke="${C.ink}" stroke-width="1.6"/><ellipse cx="${v[0]}" cy="${v[1]}" rx="10" ry="5.5" fill="url(#hatch)" stroke="${C.ink}" stroke-width="1.2"/>`;
  // Explosionslinien
  for (const [x, y] of [[0, D], [W, D], [W, 0]]) b += line(p(x, y, H + 6), p(x, y, zd - 6), { sw: 1, stroke: C.line, dash: '3 5' });
  // Beschriftungen
  b += labels([
    { at: p(W - 38, D / 2, zd + 26), text: 'Pol (+), Aluminium' },
    { at: [v[0] + 12, v[1]], text: 'Deckel mit Berstventil' },
    { at: p(W - 39, 30, zw + Hw + 18), text: 'Ableiterfahnen', sub: 'verschweißt mit den Polen' },
    { at: p(W - 8, D / 2, zw + Hw * 0.55), text: 'Elektrodenwickel', sub: 'Kathode · Separator · Anode' },
    { at: p(W, D * 0.4, H * 0.8), text: 'Gehäuse, Aluminium', sub: 'mit Elektrolyt (LiPF₆) befüllt' },
  ], { x: 640, gap: 62, top: 40 });
  b += labels([
    { at: p(38, D / 2, zd + 26), text: 'Pol (−), Kupfer' },
    { at: p(W * 0.3, D, H * 0.36), text: 'Siegel + QR-Code', sub: 'verknüpft Zelle und Datensatz' },
  ], { x: 240, anchor: 'end', gap: 62, top: 40 });
  Z.push({
    datei: 'lfp-zelle-prismatisch', w: 1000, h: 680, titel: 'Prismatische LFP-Zelle, Explosionszeichnung',
    alt: 'Explosionszeichnung einer prismatischen LFP-Batteriezelle: oben der Deckel mit Plus- und Minuspol und Berstventil, darunter der herausgezogene Elektrodenwickel mit Ableiterfahnen, unten das Aluminiumgehäuse. Auf dem Gehäuse klebt ein Etikett mit NEXLOOP-Siegel und QR-Code.',
    body: b,
  });
}

/* ---------- 3  Batteriemodul, explodiert ---------- */
{
  const p = isoProj(400, 350, 1);
  const n = 8, cw = 26, gap = 5, D = 120, H = 150, ep = 14;
  const L = ep * 2 + n * cw + (n - 1) * gap;
  let b = '';
  b += poly([p(0, 0, 0), p(L, 0, 0), p(L, D, 0), p(0, D, 0)].map(([x, y]) => [x + 12, y + 14]), { fill: C.mist, stroke: 'none' });
  // Bodenplatte
  b += box(p, -6, -6, -10, L + 12, D + 12, 10, { top: C.mist, right: C.white, left: C.shade });
  // Endplatte hinten (x=0)
  b += box(p, 0, 0, 0, ep, D, H + 6, { top: C.white, right: C.white, left: C.mist });
  // Zellen
  for (let i = 0; i < n; i++) {
    const x = ep + i * (cw + gap);
    b += box(p, x, 4, 0, cw, D - 8, H, { top: C.white, right: C.white, left: i % 2 ? C.mist : '#F6F8F2' });
    b += cyl(p, x + cw / 2, 24, H, 6.5, 6, { top: i % 2 ? C.ink : C.white });
    b += cyl(p, x + cw / 2, D - 24, H, 6.5, 6, { top: i % 2 ? C.white : C.ink });
  }
  // Endplatte vorn (x=L) mit Etikett
  b += box(p, L - ep, 0, 0, ep, D, H + 6, { top: C.white, right: C.white, left: C.mist });
  // Zellverbinder (Busbars) — leicht angehoben
  const zb = H + 34;
  for (let i = 0; i < n - 1; i += 2) {
    const x = ep + i * (cw + gap);
    b += box(p, x + 4, 16, zb, cw * 2 + gap - 8, 16, 4, { top: C.white, right: C.white, left: C.shade, sw: 1.6 });
  }
  for (let i = 1; i < n - 1; i += 2) {
    const x = ep + i * (cw + gap);
    b += box(p, x + 4, D - 32, zb, cw * 2 + gap - 8, 16, 4, { top: C.white, right: C.white, left: C.shade, sw: 1.6 });
  }
  // Zellüberwachung (BMS-Platine) — weiter angehoben
  const zp = H + 92;
  b += box(p, ep + 10, D / 2 - 18, zp, L - 2 * ep - 20, 36, 5, { top: C.lime, right: C.white, left: C.shade, sw: 1.8 });
  for (let i = 0; i < 6; i++) b += box(p, ep + 30 + i * 34, D / 2 - 8, zp + 5, 16, 16, 5, { top: C.ink, right: C.ink, left: C.ink, sw: 1 });
  // Datenleitung (blau) von der Platine
  const d0 = p(L - ep - 10, D / 2, zp + 2);
  b += arrow(`M${d0[0]},${d0[1]} C ${d0[0] + 60},${d0[1] - 10} ${d0[0] + 90},${d0[1] - 70} ${d0[0] + 150},${d0[1] - 80}`, 'daten');
  // Deckel als gestrichelte Kontur ganz oben
  const zc = H + 160;
  b += poly([p(-4, -4, zc), p(L + 4, -4, zc), p(L + 4, D + 4, zc), p(-4, D + 4, zc)], { fill: 'none', sw: 1.4, extra: 'stroke-dasharray="6 6"' });
  // Explosionslinien
  for (const [x, y] of [[ep + 4, 16], [L - ep - 4, D - 16]]) b += line(p(x, y, H + 8), p(x, y, zc - 4), { sw: 1, stroke: C.line, dash: '3 5' });
  // Etikett auf vorderer Endplatte (x-Seite)
  const e0 = p(L, D * 0.94, H * 0.82);
  b += `<g transform="translate(${e0[0]},${e0[1]}) skewY(-30)"><rect x="0" y="0" width="96" height="62" fill="url(#glitzer)" stroke="${C.ink}" stroke-width="1.4"/>${miniSeal(28, 31, 21, 2)}${qr(54, 12, 36, 5, { bg: 'transparent' })}</g>`;
  // Beschriftungen
  b += labels([
    { at: p(L, D / 2, zc), text: 'Moduldeckel', dot: false },
    { at: [d0[0] + 150, d0[1] - 80], text: 'Zellüberwachung (BMS)', sub: 'Spannung, Temperatur, Zustand', color: C.data, dot: false },
    { at: p(ep + 5 * (cw + gap) + 20, D - 24, zb + 4), text: 'Zellverbinder', sub: 'geschraubt statt geschweißt' },
    { at: [e0[0] + 50, e0[1] + 6], text: 'Etikett mit Siegel und QR' },
    { at: p(L, D * 0.25, H * 0.35), text: 'Endplatte, verspannt' },
  ], { x: 880, gap: 62, top: 40 });
  b += labels([
    { at: p(ep + 2 * (cw + gap), D - 4, H * 0.5), text: `${n} prismatische LFP-Zellen` },
    { at: p(L * 0.3, D + 6, -6), text: 'Bodenplatte mit Kühlung' },
  ], { x: 300, anchor: 'end', gap: 62, top: 420 });
  Z.push({
    datei: 'batteriemodul-explodiert', w: 1180, h: 620, titel: 'Batteriemodul, Explosionszeichnung',
    alt: 'Explosionszeichnung eines Batteriemoduls mit acht prismatischen LFP-Zellen zwischen zwei Endplatten. Darüber schweben die Zellverbinder, eine Platine zur Zellüberwachung mit blauer Datenleitung und der Moduldeckel. Die Endplatte trägt ein Etikett mit Siegel und QR-Code.',
    body: b,
  });
}


/* ---------- 4  Recyclingprozess LFP, sechs Stationen ---------- */
{
  let b = '';
  const st = [
    { t: 'Sammlung', s: 'Wareneingang, Scan' },
    { t: 'Entladen', s: 'Prüfen, sicher machen' },
    { t: 'Demontage', s: 'Pack → Modul → Zelle' },
    { t: 'Zerkleinern', s: 'unter Schutzgas' },
    { t: 'Schwarzmasse', s: 'Aktivmaterial, Graphit' },
    { t: 'Hydrometallurgie', s: 'Laugen, Fällen' },
  ];
  const X = (i) => 120 + i * 236, BY = 300;
  // Grundlinie
  b += line([60, BY + 80], [1450, BY + 80], { sw: 1.2, stroke: C.line });
  st.forEach((S, i) => {
    const cx = X(i);
    b += `<ellipse cx="${cx}" cy="${BY + 40}" rx="92" ry="40" fill="${C.mist}"/>`;
    const p = isoProj(cx, BY - 10, 0.8);
    if (i === 0) b += gitterbox(p, -60, -45, 0, 110, 80, 70);
    if (i === 1) {
      b += pack(p, -50, -30, 0, 100, 60, 46, { seal: 2 });
      const a = p(-30, 0, 52), m = p(-30, 0, 120);
      b += path(`M${a[0]},${a[1]} C ${a[0]},${a[1] - 40} ${m[0] - 40},${m[1]} ${m[0] - 60},${m[1] + 6}`, { sw: 2 });
      b += `<rect x="${m[0] - 108}" y="${m[1] - 14}" width="54" height="40" rx="6" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/><text x="${m[0] - 81}" y="${m[1] + 11}" font-family="${MONO}" font-size="12" text-anchor="middle" fill="${C.ink}">0,0 V</text>`;
    }
    if (i === 2) {
      b += box(p, -50, -30, 0, 100, 60, 10, { top: C.mist });
      for (let k = 0; k < 4; k++) b += box(p, -40 + k * 22, -18, 10 + (k === 3 ? 30 : 0), 16, 36, 44, { top: k === 3 ? C.lime : C.white });
      const w = p(40, 40, 70);
      b += `<g transform="translate(${w[0] + 10},${w[1] - 40}) rotate(35)"><rect x="-5" y="0" width="10" height="60" rx="3" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/><path d="M-12,-6 a12,12 0 1 1 24,0 l-6,6 h-12 z" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/></g>`;
    }
    if (i === 3) {
      b += box(p, -50, -40, 0, 100, 80, 70, { top: C.ink, right: C.white, left: C.mist });
      // Trichter
      b += poly([p(-60, -50, 70), p(60, -50, 70), p(60, 50, 70), p(-60, 50, 70)], { fill: C.white });
      b += poly([p(-60, -50, 70), p(60, -50, 70), p(60, 50, 70), p(-60, 50, 70)].map(([x, y]) => [x, y - 22]), { fill: 'none', sw: 1.2, extra: 'stroke-dasharray="4 4"' });
      for (let k = 0; k < 5; k++) { const a = p(-40 + k * 20, 0, 72); b += `<path d="M${a[0] - 8},${a[1]} l8,-10 l8,10" fill="none" stroke="${C.ink}" stroke-width="2"/>`; }
    }
    if (i === 4) {
      // Big Bag mit Schwarzmasse
      b += box(p, -45, -45, 0, 90, 90, 80, { top: 'url(#dots)', right: C.white, left: C.mist });
      for (const [x, y] of [[-45, -45], [45, -45], [45, 45], [-45, 45]]) { const a = p(x, y, 80), c = p(x * 0.4, y * 0.4, 110); b += line(a, c, { sw: 1.6 }); }
      const t = p(0, 0, 110); b += `<circle cx="${t[0]}" cy="${t[1]}" r="6" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>`;
    }
    if (i === 5) b += anlage(p, -70, -60, 0);
    b += badge(cx - 88, BY - 160, String(i + 1).padStart(2, '0'));
    b += text(cx, BY + 116, S.t, { size: 15, anchor: 'middle', font: DISPLAY, weight: 700 });
    b += text(cx, BY + 136, S.s, { size: 11.5, anchor: 'middle', color: C.muted });
    if (i < 5) b += arrow(`M${cx + 98},${BY + 40} L${cx + 136},${BY + 40}`, 'material');
  });
  // Datenstrom: Scan an Station 1 liefert Zelldaten an 3–6
  b += path(`M${X(0)},${BY - 130} L${X(0)},${BY - 190} L${X(5) + 30},${BY - 190}`, { stroke: C.data, sw: 2.4, dash: '7 6' });
  for (const i of [2, 3, 4, 5]) b += arrow(`M${X(i) + 30},${BY - 190} L${X(i) + 30},${BY - 140}`, 'daten');
  b += `<rect x="${X(0) + 30}" y="${BY - 206}" width="300" height="32" rx="16" fill="${C.data}"/>` + text(X(0) + 180, BY - 185, 'Zelldaten aus dem Siegel-QR', { size: 12.5, anchor: 'middle', color: C.white });
  // Ausgänge
  const out = ['Li₂CO₃', 'FePO₄', 'Graphit', 'Cu', 'Al'];
  out.forEach((o, k) => {
    const y = BY + 190, x = 340 + k * 170;
    b += `<rect x="${x - 60}" y="${y - 18}" width="120" height="36" rx="18" fill="${k === 0 ? C.lime : C.white}" stroke="${C.ink}" stroke-width="1.6"/>` + text(x, y + 5, o, { size: 13.5, anchor: 'middle' });
  });
  b += text(240, BY + 195, 'Rezyklat:', { size: 13, anchor: 'end', color: C.muted });
  b += arrow(`M${X(5)},${BY + 150} C ${X(5)},${BY + 190} ${X(5) - 60},${BY + 190} ${1060 + 70},${BY + 190}`, 'material');
  Z.push({
    datei: 'recyclingprozess-lfp', w: 1520, h: 560, titel: 'Recyclingprozess für LFP-Batterien in sechs Schritten',
    alt: 'Technische Ablaufzeichnung des Batterierecyclings in sechs Stationen: Sammlung in der Gitterbox mit Scan, Entladen und Prüfen, Demontage vom Pack bis zur Zelle, Zerkleinern unter Schutzgas, Schwarzmasse im Big Bag und Hydrometallurgie. Eine blaue Datenlinie zeigt, dass die Zelldaten aus dem Siegel-QR-Code die Schritte drei bis sechs steuern. Am Ende stehen die Rezyklate Lithiumcarbonat, Eisenphosphat, Graphit, Kupfer und Aluminium.',
    body: b,
  });
}

/* ---------- 5  Datenfluss und Geschäftsmodell des Siegels ---------- */
{
  let b = '';
  const pH = isoProj(250, 330, 0.9), pD = isoProj(760, 250, 0.9), pR = isoProj(1250, 330, 0.9);
  b += `<circle cx="250" cy="300" r="150" fill="${C.mist}"/><circle cx="760" cy="230" r="120" fill="${C.lime}"/><circle cx="1250" cy="300" r="150" fill="${C.mist}"/>`;
  b += fabrik(pH, -80, -60, 0, 150, 100, 56);
  b += datenraum(pD, -40, -35, 0);
  b += anlage(pR, -80, -55, 0);
  b += text(250, 500, 'Batteriehersteller', { size: 17, anchor: 'middle', font: DISPLAY, weight: 700 });
  b += text(760, 430, 'NEXLOOP-Datenraum', { size: 17, anchor: 'middle', font: DISPLAY, weight: 700 });
  b += text(1250, 500, 'Recycler', { size: 17, anchor: 'middle', font: DISPLAY, weight: 700 });
  // Daten
  b += arrow('M380,190 C 470,130 560,130 640,170', 'daten');
  b += `<rect x="400" y="100" width="210" height="28" rx="14" fill="${C.data}"/>` + text(505, 119, 'Recyclingdaten je Modell', { size: 12, anchor: 'middle', color: C.white });
  b += arrow('M880,170 C 960,130 1050,130 1130,190', 'daten');
  b += `<rect x="905" y="100" width="210" height="28" rx="14" fill="${C.data}"/>` + text(1010, 119, 'nur für die Charge', { size: 12, anchor: 'middle', color: C.white });
  // Material: Batterie mit Siegel wandert unten
  const pB = isoProj(760, 560, 0.9);
  b += `<ellipse cx="760" cy="600" rx="110" ry="34" fill="${C.mist}"/>`;
  b += pack(pB, -50, -30, 0, 100, 60, 46, { seal: 3 });
  b += arrow('M300,530 C 360,600 520,610 640,595', 'material');
  b += arrow('M880,595 C 1000,610 1150,600 1200,530', 'material');
  b += text(470, 640, 'Batterie mit Siegel im Markt', { size: 12.5, anchor: 'middle' });
  b += text(1050, 640, 'Rücknahme, Scan im Wareneingang', { size: 12.5, anchor: 'middle' });
  // Rezyklat zurück (ganz unten)
  b += arrow('M1250,700 C 1100,760 400,760 250,700', 'material');
  b += `<rect x="680" y="728" width="160" height="30" rx="15" fill="${C.lime}" stroke="${C.ink}" stroke-width="1.4"/>` + text(760, 748, 'Rezyklat zurück', { size: 12.5, anchor: 'middle' });
  // Geld
  b += arrow('M330,420 C 450,470 560,420 650,360', 'geld');
  b += text(470, 470, 'Siegelgebühr', { size: 12.5, anchor: 'middle', color: C.leaf });
  b += arrow('M1180,420 C 1060,470 960,420 870,360', 'geld');
  b += text(1050, 470, 'Datenzugang', { size: 12.5, anchor: 'middle', color: C.leaf });
  // Legende
  const lg = [['material', 'Material'], ['daten', 'Daten'], ['geld', 'Geld']];
  lg.forEach(([k, t], i) => { const x = 60 + i * 150; b += arrow(`M${x},40 L${x + 46},40`, k) + text(x + 58, 45, t, { size: 12.5, color: k === 'daten' ? C.data : k === 'geld' ? C.leaf : C.ink }); });
  Z.push({
    datei: 'datenfluss-siegel', w: 1500, h: 800, titel: 'So fließen Daten, Material und Geld beim Siegel',
    alt: 'Schema des NEXLOOP-Kreislaufs: Links ein Batteriehersteller, in der Mitte der NEXLOOP-Datenraum mit Schloss, rechts ein Recycler. Blaue Datenpfeile zeigen, dass der Hersteller Recyclingdaten je Batteriemodell hinterlegt und der Recycler nur die Daten der angelieferten Charge erhält. Unten wandert eine Batterie mit Siegel vom Hersteller zum Recycler, Rezyklat fließt zurück. Grüne Geldpfeile: Hersteller zahlen die Siegelgebühr, Recycler den Datenzugang.',
    body: b,
  });
}

/* ---------- 6  Wareneingang: Scan des Siegels ---------- */
{
  let b = '';
  b += `<circle cx="400" cy="390" r="300" fill="${C.lime}"/>`;
  const p = isoProj(330, 430, 1.25);
  b += gitterbox(p, -150, -60, 0, 120, 90, 80);
  b += pack(p, 20, -10, 0, 120, 70, 56, { seal: 3 });
  // QR-Mitte auf dem Etikett des Packs (y-Seite)
  const qrc = p(20 + 120 * 0.15, 60, 56 * 0.78);
  const Q = [qrc[0] + 50, qrc[1] + 40];
  // Scanner: gespiegelt, Nase zeigt nach links unten
  const sx = 760, sy = 210, k = 1.5;
  const nose = [sx - 108.3 * k, sy - 18.1 * k];
  b += `<path d="M${nose[0]},${nose[1]} L${Q[0] - 26},${Q[1] - 20} L${Q[0] + 20},${Q[1] + 26} Z" fill="${C.data}" opacity=".14"/>`;
  b += path(`M${nose[0]},${nose[1]} L${Q[0]},${Q[1]}`, { stroke: C.data, sw: 2, dash: '5 5' });
  b += `<g transform="translate(${sx},${sy}) scale(-${k},${k}) rotate(-20)">${scanner(0, 0, 1, 0)}</g>`;
  b += arrow(`M${sx + 20},${sy + 20} C ${sx + 50},${sy + 30} ${sx + 70},${sy + 40} ${sx + 92},${sy + 44}`, 'daten');
  b += tablet(870, 180, 330, 300, [['Chemie', 'LFP'], ['Binder', 'PVDF'], ['Elektrolyt', 'LiPF₆ / EC-DMC'], ['Zellformat', 'prismatisch'], ['Modell', 'NXL-LFP-2027'], ['Charge', '2027-04812'], ['Siegel', 'Level 3']], { title: 'Wareneingang · Scan ok' });
  Z.push({
    datei: 'wareneingang-scan', w: 1240, h: 720, titel: 'Scan des Siegels im Wareneingang',
    alt: 'Illustration eines Wareneingangs beim Recycler: Eine Gitterbox mit Altbatterien, davor ein Batteriepack mit Siegel und QR-Code. Ein Handscanner liest den Code, daneben zeigt ein Tablet die übertragenen Zelldaten: Chemie LFP, Binder PVDF, Elektrolyt, Zellformat, Modell, Charge und Siegelstufe 3.',
    body: b,
  });
}

/* ---------- 7  Materialkreislauf (quadratisch, auch für Social) ---------- */
{
  let b = '';
  const cx = 540, cy = 540, R = 300;
  b += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.lime}" stroke-width="46"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="2 10"/>`;
  const st = ['Rohstoff', 'Zellfertigung', 'Batterie mit Siegel', 'Nutzung', 'Rücknahme + Scan', 'Recycling', 'Rezyklat'];
  st.forEach((t, i) => {
    const a = -Math.PI / 2 + (i / st.length) * Math.PI * 2;
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    b += `<circle cx="${x}" cy="${y}" r="62" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>`;
    const pp = isoProj(x, y + 18, 0.42);
    if (i === 0) { b += box(pp, -50, -50, 0, 60, 60, 24, { top: 'url(#dots)' }) + box(pp, 0, 0, 0, 40, 40, 40, { top: C.white }); }
    if (i === 1) b += fabrik(pp, -80, -55, 0, 150, 100, 56);
    if (i === 2) b += pack(pp, -50, -30, 0, 96, 56, 48, { seal: 3 });
    if (i === 3) { b += box(pp, -70, -40, 0, 140, 80, 10, { top: C.mist }); b += pack(pp, -40, -20, 10, 80, 40, 30, { seal: 0, top: C.lime }); }
    if (i === 4) b += gitterbox(pp, -60, -45, 0, 120, 90, 80);
    if (i === 5) b += anlage(pp, -80, -55, 0);
    if (i === 6) { for (const [dx, dy, l] of [[-34, 6, 'Li'], [0, -10, 'Fe'], [34, 6, 'Cu']]) b += `<circle cx="${x + dx}" cy="${y + dy}" r="18" fill="${l === 'Li' ? C.lime : C.white}" stroke="${C.ink}" stroke-width="1.8"/>` + text(x + dx, y + dy + 5, l, { size: 13, anchor: 'middle' }); }
    const lx = cx + (R + 108) * Math.cos(a), ly = cy + (R + 108) * Math.sin(a);
    b += `<rect x="${lx - (t.length * 4.6 + 16)}" y="${ly - 16}" width="${t.length * 9.2 + 32}" height="32" rx="16" fill="${C.white}" stroke="${C.ink}" stroke-width="1.4"/>` + text(lx, ly + 5, t, { size: 13.5, anchor: 'middle' });
    // Pfeil zum nächsten
    const a2 = a + (Math.PI * 2) / st.length;
    const g0 = a + 0.2, g1 = a2 - 0.2;
    b += arrow(`M${cx + R * Math.cos(g0)},${cy + R * Math.sin(g0)} A${R},${R} 0 0 1 ${cx + R * Math.cos(g1)},${cy + R * Math.sin(g1)}`, 'material');
  });
  b += `<text x="${cx}" y="${cy - 8}" font-family="${DISPLAY}" font-weight="800" font-size="44" fill="${C.ink}" text-anchor="middle" letter-spacing="-1">Jede Batterie</text>`;
  b += `<text x="${cx}" y="${cy + 44}" font-family="${DISPLAY}" font-weight="800" font-size="44" fill="${C.ink}" text-anchor="middle" letter-spacing="-1">kennt ihren Weg.</text>`;
  Z.push({
    datei: 'materialkreislauf', w: 1080, h: 1080, titel: 'Materialkreislauf einer Batterie mit Siegel',
    alt: 'Kreisdiagramm des Batteriekreislaufs in sieben Stationen: Rohstoff, Zellfertigung, Batterie mit Siegel, Nutzung, Rücknahme mit Scan, Recycling und Rezyklat, das wieder zum Rohstoff wird. In der Mitte steht: Jede Batterie kennt ihren Weg.',
    body: b,
  });
}

/* ---------- 8  E-Bike-Akku, aufgeschnitten ---------- */
{
  let b = '';
  b += `<circle cx="420" cy="360" r="290" fill="${C.mist}"/>`;
  const p = isoProj(250, 420, 1);
  const L = 380, D = 70, H = 80;
  // Gehäuseunterteil
  b += box(p, 0, 0, 0, L, D, H * 0.55, { top: C.mist, right: C.white, left: C.white });
  // Rundzellen 18650/21700 im Raster (sichtbar)
  for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) b += cyl(p, 24 + i * 36, 18 + r * 34, H * 0.1, 15, H * 0.62, { top: (i + r) % 2 ? C.white : C.lime });
  // Zellhalter-Rahmen
  b += poly([p(4, 2, H * 0.72), p(L - 4, 2, H * 0.72), p(L - 4, D - 2, H * 0.72), p(4, D - 2, H * 0.72)], { fill: 'none', sw: 1.3, extra: 'stroke-dasharray="5 4"' });
  // Deckel abgehoben
  b += box(p, 0, 0, H + 70, L, D, 26, { top: C.white, right: C.white, left: C.mist });
  // Etikett mit Siegel auf Deckel-Seite
  const e = p(L * 0.55, D, H + 70 + 22);
  b += `<g transform="translate(${e[0]},${e[1]}) skewY(30)"><rect width="110" height="20" fill="url(#glitzer)" stroke="${C.ink}" stroke-width="1.2"/>${miniSeal(12, 10, 8, 1)}${qr(84, 2, 16, 9, { bg: 'transparent' })}</g>`;
  // Steckerkontakte + BMS
  b += box(p, L, 10, 6, 18, D - 20, 40, { top: C.white, right: C.ink, left: C.mist });
  b += box(p, L - 70, 8, H * 0.72, 60, D - 16, 4, { top: C.lime, sw: 1.6 });
  b += labels([
    { at: p(L * 0.4, D / 2, H + 96), text: 'Gehäusedeckel', sub: 'verschraubt statt verklebt' },
    { at: [e[0] + 60, e[1] + 40], text: 'Etikett mit Siegel' },
    { at: p(L - 40, D / 2, H * 0.74), text: 'BMS-Platine', color: C.data },
    { at: p(L + 18, D / 2, 26), text: 'Ladebuchse / Kontakte' },
  ], { x: 900, gap: 58, top: 120 });
  b += labels([
    { at: p(24 + 36 * 2, D - 2, H * 0.5), text: 'Rundzellen, Typ 21700', sub: 'je 3,6 V, meist NMC' },
  ], { x: 250, anchor: 'end', gap: 58, top: 520 });
  Z.push({
    datei: 'ebike-akku-offen', w: 1220, h: 680, titel: 'E-Bike-Akku, geöffnet',
    alt: 'Technische Zeichnung eines geöffneten E-Bike-Akkus: Im Gehäuse stecken Rundzellen im Zellhalter, darüber die Platine des Batteriemanagements. Der abgehobene Deckel trägt ein Etikett mit Siegel Level 1, an der Stirnseite sitzen die Kontakte.',
    body: b,
  });
}

/* ---------- 9  Batteriepass-Datenblatt ---------- */
{
  let b = '';
  b += `<circle cx="760" cy="380" r="280" fill="${C.lime}"/>`;
  // Dokument
  const x = 120, y = 70, w = 520, h = 600;
  b += `<rect x="${x + 14}" y="${y + 16}" width="${w}" height="${h}" rx="14" fill="${C.shade}"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${C.white}" stroke="${C.ink}" stroke-width="2.2"/>`;
  b += `<rect x="${x}" y="${y}" width="${w}" height="74" rx="14" fill="${C.ink}"/><rect x="${x}" y="${y + 50}" width="${w}" height="24" fill="${C.ink}"/>`;
  b += text(x + 28, y + 46, 'Batteriepass', { size: 26, font: DISPLAY, weight: 800, color: C.white });
  b += text(x + w - 28, y + 44, 'Art. 77 VO (EU) 2023/1542', { size: 11.5, color: C.lime, anchor: 'end' });
  const rows = [['Hersteller', 'Muster GmbH'], ['Batteriekategorie', 'LV-Batterie (E-Bike)'], ['Chemie', 'LiFePO₄ / Graphit'], ['Nennkapazität', '14,0 Ah'], ['CO₂-Fußabdruck', 'Klasse B'], ['Rezyklatanteil', 'Co · Li · Ni'], ['Zustand (SoH)', '91 %']];
  rows.forEach(([k, v], i) => {
    const ry = y + 120 + i * 50;
    b += text(x + 28, ry, k, { size: 13, color: C.muted }) + text(x + 300, ry, v, { size: 14 });
    b += line([x + 28, ry + 18], [x + w - 28, ry + 18], { sw: 1, stroke: C.line });
  });
  b += `<rect x="${x + 28}" y="${y + h - 110}" width="${w - 56}" height="84" rx="10" fill="${C.mist}" stroke="${C.data}" stroke-width="1.6" stroke-dasharray="6 5"/>`;
  b += text(x + 48, y + h - 74, 'Fehlt bisher:', { size: 12.5, color: C.data }) + text(x + 48, y + h - 50, 'Binder, Dotierung, Zellaufbau', { size: 14, color: C.data });
  // QR + Batterie rechts
  b += `<g transform="translate(700,170)"><rect x="-14" y="-14" width="188" height="188" rx="10" fill="${C.white}" stroke="${C.ink}" stroke-width="2"/>${qr(0, 0, 160, 21)}</g>`;
  const p = isoProj(800, 560, 1);
  b += pack(p, -80, -40, 0, 150, 80, 64, { seal: 2 });
  b += arrow('M780,370 C 780,420 780,440 790,470', 'daten');
  Z.push({
    datei: 'batteriepass-datenblatt', w: 1100, h: 740, titel: 'Batteriepass als Datenblatt',
    alt: 'Stilisiertes Datenblatt eines digitalen Batteriepasses nach Artikel 77 der EU-Batterieverordnung mit Feldern wie Hersteller, Batteriekategorie, Chemie, Nennkapazität, CO₂-Fußabdruck, Rezyklatanteil und Gesundheitszustand. Ein blau markiertes Feld zeigt, was für das Recycling bisher fehlt: Binder, Dotierung und Zellaufbau. Rechts ein QR-Code und eine Batterie mit Siegel.',
    body: b,
  });
}

/* ---------- 10  Rezyklat-Mindestanteile 2031 und 2036 ---------- */
{
  let b = '';
  const data = [['Kobalt', 16, 26], ['Lithium', 6, 12], ['Nickel', 6, 15], ['Blei', 85, 85]];
  const x0 = 170, y0 = 560, hMax = 420, bw = 70, gg = 250;
  for (const v of [0, 25, 50, 75, 100]) {
    const y = y0 - (v / 100) * hMax;
    b += line([x0 - 20, y], [x0 + gg * 4 - 40, y], { sw: 1, stroke: C.line });
    b += text(x0 - 34, y + 5, `${v} %`, { size: 12, anchor: 'end', color: C.muted });
  }
  data.forEach(([n, a, c], i) => {
    const x = x0 + i * gg;
    const ha = (a / 100) * hMax, hc = (c / 100) * hMax;
    b += `<rect x="${x}" y="${y0 - ha}" width="${bw}" height="${ha}" fill="${C.lime}" stroke="${C.ink}" stroke-width="1.6"/>`;
    b += `<rect x="${x + bw + 12}" y="${y0 - hc}" width="${bw}" height="${hc}" fill="${C.ink}"/>`;
    b += text(x + bw / 2, y0 - ha - 12, `${a} %`, { size: 15, anchor: 'middle' });
    b += text(x + bw * 1.5 + 12, y0 - hc - 12, `${c} %`, { size: 15, anchor: 'middle' });
    b += text(x + bw + 6, y0 + 36, n, { size: 18, anchor: 'middle', font: DISPLAY, weight: 700 });
  });
  b += line([x0 - 20, y0], [x0 + gg * 4 - 40, y0], { sw: 2 });
  b += `<rect x="${x0}" y="40" width="22" height="22" fill="${C.lime}" stroke="${C.ink}" stroke-width="1.4"/>` + text(x0 + 32, 57, 'ab 18.08.2031', { size: 13.5 });
  b += `<rect x="${x0 + 200}" y="40" width="22" height="22" fill="${C.ink}"/>` + text(x0 + 232, 57, 'ab 18.08.2036', { size: 13.5 });
  b += text(x0 - 20, 650, 'Mindestanteil an Rezyklat in neuen Industriebatterien über 2 kWh, E-Auto- und Starterbatterien. Quelle: Verordnung (EU) 2023/1542, Art. 8.', { size: 12, color: C.muted });
  Z.push({
    datei: 'rezyklat-mindestanteile', w: 1180, h: 680, titel: 'Mindestanteile an Rezyklat 2031 und 2036',
    alt: 'Säulendiagramm der Mindestanteile an recyceltem Material in neuen Batterien nach Artikel 8 der EU-Batterieverordnung: Kobalt 16 Prozent ab 2031 und 26 Prozent ab 2036, Lithium 6 und 12 Prozent, Nickel 6 und 15 Prozent, Blei 85 Prozent in beiden Stufen.',
    body: b,
  });
}

/* ---------- 11  Akkus im Alltag (Akku-Check) ---------- */
{
  let b = '';
  const items = ['E-Bike-Akku', 'Akkuschrauber', 'Smartphone', 'Laptop', 'E-Scooter'];
  items.forEach((t, i) => {
    const cx = 150 + i * 250, cy = 150;
    b += `<circle cx="${cx}" cy="${cy}" r="100" fill="${i === 0 ? C.lime : C.mist}"/>`;
    const g = (inner) => `<g transform="translate(${cx},${cy})" fill="${C.white}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
    if (i === 0) b += g(`<rect x="-28" y="-80" width="56" height="150" rx="18"/><rect x="-18" y="-94" width="36" height="18" rx="5"/><rect x="-16" y="-40" width="32" height="42" rx="3" fill="url(#glitzer)"/><circle cx="0" cy="-19" r="9" fill="${C.ink}"/><path d="M-12,40 h24 M-12,50 h24" />`);
    if (i === 1) b += g(`<path d="M-70,-50 h90 a16,16 0 0 1 16,16 v18 a12,12 0 0 1 -12,12 h-40 l-10,54 h-34 l8,-54 h-18 a10,10 0 0 1 -10,-10 v-20 a16,16 0 0 1 16,-16 z"/><rect x="40" y="-34" width="34" height="10" rx="2"/><rect x="74" y="-31" width="20" height="4" fill="${C.ink}"/><rect x="-56" y="60" width="62" height="28" rx="5" fill="${C.lime}"/>`);
    if (i === 2) b += g(`<rect x="-42" y="-80" width="84" height="160" rx="14"/><rect x="-34" y="-64" width="68" height="120" rx="4" fill="${C.mist}"/><rect x="-26" y="-50" width="52" height="88" rx="3" fill="${C.white}" stroke-dasharray="4 3"/><text x="0" y="0" font-family="'IBM Plex Mono', monospace" font-size="11" fill="${C.ink}" stroke="none" text-anchor="middle">Li-Ion</text>`);
    if (i === 3) b += g(`<path d="M-80,40 h160 l14,22 h-188 z"/><rect x="-68" y="-60" width="136" height="100" rx="6"/><rect x="-58" y="-50" width="116" height="80" rx="3" fill="${C.mist}"/>`);
    if (i === 4) b += g(`<circle cx="-60" cy="50" r="22"/><circle cx="62" cy="50" r="22"/><path d="M-60,50 L-40,30 h80 l22,20" fill="none"/><rect x="-44" y="18" width="84" height="16" rx="6" fill="${C.lime}"/><path d="M-40,30 L-22,-80 h-22" fill="none"/>`);
    b += text(cx, cy + 140, t, { size: 15, anchor: 'middle', font: DISPLAY, weight: 700 });
  });
  Z.push({
    datei: 'akkus-im-alltag', w: 1300, h: 330, titel: 'Akkus im Alltag',
    alt: 'Fünf Linienzeichnungen von Alltagsgeräten mit Lithium-Akku: ein E-Bike-Akku mit Siegel-Etikett, ein Akkuschrauber, ein Smartphone mit eingezeichnetem Akku, ein Laptop und ein E-Scooter.',
    body: b,
  });
}

/* ---------- 12  Siegel auf Glitzerfolie am Batteriepack (Frontansicht, Nahaufnahme) ---------- */
{
  let b = '';
  b += `<rect width="1200" height="760" fill="${C.mist}"/>`;
  b += `<ellipse cx="600" cy="690" rx="470" ry="34" fill="${C.shade}"/>`;
  // Pack: Oberseite als Parallelogramm, Front flach
  const X = 150, Y = 210, W = 900, H = 470;
  b += `<path d="M${X},${Y} L${X + 70},${Y - 110} L${X + W + 70},${Y - 110} L${X + W},${Y} Z" fill="#1D3025" stroke="${C.ink}" stroke-width="2"/>`;
  b += `<path d="M${X + W},${Y} L${X + W + 70},${Y - 110} L${X + W + 70},${Y + H - 110} L${X + W},${Y + H} Z" fill="#0F1D15" stroke="${C.ink}" stroke-width="2"/>`;
  b += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${C.ink}" stroke="${C.ink}" stroke-width="2"/>`;
  // Kanten-Lichter und Rippen
  b += `<path d="M${X},${Y} L${X + W},${Y}" stroke="#3A5144" stroke-width="3"/>`;
  for (let i = 0; i < 6; i++) b += `<rect x="${X + 30}" y="${Y + 40 + i * 70}" width="10" height="44" rx="5" fill="#1D3025"/><rect x="${X + W - 40}" y="${Y + 40 + i * 70}" width="10" height="44" rx="5" fill="#1D3025"/>`;
  // Pole oben
  for (const px of [X + 200, X + W - 130]) b += `<ellipse cx="${px}" cy="${Y - 40}" rx="38" ry="15" fill="#6C757D"/><rect x="${px - 38}" y="${Y - 70}" width="76" height="30" fill="#8A939B"/><ellipse cx="${px}" cy="${Y - 70}" rx="38" ry="15" fill="#B9C0C6" stroke="#6C757D" stroke-width="1.5"/>`;
  b += text(X + 200, Y - 92, '−', { size: 30, anchor: 'middle', color: C.white, font: DISPLAY, weight: 800 }) + text(X + W - 130, Y - 92, '+', { size: 30, anchor: 'middle', color: C.white, font: DISPLAY, weight: 800 });
  // Etikett auf Silber-Glitzerfolie
  const LX = X + 110, LY = Y + 90, LW = 600, LH = 300;
  b += `<rect x="${LX + 6}" y="${LY + 8}" width="${LW}" height="${LH}" rx="16" fill="#000" opacity=".35"/>`;
  b += `<rect x="${LX}" y="${LY}" width="${LW}" height="${LH}" rx="16" fill="url(#glitzer)" stroke="#8A939B" stroke-width="1.5"/>`;
  b += `<path d="M${LX + 40},${LY} L${LX + 220},${LY} L${LX + 90},${LY + LH} L${LX - 0},${LY + LH} Z" fill="#fff" opacity=".28"/>`;
  b += miniSeal(LX + 150, LY + 150, 112, 3, { folie: true });
  b += text(LX + 300, LY + 92, 'BUILT FOR', { size: 40, font: DISPLAY, weight: 800, ls: 1 });
  b += text(LX + 300, LY + 136, 'RECYCLING', { size: 40, font: DISPLAY, weight: 800, ls: 1 });
  b += text(LX + 300, LY + 172, 'LEVEL 3 · NXL-LFP-2027', { size: 15 });
  b += text(LX + 300, LY + 236, 'nexloop.eu/p/', { size: 14 }) + text(LX + 300, LY + 256, '2027-04812', { size: 14 });
  b += qr(LX + LW - 116, LY + LH - 112, 92, 21, { bg: 'transparent' });
  // Typenschild klein rechts
  b += `<rect x="${X + W - 172}" y="${Y + 300}" width="122" height="96" rx="6" fill="#1D3025" stroke="#3A5144"/>`;
  ['LiFePO₄', '12,8 V · 100 Ah', '1,28 kWh'].forEach((t, i) => { b += text(X + W - 160, Y + 330 + i * 24, t, { size: 11.5, color: '#C9D3CB' }); });
  Z.push({
    datei: 'siegel-auf-batterie', w: 1200, h: 760, titel: 'Siegel auf silberner Folie an einem Batteriepack',
    alt: 'Frontansicht eines dunkelgrünen LFP-Batteriepacks mit aufgeklebtem Siegel auf silbern glitzernder Folie: großes Prüfzeichen Level 3, daneben der Schriftzug Built for Recycling, Modellnummer, Link zum Datensatz und ein QR-Code. Rechts unten ein kleines Typenschild mit 12,8 Volt und 100 Amperestunden.',
    body: b,
  });
}

export default Z;
