import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StoreProvider, useStore, type Action, type State } from '../store';
import { AppShell } from '../app/App';
import { Icon, LoopMark, Wordmark } from '../ui/brand';
import { Conveyor } from './Conveyor';
import { HoldToSkip } from './HoldToSkip';

/*
 * Geführte Präsentation als „klickbares Video“:
 * Die App läuft im Vollbild, eine Kamera fährt auf den jeweils wichtigen Bereich,
 * Untertitel erscheinen direkt daneben. Szenen ohne Aufgabe laufen von selbst weiter
 * (Zeitleiste unten), Szenen mit Aufgabe halten an, bis der Betrachter sie in der App löst.
 */

const W = 1440; // Breite, in der die App gerendert wird

type Chapter = { n: string; title: string; sub: string };
const CHAPTERS: Record<string, Chapter> = {
  an: { n: '01', title: 'Anlieferung', sub: 'Die Charge kommt aufs Band' },
  aus: { n: '02', title: 'Auswertung', sub: 'Was steckt in der Charge?' },
  sort: { n: '03', title: 'Aussortieren', sub: 'Die richtige Batterie finden' },
  anl: { n: '04', title: 'Anlage', sub: 'Rezept senden, Ergebnis sehen' },
};

interface Scene {
  ch: keyof typeof CHAPTERS;
  title: string;
  text: string;
  task?: string;
  dur?: number; // ms, nur ohne Aufgabe
  conveyor?: boolean;
  focus?: string; // Kamera-Ziel (data-tour)
  spot?: string; // Ring (Standard: focus)
  pulse?: string; // pulsierendes Klickziel
  maxZoom?: number;
  enter?: (d: (a: Action) => void) => void;
  leave?: (d: (a: Action) => void) => void;
  done?: (s: State) => boolean;
}

const SCENES: Scene[] = [
  {
    ch: 'an', conveyor: true, dur: 10500,
    title: '48 Batterien, ein Band.',
    text: 'Die Scanstation liest den Code auf dem Siegel BUILT FOR RECYCLING. Batterien ohne Code erkennt die KI-Kamera.',
  },
  {
    ch: 'aus', focus: 'todo', pulse: 'open-charge', maxZoom: 1.5,
    title: 'Sekunden später im Leitstand.',
    text: 'Die Charge ist durchgelaufen, eine Entscheidung steht an.',
    task: 'Öffnen Sie die Charge.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
    done: (s) => s.view === 'charge',
  },
  {
    ch: 'aus', focus: 'composition', dur: 7500, maxZoom: 1.6,
    title: 'Was steckt drin?',
    text: 'NEXLOOP gleicht jede Batterie mit den Daten ihres Herstellers ab. 41 von 48 passen zu dieser Route.',
    enter: (d) => d({ type: 'go', view: 'charge' }),
  },
  {
    ch: 'aus', focus: 'findings', pulse: 'finding-swollen', maxZoom: 1.45,
    title: 'Fünf dürfen nicht mit.',
    text: 'Zwei NMC-Module, ein Natrium-Speicher, eine ohne Code, eine mit geblähter Zelle. Am Band sehen sie fast gleich aus.',
    task: 'Öffnen Sie die Batterie mit der geblähten Zelle.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); },
    done: (s) => s.drawer === 'NXL-LFP-2027-04812',
  },
  {
    ch: 'aus', focus: 'drawer', dur: 8000, maxZoom: 1.35,
    title: 'Alles über diese Batterie.',
    text: 'Chemie, Binder, Restladung, Demontage: direkt vom Hersteller, über das Siegel. Diese hier darf nicht in den Schredder.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
    leave: (d) => d({ type: 'drawer', id: null }),
  },
  {
    ch: 'sort', focus: 'sort', pulse: 'sort-btn', maxZoom: 1.7,
    title: 'Ein Auftrag fürs Handgerät.',
    text: 'Gitterbox und Platz stehen schon drin. Er landet direkt auf den Zebra-Scannern in der Halle.',
    task: 'Senden Sie den Auftrag an das Handgerät.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: null }); d({ type: 'scanner', open: false }); },
    done: (s) => s.scanner,
  },
  {
    ch: 'sort', focus: 'device', pulse: 'device-target', maxZoom: 1.25,
    title: 'Scannen. Grün oder rot.',
    text: 'Grün heißt aussortieren, rot heißt liegen lassen. Probieren Sie ruhig erst eine falsche.',
    task: 'Scannen Sie Gitterbox GB-14, Platz 3, und bestätigen Sie.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: true }); },
    done: (s) => s.sorted.includes('NXL-LFP-2027-04812'),
    leave: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); d({ type: 'toast', text: 'Die anderen 4 Batterien sind aussortiert' }); },
  },
  {
    ch: 'anl', focus: 'recipe', pulse: 'send-btn', maxZoom: 1.45,
    title: 'Das Rezept für die Anlage.',
    text: 'Entladung, Schredder, Separator: berechnet aus den Herstellerdaten. Die Anlage bekommt nur diese Werte, verschlüsselt.',
    task: 'Senden Sie das Rezept an die Anlage.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); },
    done: (s) => s.recipeState === 'gesendet',
  },
  {
    ch: 'anl', focus: 'result', dur: 8500, maxZoom: 1.5,
    title: 'Charge abgeschlossen.',
    text: 'Keine Fehlwürfe. Was dem Hersteller zusteht, meldet NEXLOOP automatisch zurück.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'abgeschlossen' }); },
  },
];

export function Tour() {
  const [phase, setPhase] = useState<'intro' | 'film' | 'end'>('intro');
  const [startAt, setStartAt] = useState(0);
  const toApp = useCallback(() => { location.href = '/app'; }, []);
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
  useEffect(() => { const t = setTimeout(() => setReady(true), 2300); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === 'ArrowRight') onStart(); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onStart]);
  return (
    <div className="intro">
      <div className="intro-glow" aria-hidden="true" />
      <div className="intro-in">
        <Wordmark animate className="intro-wm" />
        <div className={`intro-copy ${ready ? 'is-in' : ''}`}>
          <p className="intro-lead">Schauen Sie sich mit uns die NEXLOOP-App für Recycler an.</p>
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

function Film({ start, onEnd, onSkip }: { start: number; onEnd: () => void; onSkip: () => void }) {
  const { s, d } = useStore();
  const [i, setI] = useState(start);
  const [vp, setVp] = useState({ w: innerWidth, h: innerHeight });
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, z: innerWidth / W });
  const [settled, setSettled] = useState(false);
  const [card, setCard] = useState<Chapter | null>(null);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [solvedSeen, setSolvedSeen] = useState(false);
  const elapsedRef = useRef(0);
  const camRef = useRef(cam);
  camRef.current = cam;
  const appRef = useRef<HTMLDivElement>(null);
  const scene = SCENES[i];
  const base = vp.w / W;
  const H = vp.h / base; // App-Höhe in App-Pixeln, damit sie den Schirm genau füllt
  elapsedRef.current = elapsed;
  const solved = settled && !!scene.done && scene.done(s);

  useEffect(() => {
    const r = () => setVp({ w: innerWidth, h: innerHeight });
    addEventListener('resize', r);
    return () => removeEventListener('resize', r);
  }, []);

  // Szene betreten: Kapitelkarte, Zustand setzen, Kamera fahren
  useEffect(() => {
    setSettled(false);
    setElapsed(0);
    elapsedRef.current = 0;
    setSolvedSeen(false);
    const prev = SCENES[i - 1];
    const newChapter = !prev || prev.ch !== scene.ch;
    scene.enter?.(d);
    if (newChapter) setCard(CHAPTERS[scene.ch]);
    else setCard(null);
    const t2 = window.setTimeout(() => aim(), newChapter ? 1500 : 250);
    return () => clearTimeout(t2);
  }, [i]);

  // Kapitelkarte nach ihrer Animation ausblenden
  useEffect(() => {
    if (!card) return;
    const t = setTimeout(() => setCard(null), 1900);
    return () => clearTimeout(t);
  }, [card]);

  useEffect(() => { if (settled) aim(); }, [vp.w, vp.h]);

  // Kamera auf das Ziel richten
  const aim = () => {
    if (scene.conveyor) { setCam({ x: 0, y: 0, z: base }); setSettled(true); return; }
    const root = appRef.current;
    const sel = vp.w < 820 && scene.pulse ? scene.pulse : scene.focus; // Handy: auf das Klickziel zielen
    const el = sel ? root?.querySelector<HTMLElement>(`[data-tour="${sel}"]`) : null;
    if (!root || !el) { setCam({ x: 0, y: 0, z: base }); setTimeout(() => setSettled(true), 900); return; }
    reveal(el, camRef.current.z);
    requestAnimationFrame(() => {
      const c = camRef.current;
      const b = el.getBoundingClientRect();
      const a = { x: (b.left - c.x) / c.z, y: (b.top - c.y) / c.z, w: b.width / c.z, h: b.height / c.z };
      const narrow = vp.w < 820;
      const availW = narrow ? vp.w * 0.94 : vp.w * 0.54;
      const availH = narrow ? vp.h * 0.5 : vp.h * 0.72;
      let z = Math.min(availW / a.w, availH / a.h, base * (narrow ? 3.2 : scene.maxZoom ?? 1.5));
      z = Math.max(z, base);
      const centerX = a.x + a.w / 2;
      const right = centerX > W / 2; // Ziel rechts → Text links
      const sx = narrow ? vp.w / 2 : right ? vp.w * 0.64 : vp.w * 0.36;
      const sy = narrow ? vp.h * 0.33 : vp.h * 0.47;
      let x = sx - z * centerX;
      let y = sy - z * (a.y + a.h / 2);
      x = Math.min(0, Math.max(vp.w - z * W, x));
      y = Math.min(0, Math.max(vp.h - z * H, y));
      setCam({ x, y, z });
      setTimeout(() => setSettled(true), 1150);
    });
  };

  // Zeitleiste und Autoplay (zeitbasiert, Pause hält die Uhr an)
  useEffect(() => {
    if (!settled || paused || card) return;
    const t0 = performance.now();
    let raf = 0;
    const startEl = elapsedRef.current;
    const tick = () => {
      setElapsed(startEl + (performance.now() - t0));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [settled, paused, card, i]);

  useEffect(() => {
    if (!scene.task && scene.dur && elapsed >= scene.dur) next();
  }, [elapsed]);

  useEffect(() => {
    if (solved && !solvedSeen) {
      setSolvedSeen(true);
      const t = setTimeout(next, scene.focus === 'recipe' ? 1100 : 900);
      return () => clearTimeout(t);
    }
  }, [solved]);

  const next = () => {
    scene.leave?.(d);
    if (i + 1 >= SCENES.length) return onEnd();
    setI(i + 1);
  };
  const prev = () => { if (i > 0) { scene.leave?.(d); setI(i - 1); } };
  const jump = (k: number) => { if (k !== i) { scene.leave?.(d); setI(k); } };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      if (e.key === 'ArrowRight' && (!scene.task || solved)) next();
      if (e.key === 'ArrowLeft') prev();
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  });

  const progress = scene.task ? (solved ? 1 : 0) : Math.min(1, elapsed / (scene.dur ?? 1));

  return (
    <div className={`film ${scene.conveyor ? "is-conveyor" : ""}`} onScroll={(e) => { e.currentTarget.scrollTop = 0; e.currentTarget.scrollLeft = 0; }} data-scene={i} data-settled={settled ? 1 : 0} data-card={card ? 1 : 0} data-el={Math.round(elapsed)}>
      <div className="cam" style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})`, height: H }} ref={appRef}>
        <div className={`drift ${!scene.task && settled && !paused ? 'is-on' : ''}`} key={i} style={{ height: '100%' }}>
          <AppShell embedded />
        </div>
      </div>

      {!scene.conveyor && <Spot root={appRef} spot={scene.spot ?? scene.focus} pulse={solved ? undefined : scene.pulse} on={settled && !card} />}

      {scene.conveyor && <div className="film-conv"><Conveyor key={i} /></div>}

      {settled && !card && (
        <Caption key={i} scene={scene} solved={solved} root={appRef} vpw={vp.w} vph={vp.h} paused={paused} />
      )}

      {card && <ChapterCard key={card.n} c={card} />}

      <div className="film-bar">
        <button className="fb-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Abspielen' : 'Pause'}>
          {paused ? Icon.play({ size: 16 }) : <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>}
        </button>
        <button className="fb-btn" onClick={prev} disabled={i === 0} aria-label="Zurück">{Icon.back({ size: 16 })}</button>
        <div className="timeline">
          {Object.keys(CHAPTERS).map((ck) => {
            const idx = SCENES.map((sc, k) => (sc.ch === ck ? k : -1)).filter((k) => k >= 0);
            return (
              <div key={ck} className="tl-ch-group" style={{ flexGrow: Math.max(2, idx.length) }}>
                <span className={`tl-ch ${idx.includes(i) ? 'is-now' : idx[0] < i ? 'is-past' : ''}`}>{CHAPTERS[ck].title}</span>
                <div className="tl-segs">
                  {idx.map((k) => (
                    <button key={k} className={`tl-seg ${k < i ? 'is-past' : k === i ? 'is-now' : ''}`} onClick={() => jump(k)} aria-label={`Szene ${k + 1}: ${SCENES[k].title}`}>
                      <span className="tl-fill" style={{ width: k < i ? '100%' : k === i ? `${progress * 100}%` : 0 }} />
                      {SCENES[k].task && <i className="tl-task" />}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <button className="fb-btn" onClick={next} disabled={!!scene.task && !solved} aria-label="Weiter">{Icon.arrow({ size: 16 })}</button>
        <HoldToSkip onDone={onSkip} />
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

/** Untertitel direkt neben dem Ziel, Wörter blenden nacheinander ein. */
function Caption({ scene, solved, root, vpw, vph, paused }: { scene: Scene; solved: boolean; root: React.RefObject<HTMLDivElement | null>; vpw: number; vph: number; paused: boolean }) {
  const [pos, setPos] = useState<React.CSSProperties | null>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => { if (vpw >= 820 || scene.conveyor) return; const t = setTimeout(() => setCompact(true), 4500); return () => clearTimeout(t); }, [scene, vpw]);
  useLayoutEffect(() => {
    if (vpw < 820) { setPos({ left: 12, right: 12, bottom: 84 }); return; }
    if (scene.conveyor) { setPos({ left: 'max(40px, 5vw)', bottom: 120, width: 560 }); return; }
    const el = scene.focus ? root.current?.querySelector(`[data-tour="${scene.focus}"]`) : null;
    if (!el) { setPos({ left: 32, bottom: 100, width: 440 }); return; }
    const r = el.getBoundingClientRect();
    const CW = 420, gap = 48;
    const top = Math.max(28, Math.min(vph - 380, r.top + r.height / 2 - 150));
    if (r.width > vpw * 0.5 && vph - r.bottom - 100 >= 260) setPos({ left: Math.max(24, r.left), top: r.bottom + 28, width: Math.min(560, vpw - 48) });
    else if (r.left >= CW + gap + 24) setPos({ left: r.left - CW - gap, top, width: CW });
    else if (vpw - r.right >= CW + gap + 24) setPos({ left: r.right + gap, top, width: CW });
    else setPos({ left: 32, bottom: 100, width: CW });
  }, [scene, vpw, vph]);

  if (!pos) return null;
  const words = (t: string, d0: number) => t.split(' ').map((w, k) => (
    <span key={k} className="w" style={{ animationDelay: `${d0 + k * 32}ms` }}>{w} </span>
  ));
  return (
    <div className={`caption ${scene.conveyor ? 'is-big' : ''} ${compact ? 'is-compact' : ''}`} style={pos} role="status" onClick={() => setCompact((c) => !c)}>
      <span className="cap-ch mono">{CHAPTERS[scene.ch].n} · {CHAPTERS[scene.ch].title}{paused ? ' · Pause' : ''}</span>
      <h2>{words(scene.title, 0)}</h2>
      <p>{words(scene.text, 200)}</p>
      {scene.task && (
        <div className={`cap-task ${solved ? 'is-solved' : ''}`}>
          <span className="task-ic">{solved ? Icon.check({ size: 16 }) : <span className="tap" />}</span>
          <span><small>{solved ? 'Erledigt' : 'Ihr Zug'}</small>{scene.task}</span>
        </div>
      )}
    </div>
  );
}

function ChapterCard({ c }: { c: Chapter }) {
  return (
    <div className="chcard" aria-live="polite">
      <svg className="chcard-loop" viewBox="-4 -4 212 108" aria-hidden="true">
        <path d="M100 50 C 84 22, 66 12, 50 12 C 26 12, 11 30, 11 50 C 11 70, 26 88, 50 88 C 66 88, 84 78, 100 50 C 116 22, 134 12, 150 12 C 174 12, 189 30, 189 50 C 189 70, 174 88, 150 88 C 134 88, 116 78, 100 50 Z" />
      </svg>
      <div className="chcard-in">
        <span className="chcard-n mono">{c.n}</span>
        <div>
          <h2>{c.title}</h2>
          <p>{c.sub}</p>
        </div>
      </div>
    </div>
  );
}

/** Ring um den wichtigen Bereich, Rest leicht abgedunkelt, pulsierendes Klickziel. Klicks gehen durch. */
function Spot({ root, spot, pulse, on }: { root: React.RefObject<HTMLDivElement | null>; spot?: string; pulse?: string; on: boolean }) {
  const [r, setR] = useState<DOMRect | null>(null);
  const [pr, setPr] = useState<DOMRect | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const fr = root.current;
      if (fr) {
        const sEl = spot ? fr.querySelector(`[data-tour="${spot}"]`) : null;
        const pEl = pulse ? fr.querySelector(`[data-tour="${pulse}"]`) : null;
        const a = sEl?.getBoundingClientRect() ?? null;
        let b = pEl?.getBoundingClientRect() ?? null;
        if (b && pEl) { // Ring nur zeigen, wenn das Ziel gerade wirklich klickbar ist
          const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
          if (!hit || !(pEl.contains(hit) || hit.closest('.pulse, .spot'))) b = null;
        }
        setR((o) => (same(o, a) ? o : a));
        setPr((o) => (same(o, b) ? o : b));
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
        <p>Die App gehört Ihnen. Klicken Sie sich frei durch Leitstand, Chargen, Batterien und Anlage. Uns interessiert vor allem: Was fehlt Ihnen, was brauchen Sie nicht?</p>
        <div className="end-btns">
          <a className="btn btn-lime btn-lg" href="/app">App selbst ausprobieren {Icon.arrow({ size: 18 })}</a>
          <button className="btn btn-ghost-inv btn-lg" onClick={onRestart}>Noch einmal ansehen</button>
        </div>
        <button className="link-inv" onClick={onBack}>{Icon.back({ size: 14 })} Zurück zur letzten Szene</button>
        <p className="end-note">Auf dem Handy: <span className="mono">app.nexloop.eu/scanner</span> öffnet die Ansicht für das Handgerät.</p>
      </div>
    </div>
  );
}
