// Isometrische Objekte, die in mehreren Zeichnungen vorkommen. Alle nehmen eine Projektion p (isoProj) und Ursprung x,y,z.
import { C, SW, box, cyl, poly, line, path, qr, miniSeal } from './lib.mjs';

// Batteriepack (Quader mit Polen, optional Siegel-Etikett auf der y-Seite)
export function pack(p, x, y, z, w = 90, d = 50, h = 40, { seal = 3, top = C.white } = {}) {
  let s = box(p, x, y, z, w, d, h, { top, right: C.white, left: C.mist });
  s += cyl(p, x + w * 0.2, y + d * 0.5, z + h, 5, 5, { top: C.ink });
  s += cyl(p, x + w * 0.8, y + d * 0.5, z + h, 5, 5);
  if (seal) {
    const e = p(x + w * 0.15, y + d, z + h * 0.78);
    const sc = Math.min(1, h / 40);
    s += `<g transform="translate(${e[0]},${e[1]}) skewY(30) scale(${sc})"><rect width="${w * 0.7 * 0.866}" height="${h * 0.55 / sc}" fill="url(#glitzer)" stroke="${C.ink}" stroke-width="1.2"/>${miniSeal(12, h * 0.275 / sc, 9, seal)}${qr(25, 3, h * 0.55 / sc - 6, 3, { bg: 'transparent' })}</g>`;
  }
  return s;
}

// Gitterbox (Sammelbehälter) mit Packs darin
export function gitterbox(p, x, y, z, w = 120, d = 90, h = 80) {
  let s = box(p, x - 4, y - 4, z - 10, w + 8, d + 8, 10, { top: C.shade, right: C.white, left: C.mist });
  // Rückwände
  s += poly([p(x, y, z), p(x + w, y, z), p(x + w, y, z + h), p(x, y, z + h)], { fill: C.mist, sw: 1.6 });
  s += poly([p(x, y, z), p(x, y + d, z), p(x, y + d, z + h), p(x, y, z + h)], { fill: C.mist, sw: 1.6 });
  s += pack(p, x + 8, y + 10, z, 60, 34, 26, { seal: 0 });
  s += pack(p, x + 14, y + 48, z, 70, 34, 30, { seal: 0, top: C.lime });
  s += pack(p, x + 30, y + 18, z + 26, 50, 30, 22, { seal: 0 });
  // Vorderwände als Gitter
  const grid = (a, b, c2, d2, n) => { let g = ''; for (let i = 0; i <= n; i++) { const t = i / n; g += line([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [d2[0] + (c2[0] - d2[0]) * t, d2[1] + (c2[1] - d2[1]) * t], { sw: 1.3 }); } return g; };
  const F = [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  const R = [p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)];
  s += grid(F[0], F[1], F[2], F[3], 8) + grid(F[0], F[3], F[2], F[1], 4);
  s += grid(R[0], R[1], R[2], R[3], 6) + grid(R[0], R[3], R[2], R[1], 4);
  s += poly(F, { fill: 'none' }) + poly(R, { fill: 'none' });
  return s;
}

// Fabrikhalle mit Sheddach
export function fabrik(p, x, y, z, w = 160, d = 110, h = 60) {
  let s = box(p, x, y, z, w, d, h, { top: C.white, right: C.white, left: C.mist });
  const n = 4, sw = w / n;
  for (let i = 0; i < n; i++) {
    const x0 = x + i * sw;
    const A = p(x0, y, z + h), B = p(x0 + sw, y, z + h), Bt = p(x0 + sw, y, z + h + 34), At = p(x0 + sw, y + d, z + h + 34), Ab = p(x0 + sw, y + d, z + h), A2 = p(x0, y + d, z + h);
    s += poly([A2, A, Bt, At], { fill: C.white });
    s += poly([p(x0 + sw, y, z + h), Bt, At, Ab], { fill: C.lime });
  }
  // Fenster an der y-Seite
  for (let i = 0; i < 5; i++) s += poly([p(x + 14 + i * 29, y + d, z + 16), p(x + 32 + i * 29, y + d, z + 16), p(x + 32 + i * 29, y + d, z + 38), p(x + 14 + i * 29, y + d, z + 38)], { fill: C.shade, sw: 1.4 });
  // Tor an der x-Seite
  s += poly([p(x + w, y + 30, z), p(x + w, y + 70, z), p(x + w, y + 70, z + 40), p(x + w, y + 30, z + 40)], { fill: C.mist, sw: 1.6 });
  return s;
}

// Recyclinganlage: Reaktorbehälter + Silo + Rohrbrücke
export function anlage(p, x, y, z) {
  let s = box(p, x - 10, y - 10, z - 8, 190, 120, 8, { top: C.mist, right: C.white, left: C.shade });
  s += cyl(p, x + 40, y + 30, z, 26, 110, { top: C.white });
  s += cyl(p, x + 40, y + 30, z + 110, 10, 18, { top: C.ink });
  s += cyl(p, x + 120, y + 30, z, 22, 80, { top: C.lime });
  s += cyl(p, x + 120, y + 80, z, 18, 60, { top: C.white });
  const a = p(x + 40, y + 30, z + 92), b = p(x + 120, y + 30, z + 92);
  s += path(`M${a[0] + 30},${a[1]} L${b[0] - 20},${b[1] - 20} L${b[0] - 20},${b[1] - 10}`, { sw: 6, stroke: C.ink }) + path(`M${a[0] + 30},${a[1]} L${b[0] - 20},${b[1] - 20} L${b[0] - 20},${b[1] - 10}`, { sw: 3, stroke: C.white });
  return s;
}

// Datenraum (Server mit Schloss)
export function datenraum(p, x, y, z) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    s += box(p, x, y, z + i * 34, 80, 70, 30, { top: i === 2 ? C.white : C.white, right: C.white, left: C.mist });
    const a = p(x + 80, y + 12, z + i * 34 + 15), b = p(x + 80, y + 40, z + i * 34 + 15);
    s += line(a, b, { sw: 1.4 });
    const l = p(x + 80, y + 54, z + i * 34 + 15);
    s += `<circle cx="${l[0]}" cy="${l[1]}" r="3.2" fill="${C.data}"/>`;
  }
  // Schloss oben
  const t = p(x + 40, y + 35, z + 102);
  s += `<g transform="translate(${t[0]},${t[1] - 26})"><path d="M-10,0 v-8 a10,10 0 0 1 20,0 v8" fill="none" stroke="${C.ink}" stroke-width="3"/><rect x="-15" y="0" width="30" height="24" rx="3" fill="${C.lime}" stroke="${C.ink}" stroke-width="2"/><circle cx="0" cy="10" r="3" fill="${C.ink}"/><path d="M0,12 v6" stroke="${C.ink}" stroke-width="2.4"/></g>`;
  return s;
}

// Handscanner (2D, Seitenansicht)
export function scanner(x, y, sc = 1, rot = -18) {
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${sc})">
<path d="M0,0 h96 a12,12 0 0 1 12,12 v18 a10,10 0 0 1 -10,10 h-46 l-8,58 a8,8 0 0 1 -8,7 h-14 a6,6 0 0 1 -6,-7 l8,-58 h-12 a12,12 0 0 1 -12,-12 v-16 a12,12 0 0 1 12,-12 z" fill="${C.white}" stroke="${C.ink}" stroke-width="${SW}" stroke-linejoin="round"/>
<rect x="18" y="9" width="44" height="18" rx="3" fill="${C.ink}"/><rect x="22" y="13" width="18" height="3" fill="${C.lime}"/><rect x="22" y="19" width="30" height="3" fill="${C.white}" opacity=".6"/>
<path d="M108,8 v24" stroke="${C.lime}" stroke-width="5" stroke-linecap="round"/>
</g>`;
}

// Tablet mit Datenfeldern (2D)
export function tablet(x, y, w, h, rows, { title = 'Charge' } = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${C.ink}"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="8" fill="${C.white}"/>`;
  s += `<rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="34" rx="8" fill="${C.mist}"/><rect x="${x + 10}" y="${y + 30}" width="${w - 20}" height="14" fill="${C.mist}"/>`;
  s += `<text x="${x + 24}" y="${y + 32}" font-family="'IBM Plex Mono', monospace" font-size="12" font-weight="500" fill="${C.ink}">${title}</text>`;
  rows.forEach(([k, v], i) => {
    const ry = y + 66 + i * 30;
    s += `<text x="${x + 24}" y="${ry}" font-family="'IBM Plex Mono', monospace" font-size="11.5" fill="${C.muted}">${k}</text>`;
    s += `<rect x="${x + w - 24 - (v.length * 7.4 + 18)}" y="${ry - 14}" width="${v.length * 7.4 + 18}" height="20" rx="10" fill="${C.data}"/>`;
    s += `<text x="${x + w - 24 - (v.length * 7.4 + 18) / 2}" y="${ry}" font-family="'IBM Plex Mono', monospace" font-size="11.5" fill="#fff" text-anchor="middle">${v}</text>`;
  });
  return s;
}
