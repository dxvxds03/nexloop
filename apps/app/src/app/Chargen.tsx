import { useMemo } from 'react';
import { useStore } from '../store';
import { HISTORY } from '../data';
import { Icon } from '../ui/brand';
import { ChargeTable } from './Leitstand';

/** Lagerbestand, noch keiner Charge zugeordnet (fiktive Daten). */
const STOCK = [
  { key: 'nmc', label: 'NMC 811', detail: 'PVDF', color: '#0303B0', count: 22, weight: '1,4 t' },
  { key: 'lfp', label: 'LFP', detail: 'Binder wässrig', color: '#14261C', count: 51, weight: '4,1 t' },
  { key: 'lfp-pvdf', label: 'LFP', detail: 'Binder PVDF', color: '#2E7D4F', count: 34, weight: '2,5 t' },
  { key: 'na', label: 'Natrium-Ionen', detail: 'CMC', color: '#7C8A80', count: 14, weight: '0,7 t' },
  { key: 'unk', label: 'Ohne Daten', detail: 'kein Siegel', color: '#C9D3C2', count: 10, weight: '0,6 t' },
];
const TOTAL = STOCK.reduce((n, g) => n + g.count, 0);

const PLAN = [
  { id: 'CH-2612-08', group: 'nmc', route: 'Route B · NMC', when: 'heute 15:30', why: 'Gleiche Chemie, gleicher Binder: ein Rezept für alle.' },
  { id: 'CH-2612-09', group: 'lfp', route: 'Route A · LFP wässrig', when: 'morgen 07:00', why: 'Wässriger Binder löst sich bei 60 °C, ohne Lösemittel.' },
  { id: 'CH-2612-10', group: 'lfp-pvdf', route: 'Route A · LFP mit PVDF', when: 'morgen 11:30', why: 'PVDF braucht 5 °C mehr. Getrennt gefahren bleibt die Ausbeute hoch.' },
];
const HOLD = [
  { group: 'na', text: 'Sammeln, bis 20 Stück für Route C beisammen sind.' },
  { group: 'unk', text: 'Erst am Prüfplatz bestimmen, dann einplanen.' },
];
const g = (key: string) => STOCK.find((x) => x.key === key)!;

/** Gemischte Reihenfolge wie im Lager: feste Streuung, damit das Bild bei jedem Aufruf gleich ist. */
function mixed() {
  const out: string[] = [];
  STOCK.forEach((s) => { for (let i = 0; i < s.count; i++) out.push(s.color); });
  let seed = 7;
  for (let i = out.length - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; const j = Math.floor((seed / 233280) * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export function Chargen() {
  const { s, d } = useStore();
  const mix = useMemo(mixed, []);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Chargen</h1>
          <p className="muted">Was zusammenpasst, wird zusammen verarbeitet.</p>
        </div>
      </div>

      <section className="card plan" data-tour="plan">
        <div className="card-h">
          <h3>Chargenplanung</h3>
          <span className="muted">{TOTAL} Batterien im Lager · {s.plan === 'eingeplant' ? '3 Chargen eingeplant' : 'noch nicht eingeplant'}</span>
        </div>

        {s.plan === 'offen' ? (
          <div className="plan-stock">
            <div className="plan-tiles" aria-hidden="true">{mix.map((c, n) => <i key={n} style={{ background: c }} />)}</div>
            <div className="plan-legend">
              {STOCK.map((x) => <span key={x.key}><i style={{ background: x.color }} />{x.label} · {x.detail} <b className="mono">{x.count}</b></span>)}
            </div>
            <div className="plan-act">
              <p>Zusammensetzung, Binder und Bauform kommen vom Hersteller. Daraus schlägt NEXLOOP vor, welche Batterien zusammen in eine Charge gehören.</p>
              <button className="btn btn-primary" onClick={() => d({ type: 'plan', plan: 'vorschlag' })} data-tour="plan-btn">Chargen vorschlagen {Icon.arrow({ size: 16 })}</button>
            </div>
          </div>
        ) : (
          <div className="plan-result" data-tour="plan-result">
            <div className="plan-grid">
              {PLAN.map((p, n) => {
                const x = g(p.group);
                return (
                  <article key={p.id} className="plan-card" style={{ animationDelay: `${n * 140}ms` }}>
                    <div className="plan-card-h"><b className="mono">{p.id}</b><span className={`pill ${s.plan === 'eingeplant' ? 'pill-ok' : 'pill-line'}`}>{s.plan === 'eingeplant' ? p.when : 'Vorschlag'}</span></div>
                    <h4>{p.route}</h4>
                    <div className="plan-tiles" aria-hidden="true">{Array.from({ length: x.count }, (_, k) => <i key={k} style={{ background: x.color, animationDelay: `${n * 140 + 200 + k * 14}ms` }} />)}</div>
                    <p className="plan-num"><b className="mono">{x.count}</b> Batterien · {x.weight}</p>
                    <p className="plan-why">{p.why}</p>
                  </article>
                );
              })}
            </div>
            <div className="plan-hold">
              {HOLD.map((h) => {
                const x = g(h.group);
                return <span key={h.group}><i style={{ background: x.color }} /><b>{x.label}</b> <span className="mono">{x.count}</span> · {h.text}</span>;
              })}
            </div>
            <div className="plan-act">
              <p>{s.plan === 'eingeplant' ? 'Die Chargen stehen im Plan. Am Band prüft der Scan jede Batterie noch einmal.' : 'Du kannst jede Batterie verschieben. Am Band prüft der Scan jede Batterie noch einmal.'}</p>
              {s.plan === 'eingeplant'
                ? <button className="link" onClick={() => d({ type: 'plan', plan: 'offen' })}>Neu planen</button>
                : <button className="btn btn-primary" onClick={() => { d({ type: 'plan', plan: 'eingeplant' }); d({ type: 'toast', text: '3 Chargen eingeplant' }); }} data-tour="plan-accept">Plan übernehmen {Icon.check({ size: 16 })}</button>}
            </div>
          </div>
        )}
      </section>

      <section className="card"><div className="card-h"><h3>Alle Chargen</h3></div><ChargeTable rows={HISTORY} /></section>
    </div>
  );
}
