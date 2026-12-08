import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { chargeBatteries, mById } from '../data';
import { VERDICT } from './ChargeDetail';

export function Batterien() {
  const { s, d, emit } = useStore();
  const [q, setQ] = useState('');
  const [only, setOnly] = useState(false);
  const rows = useMemo(() => chargeBatteries.filter((b) => {
    if (only && b.verdict === 'ok') return false;
    if (!q) return true;
    const m = mById(b.manufacturerId);
    return [b.id, b.chemistry, b.binder, b.model, m?.name ?? '', b.box].join(' ').toLowerCase().includes(q.toLowerCase());
  }), [q, only]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Batterien</h1>
          <p className="muted">Alle Batterien der laufenden Charge mit den Daten aus dem NEXLOOP-Netzwerk.</p>
        </div>
      </div>
      <section className="card">
        <div className="filters">
          <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtern nach ID, Hersteller, Chemie, Gitterbox" />
          <div className="seg" role="group">
            <button className={!only ? 'is-on' : ''} onClick={() => setOnly(false)}>Alle <span className="mono">{chargeBatteries.length}</span></button>
            <button className={only ? 'is-on' : ''} onClick={() => setOnly(true)}>Auffällig <span className="mono">{chargeBatteries.filter((b) => b.verdict !== 'ok').length}</span></button>
          </div>
        </div>
        <div className="tbl-scroll">
          <table className="tbl">
            <thead><tr><th>ID</th><th>Hersteller</th><th>Chemie</th><th>Binder</th><th className="num">Gewicht</th><th className="num">Restladung</th><th>Position</th><th>Bewertung</th></tr></thead>
            <tbody>
              {rows.map((b) => {
                const m = mById(b.manufacturerId);
                const done = s.sorted.includes(b.id);
                return (
                  <tr key={b.id} className="is-click" onClick={() => { d({ type: 'drawer', id: b.id }); emit({ type: 'battery', id: b.id }); }}>
                    <td className="mono"><b>{b.id}</b></td>
                    <td>{m?.name ?? <span className="muted">unbekannt</span>}</td>
                    <td>{b.chemistry}</td>
                    <td className="muted">{b.binder}</td>
                    <td className="num mono">{b.weightKg} kg</td>
                    <td className="num mono">{b.soc === null ? '–' : `${b.soc} %`}</td>
                    <td className="mono">{b.box} · {b.slot}</td>
                    <td><span className={`pill ${done ? 'pill-ok' : VERDICT[b.verdict].cls}`}>{done ? 'aussortiert' : VERDICT[b.verdict].label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
