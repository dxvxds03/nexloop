import { useCallback, useEffect, useRef, useState } from 'react';
import { StoreProvider, useStore, type Action, type State } from '../store';
import { AppShell } from '../app/App';
import { Icon, Wordmark } from '../ui/brand';

/*
 * Film zur App: Startbildschirm, dann ein Film ohne Eingaben (Markenfotos, die echte App mit
 * Kamerafahrten, ein Mauszeiger klickt selbst), mit Musik. Danach geht es direkt in die App.
 */

const W = 1440; // Breite, in der die App gerendert wird

type ChKey = 'an' | 'aus' | 'sort' | 'anl';
const CHAPTERS: Record<ChKey, { n: string; title: string }> = {
  an: { n: '01', title: 'Anlieferung' },
  aus: { n: '02', title: 'Auswertung' },
  sort: { n: '03', title: 'Aussortieren' },
  anl: { n: '04', title: 'Anlage' },
};

interface Photo { src: string; alt: string; pos?: string }

interface Scene {
  ch: ChKey;
  title: string;
  text: string;
  photo?: Photo;
  dur?: number; // ms, Szenen ohne Klick
  focus?: string; // Kamera-Ziel (data-tour)
  clicks?: string[]; // Ziele, die der Mauszeiger nacheinander anklickt (data-tour)
  maxZoom?: number;
  enter?: (d: (a: Action) => void) => void;
  leave?: (d: (a: Action) => void) => void;
  done?: (s: State) => boolean;
  auto?: (d: (a: Action) => void) => void; // Rückfall, falls der Klick nicht greift
}

const SCENES: Scene[] = [
  {
    ch: 'an', dur: 5000,
    photo: { src: '/fotos/foerderband-arbeiter.webp', alt: 'Ein Arbeiter gibt Material auf ein Förderband in einer Sortieranlage.', pos: '50% 12%' },
    title: 'Eine Charge kommt an.',
    text: '48 Altbatterien von der Sammelstelle Ruhr-West laufen übers Band. Die Scanstation liest jedes Siegel BUILT FOR RECYCLING.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
  },
  {
    ch: 'an', focus: 'todo', clicks: ['open-charge'], maxZoom: 1.35,
    title: 'Der Leitstand sagt, was zu tun ist.',
    text: 'Die Charge ist durchgelaufen und ausgewertet.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
    done: (s) => s.view === 'charge',
    auto: (d) => d({ type: 'go', view: 'charge' }),
  },
  {
    ch: 'aus', dur: 4200,
    photo: { src: '/fotos/ingenieurin-laptop.webp', alt: 'Eine Ingenieurin arbeitet an einem Laptop in einer Werkhalle.', pos: '30% 50%' },
    title: 'Daten vom Hersteller.',
    text: 'Zu jeder Batterie mit Siegel liefert der Hersteller Chemie, Binder und Demontage-Hinweise mit.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); },
  },
  {
    ch: 'aus', focus: 'composition', dur: 6500, maxZoom: 1.45,
    title: '41 von 48 passen zur Route.',
    text: 'NEXLOOP gleicht jede Batterie mit den Herstellerdaten ab.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); },
  },
  {
    ch: 'aus', focus: 'findings', clicks: ['finding-swollen'], maxZoom: 1.35,
    title: 'Fünf dürfen nicht mit.',
    text: 'Am Band sehen sie fast gleich aus. Eine davon hat eine geblähte Zelle.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); },
    done: (s) => s.drawer === 'NXL-LFP-2027-04812',
    auto: (d) => d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }),
  },
  {
    ch: 'aus', focus: 'drawer', dur: 6500, maxZoom: 1.25,
    title: 'Alles über diese eine Batterie.',
    text: 'Chemie, Restladung, Demontage. Diese hier darf nicht in den Schredder.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
    leave: (d) => d({ type: 'drawer', id: null }),
  },
  {
    ch: 'sort', dur: 4200,
    photo: { src: '/fotos/lager-scan.webp', alt: 'Ein Lagerarbeiter scannt Fässer mit einem Handscanner.', pos: '60% 40%' },
    title: 'Finden mit dem Handgerät.',
    text: 'In der Halle scannen Mitarbeiter mit Zebra-Geräten oder Firmenhandys.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: false }); },
  },
  {
    ch: 'sort', focus: 'sort', clicks: ['sort-btn'], maxZoom: 1.5,
    title: 'Der Auftrag geht raus.',
    text: 'Gitterbox und Platz jeder Batterie stehen schon drin.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); d({ type: 'scanner', open: false }); },
    done: (s) => s.scanner,
    auto: (d) => d({ type: 'scanner', open: true }),
  },
  {
    ch: 'sort', focus: 'device', clicks: ['device-miss', 'device-confirm', 'device-target', 'device-confirm'], maxZoom: 1.2,
    title: 'Grün heißt: rausnehmen.',
    text: 'Rot heißt liegen lassen. Das Handgerät zeigt sofort, ob es die richtige Batterie ist.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: true }); },
    done: (s) => s.sorted.includes('NXL-LFP-2027-04812'),
    auto: (d) => d({ type: 'sorted', id: 'NXL-LFP-2027-04812' }),
    leave: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); d({ type: 'toast', text: 'Die anderen 4 Batterien sind aussortiert' }); },
  },
  {
    ch: 'anl', dur: 4200,
    photo: { src: '/fotos/schrott-greifer.webp', alt: 'Ein Kranggreifer hebt zerkleinerten Metallschrott in einer Recyclinghalle.', pos: '50% 45%' },
    title: 'Die Anlage weiß Bescheid.',
    text: 'Schredder, Entladung und Separator bekommen ihre Einstellungen für genau diese Charge.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
  },
  {
    ch: 'anl', focus: 'recipe', clicks: ['send-btn'], maxZoom: 1.35,
    title: 'Das Rezept für die Anlage.',
    text: 'Berechnet aus den Herstellerdaten und verschlüsselt übertragen.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
    done: (s) => s.recipeState === 'gesendet',
    auto: (d) => d({ type: 'recipe', state: 'gesendet' }),
  },
  {
    ch: 'anl', clicks: ['nav-anlage'], maxZoom: 1,
    title: 'Die Anlage arbeitet schon.',
    text: 'Das Rezept ist angekommen, die Module laufen an.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'verarbeitung' }); },
    done: (s) => s.view === 'anlage',
    auto: (d) => d({ type: 'go', view: 'anlage' }),
  },
  {
    ch: 'anl', focus: 'flow', dur: 6500, maxZoom: 1.25,
    title: 'Jedes Modul bekommt nur seine Werte.',
    text: 'Scanstation, KI-Kamera, Entladung, Schredder, Separator. Egal von welchem Hersteller.',
    enter: (d) => { d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'verarbeitung' }); d({ type: 'go', view: 'anlage' }); },
  },
  {
    ch: 'anl', focus: 'result', dur: 7500, maxZoom: 1.4,
    title: 'Charge abgeschlossen.',
    text: 'Keine Fehlwürfe. Was dem Hersteller zusteht, meldet NEXLOOP automatisch zurück.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'abgeschlossen' }); },
  },
];

const PHOTOS = Array.from(new Set(SCENES.flatMap((s) => (s.photo ? [s.photo.src] : []))));
const MUSIC = '/musik.mp3';
const CLICK_FIRST = 2600, CLICK_GAP = 1900, CLICK_MOVE = 850;
const nominal = (s: Scene) => s.dur ?? CLICK_FIRST + (s.clicks?.length ?? 1) * CLICK_GAP + 900;
const TOTAL = SCENES.reduce((n, s) => n + nominal(s), 0);

export function Tour() {
  const [phase, setPhase] = useState<'intro' | 'film' | 'out'>('intro');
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
    a.loop = true; a.volume = 0.4;
    a.play().catch(() => {});
    audio.current = a;
    setPhase('film');
  };
  useEffect(() => () => { audio.current?.pause(); }, []);
  return (
    <div className={`tour ${phase === 'out' ? 'is-out' : ''}`}>
      {phase === 'intro' && <Intro onStart={start} />}
      {phase !== 'intro' && (
        <StoreProvider>
          <Film audio={audio} onEnd={toApp} />
        </StoreProvider>
      )}
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 1900); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onStart(); } };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onStart]);
  return (
    <div className="intro">
      <img className="intro-photo" src="/fotos/industriebatterien-pruefung.webp" alt="" aria-hidden="true" />
      <div className="intro-in">
        <Wordmark animate className="intro-wm" />
        <div className={`intro-copy ${ready ? 'is-in' : ''}`}>
          <p className="intro-lead">Schauen Sie sich mit uns gemeinsam die NEXLOOP-App für Recycler an.</p>
          <div className="intro-btns">
            <button className="btn btn-lime btn-lg" onClick={onStart} autoFocus>{Icon.play({ size: 16 })} Film ansehen</button>
            <a className="btn btn-ghost-inv btn-lg" href="/app">Direkt zur App {Icon.arrow({ size: 18 })}</a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface Cam { x: number; y: number; z: number }
const narrowW = 820;

function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [sz, setSz] = useState({ w: innerWidth, h: innerHeight });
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

function Film({ audio, onEnd }: { audio: React.RefObject<HTMLAudioElement | null>; onEnd: () => void }) {
  const { s, d } = useStore();
  const [i, setI] = useState(0);
  const [stageRef, st] = useStage();
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, z: st.w / W });
  const [settled, setSettled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number; on: boolean; hit: number }>({ x: st.w * 0.6, y: st.h * 0.6, on: false, hit: 0 });
  const elapsedRef = useRef(0);
  const clicked = useRef(0); // Anzahl ausgelöster Klicks in dieser Szene
  const moved = useRef(0);
  const leaving = useRef(false);
  const camRef = useRef(cam);
  camRef.current = cam;
  const sRef = useRef(s);
  sRef.current = s;
  const appRef = useRef<HTMLDivElement>(null);
  const scene = SCENES[i];
  const base = st.w / W;
  const H = st.h / base; // App-Höhe in App-Pixeln, damit sie die Bühne genau füllt
  const narrow = st.w < narrowW;
  const SUB = narrow ? 210 : 190; // Platz für den Untertitel unten
  elapsedRef.current = elapsed;

  // Szene betreten
  useEffect(() => {
    setSettled(false);
    setElapsed(0);
    elapsedRef.current = 0;
    clicked.current = 0; moved.current = 0; leaving.current = false;
    scene.enter?.(d);
    setCursor((c) => ({ ...c, on: !!scene.clicks }));
    const t = window.setTimeout(() => aim(), scene.photo ? 50 : 300);
    return () => clearTimeout(t);
  }, [i]);

  useEffect(() => { if (settled) aim(); }, [st.w, st.h]);

  const find = (name?: string) => (name ? appRef.current?.querySelector<HTMLElement>(`[data-tour="${name}"]`) ?? null : null);

  const aim = () => {
    if (scene.photo) { setCam({ x: 0, y: 0, z: base }); setTimeout(() => setSettled(true), 700); return; }
    const root = appRef.current;
    const el = find(narrow && scene.clicks ? scene.clicks[scene.clicks.length - 1] : scene.focus) ?? find(scene.focus);
    if (!root || !el) { setCam({ x: 0, y: 0, z: base }); setTimeout(() => setSettled(true), 900); return; }
    reveal(el, camRef.current.z);
    requestAnimationFrame(() => {
      const c = camRef.current;
      const sr = stageRef.current!.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const a = { x: (b.left - sr.left - c.x) / c.z, y: (b.top - sr.top - c.y) / c.z, w: b.width / c.z, h: b.height / c.z };
      const availH = st.h - SUB;
      let z = Math.min((st.w * 0.86) / a.w, (availH * 0.9) / a.h, base * (narrow ? 2.4 : scene.maxZoom ?? 1.35));
      z = Math.max(z, base);
      let x = st.w / 2 - z * (a.x + a.w / 2);
      let y = availH / 2 - z * (a.y + a.h / 2);
      x = Math.min(0, Math.max(st.w - z * W, x));
      y = Math.min(0, Math.max(st.h - z * H, y));
      setCam({ x, y, z });
      setTimeout(() => setSettled(true), 1150);
    });
  };

  // Uhr
  useEffect(() => {
    if (!settled || paused) return;
    const t0 = performance.now();
    const startEl = elapsedRef.current;
    let raf = 0;
    const tick = () => { setElapsed(startEl + (performance.now() - t0)); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [settled, paused, i]);

  const next = () => {
    if (leaving.current) return;
    leaving.current = true;
    scene.leave?.(d);
    if (i + 1 >= SCENES.length) return onEnd();
    setI(i + 1);
  };

  // Drehbuch: Mauszeiger bewegen, klicken, weiter
  useEffect(() => {
    if (!settled || leaving.current) return;
    if (!scene.clicks) { if (elapsed >= (scene.dur ?? 5000)) next(); return; }
    const n = scene.clicks.length;
    const k = clicked.current;
    if (k < n) {
      const at = CLICK_FIRST + k * CLICK_GAP;
      if (moved.current === k && elapsed >= at - CLICK_MOVE) {
        const el = find(scene.clicks[k]);
        const sr = stageRef.current?.getBoundingClientRect();
        if (el && sr) { const b = el.getBoundingClientRect(); setCursor((c) => ({ ...c, on: true, x: b.left - sr.left + b.width * 0.55, y: b.top - sr.top + b.height * 0.55 })); }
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
    if (ok && elapsed >= lastAt + (scene.focus === 'recipe' ? 4600 : 1300)) next();
    else if (!ok && elapsed >= lastAt + 6000) { scene.auto?.(d); next(); }
  }, [elapsed, settled]);

  // Musik folgt Pause und Ton-Schalter
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.muted = muted;
    if (paused) a.pause(); else a.play().catch(() => {});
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
    <div className={`film ${paused ? 'is-paused' : ''}`} data-scene={i} data-settled={settled ? 1 : 0} data-el={Math.round(elapsed)}>
      <div className={`stage ${scene.photo ? 'is-photo' : ''}`} ref={stageRef} onClick={(e) => { if (e.nativeEvent.isTrusted) setPaused((p) => !p); }} onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }}>
        <div className="cam" style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})`, height: H, ['--dev-scale' as string]: Math.min(1, (H - SUB / base - 20) / 746), ['--sub' as string]: `${SUB / base}px` }} ref={appRef}>
          <AppShell embedded />
        </div>
        {!scene.photo && <Spot root={appRef} spot={scene.focus} on={settled} />}
        {SCENES.map((sc, n) => sc.photo && (
          <div key={n} className={`photo ${n === i ? 'is-on' : ''} ${n === i && settled && !paused ? 'is-moving' : ''}`} aria-hidden={n !== i}>
            <img src={sc.photo.src} alt={sc.photo.alt} style={{ objectPosition: sc.photo.pos }} />
            <div className="photo-ch">
              <span className="mono">{CHAPTERS[sc.ch].n}</span>
              <strong>{CHAPTERS[sc.ch].title}</strong>
            </div>
          </div>
        ))}
        <div className={`cursor ${cursor.on && !scene.photo ? 'is-on' : ''}`} style={{ transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)` }} aria-hidden="true">
          {cursor.hit > 0 && <i key={cursor.hit} className="cursor-hit" />}
          <svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8.5-6.2 1.3L9.6 19z" fill="#fff" stroke="#14261C" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        </div>
        <div className={`sub ${scene.photo ? 'is-photo' : ''}`} key={i} role="status">
          {!scene.photo && <span className="sub-meta mono">{CHAPTERS[scene.ch].n} · {CHAPTERS[scene.ch].title}</span>}
          <h2>{scene.title.split(' ').map((w, k) => <span key={k} className="w" style={{ animationDelay: `${300 + k * 60}ms` }}>{w} </span>)}</h2>
          <p>{scene.text}</p>
        </div>
        {paused && <div className="pause-ic" aria-hidden="true">{Icon.play({ size: 34 })}</div>}
      </div>

      <div className="vbar">
        <div className="vbar-track"><i style={{ width: `${progress * 100}%` }} /></div>
        <div className="vbar-row">
          <button className="fb-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Abspielen' : 'Pause'}>
            {paused ? Icon.play({ size: 15 }) : <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>}
          </button>
          <button className="fb-btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Ton an' : 'Ton aus'}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" stroke="none" />
              {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />}
            </svg>
          </button>
          <span className="vbar-ch mono">{CHAPTERS[scene.ch].n} {CHAPTERS[scene.ch].title}</span>
          <a className="vbar-skip" href="/app" onClick={(e) => { e.preventDefault(); onEnd(); }}>Direkt zur App {Icon.arrow({ size: 15 })}</a>
        </div>
      </div>
    </div>
  );
}

/** Ziel im Scrollbereich der App sichtbar machen, ohne die Bühne selbst zu verschieben. */
function reveal(el: HTMLElement, z: number) {
  const sc = el.closest<HTMLElement>('.content');
  if (!sc) return;
  const e = el.getBoundingClientRect(), r = sc.getBoundingClientRect();
  const top = (e.top - r.top) / z + sc.scrollTop, h = e.height / z;
  if (top < sc.scrollTop + 16 || top + h > sc.scrollTop + sc.clientHeight - 16) {
    sc.scrollTop = Math.max(0, h > sc.clientHeight - 40 ? top - 16 : top - (sc.clientHeight - h) / 2);
  }
}

/** Heller Rahmen um den Bereich, um den es gerade geht. */
function Spot({ root, spot, on }: { root: React.RefObject<HTMLDivElement | null>; spot?: string; on: boolean }) {
  const [r, setR] = useState<DOMRect | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const fr = root.current;
      const stage = fr?.parentElement?.getBoundingClientRect();
      if (fr && stage) {
        const b = spot ? fr.querySelector(`[data-tour="${spot}"]`)?.getBoundingClientRect() : null;
        const a = b ? new DOMRect(b.x - stage.x, b.y - stage.y, b.width, b.height) : null;
        setR((o) => (same(o, a) ? o : a));
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [spot]);
  const pad = 10;
  return <div className={`spot ${r && on ? 'is-on' : ''}`} style={r ? { left: r.x - pad, top: r.y - pad, width: r.width + pad * 2, height: r.height + pad * 2 } : undefined} />;
}
const same = (a: DOMRect | null, b: DOMRect | null) =>
  a === b || (!!a && !!b && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5);
