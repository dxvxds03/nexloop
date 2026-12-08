import { useStore } from '../store';
import { CHARGE, MODULES } from '../data';
import { Icon } from '../ui/brand';
import { StatusDot } from './bits';

export function Anlage() {
  const { s } = useStore();
  const sent = s.recipeState === 'gesendet';
  const flow = MODULES.filter((m) => m.id !== 'hand');
  const log = [
    ...(sent ? [{ t: '13:58', c: CHARGE.id, to: 'E1 · S1 · SEP-1', h: '9f3a…c21e', who: 'S. Krämer' }] : []),
    { t: '09:14', c: 'CH-2612-06', to: 'E1 · S1 · SEP-1', h: '41be…07d9', who: 'S. Krämer' },
    { t: 'gestern 16:44', c: 'CH-2612-05', to: 'E1 · S1 · SEP-1', h: 'c7d0…9a13', who: 'M. Öztürk' },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Anlage</h1>
          <p className="muted">Linie 1 · angebundene Module, herstellerunabhängig</p>
        </div>
      </div>

      <section className="card" data-tour="flow">
        <div className="card-h"><h3>Prozesskette</h3><span className="muted">{sent && s.phase === 'verarbeitung' ? `verarbeitet ${CHARGE.id}` : 'bereit'}</span></div>
        <div className="flow">
          {flow.map((m, i) => (
            <div className="flow-step" key={m.id}>
              <div className={`flow-node ${sent && s.phase === 'verarbeitung' && m.receives ? 'is-running' : ''}`}>
                <div className="flow-top"><StatusDot state={sent && s.phase === 'verarbeitung' && m.receives ? 'betrieb' : m.state} /><span className="eyebrow">{m.kind}</span></div>
                <b>{m.name}</b>
                <span className="muted">{m.vendor}</span>
                <small>{m.info}</small>
                {m.receives && <span className="rx">{Icon.lock({ size: 13 })} empfängt Rezept</span>}
              </div>
              {i < flow.length - 1 && <span className="flow-arrow">{Icon.arrow({ size: 18 })}</span>}
            </div>
          ))}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-h"><h3>Übertragungen</h3><span className="muted">Ende-zu-Ende verschlüsselt</span></div>
          <table className="tbl tbl-tight">
            <thead><tr><th>Zeit</th><th>Charge</th><th>An</th><th>Prüfsumme</th><th>Freigabe</th></tr></thead>
            <tbody>
              {log.map((l) => (
                <tr key={l.t}><td className="muted">{l.t}</td><td className="mono"><b>{l.c}</b></td><td>{l.to}</td><td className="mono muted">{l.h}</td><td>{l.who}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card explain">
          <div className="card-h"><h3>So fließen die Daten</h3></div>
          <ol className="dataflow">
            <li><b>Hersteller</b><span>meldet Zusammensetzung, Binder und Aufbau je Modellreihe an NEXLOOP.</span></li>
            <li><b>NEXLOOP</b><span>berechnet für jede Charge das Prozessrezept. Rohdaten bleiben verschlossen.</span></li>
            <li><b>Ihre Anlage</b><span>bekommt nur die Parameter, verschlüsselt und nach Freigabe durch die Schichtleitung.</span></li>
          </ol>
        </section>
      </div>
    </div>
  );
}
