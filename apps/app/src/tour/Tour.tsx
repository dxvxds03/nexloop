import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { StoreProvider, useStore, type Action, type State } from '../store';
import { AppShell } from '../app/App';
import { Icon, Wordmark } from '../ui/brand';

/*
 * Film zur App: Startbildschirm, dann ein Werbefilm ohne Eingaben, mit Sprecher und Musik.
 * Am Ende bleibt das Schlussbild stehen, ein Klick öffnet die App.
 * Einstellungen wechseln zwischen Illustrationen aus der Bildwelt und der echten App, die als
 * schwebendes Fenster schräg im Raum steht. Eine Kamera fährt im Fenster auf das Wesentliche,
 * ein Mauszeiger klickt selbst. Danach geht es direkt in die App.
 */

const App = memo(AppShell); // rendert nur neu, wenn sich der Zustand der App ändert
const W = 1440; // Breite, in der die App gerendert wird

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
  dur?: number; // ms, Einstellungen ohne Klick
  focus?: string; // Kamera-Ziel (data-tour)
  clicks?: string[]; // Ziele, die der Mauszeiger nacheinander anklickt (data-tour)
  maxZoom?: number;
  anchor?: 'bottom'; // hohes Ziel: größer zeigen und an der Unterkante ausrichten
  spot?: boolean; // Ziel hervorheben, Rest abdunkeln (Standard: ja)
  hold?: number; // ms nach dem letzten Klick
  enter?: (d: (a: Action) => void) => void;
  leave?: (d: (a: Action) => void) => void;
  done?: (s: State) => boolean;
  auto?: (d: (a: Action) => void) => void; // Rückfall, falls der Klick nicht greift
}

const SCENES: Scene[] = [
  {
    dur: 3600,
    illu: 'alte-batterien',
    title: 'Was steckt|*wirklich drin?*',
    extra: [['lupe', 1300, 'tr']],
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
  },
  { dur: 4200, illu: 'gefahrensymbol', fx: 'shake', title: 'Ein Fehlwurf|wird *teuer.*', extra: [['euro-muenzen', 3300, 'bl']] },
  { dur: 5200, illu: 'batteriepass-tablet', fx: 'scan', title: 'Ein Scan.|*Alle Daten.*', extra: [['lfp-batterie', 1900, 'bl']] },
  {
    dur: 4600,
    illu: 'lfp-batterie',
    title: 'Jede Charge|ist *anders.*',
    extra: [['nmc-batterie', 900, 'tr'], ['alte-batterien', 1700, 'bl']],
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
  },
  {
    focus: 'todo', clicks: ['open-charge'], maxZoom: 1.9,
    title: 'Der Leitstand|sagt, was|*zu tun* ist.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
    done: (s) => s.view === 'charge',
    auto: (d) => d({ type: 'go', view: 'charge' }),
  },
  {
    focus: 'composition', dur: 5200, maxZoom: 1.9,
    title: '*41 von 48*|passen|zur Route.',
    text: 'Abgeglichen mit den Daten der Hersteller.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); },
  },
  {
    focus: 'findings', clicks: ['finding-swollen'], maxZoom: 1.8,
    title: '*Fünf* dürfen|nicht mit.',
    text: 'Am Band sehen sie fast gleich aus.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); },
    done: (s) => s.drawer === 'NXL-LFP-2027-04812',
    auto: (d) => d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }),
  },
  {
    focus: 'drawer-top', dur: 5200, maxZoom: 2.1,
    title: 'Jede Batterie|mit *Steckbrief.*',
    text: 'Direkt vom Hersteller, über das Siegel.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
  },
  {
    focus: 'drawer-drawing', dur: 5000, maxZoom: 2.3,
    title: 'Mit Zeichnung: *hier öffnen.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
    leave: (d) => d({ type: 'drawer', id: null }),
  },
  {
    dur: 4200,
    illu: 'mensch-mit-grosser-batterie',
    title: 'Finden|statt *suchen.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: false }); },
  },
  {
    focus: 'sort', clicks: ['sort-btn'], maxZoom: 2.6,
    title: 'Ein Auftrag|fürs *Handgerät.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); d({ type: 'scanner', open: false }); },
    done: (s) => s.scanner,
    auto: (d) => d({ type: 'scanner', open: true }),
  },
  {
    spot: false, focus: 'device', anchor: 'bottom', clicks: ['device-miss', 'device-confirm', 'device-target', 'device-confirm'], maxZoom: 1.32,
    title: 'Rot bleibt|liegen. *Grün*|kommt raus.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: true }); },
    done: (s) => s.sorted.includes('NXL-LFP-2027-04812'),
    auto: (d) => d({ type: 'sorted', id: 'NXL-LFP-2027-04812' }),
    leave: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
  },
  {
    dur: 4200,
    illu: 'maschine-mit-datenbox-schloss',
    title: 'Die Anlage|weiß *Bescheid.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
  },
  {
    focus: 'recipe', clicks: ['send-btn'], maxZoom: 2.2, hold: 4600,
    title: 'Das Rezept geht|*verschlüsselt*|raus.',
    text: 'Berechnet aus den Herstellerdaten.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
    done: (s) => s.recipeState === 'gesendet',
    auto: (d) => d({ type: 'recipe', state: 'gesendet' }),
  },
  {
    focus: 'flow', dur: 5400, maxZoom: 1.6,
    title: 'Jedes Modul|bekommt *nur|seine Werte.*',
    text: 'Egal von welchem Hersteller.',
    enter: (d) => { d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'verarbeitung' }); d({ type: 'go', view: 'anlage' }); },
  },
  {
    focus: 'result', dur: 5600, maxZoom: 1.8,
    title: 'Charge|abgeschlossen.|*Null Fehlwürfe.*',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'abgeschlossen' }); },
  },
  {
    dur: 5600, title: '', lines: ['Kein Fehlwurf im Schredder.', 'Das richtige Rezept für jede Charge.', '*Mehr Rohstoff zurück.*'],
    enter: (d) => d({ type: 'drawer', id: null }),
  },
  { outro: true, dur: 3800, title: 'Jetzt selbst ausprobieren.', enter: (d) => d({ type: 'drawer', id: null }) },
];

const PHOTOS = SCENES.flatMap((s) => (s.illu ? [s.illu, ...(s.extra ?? []).map((e) => e[0])].map((n) => `/illus/${n}.webp`) : []));
{ let n = 0; for (const sc of SCENES) sc.voN = ++n; }
const voSrc = (n: number) => `/vo/${String(n).padStart(2, '0')}.mp3`;
const MUSIC = '/musik.mp3';
const CLICK_FIRST = 2300, CLICK_GAP = 1800, CLICK_MOVE = 850;
const nominal = (s: Scene) => s.dur ?? CLICK_FIRST + ((s.clicks?.length ?? 1) - 1) * CLICK_GAP + (s.hold ?? 1300);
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
    setPhase('film');
  };
  const restart = () => { const a = audio.current; if (a) { a.currentTime = 0; a.play().catch(() => {}); } setRun((r) => r + 1); };
  useEffect(() => () => { audio.current?.pause(); }, []);
  return (
    <div className={`tour ${phase === 'out' ? 'is-out' : ''}`}>
      {phase === 'intro' && <Intro onStart={start} />}
      {phase !== 'intro' && (
        <StoreProvider key={run}>
          <Film audio={audio} onEnd={toApp} onRestart={restart} />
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
    <div className="cover">
      <Wordmark animate className="cover-wm" />
      <button className="play" onClick={onStart} aria-label="Film starten">
        <span className="play-ring" aria-hidden="true" />
        {Icon.play({ size: 44 })}
      </button>
      <p className="cover-sub">Die App für Recycler · Film, 1:45 min</p>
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

function Film({ audio, onEnd, onRestart }: { audio: React.RefObject<HTMLAudioElement | null>; onEnd: () => void; onRestart: () => void }) {
  const { s, d } = useStore();
  const [i, setI] = useState(0);
  const [winRef, st] = useSize(); // das Fenster, in dem die App läuft
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, z: st.w / W });
  const [settled, setSettled] = useState(false);
  const [vis, setVis] = useState(false); // App-Fenster sichtbar (zwischen den Einstellungen kurz ausgeblendet)
  const pendingLeave = useRef<Scene['leave']>(undefined);
  const [spot, setSpot] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [paused, setPaused] = useState(false);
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

  // Einstellung betreten
  useEffect(() => {
    setSettled(false);
    setVis(false);
    setElapsed(0);
    elapsedRef.current = 0;
    clicked.current = 0; moved.current = 0; leaving.current = false;
    // Schnitt: erst ausblenden, dann den Zustand der App umstellen, dann Kamera setzen und einblenden
    const cut = i === 0 ? 0 : 230;
    const tc = window.setTimeout(() => {
      pendingLeave.current?.(d); pendingLeave.current = undefined;
      scene.enter?.(d);
      setSpot(null);
      setCursor((c) => ({ ...c, on: false }));
    }, cut);
    // Sprecher: die Einstellung endet frühestens, wenn der Satz zu Ende ist
    voDone.current = false;
    const end = () => { voDone.current = true; };
    const v = new Audio(scene.voN ? voSrc(scene.voN) : undefined);
    v.muted = muted;
    if (!scene.voN) end();
    v.addEventListener('ended', end); v.addEventListener('error', end);
    vo.current = v;
    const tv = window.setTimeout(() => { if (!paused && scene.voN) v.play().catch(end); }, 500);
    const t = window.setTimeout(() => aim(), cut + (full ? 30 : 220));
    return () => { clearTimeout(t); clearTimeout(tc); clearTimeout(tv); v.pause(); v.removeEventListener('ended', end); v.removeEventListener('error', end); };
  }, [i]);

  useEffect(() => { if (settled) aim(); }, [st.w, st.h]);

  const find = (name?: string) => (name ? appRef.current?.querySelector<HTMLElement>(`[data-tour="${name}"]`) ?? null : null);
  /** Lage eines Elements in App-Koordinaten, unabhängig von Kamera und Neigung des Fensters. */
  const appRect = (el: HTMLElement) => {
    const cr = appRef.current!.getBoundingClientRect(), b = el.getBoundingClientRect();
    const kx = W / cr.width, ky = H / cr.height;
    return { x: (b.left - cr.left) * kx, y: (b.top - cr.top) * ky, w: b.width * kx, h: b.height * ky };
  };

  const aim = () => {
    if (full) { setTimeout(() => setSettled(true), 500); return; }
    const show = () => { setCursor((c) => ({ ...c, x: st.w * 0.62, y: st.h * 0.8, on: !!scene.clicks })); requestAnimationFrame(() => setVis(true)); setTimeout(() => setSettled(true), 550); };
    const el = find(scene.focus);
    if (!appRef.current || !el) { setCam({ x: 0, y: 0, z: base }); show(); return; }
    reveal(el, appRef.current.getBoundingClientRect().width / W);
    requestAnimationFrame(() => {
      const a = appRect(el);
      let z = Math.min((st.w * 0.9) / a.w, (st.h * 0.88) / a.h, base * (scene.maxZoom ?? 1.7));
      z = Math.max(z, base);
      let x = st.w / 2 - z * (a.x + a.w / 2);
      let y = st.h / 2 - z * (a.y + a.h / 2);
      x = Math.min(0, Math.max(st.w - z * W, x));
      y = Math.min(0, Math.max(st.h - z * H, y));
      if (scene.anchor === 'bottom') { z = base * (scene.maxZoom ?? 1.3); x = st.w / 2 - z * (a.x + a.w / 2); y = st.h * 0.975 - z * (a.y + a.h); }
      setCam({ x, y, z });
      if (scene.spot !== false) { const m = 10; setSpot({ x: x + z * a.x - m, y: y + z * a.y - m, w: z * a.w + 2 * m, h: z * a.h + 2 * m }); }
      show();
    });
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
    setI(i + 1);
  };

  // Drehbuch: Mauszeiger bewegen, klicken, schneiden
  useEffect(() => {
    if (!settled || leaving.current) return;
    if (!scene.clicks) { if (elapsed >= (scene.dur ?? 5000) && (voDone.current || elapsed >= 16000)) next(); return; }
    const n = scene.clicks.length;
    const k = clicked.current;
    if (k < n) {
      const at = CLICK_FIRST + k * CLICK_GAP;
      if (moved.current === k && elapsed >= at - CLICK_MOVE) {
        const el = find(scene.clicks[k]);
        if (el) { const a = appRect(el), c = camRef.current; setCursor((o) => ({ ...o, on: true, x: c.x + c.z * (a.x + a.w * 0.55), y: c.y + c.z * (a.y + a.h * 0.55) })); }
        moved.current = k + 1;
      }
      if (elapsed >= at) {
        find(scene.clicks[k])?.click();
        setCursor((c) => ({ ...c, hit: c.hit + 1 }));
        clicked.current = k + 1;
      }
      return;
    }
    const lastAt = CLICK_FIRST + (n - 1) * CLICK_GAP;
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
    <div className={`film side-${side} ${paused ? 'is-paused' : ''} ${full ? 'is-full' : ''}`} data-scene={i} data-settled={settled ? 1 : 0} data-el={Math.round(elapsed)}
      onClick={(e) => { if (e.nativeEvent.isTrusted && !(e.target as HTMLElement).closest('.vbar, .outro')) setPaused((p) => !p); }}>
      <div className={`set ${vis && !full ? 'is-vis' : ''}`}>
        {!full && (
          <div className="shot-text" key={i}>
            <h2><Words text={scene.title.replace(/\|/g, ' ')} delay={350} /></h2>
          </div>
        )}
        <div className="win-pos">
          <div className="win" ref={winRef} onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }}>
            <div className="cam" style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})`, height: H, ['--dev-scale' as string]: Math.min(1, (H - 24) / 746) }} ref={appRef}>
              <App embedded />
            </div>
            <div className={`spot ${spot && !full ? 'is-on' : ''}`} style={spot ? { left: spot.x, top: spot.y, width: spot.w, height: spot.h } : undefined} aria-hidden="true" />
            <div className={`cursor ${cursor.on && !full ? 'is-on' : ''}`} style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }} aria-hidden="true">
              {cursor.hit > 0 && <i key={cursor.hit} className="cursor-hit" />}
              <svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8.5-6.2 1.3L9.6 19z" fill="#fff" stroke="#14261C" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>

      <div className={`illu-bg ${scene.illu ? 'is-on' : ''}`} aria-hidden="true" />
      {SCENES.map((sc, n) => sc.illu && (
        <div key={n} className={`illu ${n === i ? 'is-on' : ''} ${n % 2 ? 'is-flip' : ''}`} aria-hidden={n !== i}>
          {n === i && (
            <>
              <div className={`illu-art ${sc.fx ? `fx-${sc.fx}` : ''}`}>
                <span className="illu-circle" />
                <img className="illu-main" src={`/illus/${sc.illu}.webp`} alt="" />
                {sc.fx === 'scan' && <span className="illu-scan" />}
                {sc.extra?.map(([name, at, pos]) => <img key={name} className={`illu-extra pos-${pos}`} style={{ animationDelay: `${at}ms, ${at + 900}ms` }} src={`/illus/${name}.webp`} alt="" />)}
              </div>
              <div className="illu-text">
                <h2><Words text={sc.title} delay={600} step={230} /></h2>
              </div>
            </>
          )}
        </div>
      ))}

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

/** Ziel im Scrollbereich der App sichtbar machen, ohne das Fenster selbst zu verschieben. */
function reveal(el: HTMLElement, z: number) {
  const sc = el.closest<HTMLElement>('.drawer, .content');
  if (!sc) return;
  const e = el.getBoundingClientRect(), r = sc.getBoundingClientRect();
  const top = (e.top - r.top) / z + sc.scrollTop, h = e.height / z;
  if (top < sc.scrollTop + 16 || top + h > sc.scrollTop + sc.clientHeight - 16) {
    sc.scrollTop = Math.max(0, h > sc.clientHeight - 40 ? top - 16 : top - (sc.clientHeight - h) / 2);
  }
}
