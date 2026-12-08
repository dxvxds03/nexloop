import { useId, type ReactNode } from 'react';
import type { Level } from '../data';

export const LOOP_D =
  'M100 50 C 84 22, 66 12, 50 12 C 26 12, 11 30, 11 50 C 11 70, 26 88, 50 88 C 66 88, 84 78, 100 50 C 116 22, 134 12, 150 12 C 174 12, 189 30, 189 50 C 189 70, 174 88, 150 88 C 134 88, 116 78, 100 50 Z';

/** NEXLOOP-Wortmarke: die zwei O als geschlossene Schleife mit Lime-Punkt. */
export function Wordmark({ animate = false, className = '' }: { animate?: boolean; className?: string }) {
  return (
    <span className={`wm ${className}`} role="img" aria-label="NEXLOOP">
      NEXL
      <svg className="oo" viewBox="-4 -4 212 108" aria-hidden="true">
        <path className={animate ? 'loopline' : ''} d={LOOP_D} />
        <circle className={animate ? 'loopdot' : ''} cx="189" cy="50" r="12.5" />
      </svg>
      P
    </span>
  );
}

export function LoopMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size / 2} viewBox="-4 -4 212 108" aria-hidden="true" className="loopmark">
      <path d={LOOP_D} fill="none" stroke="currentColor" strokeWidth="20" strokeLinejoin="round" />
      <circle cx="189" cy="50" r="13" fill="#B5E34B" />
    </svg>
  );
}

const INK = '#14261C', LIME = '#B5E34B', LEAF = '#2E7D4F', W = '#FFFFFF';
const CFG = {
  1: { ring: LIME, txt: INK, sep: INK, num: '1', name: 'LEVEL 1 · RECYCLING DATA' },
  2: { ring: LEAF, txt: W, sep: LIME, num: '2', name: 'LEVEL 2 · DATA + TAKE-BACK' },
  3: { ring: INK, txt: W, sep: LIME, num: '3', name: 'LEVEL 3 · BUILT FOR RECYCLING' },
  R: { ring: W, txt: INK, sep: INK, num: '+', name: 'RETROFIT CERTIFIED' },
} as const;

function scallop(cx: number, cy: number, r: number, amp: number, n: number) {
  let d = '';
  for (let i = 0; i <= 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    const rr = r + amp * Math.cos(a * n);
    d += (i ? 'L' : 'M') + (cx + rr * Math.sin(a)).toFixed(2) + ' ' + (cy - rr * Math.cos(a)).toFixed(2);
  }
  return d + 'Z';
}
const SC = scallop(150, 150, 145, 1.4, 72);
const arc = (r: number, top: boolean) =>
  top ? `M ${150 - r} 150 A ${r} ${r} 0 0 1 ${150 + r} 150` : `M ${150 - r} 150 A ${r} ${r} 0 0 0 ${150 + r} 150`;

/** Siegel „Built for Recycling“ nach Markenbuch (Ring je Stufe, große Ziffer vor Lime-Loop). */
export function Seal({ level, size = 96 }: { level: Level; size?: number }) {
  const c = CFG[level];
  const id = 's' + useId().replace(/:/g, '');
  const fs = 15, cap = fs * 0.7, mid = 124;
  const dashed = level === 'R';
  const font = 'Bricolage Grotesque, Arial, sans-serif';
  return (
    <svg className="seal" width={size} height={size} viewBox="0 0 300 300" role="img" aria-label={`Siegel Built for Recycling, ${c.name}`}>
      <defs>
        <path id={id + 't'} d={arc(mid - cap / 2, true)} />
        <path id={id + 'b'} d={arc(mid + cap / 2, false)} />
      </defs>
      <circle cx="150" cy="150" r="149.5" fill={W} />
      <path d={SC} fill={c.ring} stroke={INK} strokeWidth={dashed ? 2.5 : 2} strokeDasharray={dashed ? '6 5' : undefined} />
      <circle cx="150" cy="150" r="140" fill="none" stroke={c.txt} strokeWidth="1" opacity="0.7" />
      <circle cx="150" cy="150" r="108" fill={c.sep} />
      <circle cx="150" cy="150" r="103" fill={W} />
      <circle cx="150" cy="150" r="97" fill="none" stroke={INK} strokeWidth="1" />
      <text fontFamily={font} fontWeight="700" fontSize={fs} letterSpacing="3.4" fill={c.txt} textAnchor="middle">
        <textPath href={`#${id}t`} startOffset="50%">BUILT FOR RECYCLING</textPath>
      </text>
      <text fontFamily={font} fontWeight="700" fontSize={fs} letterSpacing={c.name.length > 22 ? 1.4 : 2.6} fill={c.txt} textAnchor="middle">
        <textPath href={`#${id}b`} startOffset="50%">{c.name}</textPath>
      </text>
      <circle cx="26" cy="150" r="3" fill={c.txt} />
      <circle cx="274" cy="150" r="3" fill={c.txt} />
      <svg x="62" y="106" width="176" height="88" viewBox="0 0 200 100" overflow="visible">
        <path d={LOOP_D} fill="none" stroke={LIME} strokeWidth="17" strokeLinejoin="round" />
        <circle cx="189" cy="50" r="11" fill={INK} />
      </svg>
      <text x="150" y={dashed ? 204 : 200} textAnchor="middle" fontFamily={font} fontWeight="800" fontSize={dashed ? 140 : 130}
        fill={INK} stroke={W} strokeWidth="10" paintOrder="stroke" strokeLinejoin="round">{c.num}</text>
    </svg>
  );
}

/* Schlanke Linien-Icons (1.6px), bewusst wenige. */
type IP = { size?: number };
const S = (p: IP, children: ReactNode) => (
  <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Icon = {
  home: (p: IP = {}) => S(p, <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v9.5h13V10" /><path d="M10 19.5v-5h4v5" /></>),
  charge: (p: IP = {}) => S(p, <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M7 6V4h10v2" /><path d="M7 11h4M7 15h7" /></>),
  battery: (p: IP = {}) => S(p, <><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M21 10.5v3" /><path d="M7 10v4M10.5 10v4" /></>),
  plant: (p: IP = {}) => S(p, <><path d="M3 20V10l5 3V10l5 3V6h3l1 14" /><path d="M3 20h18" /><path d="M17 6h3v14" /></>),
  scan: (p: IP = {}) => S(p, <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M4 12h16" /></>),
  send: (p: IP = {}) => S(p, <><path d="M4 12 20 4l-6 16-3-7z" /><path d="m11 13 9-9" /></>),
  lock: (p: IP = {}) => S(p, <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  check: (p: IP = {}) => S(p, <path d="m5 12.5 4.5 4.5L19 7.5" />),
  x: (p: IP = {}) => S(p, <path d="M6 6l12 12M18 6 6 18" />),
  warn: (p: IP = {}) => S(p, <><path d="M12 4 2.5 20h19z" /><path d="M12 10v4.5M12 17.4v.1" /></>),
  info: (p: IP = {}) => S(p, <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.1" /></>),
  arrow: (p: IP = {}) => S(p, <path d="M5 12h14M13 6l6 6-6 6" />),
  back: (p: IP = {}) => S(p, <path d="M19 12H5M11 6l-6 6 6 6" />),
  search: (p: IP = {}) => S(p, <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>),
  bolt: (p: IP = {}) => S(p, <path d="M13 3 5 14h6l-1 7 8-11h-6z" />),
  phone: (p: IP = {}) => S(p, <><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></>),
  box: (p: IP = {}) => S(p, <><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></>),
  loopback: (p: IP = {}) => S(p, <><path d="M4 12a8 8 0 0 1 14-5.3L20 9" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14 5.3L4 15" /><path d="M4 20v-5h5" /></>),
  play: (p: IP = {}) => S(p, <path d="M7 5v14l12-7z" />),
};
