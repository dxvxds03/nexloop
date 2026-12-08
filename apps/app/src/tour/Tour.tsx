import { useCallback, useEffect, useRef, useState } from 'react';
import { StoreProvider, useStore, type Action, type State } from '../store';
import { AppShell } from '../app/App';
import { Icon, LoopMark, Wordmark } from '../ui/brand';
import { HoldToSkip } from './HoldToSkip';

/*
 * Geführte Präsentation als „klickbares Video“.
 * Oben läuft das Bild (Markenfoto oder die App mit Kamerafahrt), unten steht der Untertitel
 * mit genau einer Handlung: entweder „Weiter“ (läuft von selbst) oder eine Aufgabe in der App.
 * Untertitel und Bild überdecken sich nie.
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
  task?: string;
  dur?: number; // ms, nur ohne Aufgabe
  focus?: string; // Kamera-Ziel (data-tour)
  pulse?: string; // Klickziel
  maxZoom?: number;
  enter?: (d: (a: Action) => void) => void;
  leave?: (d: (a: Action) => void) => void;
  done?: (s: State) => boolean;
  auto?: (d: (a: Action) => void) => void; // Aufgabe für den Zuschauer erledigen
}

const SCENES: Scene[] = [
  {
    ch: 'an', dur: 6500,
    photo: { src: '/fotos/foerderband-arbeiter.webp', alt: 'Ein Arbeiter gibt Material auf ein Förderband in einer Sortieranlage.', pos: '50% 12%' },
    title: 'Eine Charge kommt an.',
    text: '48 Altbatterien von der Sammelstelle Ruhr-West laufen übers Band. Die Scanstation liest jedes Siegel BUILT FOR RECYCLING.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
  },
  {
    ch: 'an', focus: 'todo', pulse: 'open-charge', maxZoom: 1.35,
    title: 'Der Leitstand sagt, was zu tun ist.',
    text: 'Die Charge ist durchgelaufen und ausgewertet.',
    task: 'Klicken Sie auf „Charge öffnen“.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
    done: (s) => s.view === 'charge',
    auto: (d) => d({ type: 'go', view: 'charge' }),
  },
  {
    ch: 'aus', dur: 5500,
    photo: { src: '/fotos/ingenieurin-laptop.webp', alt: 'Eine Ingenieurin arbeitet an einem Laptop in einer Werkhalle.', pos: '30% 50%' },
    title: 'Daten vom Hersteller.',
    text: 'Zu jeder Batterie mit Siegel liefert der Hersteller Chemie, Binder und Demontage-Hinweise mit.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); },
  },
  {
    ch: 'aus', focus: 'composition', dur: 7000, maxZoom: 1.45,
    title: '41 von 48 passen zur Route.',
    text: 'NEXLOOP gleicht jede Batterie mit den Herstellerdaten ab.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); },
  },
  {
    ch: 'aus', focus: 'findings', pulse: 'finding-swollen', maxZoom: 1.35,
    title: 'Fünf dürfen nicht mit.',
    text: 'Am Band sehen sie fast gleich aus. Eine davon hat eine geblähte Zelle.',
    task: 'Klicken Sie auf „Zelle gebläht“.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); },
    done: (s) => s.drawer === 'NXL-LFP-2027-04812',
    auto: (d) => d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }),
  },
  {
    ch: 'aus', focus: 'drawer', dur: 7000, maxZoom: 1.25,
    title: 'Alles über diese eine Batterie.',
    text: 'Chemie, Restladung, Demontage. Diese hier darf nicht in den Schredder.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
    leave: (d) => d({ type: 'drawer', id: null }),
  },
  {
    ch: 'sort', dur: 5500,
    photo: { src: '/fotos/lager-scan.webp', alt: 'Ein Lagerarbeiter scannt Fässer mit einem Handscanner.', pos: '60% 40%' },
    title: 'Finden mit dem Handgerät.',
    text: 'In der Halle scannen Mitarbeiter mit Zebra-Geräten oder Firmenhandys.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: false }); },
  },
  {
    ch: 'sort', focus: 'sort', pulse: 'sort-btn', maxZoom: 1.5,
    title: 'Der Auftrag geht raus.',
    text: 'Gitterbox und Platz jeder Batterie stehen schon drin.',
    task: 'Klicken Sie auf „Auftrag an Handgerät senden“.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); d({ type: 'scanner', open: false }); },
    done: (s) => s.scanner,
    auto: (d) => d({ type: 'scanner', open: true }),
  },
  {
    ch: 'sort', focus: 'device', pulse: 'device-target', maxZoom: 1.2,
    title: 'Grün heißt: rausnehmen.',
    text: 'Rot heißt liegen lassen. Probieren Sie ruhig erst einen anderen Platz.',
    task: 'Tippen Sie auf Platz 3 in Gitterbox GB-14 und bestätigen Sie.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: true }); },
    done: (s) => s.sorted.includes('NXL-LFP-2027-04812'),
    auto: (d) => d({ type: 'sorted', id: 'NXL-LFP-2027-04812' }),
    leave: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); d({ type: 'toast', text: 'Die anderen 4 Batterien sind aussortiert' }); },
  },
  {
    ch: 'anl', dur: 5500,
    photo: { src: '/fotos/schrott-greifer.webp', alt: 'Ein Kranggreifer hebt zerkleinerten Metallschrott in einer Recyclinghalle.', pos: '50% 45%' },
    title: 'Die Anlage weiß Bescheid.',
    text: 'Schredder, Entladung und Separator bekommen ihre Einstellungen für genau diese Charge.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
  },
  {
    ch: 'anl', focus: 'recipe', pulse: 'send-btn', maxZoom: 1.35,
    title: 'Das Rezept für die Anlage.',
    text: 'Berechnet aus den Herstellerdaten und verschlüsselt übertragen.',
    task: 'Klicken Sie auf „An Anlage senden“.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
    done: (s) => s.recipeState === 'gesendet',
    auto: (d) => d({ type: 'recipe', state: 'gesendet' }),
  },
  {
    ch: 'anl', pulse: 'nav-anlage', maxZoom: 1,
    title: 'Die Anlage arbeitet schon.',
    text: 'Das Rezept ist angekommen. Schauen Sie selbst nach.',
    task: 'Klicken Sie links im Menü auf „Anlage“.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'verarbeitung' }); },
    done: (s) => s.view === 'anlage',
    auto: (d) => d({ type: 'go', view: 'anlage' }),
  },
  {
    ch: 'anl', focus: 'flow', dur: 7000, maxZoom: 1.25,
    title: 'Jedes Modul bekommt nur seine Werte.',
    text: 'Scanstation, KI-Kamera, Entladung, Schredder, Separator. Egal von welchem Hersteller.',
    enter: (d) => { d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'verarbeitung' }); d({ type: 'go', view: 'anlage' }); },
  },
  {
    ch: 'anl', focus: 'result', dur: 8000, maxZoom: 1.4,
    title: 'Charge abgeschlossen.',
    text: 'Keine Fehlwürfe. Was dem Hersteller zusteht, meldet NEXLOOP automatisch zurück.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'abgeschlossen' }); },
  },
];

const PHOTOS = Array.from(new Set(SCENES.flatMap((s) => (s.photo ? [s.photo.src] : []))));

export function Tour() {
  const [phase, setPhase] = useState<'intro' | 'film' | 'end'>('intro');
  const [startAt, setStartAt] = useState(0);
  const toApp = useCallback(() => { location.href = '/app'; }, []);
  useEffect(() => { PHOTOS.forEach((src) => { const i = new Image(); i.src = src; }); }, []);
  return (
    <div className="tour">
      {phase === 'intro' && <Intro onStart={() => { setStartAt(0); setPhase('film'); }} onSkip={toApp} />}
      {phase === 'film' && (
        <StoreProvider>
          <Film start={startAt} onEnd={() => setPhase('end')} onSkip={toApp} />
        </StoreProvider>
      )}
      {phase === 'end' && <End onRestart={() => setPhase('intro')} onBack={() => { setStartAt(SCENES.length - 1); setPhase('film'); }} />}
    </div>
  );
}

function Intro({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 2100); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === 'ArrowRight') onStart(); };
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
          <p className="intro-sub">Eine Charge, vom Band bis zur Anlage. Sie klicken selbst mit. Etwa drei Minuten.</p>
          <button className="btn btn-lime btn-lg" onClick={onStart} autoFocus>{Icon.play({ size: 16 })} Abspielen</button>
        </div>
      </div>
      <div className="intro-foot">
        <span className="muted-inv">Prototyp · alle Daten fiktiv</span>
        <HoldToSkip onDone={onSkip} />
      </div>
    </div>
  );
}

interface Cam { x: number; y: number; z: number }
const narrowW = 820;

function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [sz, setSz] = useState({ w: innerWidth, h: innerHeight * 0.7 });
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

function Film({ start, onEnd, onSkip }: { start: number; onEnd: () => void; onSkip: () => void }) {
  const { s, d } = useStore();
  const [i, setI] = useState(start);
  const [stageRef, st] = useStage();
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, z: st.w / W });
  const [settled, setSettled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [solvedSeen, setSolvedSeen] = useState(false);
  const elapsedRef = useRef(0);
  const camRef = useRef(cam);
  camRef.current = cam;
  const appRef = useRef<HTMLDivElement>(null);
  const scene = SCENES[i];
  const base = st.w / W;
  const H = st.h / base; // App-Höhe in App-Pixeln, damit sie die Bühne genau füllt
  const narrow = innerWidth < narrowW;
  elapsedRef.current = elapsed;
  const solved = settled && !!scene.done && scene.done(s);

  // Szene betreten: Zustand setzen, Kamera fahren
  useEffect(() => {
    setSettled(false);
    setElapsed(0);
    elapsedRef.current = 0;
    setSolvedSeen(false);
    scene.enter?.(d);
    const t = window.setTimeout(() => aim(), scene.photo ? 50 : 300);
    return () => clearTimeout(t);
  }, [i]);

  useEffect(() => { if (settled) aim(); }, [st.w, st.h]);

  const aim = () => {
    if (scene.photo) { setCam({ x: 0, y: 0, z: base }); setTimeout(() => setSettled(true), 700); return; }
    const root = appRef.current;
    const sel = narrow && scene.pulse ? scene.pulse : scene.focus; // Handy: auf das Klickziel zielen
    const el = sel ? root?.querySelector<HTMLElement>(`[data-tour="${sel}"]`) : null;
    if (!root || !el) { setCam({ x: 0, y: 0, z: base }); setTimeout(() => setSettled(true), 900); return; }
    reveal(el, camRef.current.z);
    requestAnimationFrame(() => {
      const c = camRef.current;
      const sr = stageRef.current!.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const a = { x: (b.left - sr.left - c.x) / c.z, y: (b.top - sr.top - c.y) / c.z, w: b.width / c.z, h: b.height / c.z };
      let z = Math.min((st.w * 0.86) / a.w, (st.h * 0.82) / a.h, base * (narrow ? 2.6 : scene.maxZoom ?? 1.35));
      z = Math.max(z, base);
      let x = st.w / 2 - z * (a.x + a.w / 2);
      let y = st.h / 2 - z * (a.y + a.h / 2);
      x = Math.min(0, Math.max(st.w - z * W, x));
      y = Math.min(0, Math.max(st.h - z * H, y));
      setCam({ x, y, z });
      setTimeout(() => setSettled(true), 1150);
    });
  };

  // Uhr für Szenen ohne Aufgabe (Pause hält sie an)
  useEffect(() => {
    if (!settled || paused || scene.task) return;
    const t0 = performance.now();
    const startEl = elapsedRef.current;
    let raf = 0;
    const tick = () => { setElapsed(startEl + (performance.now() - t0)); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [settled, paused, i]);

  useEffect(() => { if (!scene.task && scene.dur && elapsed >= scene.dur) next(); }, [elapsed]);

  useEffect(() => {
    if (solved && !solvedSeen) {
      setSolvedSeen(true);
      const t = setTimeout(next, scene.focus === 'recipe' ? 1300 : 1000);
      return () => clearTimeout(t);
    }
  }, [solved]);

  const next = () => {
    scene.leave?.(d);
    if (i + 1 >= SCENES.length) return onEnd();
    setI(i + 1);
  };
  const go = (k: number) => { if (k !== i && k >= 0 && k < SCENES.length) { scene.leave?.(d); setPaused(false); setI(k); } };
  const doIt = () => scene.auto?.(d);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      if (e.key === 'ArrowRight') { if (scene.task && !solved) doIt(); else next(); }
      if (e.key === 'ArrowLeft') go(i - 1);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  });

  const progress = scene.task ? (solved ? 1 : 0) : Math.min(1, elapsed / (scene.dur ?? 1));
  const chKeys = Object.keys(CHAPTERS) as ChKey[];
  const chOf = (k: ChKey) => SCENES.map((sc, n) => (sc.ch === k ? n : -1)).filter((n) => n >= 0);

  return (
    <div className="film" data-scene={i} data-settled={settled ? 1 : 0} data-el={Math.round(elapsed)}>
      <div className={`stage ${scene.photo ? 'is-photo' : ''}`} ref={stageRef} onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }}>
        <div className="cam" style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})`, height: H, ['--dev-scale' as string]: Math.min(1, (H - 36) / 746) }} ref={appRef} inert={scene.photo ? true : undefined}>
          <AppShell embedded />
        </div>
        {!scene.photo && <Spot root={appRef} spot={scene.focus ?? scene.pulse} pulse={solved ? undefined : scene.pulse} on={settled} />}
        {SCENES.map((sc, n) => sc.photo && (
          <div key={n} className={`photo ${n === i ? 'is-on' : ''} ${n === i && settled && !paused ? 'is-moving' : ''}`} aria-hidden={n !== i}>
            <img src={sc.photo.src} alt={sc.photo.alt} style={{ objectPosition: sc.photo.pos }} />
            <div className="photo-ch">
              <span className="mono">{CHAPTERS[sc.ch].n}</span>
              <strong>{CHAPTERS[sc.ch].title}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="band">
        <div className="band-main" key={i}>
          <div className="band-text">
            <span className="band-meta mono">{CHAPTERS[scene.ch].n} {CHAPTERS[scene.ch].title} · Schritt {i + 1} von {SCENES.length}{paused ? ' · Pause' : ''}</span>
            <h2>{scene.title.split(' ').map((w, k) => <span key={k} className="w" style={{ animationDelay: `${k * 45}ms` }}>{w} </span>)}</h2>
            <p>{scene.text}</p>
          </div>
          <div className="band-act">
            {scene.task ? (
              <div className={`task ${solved ? 'is-solved' : ''}`}>
                <span className="task-ic">{solved ? Icon.check({ size: 16 }) : <span className="tap" />}</span>
                <span className="task-t"><small>{solved ? 'Erledigt' : 'Sie sind dran'}</small>{scene.task}</span>
                {!solved && <button className="task-skip" onClick={doIt}>Für mich erledigen</button>}
              </div>
            ) : (
              <button className="next-btn" onClick={next}>
                <span className="next-fill" style={{ transform: `scaleX(${progress})` }} />
                <span className="next-l">{i + 1 >= SCENES.length ? 'Zum Abschluss' : 'Weiter'} {Icon.arrow({ size: 18 })}</span>
              </button>
            )}
          </div>
        </div>
        <div className="band-ctrl">
          <button className="fb-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Abspielen' : 'Pause'} disabled={!!scene.task}>
            {paused ? Icon.play({ size: 15 }) : <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>}
          </button>
          <button className="fb-btn" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Zurück">{Icon.back({ size: 15 })}</button>
          <div className="chapters">
            {chKeys.map((k) => {
              const idx = chOf(k);
              const first = idx[0], last = idx[idx.length - 1];
              const done = idx.filter((n) => n < i).length + (idx.includes(i) ? progress : 0);
              const state = i > last ? 'is-past' : i >= first ? 'is-now' : '';
              return (
                <button key={k} className={`chap ${state}`} onClick={() => go(first)} aria-label={`Kapitel ${CHAPTERS[k].title}`}>
                  <span className="chap-l"><span className="mono">{CHAPTERS[k].n}</span> {CHAPTERS[k].title}</span>
                  <span className="chap-bar"><i style={{ width: `${(done / idx.length) * 100}%` }} /></span>
                </button>
              );
            })}
          </div>
          <HoldToSkip onDone={onSkip} />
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

/** Ring um den wichtigen Bereich, Rest leicht abgedunkelt, pulsierendes Klickziel. Klicks gehen durch. */
function Spot({ root, spot, pulse, on }: { root: React.RefObject<HTMLDivElement | null>; spot?: string; pulse?: string; on: boolean }) {
  const [r, setR] = useState<DOMRect | null>(null);
  const [pr, setPr] = useState<DOMRect | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const fr = root.current;
      const stage = fr?.parentElement?.getBoundingClientRect();
      if (fr && stage) {
        const sEl = spot ? fr.querySelector(`[data-tour="${spot}"]`) : null;
        const pEl = pulse ? fr.querySelector(`[data-tour="${pulse}"]`) : null;
        const rel = (b?: DOMRect | null) => (b ? new DOMRect(b.x - stage.x, b.y - stage.y, b.width, b.height) : null);
        let b = pEl?.getBoundingClientRect() ?? null;
        if (b && pEl) { // Ring nur zeigen, wenn das Ziel gerade wirklich klickbar ist
          const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          if (!hit || !(pEl.contains(hit) || hit.closest('.pulse, .spot'))) b = null;
        }
        const a = rel(sEl?.getBoundingClientRect());
        const pb = rel(b);
        setR((o) => (same(o, a) ? o : a));
        setPr((o) => (same(o, pb) ? o : pb));
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [spot, pulse]);
  const pad = 10;
  return (
    <>
      <div className={`spot ${r && on ? 'is-on' : ''}`} style={r ? { left: r.x - pad, top: r.y - pad, width: r.width + pad * 2, height: r.height + pad * 2 } : undefined} />
      {pr && on && <div className="pulse" style={{ left: pr.x - 5, top: pr.y - 5, width: pr.width + 10, height: pr.height + 10 }} />}
    </>
  );
}
const same = (a: DOMRect | null, b: DOMRect | null) =>
  a === b || (!!a && !!b && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5);

function End({ onRestart, onBack }: { onRestart: () => void; onBack: () => void }) {
  return (
    <div className="end">
      <div className="end-in">
        <LoopMark size={96} />
        <h1>Jetzt sind Sie dran.</h1>
        <p>Klicken Sie sich frei durch Leitstand, Chargen, Batterien und Anlage. Uns interessiert vor allem: Was fehlt Ihnen, was brauchen Sie nicht?</p>
        <div className="end-btns">
          <a className="btn btn-lime btn-lg" href="/app">App selbst ausprobieren {Icon.arrow({ size: 18 })}</a>
          <button className="btn btn-ghost-inv btn-lg" onClick={onRestart}>Noch einmal ansehen</button>
        </div>
        <button className="link-inv" onClick={onBack}>{Icon.back({ size: 14 })} Zurück zur letzten Szene</button>
        <p className="end-note">Auf dem Handy: <span className="mono">app.nexloop.eu/scanner</span> öffnet die Ansicht für das Handgerät.</p>
      </div>
      <p className="end-credits">Fotos: Ari Gardinier, ThisisEngineering (Unsplash) · Heru Dharma, Tiger Lily, Willians Huerta (Pexels)</p>
    </div>
  );
}
