import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StoreProvider, useStore, type Action, type State } from '../store';
import { AppShell } from '../app/App';
import { Handgeraet } from '../app/Handgeraet';
import { Icon, Seal, Wordmark } from '../ui/brand';

/*
 * Film zur App: Startbildschirm, dann ein Werbefilm ohne Eingaben, mit Sprecher und Musik.
 * Am Ende bleibt das Schlussbild stehen, ein Klick öffnet die App.
 * Einstellungen wechseln zwischen Illustrationen aus der Bildwelt und der echten App, die als
 * schwebendes Fenster schräg im Raum steht. Eine Kamera fährt im Fenster auf das Wesentliche,
 * ein Mauszeiger klickt selbst. Danach geht es direkt in die App.
 */

const App = memo(AppShell); // rendert nur neu, wenn sich der Zustand der App ändert
const WIDE = 1440, NARROW = 560;
const isNarrow = () => typeof window !== 'undefined' && window.innerWidth < 760;
let W = isNarrow() ? NARROW : WIDE; // Breite, in der die App gerendert wird (auf dem Handy im mobilen Layout)

interface Scene {
  title: string; // großer Satz, *Wort* = hervorgehoben, | = Zeilenumbruch
  text?: string;
  illu?: string; // Illustration aus der Bildwelt, im Vollbild auf Lime-Fläche
  extra?: [name: string, at: number, pos: string][]; // weitere Illustrationen, die später dazukommen
  fx?: 'shake' | 'scan'; // Bewegung der Hauptillustration
  vo?: boolean; // hat Sprechertext (public/vo/NN.mp3, NN = Position im Film)
  outro?: boolean;
  lines?: string[]; // Nutzen in drei Zeilen
  voN?: number; // Nummer der Sprecherdatei
  voThen?: number; // zweiter Satz direkt danach
  first?: number; // ms bis zum ersten Klick
  dur?: number; // ms, Einstellungen ohne Klick
  focus?: string; // Kamera-Ziel (data-tour)
  clicks?: string[]; // Ziele, die der Mauszeiger nacheinander anklickt (data-tour)
  maxZoom?: number;
  anchor?: 'bottom'; // hohes Ziel: größer zeigen und an der Unterkante ausrichten
  spot?: boolean; // Ziel hervorheben, Rest abdunkeln (Standard: ja)
  keepSpot?: boolean; // Highlight bleibt nach dem Klick stehen
  reaim?: string; // Kamera fährt nach dem ersten Klick auf dieses Ziel
  gap?: number; // ms zwischen zwei Klicks
  cut?: boolean; // andere Ansicht: schneiden statt fahren
  title2?: [at: number, text: string]; // zweiter Satz in derselben Einstellung
  parts?: [at: number, illu: string, text: string][]; // zusammengehörige Bilder mit Satz auf einer Seite, erscheinen nacheinander
  beats?: [at: number, text: string, illu?: string][]; // schnelle Bild- und Textwechsel passend zum Sprecher
  seal?: boolean; // Siegel klebt auf der Illustration
  hold?: number; // ms nach dem letzten Klick
  enter?: (d: (a: Action) => void) => void;
  leave?: (d: (a: Action) => void) => void;
  done?: (s: State) => boolean;
  auto?: (d: (a: Action) => void) => void; // Rückfall, falls der Klick nicht greift
}

const SCENES: Scene[] = [
  {
    dur: 5200, voN: 28, illu: 'gitterbox-gemischt', title: 'Eine Gitterbox|voller *alter*|*Batterien.*',
    beats: [[0, 'Eine Gitterbox|voller *alter*|*Batterien.*'], [3300, 'Was steckt|*wirklich drin?*']],
    extra: [['batterie-ohne-etikett', 3300, 'br']],
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
  },
  {
    dur: 5600, voN: 29, illu: 'geblaehte-batterie', title: 'Eine einzige|*falsche Batterie*',
    beats: [[0, 'Eine einzige|*falsche Batterie*'], [2400, 'im Schredder,|*und es brennt.*'], [4500, 'Ein Fehlwurf|wird *richtig*|*teuer.*']],
    extra: [['schredder-rauch', 2400, 'br']],
  },
  {
    dur: 5400, voN: 25, illu: 'batteriepass-tablet', title: 'Der Batteriepass|*kommt.*',
    beats: [[0, 'Der Batteriepass|*kommt.*'], [2200, 'Was Recycling|braucht, steht|*nicht drin.*']],
    extra: [['batteriepass-luecken', 2200, 'br']],
  },
  { dur: 6200, voN: 19, illu: 'lfp-batterie', seal: true, title: 'Das Siegel|*liefert die Daten.*', title2: [6300, 'Ein Scan.|*Alle Daten.*'], enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }) },
  {
    cut: true, focus: 'todo', clicks: ['open-charge'], maxZoom: 1.9, voN: 5,
    title: 'Der Leitstand|sagt, was|*zu tun* ist.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
    done: (s) => s.view === 'charge',
    auto: (d) => d({ type: 'go', view: 'charge' }),
  },
  {
    focus: 'composition', dur: 5200, maxZoom: 1.9, voN: 23,
    title: 'In dieser Lieferung|passen *41 von 48.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); },
  },
  {
    focus: 'findings', clicks: ['finding-swollen'], maxZoom: 1.8, voN: 7,
    title: '*Fünf* dürfen|nicht mit.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); },
    done: (s) => s.drawer === 'NXL-LFP-2027-04812',
    auto: (d) => d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }),
  },
  {
    focus: 'drawer-top', dur: 5200, maxZoom: 2.1, voN: 8,
    title: 'Jede Batterie|mit *Steckbrief.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
  },
  {
    focus: 'drawer-drawing', dur: 5000, maxZoom: 2.3, voN: 9,
    title: 'Mit Zeichnung: *hier öffnen.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
  },
  {
    focus: 'drawer-share', clicks: ['share-btn'], maxZoom: 2.2, first: 6000, hold: 2600, voN: 27,
    title: 'Wer Wissen teilt, nutzt das|*Wissen aller im NEXLOOP-Netzwerk.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
    leave: (d) => d({ type: 'drawer', id: null }),
  },
  {
    focus: 'sort', clicks: ['sort-btn'], maxZoom: 2.6, voN: 11,
    title: 'Ein Auftrag|fürs *Handgerät.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); d({ type: 'scanner', open: false }); },
    done: (s) => s.scanner,
    auto: (d) => d({ type: 'scanner', open: true }),
  },
  {
    spot: false, focus: 'findings', clicks: ['device-scan', 'device-confirm', 'device-scan', 'device-confirm'], maxZoom: 1.5, gap: 2700, voN: 12,
    title: 'Rot bleibt|liegen. *Grün*|kommt raus.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: true }); },
    done: (s) => s.sorted.includes('NXL-LFP-2027-04812'),
    auto: (d) => d({ type: 'sorted', id: 'NXL-LFP-2027-04812' }),
    leave: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
  },
  {
    cut: true, spot: false, reaim: 'plan-result', focus: 'plan', clicks: ['plan-btn', 'plan-accept'], maxZoom: 1.7, gap: 4200, hold: 5200, voN: 24,
    title: 'Aus Batterien|werden *Chargen.*',
    enter: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); d({ type: 'go', view: 'chargen' }); },
    done: (s) => s.plan === 'eingeplant',
    auto: (d) => d({ type: 'plan', plan: 'eingeplant' }),
  },
  {
    cut: true, focus: 'recipe', clicks: ['send-btn'], maxZoom: 2.2, hold: 4600, keepSpot: true, voN: 13, voThen: 14, first: 4600,
    title: 'Die Anlage weiß|*längst Bescheid.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
    done: (s) => s.recipeState === 'gesendet',
    auto: (d) => d({ type: 'recipe', state: 'gesendet' }),
  },
  {
    cut: true, focus: 'flow', dur: 5400, maxZoom: 1.6, voN: 15,
    title: 'Jedes Modul|bekommt *nur|seine Werte.*',
    enter: (d) => { d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'verarbeitung' }); d({ type: 'go', view: 'anlage' }); },
  },
  {
    cut: true, focus: 'result', dur: 5600, maxZoom: 1.8, voN: 22,
    title: 'Charge|abgeschlossen.|*Null Fehlwürfe.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'abgeschlossen' }); },
  },
  {
    dur: 5600, title: '', voN: 17, lines: ['Kein Fehlwurf im Schredder.', 'Das richtige Rezept für jede Charge.', '*Mehr Rohstoff zurück.*'],
    enter: (d) => d({ type: 'drawer', id: null }),
  },
  { outro: true, dur: 3800, voN: 18, title: 'Jetzt selbst ausprobieren.', enter: (d) => d({ type: 'drawer', id: null }) },
];

const ILLUS = SCENES.flatMap((s, n) => (s.illu ? [n] : []));
const PHOTOS0 = SCENES.flatMap((s) => (s.illu ? [s.illu, ...(s.extra ?? []).map((e) => e[0]), ...(s.beats ?? []).flatMap((b) => (b[2] ? [b[2]] : [])), ...(s.parts ?? []).map((q) => q[1])].map((n) => `/illus/${n}.webp`) : []));
const PHOTOS = [...PHOTOS0, '/qr-etikett.webp', '/qr-code.webp'];
const voSrc = (n: number) => `/vo/${String(n).padStart(2, '0')}.mp3`;
const MUSIC = '/musik.mp3';
const MOVE = 1000; // ms Kamerafahrt, gleich wie in styles.css (.cam.is-move)
const CLICK_FIRST = 2300, CLICK_GAP = 1800, CLICK_MOVE = 850;
const nominal = (s: Scene) => s.dur ?? (s.first ?? CLICK_FIRST) + ((s.clicks?.length ?? 1) - 1) * (s.gap ?? CLICK_GAP) + (s.hold ?? 1300);
const TOTAL = SCENES.reduce((n, s) => n + nominal(s), 0);

/** Satz in Wörter zerlegen, *so* markierte Teile hervorheben, Wörter blenden nacheinander ein. */
function Words({ text, delay = 0, step = 70 }: { text: string; delay?: number; step?: number }) {
  let hi = false, k = 0;
  const out: React.ReactNode[] = [];
  for (const raw of text.replace(/\|/g, ' | ').split(' ')) {
    if (raw === '|') { out.push(<br key={`b${k}`} />); continue; }
    let w = raw;
    if (w.startsWith('*')) { hi = true; w = w.slice(1); }
    const end = w.endsWith('*');
    if (end) w = w.slice(0, -1);
    out.push(<span key={k} className={`w ${hi ? 'hi' : ''}`} style={{ animationDelay: `${delay + k * step}ms` }}>{w}</span>, ' ');
    if (end) hi = false;
    k++;
  }
  return <>{out}</>;
}

export function Tour() {
  const [phase, setPhase] = useState<'intro' | 'film' | 'out'>('intro');
  const [run, setRun] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  // Ein einziges Sprecher-Element, im Klick freigeschaltet: iOS spielt später erzeugte Audios nicht mehr ab.
  const voEl = useRef<HTMLAudioElement | null>(null);
  const toApp = useCallback(() => {
    setPhase('out');
    const a = audio.current;
    if (a) { const v0 = a.volume; let k = 0; const t = setInterval(() => { k++; a.volume = Math.max(0, v0 * (1 - k / 12)); if (k >= 12) clearInterval(t); }, 70); }
    setTimeout(() => { location.href = '/app'; }, 900);
  }, []);
  useEffect(() => { PHOTOS.forEach((src) => { const i = new Image(); i.src = src; }); }, []);
  const start = () => {
    const a = new Audio(MUSIC);
    a.loop = true; a.volume = 0.14;
    a.play().catch(() => {});
    audio.current = a;
    const first = SCENES.find((x) => x.voN);
    const v = new Audio(first?.voN ? voSrc(first.voN) : undefined);
    v.preload = 'auto';
    v.play().catch(() => {}); v.pause();
    voEl.current = v;
    setPhase('film');
  };
  const restart = () => { const a = audio.current; if (a) { a.currentTime = 0; a.play().catch(() => {}); } setRun((r) => r + 1); };
  useEffect(() => () => { audio.current?.pause(); }, []);
  return (
    <div className={`tour ${phase === 'out' ? 'is-out' : ''}`}>
      {phase === 'intro' && <Intro onStart={start} />}
      {phase !== 'intro' && (
        <StoreProvider key={run}>
          <Film audio={audio} voEl={voEl} onEnd={toApp} onRestart={restart} />
        </StoreProvider>
      )}
    </div>
  );
}

/** Startseite: Wortmarke und ein großer Abspielknopf, sonst nichts. */
function Intro({ onStart }: { onStart: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onStart(); } };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onStart]);
  return (
    <div className="cover cover-intro">
      <Wordmark animate className="cover-wm" />
      <button className="play" onClick={onStart} aria-label="Film starten">
        <span className="play-ring" aria-hidden="true" />
        {Icon.play({ size: 44 })}
      </button>
      <a className="cover-skip" href="/app">Direkt zur App {Icon.arrow({ size: 15 })}</a>
    </div>
  );
}

interface Cam { x: number; y: number; z: number }

function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [sz, setSz] = useState({ w: innerWidth * 0.64, h: innerHeight * 0.76 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSz({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSz({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return [ref, sz] as const;
}

function Film({ audio, voEl, onEnd, onRestart }: { audio: React.RefObject<HTMLAudioElement | null>; voEl: React.RefObject<HTMLAudioElement | null>; onEnd: () => void; onRestart: () => void }) {
  const { s, d } = useStore();
  const [i, setI] = useState(0);
  const [narrow, setNarrow] = useState(isNarrow);
  useEffect(() => { const on = () => setNarrow(isNarrow()); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, []);
  W = narrow ? NARROW : WIDE;
  const [winRef, st] = useSize(); // das Fenster, in dem die App läuft
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, z: st.w / W });
  const [settled, setSettled] = useState(false);
  const [vis, setVis] = useState(false); // App-Fenster sichtbar (zwischen den Einstellungen kurz ausgeblendet)
  const pendingLeave = useRef<Scene['leave']>(undefined);
  const prevFull = useRef(true);
  const lastIllu = useRef(0);
  const timers = useRef<number[]>([]);
  const [aimReq, setAimReq] = useState(0);
  const smoothRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastSpot = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const [move, setMove] = useState(false); // Kamera fährt (statt zu springen)
  const [spot, setSpot] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [paused, setPaused] = useState(false);
  // Leiste unten verschwindet, wenn die Maus 3 Sekunden ruht
  const [idle, setIdle] = useState(false);
  // vorige Einstellung: ihr Inhalt bleibt stehen, bis sie ausgeblendet ist
  const nowI = useRef(-1), wasI = useRef(-1);
  if (nowI.current !== i) { wasI.current = nowI.current; nowI.current = i; }
  const was = wasI.current;
  useEffect(() => {
    let t = window.setTimeout(() => setIdle(true), 3000);
    const wake = () => { setIdle(false); clearTimeout(t); t = window.setTimeout(() => setIdle(true), 3000); };
    window.addEventListener('pointermove', wake); window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake);
    return () => { clearTimeout(t); window.removeEventListener('pointermove', wake); window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); };
  }, []);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [cursor, setCursor] = useState({ x: st.w * 0.7, y: st.h * 0.7, on: false, hit: 0 });
  const [side, setSide] = useState<'l' | 'r'>('r');
  const elapsedRef = useRef(0);
  const clicked = useRef(0);
  const moved = useRef(0);
  const leaving = useRef(false);
  const camRef = useRef(cam);
  camRef.current = cam;
  const sRef = useRef(s);
  sRef.current = s;
  const appRef = useRef<HTMLDivElement>(null);
  const vo = useRef<HTMLAudioElement | null>(null);
  const voDone = useRef(true);
  const scene = SCENES[i];
  const full = !!scene.illu || !!scene.outro || !!scene.lines;
  const base = st.w / W;
  const H = st.h / base; // App-Höhe in App-Pixeln, damit sie das Fenster genau füllt
  elapsedRef.current = elapsed;
  // Beim Ausblenden bleibt das Highlight an seinem Platz, sonst dunkelt sein Schatten kurz das ganze Fenster ab
  if (spot) lastSpot.current = spot;
  const spotBox = spot ?? lastSpot.current;
  if (scene.illu) lastIllu.current = i;

  // Einstellung betreten. Alles, was das Bild ändert, passiert vor dem nächsten Bild auf dem Schirm:
  // Zustand der App umstellen (hier), dann im selben Durchgang die Kamera setzen (aimReq unten).
  useLayoutEffect(() => {
    const smooth = !full && !prevFull.current && i > 0 && !scene.cut;
    prevFull.current = full;
    smoothRef.current = smooth;
    setSettled(false);
    setSpot(null);
    setMove(smooth);
    setElapsed(0);
    elapsedRef.current = 0;
    clicked.current = 0; moved.current = 0; leaving.current = false;
    pendingLeave.current?.(d); pendingLeave.current = undefined;
    scene.enter?.(d);
    if (!smooth) { setCursor((c) => ({ ...c, on: false })); setAimReq((n) => n + 1); }
    else later(() => aim(true, true), 420);
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, [i]);
  useLayoutEffect(() => { if (aimReq) aim(false, true); }, [aimReq]);

  // Sprecher: die Einstellung endet frühestens, wenn der Satz zu Ende ist
  useEffect(() => {
    voDone.current = false;
    const end = () => { voDone.current = true; };
    const v = voEl.current ?? (voEl.current = new Audio());
    v.pause();
    v.muted = muted;
    v.onended = null; v.onerror = null;
    vo.current = v;
    if (!scene.voN) { end(); return; }
    const want = voSrc(scene.voN);
    if (!v.src.endsWith(want)) v.src = want;
    try { v.currentTime = 0; } catch { /* noch nicht geladen */ }
    v.onerror = end;
    v.onended = () => {
      if (!scene.voThen) return end();
      v.onended = end;
      v.src = voSrc(scene.voThen);
      v.play().catch(end);
    };
    const tv = window.setTimeout(() => { if (!paused) v.play().catch(end); }, 500);
    return () => { clearTimeout(tv); v.pause(); v.onended = null; v.onerror = null; };
  }, [i]);

  useEffect(() => { if (settled) { setMove(false); aim(false, false); } }, [st.w, st.h]);

  const find = (name?: string) => (name ? stageRef.current?.querySelector<HTMLElement>(`[data-tour="${name}"]`) ?? null : null);
  /** Lage eines Elements in App-Koordinaten, unabhängig von Kamera und Neigung des Fensters. */
  const appRect = (el: HTMLElement) => {
    const cr = appRef.current!.getBoundingClientRect(), b = el.getBoundingClientRect();
    const kx = W / cr.width, ky = H / cr.height;
    return { x: (b.left - cr.left) * kx, y: (b.top - cr.top) * ky, w: b.width * kx, h: b.height * ky };
  };
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };

  /** Wo der Mauszeiger hin muss, in Koordinaten der Bühne (App-Fenster samt Handgerät daneben). */
  const stagePos = (el: HTMLElement) => {
    const st0 = stageRef.current!, sr = st0.getBoundingClientRect(), b = el.getBoundingClientRect();
    const k = sr.width / st0.offsetWidth;
    return { x: (b.left - sr.left + b.width * 0.55) / k, y: (b.top - sr.top + b.height * 0.55) / k };
  };

  /** Kamera auf das Ziel der Einstellung richten. smooth = fahren statt springen, first = Beginn der Einstellung. */
  const aim = (smooth: boolean, first: boolean, target = scene.focus) => {
    const wait = smooth ? MOVE + 80 : 420;
    if (full) { if (first) later(() => setSettled(true), 450); return; }
    const begin = () => {
      if (!first) return;
      if (!smooth) setCursor((c) => ({ ...c, x: st.w * 0.62, y: st.h * 0.8, on: !!scene.clicks }));
      else setCursor((c) => ({ ...c, on: !!scene.clicks }));
      later(() => setSettled(true), wait);
    };
    const el = find(target);
    if (!appRef.current || !el || !appRef.current.contains(el)) { if (!smooth) setCam({ x: 0, y: 0, z: base }); begin(); return; }
    const dy = reveal(el, appRef.current.getBoundingClientRect().width / W, smooth);
    const set = () => {
      const a = appRect(el);
      a.y -= dy; // dorthin scrollt der Inhalt, während die Kamera fährt
      let z = Math.min((st.w * 0.9) / a.w, (st.h * 0.88) / a.h, base * (scene.maxZoom ?? 1.7));
      z = Math.max(z, base);
      let x = st.w / 2 - z * (a.x + a.w / 2);
      let y = st.h / 2 - z * (a.y + a.h / 2);
      x = Math.min(0, Math.max(st.w - z * W, x));
      y = Math.min(0, Math.max(st.h - z * H, y));
      setCam({ x, y, z });
      // Highlight erst, wenn die Kamera steht
      if (scene.spot !== false && first) { const m = 10; const r = { x: x + z * a.x - m, y: y + z * a.y - m, w: z * a.w + 2 * m, h: z * a.h + 2 * m }; later(() => setSpot(r), wait); }
      begin();
    };
    if (smooth) requestAnimationFrame(set); else set(); // beim Schnitt sofort, damit kein Bild mit alter Kamera entsteht
  };

  // Uhr
  useEffect(() => {
    if (!settled || paused) return;
    const t0 = performance.now();
    const startEl = elapsedRef.current;
    // 10 Takte pro Sekunde reichen für das Drehbuch, die Bewegung selbst läuft über CSS
    const t = setInterval(() => setElapsed(startEl + (performance.now() - t0)), 100);
    return () => clearInterval(t);
  }, [settled, paused, i]);

  const next = () => {
    if (leaving.current) return;
    leaving.current = true;
    pendingLeave.current = scene.leave;
    if (i + 1 >= SCENES.length) return; // Schlussbild bleibt stehen, weiter geht es per Klick
    setSpot(null);
    setI(i + 1);
  };

  // Drehbuch: Mauszeiger bewegen, klicken, schneiden
  useEffect(() => {
    if (!settled || leaving.current) return;
    if (!scene.clicks) { if (elapsed >= (scene.dur ?? 5000) && (voDone.current || elapsed >= 16000)) next(); return; }
    const n = scene.clicks.length, gap = scene.gap ?? CLICK_GAP;
    const k = clicked.current;
    if (k < n) {
      const at = (scene.first ?? CLICK_FIRST) + k * gap;
      if (moved.current === k && elapsed >= at - CLICK_MOVE) {
        const el = find(scene.clicks[k]);
        if (el) { const q = stagePos(el); setCursor((o) => ({ ...o, on: true, x: q.x, y: q.y })); }
        moved.current = k + 1;
      }
      if (elapsed >= at) {
        find(scene.clicks[k])?.click();
        setCursor((c) => ({ ...c, hit: c.hit + 1 }));
        clicked.current = k + 1;
        if (k + 1 === n && !scene.keepSpot) setSpot(null);
        if (scene.reaim && k === 0) later(() => { setMove(true); aim(true, false, scene.reaim); }, 500);
      }
      return;
    }
    const lastAt = (scene.first ?? CLICK_FIRST) + (n - 1) * gap;
    const ok = !scene.done || scene.done(sRef.current);
    if (ok && elapsed >= lastAt + (scene.hold ?? 1300) && (voDone.current || elapsed >= lastAt + 14000)) next();
    else if (!ok && elapsed >= lastAt + 6000) { scene.auto?.(d); next(); }
  }, [elapsed, settled]);

  // Musik folgt Pause und Ton-Schalter
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.muted = muted;
    if (paused) a.pause(); else a.play().catch(() => {});
    const v = vo.current;
    if (v) { v.muted = muted; if (paused) v.pause(); else if (!v.ended && v.currentTime > 0) v.play().catch(() => {}); }
  }, [paused, muted]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      if (e.key === 'm') setMuted((m) => !m);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  const before = SCENES.slice(0, i).reduce((n, sc) => n + nominal(sc), 0);
  const progress = Math.min(1, (before + Math.min(elapsed, nominal(scene))) / TOTAL);

  return (
    <div className={`film ${narrow ? 'is-narrow' : ''} side-${side} ${paused ? 'is-paused' : ''} ${full ? 'is-full' : ''} ${idle && !paused ? 'is-idle' : ''}`} data-scene={i} data-settled={settled ? 1 : 0} data-el={Math.round(elapsed)}
      onClick={(e) => { if (e.nativeEvent.isTrusted && !(e.target as HTMLElement).closest('.vbar, .outro')) setPaused((p) => !p); }}>
      <div className="set">
        {!full && (
          <div className="shot-text" key={i}>
            <h2><Words text={scene.title.replace(/\|/g, ' ')} delay={350} /></h2>
          </div>
        )}
        <div className="win-pos">
          <div className={`stage ${s.scanner ? 'with-device' : ''}`} ref={stageRef}>
            <div className="win" ref={winRef} onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }}>
              <div className={`cam ${move ? 'is-move' : ''}`} style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})`, height: H, width: W }} ref={appRef}>
                <App embedded={narrow ? 'mobile' : true} />
              </div>
              <div className={`spot ${spot && !full ? 'is-on' : ''}`} style={spotBox ? { left: spotBox.x, top: spotBox.y, width: spotBox.w, height: spotBox.h } : undefined} aria-hidden="true" />
            </div>
            {s.scanner && (
              <div className="film-device" style={{ ['--k' as string]: (st.h * 0.94) / 700 }}>
                <div className="device" data-tour="device"><Handgeraet /></div>
              </div>
            )}
            <div className={`cursor ${cursor.on && !full ? 'is-on' : ''}`} style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }} aria-hidden="true">
              {cursor.hit > 0 && <i key={cursor.hit} className="cursor-hit" />}
              <svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8.5-6.2 1.3L9.6 19z" fill="#fff" stroke="#14261C" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>

      <div className={`illu-stage ${scene.illu ? 'is-on' : ''}`} aria-hidden={!scene.illu}>
        <div className="illu-track">
          <div className="illu is-on illu-ghost"><div className="illu-art"><span className="illu-circle" /></div><div className="illu-text" /></div>
          {ILLUS.map((n) => {
            const sc = SCENES[n];
            const live = n === i, old = n === was && !live;
            const beat2 = !!sc.title2 && ((live && elapsed >= sc.title2[0]) || old);
            const bi = !sc.beats ? 0 : live ? sc.beats.reduce((k, b, j) => (elapsed >= b[0] ? j : k), 0) : old ? sc.beats.length - 1 : 0;
            const beat = sc.beats?.[bi];
            const title = beat ? beat[1] : beat2 ? sc.title2![1] : sc.title;
            const art = (sc.beats ? [...sc.beats.slice(0, bi + 1)].reverse().find((b) => b[2])?.[2] : null) ?? sc.illu;
            if (sc.parts) return (
              <div key={n} className={`illu is-collage n${sc.parts.length} ${n === i ? 'is-on' : ''}`}>
                {sc.parts.map(([at, name, text], k) => {
                  const on = n === i && elapsed >= at;
                  return (
                    <div key={name} className={`part ${on ? 'is-in' : ''} ${text ? '' : 'is-solo'}`}>
                      <span className="part-art"><span className="illu-circle" /><img src={`/illus/${name}.webp`} alt="" /></span>
                      {text && <h2>{on && <Words text={text} delay={k === 0 ? 500 : 120} step={150} />}</h2>}
                    </div>
                  );
                })}
              </div>
            );
            return (
              <div key={n} className={`illu ${n === i ? 'is-on' : ''}`}>
                <div className={`illu-art ${sc.fx ? `fx-${sc.fx}` : ''}`}>
                  <span className="illu-circle" />
                  {[...new Set([sc.illu!, ...(sc.beats ?? []).flatMap((b) => (b[2] ? [b[2]] : []))])].map((name) => (
                    <img key={name} className={`illu-main ${name === art ? 'is-cur' : ''}`} src={`/illus/${name}.webp`} alt="" />
                  ))}
                  {beat2 && sc.seal && <span className="illu-label"><img src="/qr-etikett.webp" alt="" /><span className="hg-scan-frame"><i /><i /><i /><i /></span><span className="hg-scan-line" /></span>}
                  {(live || old) && sc.seal && !beat2 && <span className="illu-seal"><Seal level={3} size={300} /></span>}
                  {(live || old) && sc.extra?.map(([name, at, pos]) => <img key={name} className={`illu-extra pos-${pos}`} style={{ animationDelay: `${at}ms` }} src={`/illus/${name}.webp`} alt="" />)}
                </div>
                <div className="illu-text">
                  {(live || old) && <h2 key={title}><Words text={title} delay={beat2 || bi > 0 ? 60 : 250} step={150} /></h2>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {scene.lines && (
        <div className="nutzen" key={i}>
          {scene.lines.map((l, n) => <p key={n} style={{ animationDelay: `${300 + n * 1300}ms` }}><Words text={l} delay={300 + n * 1300} /></p>)}
        </div>
      )}

      {scene.outro && (
        <div className="outro cover">
          <Wordmark animate className="cover-wm" />
          <p className="cover-claim">{scene.title}</p>
          <div className="cover-actions">
            <button className="cta" onClick={onEnd}>App öffnen<span className="cta-arr" aria-hidden="true">{Icon.arrow({ size: 18 })}</span></button>
            <button className="cta cta-ghost" onClick={onRestart}>Film nochmal ansehen</button>
          </div>
        </div>
      )}

      {paused && <div className="pause-ic" aria-hidden="true">{Icon.play({ size: 34 })}</div>}

      <div className="vbar">
        <button className="fb-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Abspielen' : 'Pause'}>
          {paused ? Icon.play({ size: 15 }) : <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>}
        </button>
        <button className="fb-btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Ton an' : 'Ton aus'}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" stroke="none" />
            {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />}
          </svg>
        </button>
        <a className="vbar-skip" href="/app" onClick={(e) => { e.preventDefault(); onEnd(); }}>Direkt zur App {Icon.arrow({ size: 15 })}</a>
      </div>
      <div className="vline"><i style={{ width: `${progress * 100}%` }} /></div>
    </div>
  );
}

/** Ziel im Scrollbereich der App sichtbar machen. Gibt zurück, um wie viel der Inhalt (in App-Pixeln) noch wandert. */
function reveal(el: HTMLElement, z: number, smooth: boolean): number {
  const sc = el.closest<HTMLElement>('.drawer, .content');
  if (!sc) return 0;
  const e = el.getBoundingClientRect(), r = sc.getBoundingClientRect();
  const top = (e.top - r.top) / z + sc.scrollTop, h = e.height / z;
  if (!(top < sc.scrollTop + 16 || top + h > sc.scrollTop + sc.clientHeight - 16)) return 0;
  const from = sc.scrollTop;
  const to = Math.min(Math.max(0, sc.scrollHeight - sc.clientHeight), Math.max(0, h > sc.clientHeight - 40 ? top - 16 : top - (sc.clientHeight - h) / 2));
  if (!smooth) { sc.scrollTop = to; return 0; }
  // Sofort ans Ziel scrollen und den Inhalt per Transform zurückversetzt einfahren lassen:
  // läuft wie die Kamerafahrt im Compositor mit derselben Kurve, sonst ruckelt es (vor allem auf iOS).
  sc.scrollTop = to;
  const d = sc.scrollTop - from;
  if (d) for (const c of Array.from(sc.children) as HTMLElement[]) {
    c.getAnimations().forEach((x) => x.cancel());
    c.animate([{ transform: `translate3d(0, ${d}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }], { duration: MOVE, easing: 'cubic-bezier(.65,0,.35,1)' });
  }
  return d;

}
