import { useEffect, useRef, useState } from 'react';

const HOLD_MS = 3000;

/** „Gedrückt halten zum Überspringen“: der Ring füllt sich, nach 3 Sekunden geht es direkt in die App. */
export function HoldToSkip({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0);
  const start = useRef<number | null>(null);
  const raf = useRef(0);

  const tick = () => {
    if (start.current === null) return;
    const v = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setP(v);
    if (v >= 1) { start.current = null; onDone(); return; }
    raf.current = requestAnimationFrame(tick);
  };
  const down = () => { start.current = performance.now(); raf.current = requestAnimationFrame(tick); };
  const up = () => { start.current = null; cancelAnimationFrame(raf.current); setP(0); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const C = 2 * Math.PI * 9;
  return (
    <button className={`hold ${p > 0 ? 'is-holding' : ''}`} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && start.current === null) { e.preventDefault(); down(); } }}
      onKeyUp={up} onContextMenu={(e) => e.preventDefault()} aria-label="Gedrückt halten, um die Präsentation zu überspringen">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
        <circle cx="12" cy="12" r="9" fill="none" stroke="#B5E34B" strokeWidth="2.4" strokeDasharray={C} strokeDashoffset={C * (1 - p)}
          transform="rotate(-90 12 12)" strokeLinecap="round" />
      </svg>
      <span>{p > 0 ? 'Weiter halten …' : 'Halten zum Überspringen'}</span>
    </button>
  );
}
