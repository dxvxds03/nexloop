import { useStore } from '../store';
import { CHARGE, HISTORY, MODULES, THROUGHPUT, toSort } from '../data';
import { Icon } from '../ui/brand';
import { Bars, StatusDot } from './bits';

export function Leitstand() {
  const { s, d } = useStore();
  const open = s.phase !== 'abgeschlossen';
  const sortedN = s.sorted.length;

  const nextStep =
    s.phase === 'abgeschlossen' ? 'Abgeschlossen, Rücklauf gemeldet'
      : s.phase === 'verarbeitung' ? 'Läuft in Linie 1'
        : sortedN < toSort.length ? `${toSort.length - sortedN} Batterien aussortieren, dann Rezept freigeben`
          : 'Rezept an die Anlage senden';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Leitstand</h1>
          <p className="muted">Schicht B · Linie 1 Hydrometallurgie</p>
        </div>
      </div>

      <section className={`todo card ${open ? 'is-open' : ''}`} data-tour="todo">
        <div className="todo-l">
          <span className={`pill ${open ? 'pill-lime' : 'pill-ok'}`}>{open ? 'Entscheidung offen' : 'Erledigt'}</span>
          <h2><span className="mono">{CHARGE.id}</span> ist durchgelaufen</h2>
          <p>{CHARGE.count} Batterien · {fmtKg(CHARGE.weightKg)} · {CHARGE.route} · Scan {CHARGE.scanned}</p>
          <p className="todo-next">{Icon.arrow({ size: 16 })} {nextStep}</p>
        </div>
        <button className="btn btn-primary" onClick={() => d({ type: 'go', view: 'charge' })} data-tour="open-charge">
          Charge öffnen {Icon.arrow({ size: 16 })}
        </button>
      </section>

      <div className="kpis">
        <Kpi label="Batterien heute" value="101" sub="3 Chargen" />
        <Kpi label="Mit Herstellerdaten" value="94 %" sub="über Siegel-Code" />
        <Kpi label="Aussortiert" value="6 %" sub="vor der Anlage" />
        <Kpi label="Black Mass, Woche" value="6,1 t" sub="Li-Gehalt Ø 3,8 %" />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-h"><h3>Eingang, letzte 7 Tage</h3><span className="muted mono">Tonnen</span></div>
          <Bars data={THROUGHPUT.map((t) => ({ label: t.d, value: t.t }))} highlightLast />
        </section>
        <section className="card">
          <div className="card-h"><h3>Anlage</h3><button className="link" onClick={() => d({ type: 'go', view: 'anlage' })}>Alle Module</button></div>
          <ul className="mod-list">
            {MODULES.slice(0, 5).map((m) => (
              <li key={m.id}><StatusDot state={m.state} /><span>{m.name}</span><span className="muted">{m.vendor}</span></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <div className="card-h"><h3>Chargen</h3><button className="link" onClick={() => d({ type: 'go', view: 'chargen' })}>Alle</button></div>
        <ChargeTable rows={HISTORY.slice(0, 4)} />
      </section>
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="kpi card">
      <span className="kpi-l">{label}</span>
      <span className="kpi-v">{value}</span>
      <span className="kpi-s muted">{sub}</span>
    </div>
  );
}

export function ChargeTable({ rows }: { rows: typeof HISTORY }) {
  const { s, d } = useStore();
  return (
    <table className="tbl">
      <thead><tr><th>Charge</th><th>Route</th><th className="num">Batterien</th><th>Status</th><th>Zeit</th><th /></tr></thead>
      <tbody>
        {rows.map((r) => {
          const live = r.status === 'live';
          const st = live ? (s.phase === 'abgeschlossen' ? 'abgeschlossen' : s.phase === 'verarbeitung' ? 'in Verarbeitung' : 'Entscheidung offen') : r.status;
          return (
            <tr key={r.id} className={live ? 'is-click' : ''} onClick={() => live && d({ type: 'go', view: 'charge' })}>
              <td className="mono"><b>{r.id}</b></td>
              <td>{r.route}</td>
              <td className="num mono">{r.count}</td>
              <td><span className={`pill ${st === 'Entscheidung offen' ? 'pill-lime' : st === 'abgeschlossen' ? 'pill-quiet' : 'pill-line'}`}>{st}</span></td>
              <td className="muted">{r.when}</td>
              <td className="num">{live && Icon.arrow({ size: 16 })}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export const fmtKg = (kg: number) => (kg >= 1000 ? `${(kg / 1000).toFixed(2).replace('.', ',')} t` : `${kg} kg`);
