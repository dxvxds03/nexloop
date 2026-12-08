// Zeichen-Helfer für die technischen Zeichnungen der NEXLOOP-Bildwelt.
// Stil: Tiefgrün-Konturen, weiße Flächen, Lime als Akzent, GEA-Blau nur für Daten, Nebel für Schattenseiten.
export const C = {
  ink: '#14261C', lime: '#B5E34B', leaf: '#2E7D4F', data: '#0303B0', mist: '#EEF3E6',
  white: '#FFFFFF', line: '#C4D1B8', muted: '#4F5E55', shade: '#DCE4D3',
};
export const SW = 2.2; // Standard-Strichstärke
export const MONO = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace";
export const DISPLAY = "'Bricolage Grotesque', 'Helvetica Neue', Arial, sans-serif";

const f = (n) => +n.toFixed(2);

// Isometrische Projektion: x nach rechts unten, y nach links unten, z nach oben.
export function isoProj(ox, oy, s = 1) {
  const p = (x, y, z = 0) => [f(ox + (x - y) * 0.866 * s), f(oy + (x + y) * 0.5 * s - z * s)];
  return p;
}

export const pts = (arr) => arr.map((q) => q.join(',')).join(' ');

export function poly(arr, { fill = C.white, stroke = C.ink, sw = SW, extra = '' } = {}) {
  return `<polygon points="${pts(arr)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
}
export function line(a, b, { stroke = C.ink, sw = SW, dash = '', cap = 'round', extra = '' } = {}) {
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}" ${dash ? `stroke-dasharray="${dash}"` : ''} ${extra}/>`;
}
export function path(d, { fill = 'none', stroke = C.ink, sw = SW, dash = '', extra = '' } = {}) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''} ${extra}/>`;
}

// Quader im Iso-Raum. faces: Füllfarben für top/right(x-Seite)/left(y-Seite).
export function box(p, x, y, z, w, d, h, { top = C.white, right = C.white, left = C.mist, sw = SW, stroke = C.ink } = {}) {
  const T = [p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  const R = [p(x + w, y, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x + w, y, z + h)];
  const L = [p(x, y + d, z), p(x + w, y + d, z), p(x + w, y + d, z + h), p(x, y + d, z + h)];
  return poly(L, { fill: left, sw, stroke }) + poly(R, { fill: right, sw, stroke }) + poly(T, { fill: top, sw, stroke });
}

// Senkrechter Zylinder im Iso-Raum (z. B. Pol, Rundzelle)
export function cyl(p, x, y, z, r, h, { fill = C.white, side = C.mist, top = null, sw = SW, s = 1 } = {}) {
  const [bx, by] = p(x, y, z);
  const [tx, ty] = p(x, y, z + h);
  const rx = f(1.2247 * r * s), ry = f(0.7071 * r * s);
  return `<path d="M${bx - rx},${by} L${tx - rx},${ty} L${tx + rx},${ty} L${bx + rx},${by} A${rx},${ry} 0 0 1 ${bx - rx},${by} Z" fill="${side}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>`
    + `<ellipse cx="${tx}" cy="${ty}" rx="${rx}" ry="${ry}" fill="${top || fill}" stroke="${C.ink}" stroke-width="${sw}"/>`;
}

// Beschriftung mit Führungslinie: Punkt am Objekt, Knick, Text in Plex Mono
export function label(at, to, text, { anchor = 'start', color = C.ink, sub = '', dot = true } = {}) {
  const [ax, ay] = at, [tx, ty] = to;
  const dx = anchor === 'start' ? 8 : -8;
  let s = `<polyline points="${ax},${ay} ${tx},${ty} ${tx + (anchor === 'start' ? 14 : -14)},${ty}" fill="none" stroke="${color}" stroke-width="1.2"/>`;
  if (dot) s += `<circle cx="${ax}" cy="${ay}" r="3.2" fill="${C.white}" stroke="${color}" stroke-width="1.4"/>`;
  const x = tx + (anchor === 'start' ? 14 : -14) + dx;
  s += `<text x="${x}" y="${ty + 4.5}" font-family="${MONO}" font-size="13" font-weight="500" fill="${color}" text-anchor="${anchor}">${text}</text>`;
  if (sub) s += `<text x="${x}" y="${ty + 21}" font-family="${MONO}" font-size="11.5" fill="${C.muted}" text-anchor="${anchor}">${sub}</text>`;
  return s;
}

export function text(x, y, t, { size = 13, weight = 500, color = C.ink, anchor = 'start', font = MONO, ls = 0 } = {}) {
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" ${ls ? `letter-spacing="${ls}"` : ''}>${t}</text>`;
}

// Nummernmarke (wie Schritt-Nummern auf der Website): Lime-Kreis mit Mono-Ziffer
export function badge(x, y, n, { r = 15, fill = C.lime } = {}) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="1.6"/>`
    + text(x, y + 4.5, n, { size: 13, weight: 500, anchor: 'middle' });
}

// Pfeil mit Spitze. kind: material (Tiefgrün, durchgezogen), daten (Blau, gestrichelt), geld (Blattgrün, gestrichelt)
export function arrow(d, kind = 'material', { sw } = {}) {
  const k = {
    material: { stroke: C.ink, dash: '', w: 2.6, id: 'ah-m' },
    daten: { stroke: C.data, dash: '7 6', w: 2.4, id: 'ah-d' },
    geld: { stroke: C.leaf, dash: '3 6', w: 2.4, id: 'ah-g' },
    hell: { stroke: C.white, dash: '', w: 2.6, id: 'ah-w' },
  }[kind];
  return path(d, { stroke: k.stroke, sw: sw || k.w, dash: k.dash, extra: `marker-end="url(#${k.id})"` });
}
export const markers = `<defs>
<marker id="ah-m" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 L2.5,5 Z" fill="${C.ink}"/></marker>
<marker id="ah-d" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 L2.5,5 Z" fill="${C.data}"/></marker>
<marker id="ah-g" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 L2.5,5 Z" fill="${C.leaf}"/></marker>
<marker id="ah-w" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 L2.5,5 Z" fill="${C.white}"/></marker>
<linearGradient id="folie" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#E9ECEE"/><stop offset=".22" stop-color="#C9CED3"/><stop offset=".38" stop-color="#F4F6F2"/><stop offset=".5" stop-color="#D8E6C4"/><stop offset=".62" stop-color="#CDD3E6"/><stop offset=".78" stop-color="#F7F8F8"/><stop offset="1" stop-color="#BFC5CA"/>
</linearGradient>
<pattern id="glitzer" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="url(#folie)"/><circle cx="2" cy="3" r=".7" fill="#fff"/><circle cx="7" cy="7" r=".5" fill="#fff"/><circle cx="6" cy="1.5" r=".4" fill="#9AA3AB"/></pattern>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${C.ink}" stroke-width="1.1"/></pattern>
<pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="${C.ink}"/></pattern>
<pattern id="dots-lime" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${C.lime}"/><circle cx="3" cy="3" r="1.1" fill="${C.ink}"/></pattern>
</defs>`;

// Vereinfachter QR-Code (dekorativ, nicht scanbar), deterministisch aus einem Startwert
export function qr(x, y, size, seed = 7, { fill = C.ink, bg = C.white } = {}) {
  const n = 21, c = size / n;
  let r = seed, s = `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${bg}"/>`;
  const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const finder = (fx, fy) => `<rect x="${f(x + (fx + 0.5) * c)}" y="${f(y + (fy + 0.5) * c)}" width="${f(6 * c)}" height="${f(6 * c)}" fill="none" stroke="${fill}" stroke-width="${f(c)}"/><rect x="${f(x + (fx + 2) * c)}" y="${f(y + (fy + 2) * c)}" width="${f(3 * c)}" height="${f(3 * c)}" fill="${fill}"/>`;
  let mods = '';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const inF = (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12);
    if (!inF && rnd() > 0.52) mods += `M${f(x + i * c)},${f(y + j * c)}h${f(c)}v${f(c)}h${f(-c)}z`;
  }
  s += `<path d="${mods}" fill="${fill}"/>` + finder(0, 0) + finder(14, 0) + finder(0, 14);
  return s;
}

// Kleines Siegel (vereinfacht, für Zeichnungen): gezahnter Ring je Stufe, Ziffer, Loop
export function miniSeal(cx, cy, r, level = 3, { folie = false } = {}) {
  const ring = { 1: C.lime, 2: C.leaf, 3: C.ink, R: C.white }[level];
  let d = '';
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * Math.PI * 2, rr = r + r * 0.03 * Math.cos(a * 36);
    d += (i ? 'L' : 'M') + f(cx + rr * Math.sin(a)) + ' ' + f(cy - rr * Math.cos(a));
  }
  return (folie ? `<circle cx="${cx}" cy="${cy}" r="${f(r * 1.18)}" fill="url(#folie)" stroke="#9AA3AB" stroke-width="1"/>` : '') + `<path d="${d}Z" fill="${ring}" stroke="${C.ink}" stroke-width="1.4"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.72)}" fill="${C.lime}"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.66)}" fill="${C.white}"/>`
    + `<text x="${cx}" y="${f(cy + r * 0.3)}" font-family="${DISPLAY}" font-weight="800" font-size="${f(r * 0.9)}" fill="${C.ink}" text-anchor="middle">${level === 'R' ? '+' : level}</text>`;
}

export function svg(w, h, body, { title, desc, bg = null } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title><desc>${desc}</desc>
${markers}
${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}
${body}
</svg>\n`;
}

// Mehrere Beschriftungen in einer Spalte: Höhe folgt dem Zielpunkt, Mindestabstand verhindert Überlappung.
export function labels(items, { x, anchor = 'start', gap = 50, top = 30, bottom = 9999 } = {}) {
  const sorted = items.map((it) => ({ ...it })).sort((a, b) => a.at[1] - b.at[1]);
  let prev = top - gap;
  for (const it of sorted) { it.y = Math.max(it.at[1], prev + gap); prev = it.y; }
  // Falls unten zu eng: von unten nach oben zurückschieben
  let next = bottom + gap;
  for (const it of [...sorted].reverse()) { it.y = Math.min(it.y, next - gap); next = it.y; }
  return sorted.map((it) => label(it.at, [x, it.y], it.text, { anchor, sub: it.sub, color: it.color, dot: it.dot ?? true })).join('');
}
