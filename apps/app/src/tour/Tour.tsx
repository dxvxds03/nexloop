import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StoreProvider, useStore, type Action, type AppEvent, type State } from '../store';
import { AppShell } from '../app/App';
import { Icon, LoopMark, Wordmark } from '../ui/brand';
import { Conveyor } from './Conveyor';
import { HoldToSkip } from './HoldToSkip';

const FW = 1280, FH = 820; // Designgröße der App in der Präsentation

interface Step {
  chapter: string;
  title: string;
  text: string;
  task?: string;
  scene?: 'conveyor';
  spot?: string;
  pulse?: string;
  enter?: (d: (a: Action) => void) => void;
  leave?: (d: (a: Action) => void) => void;
  done?: (s: State, e: AppEvent | null) => boolean;
}

const STEPS: Step[] = [
  {
    chapter: 'Anlieferung', scene: 'conveyor',
    title: 'Eine Charge läuft durch.',
    text: '48 Batterien von der Sammelstelle laufen am Band an der Scanstation vorbei. Sie liest den Code auf dem Siegel BUILT FOR RECYCLING. Batterien ohne Code erkennt eine KI-Kamera am Bild.',
  },
  {
    chapter: 'Leitstand', spot: 'todo', pulse: 'open-charge',
    title: 'Sekunden später im Leitstand.',
    text: 'Die Schichtleitung sieht sofort, dass die Charge durchgelaufen ist und eine Entscheidung ansteht. Kein Suchen in Listen, kein Abtippen von Typenschildern.',
    task: 'Öffnen Sie die Charge.',
    enter: (d) => d({ type: 'reset', state: { view: 'leitstand' } }),
    done: (s) => s.view === 'charge',
  },
  {
    chapter: 'Auswertung', spot: 'composition',
    title: 'Was steckt drin?',
    text: 'NEXLOOP gleicht jede Batterie mit den Daten ihres Herstellers ab: Chemie, Binder, Aufbau. 41 von 48 sind LFP mit wässrigem Binder und passen damit zu dieser Route.',
    enter: (d) => d({ type: 'go', view: 'charge' }),
  },
  {
    chapter: 'Auswertung', spot: 'findings', pulse: 'finding-swollen',
    title: 'Was passt nicht?',
    text: 'Neun Batterien fallen auf. Fünf davon dürfen nicht mit: zwei NMC-Module, ein Natrium-Speicher, eine Batterie ohne Code und eine mit geblähter Zelle. Am Band sehen sie fast gleich aus.',
    task: 'Öffnen Sie die Batterie mit der geblähten Zelle.',
    enter: (d) => d({ type: 'drawer', id: null }),
    done: (s) => s.drawer === 'NXL-LFP-2027-04812',
  },
  {
    chapter: 'Batterie', spot: 'drawer',
    title: 'Alles über diese Batterie.',
    text: 'Über das Siegel kommen die Herstellerdaten mit: Chemie, Binder, Restladung und wie man sie zerlegt. Die KI-Kamera hat die Wölbung erkannt. Diese Batterie darf nicht in den Schredder.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'drawer', id: 'NXL-LFP-2027-04812' }); },
    leave: (d) => d({ type: 'drawer', id: null }),
  },
  {
    chapter: 'Aussortieren', spot: 'sort', pulse: 'sort-btn',
    title: 'Raus damit, bevor es knallt.',
    text: 'Die App macht daraus einen Auftrag mit Gitterbox und Platz. Er geht direkt auf die Handgeräte der Mitarbeiter in der Halle, zum Beispiel Zebra-Scanner oder Firmenhandys.',
    task: 'Senden Sie den Auftrag an das Handgerät.',
    enter: (d) => { d({ type: 'drawer', id: null }); d({ type: 'scanner', open: false }); },
    done: (s) => s.scanner,
  },
  {
    chapter: 'Handgerät', spot: 'device', pulse: 'device-target',
    title: 'Die richtige Batterie finden.',
    text: 'Bei 20 ähnlichen Batterien in einer Gitterbox hilft der Scan: grün heißt aussortieren, rot heißt liegen lassen. Probieren Sie ruhig auch eine falsche.',
    task: 'Scannen Sie GB-14 · Platz 3 und bestätigen Sie.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'scanner', open: true }); },
    done: (s) => s.sorted.includes('NXL-LFP-2027-04812'),
    leave: (d) => { d({ type: 'sortAll' }); d({ type: 'scanner', open: false }); d({ type: 'toast', text: 'Die anderen 4 Batterien sind aussortiert' }); },
  },
  {
    chapter: 'Anlage', spot: 'recipe', pulse: 'send-btn',
    title: 'Rezept an die Anlage.',
    text: 'Aus den Herstellerdaten berechnet NEXLOOP die Einstellungen für Entladung, Schredder und Separator. Die Anlage bekommt nur diese Werte, verschlüsselt. Die Rohdaten der Hersteller bleiben geschützt.',
    task: 'Senden Sie das Rezept an die Anlage.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); },
    done: (s) => s.recipeState === 'gesendet',
  },
  {
    chapter: 'Ergebnis', spot: 'result',
    title: 'Charge abgeschlossen.',
    text: 'Keine Fehlwürfe, saubere Black Mass. Was dem Hersteller zusteht, meldet NEXLOOP automatisch zurück. Jede Batterie kennt ihren Weg zurück.',
    enter: (d) => { d({ type: 'go', view: 'charge' }); d({ type: 'sortAll' }); d({ type: 'recipe', state: 'gesendet' }); d({ type: 'phase', phase: 'abgeschlossen' }); },
  },
];

export function Tour() {
  const [phase, setPhase] = useState<'intro' | 'steps' | 'end'>('intro');
  const toApp = useCallback(() => { location.href = '/app'; }, []);

  return (
    <div className="tour">
      {phase === 'intro' && <Intro onStart={() => setPhase('steps')} onSkip={toApp} />}
      {phase !== 'intro' && (
        <StoreProvider>
          <Steps ended={phase === 'end'} onEnd={() => setPhase('end')} onBack={() => setPhase('steps')} onSkip={toApp} onRestart={() => setPhase('intro')} />
        </StoreProvider>
      )}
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
      <div className="intro-in">
        <Wordmark animate className="intro-wm" />
        <div className={`intro-copy ${ready ? 'is-in' : ''}`}>
          <p className="intro-lead">Schauen Sie sich mit uns die NEXLOOP-App für Recycler an.</p>
          <p className="intro-sub">Eine Charge, vom Band bis zur Anlage. Sie klicken selbst. Etwa drei Minuten.</p>
          <button className="btn btn-lime btn-lg" onClick={onStart} autoFocus>Präsentation starten {Icon.arrow({ size: 18 })}</button>
        </div>
      </div>
      <div className="intro-foot">
        <span className="muted-inv">Prototyp · alle Daten fiktiv</span>
        <HoldToSkip onDone={onSkip} />
      </div>
    </div>
  );
}

function Steps({ ended, onEnd, onBack, onSkip, onRestart }: { ended: boolean; onEnd: () => void; onBack: () => void; onSkip: () => void; onRestart: () => void }) {
  const [i, setI] = useState(0);
  const [sceneDone, setSceneDone] = useState(false);
  const [doneFlag, setDoneFlag] = useState(false);
  const step = STEPS[i];
  const lastEvent = useRef<AppEvent | null>(null);

  return (
    <StepsInner step={step} i={i} setI={setI} ended={ended} onEnd={onEnd} onBack={onBack} onSkip={onSkip} onRestart={onRestart}
      sceneDone={sceneDone} setSceneDone={setSceneDone} doneFlag={doneFlag} setDoneFlag={setDoneFlag} lastEvent={lastEvent} />
  );
}

function StepsInner(p: {
  step: Step; i: number; setI: (n: number) => void; ended: boolean; onEnd: () => void; onBack: () => void; onSkip: () => void; onRestart: () => void;
  sceneDone: boolean; setSceneDone: (b: boolean) => void; doneFlag: boolean; setDoneFlag: (b: boolean) => void; lastEvent: React.MutableRefObject<AppEvent | null>;
}) {
  const { s, d } = useStore();
  const { step, i, setI, ended } = p;
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Schritt betreten
  useEffect(() => {
    if (ended) return;
    p.setDoneFlag(false);
    p.setSceneDone(false);
    step.enter?.(d);
  }, [i, ended]);

  // Aufgabe erledigt? Dann kurz zeigen und automatisch weiter.
  const solved = !!step.done && step.done(s, p.lastEvent.current);
  useEffect(() => {
    if (!solved || p.doneFlag || ended) return;
    p.setDoneFlag(true);
    const t = setTimeout(() => go(1), step.chapter === 'Anlage' ? 900 : 650);
    return () => clearTimeout(t);
  }, [solved]);

  const go = (dir: 1 | -1) => {
    step.leave?.(d);
    const n = i + dir;
    if (n >= STEPS.length) return p.onEnd();
    if (n < 0) return;
    setI(n);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' && canNext) go(1);
      if (e.key === 'ArrowLeft') ended ? p.onBack() : go(-1);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  });

  // App im Rahmen auf Bühnengröße skalieren (immer Desktop-Layout)
  useLayoutEffect(() => {
    const fit = () => {
      const st = stageRef.current;
      if (!st) return;
      const cs = getComputedStyle(st);
      const w = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      setScale(Math.min(w / FW, h / FH));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);

  const canNext = step.scene ? p.sceneDone : step.done ? solved : true;
  const isLast = i === STEPS.length - 1;

  if (ended) return <End onRestart={p.onRestart} onBack={p.onBack} />;

  return (
    <div className="tour-steps">
      <aside className="story">
        <div className="story-top">
          <Wordmark className="story-wm" />
          <span className="story-count mono">{String(i + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</span>
        </div>
        <div className="story-body" key={i}>
          <span className="story-chapter">{step.chapter}</span>
          <h1>{step.title}</h1>
          <p>{step.text}</p>
          {step.task && (
            <div className={`task ${solved ? 'is-solved' : ''}`}>
              <span className="task-ic">{solved ? Icon.check({ size: 16 }) : Icon.arrow({ size: 16 })}</span>
              <span><small>{solved ? 'Erledigt' : 'Ihre Aufgabe'}</small>{step.task}</span>
            </div>
          )}
        </div>
        <div className="story-nav">
          <div className="dots" aria-hidden="true">
            {STEPS.map((_, k) => <span key={k} className={k < i ? 'is-past' : k === i ? 'is-now' : ''} />)}
          </div>
          <div className="story-btns">
            <button className="btn btn-ghost-inv" onClick={() => go(-1)} disabled={i === 0} aria-label="Zurück">{Icon.back({ size: 18 })}</button>
            <button className="btn btn-lime" onClick={() => go(1)} disabled={!canNext}>
              {isLast ? 'Zum Schluss' : step.task && !solved ? 'Erst die Aufgabe' : 'Weiter'} {Icon.arrow({ size: 18 })}
            </button>
          </div>
          <HoldToSkip onDone={p.onSkip} />
        </div>
      </aside>

      <section className="stage" ref={stageRef}>
        {step.scene === 'conveyor' ? (
          <Conveyor onDone={() => p.setSceneDone(true)} />
        ) : null}
        <div className={`frame-holder ${step.scene ? 'is-hidden' : ''}`}>
          <div className="frame" ref={frameRef} style={{ width: FW * scale, height: FH * scale }}>
            <div className="frame-in" style={{ transform: `scale(${scale})` }}>
              <AppShell embedded />
            </div>
          </div>
        </div>
        {!step.scene && <Spotlight stage={stageRef} frame={frameRef} spot={step.spot} pulse={solved ? undefined : step.pulse} k={`${i}`} />}
      </section>
    </div>
  );
}

/** Abdunkeln außerhalb des gerade wichtigen Bereichs, Lime-Ring um das Ziel. Klicks gehen durch. */
function Spotlight({ stage, frame, spot, pulse, k }: { stage: React.RefObject<HTMLDivElement | null>; frame: React.RefObject<HTMLDivElement | null>; spot?: string; pulse?: string; k: string }) {
  const [r, setR] = useState<DOMRect | null>(null);
  const [pr, setPr] = useState<DOMRect | null>(null);
  const scrolled = useRef('');
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const st = stage.current?.getBoundingClientRect();
      const fr = frame.current;
      if (st && fr) {
        const rel = (el: Element | null) => {
          if (!el) return null;
          const b = el.getBoundingClientRect();
          return new DOMRect(b.left - st.left, b.top - st.top, b.width, b.height);
        };
        const sEl = spot ? fr.querySelector(`[data-tour="${spot}"]`) : null;
        const pEl = pulse ? fr.querySelector(`[data-tour="${pulse}"]`) : null;
        if (sEl && scrolled.current !== k + spot) {
          scrolled.current = k + spot;
          sEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        setR((o) => same(o, rel(sEl)) ? o : rel(sEl));
        setPr((o) => same(o, rel(pEl)) ? o : rel(pEl));
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [spot, pulse, k]);

  const pad = 8;
  return (
    <>
      <div className={`spot ${r ? 'is-on' : ''}`} style={r ? { left: r.x - pad, top: r.y - pad, width: r.width + pad * 2, height: r.height + pad * 2 } : undefined} />
      {pr && <div className="pulse" style={{ left: pr.x - 4, top: pr.y - 4, width: pr.width + 8, height: pr.height + 8 }} />}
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
          <button className="btn btn-ghost-inv btn-lg" onClick={onRestart}>Präsentation neu starten</button>
        </div>
        <button className="link-inv" onClick={onBack}>{Icon.back({ size: 14 })} Zurück zum letzten Schritt</button>
        <p className="end-note">Auf dem Handy: <span className="mono">app.nexloop.eu/scanner</span> öffnet die Ansicht für das Handgerät.</p>
      </div>
    </div>
  );
}
