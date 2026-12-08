import { useEffect, useRef, useState } from 'react';

const ITEMS = [
  { t: 'LFP · Voltra · L3', k: 'ok' }, { t: 'LFP · Voltra · L3', k: 'ok' }, { t: 'NMC 811 · Nordpack · L2', k: 'warn' },
  { t: 'LFP · Helion · L1', k: 'ok' }, { t: 'LFP · Voltra · L3', k: 'ok' }, { t: 'Ohne Code · KI 62 %', k: 'ai' },
  { t: 'LFP · Voltra · L3', k: 'ok' }, { t: 'Natrium-Ionen · Nordpack', k: 'warn' }, { t: 'LFP · Voltra · L3', k: 'ok' },
  { t: 'LFP · Helion · L1', k: 'ok' },
];
const DUR = 7.5; // Sekunden pro Batterie über das Band
const TOTAL_MS = 6500;

/** Szene 1: Batterien laufen am Band durch Scanstation und KI-Kamera, Zähler läuft auf 48. */
export function Conveyor({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const v = Math.min(1, (performance.now() - t0 - 1200) / TOTAL_MS);
      setN(Math.max(0, Math.round(v * 48)));
      if (v >= 1) { done.current(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="conv">
      <div className="conv-head">
        <div>
          <span className="eyebrow">Band 1 · Wareneingang · CH-2612-07</span>
          <div className="conv-n"><span className="mono">{String(n).padStart(2, '0')}</span><span>/ 48 erfasst</span></div>
        </div>
        <div className="conv-legend">
          <span><i className="lg-ok" /> Siegel-Code gelesen</span>
          <span><i className="lg-ai" /> KI-Kamera</span>
          <span><i className="lg-warn" /> gehört nicht in diese Route</span>
        </div>
      </div>

      <div className="conv-scene">
        <div className="gate" aria-hidden="true">
          <div className="gate-top"><span className="mono">SCAN · KI</span></div>
          <div className="gate-beam" />
        </div>
        <div className="belt">
          {ITEMS.map((it, k) => (
            <div key={k} className={`cb cb-${it.k}`} style={{ animationDelay: `${k * (DUR / ITEMS.length) - 1.2}s`, animationDuration: `${DUR}s` }}>
              <span className="cb-tag" style={{ animationDelay: `${k * (DUR / ITEMS.length) - 1.2}s`, animationDuration: `${DUR}s` }}>{it.t}</span>
              <span className="cb-body"><span className="cb-seal" /><span className="cb-ribs" /></span>
            </div>
          ))}
          <div className="belt-line" />
          <div className="belt-rollers">{Array.from({ length: 24 }, (_, k) => <i key={k} />)}</div>
        </div>
      </div>

      <div className={`conv-foot ${n >= 48 ? 'is-done' : ''}`}>
        {n >= 48 ? <span>Ausgewertet. Weiter zum Leitstand.</span> : <span>Daten werden mit dem NEXLOOP-Netzwerk abgeglichen …</span>}
      </div>
    </div>
  );
}
