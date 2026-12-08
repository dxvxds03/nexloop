import { HISTORY } from '../data';
import { ChargeTable } from './Leitstand';

export function Chargen() {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Chargen</h1>
          <p className="muted">Jede Anlieferung wird am Band erfasst und als Charge ausgewertet.</p>
        </div>
      </div>
      <section className="card"><ChargeTable rows={HISTORY} /></section>
    </div>
  );
}
