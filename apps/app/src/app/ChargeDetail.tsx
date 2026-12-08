import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { BLACKMASS, CHARGE, RECIPE, chargeBatteries, groups, mById, toSort, type Battery, type Verdict } from '../data';
import { Icon, Seal } from '../ui/brand';
import { StackBar } from './bits';
import { fmtKg } from './Leitstand';

export const VERDICT: Record<Verdict, { label: string; cls: string }> = {
  ok: { label: 'passt', cls: 'pill-quiet' },
  hinweis: { label: 'Hinweis', cls: 'pill-line' },
  entladen: { label: 'entladen', cls: 'pill-line' },
  aussortieren: { label: 'aussortieren', cls: 'pill-warn' },
};

export function ChargeDetail() {
  const { s } = useStore();
  const sortedAll = s.sorted.length >= toSort.length;
  const steps = [
    { label: 'Erfasst', done: true, meta: CHARGE.scanned },
    { label: 'Ausgewertet', done: true, meta: '13:52' },
    { label: 'Aussortiert', done: sortedAll, meta: `${s.sorted.length}/${toSort.length}` },
    { label: 'An Anlage', done: s.recipeState === 'gesendet', meta: s.recipeState === 'gesendet' ? '13:58' : 'offen' },
    { label: 'Abgeschlossen', done: s.phase === 'abgeschlossen', meta: s.phase === 'abgeschlossen' ? '17:20' : '–' },
  ];
  const current = steps.findIndex((x) => !x.done);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="mono-h">{CHARGE.id}</h1>
          <p className="muted">
            {CHARGE.route} · {CHARGE.count} Batterien · {fmtKg(CHARGE.weightKg)} · Eingang {CHARGE.arrived} · {CHARGE.supplier}
          </p>
        </div>
      </div>

      <ol className="stepper" data-tour="stepper">
        {steps.map((x, i) => (
          <li key={x.label} className={x.done ? 'is-done' : i === current ? 'is-current' : ''}>
            <span className="step-dot">{x.done ? Icon.check({ size: 13 }) : i + 1}</span>
            <span className="step-l">{x.label}</span>
            <span className="step-m mono">{x.meta}</span>
          </li>
        ))}
      </ol>

      <div className="charge-grid">
        <div className="col">
          {s.phase === 'abgeschlossen' ? <Result /> : <Composition />}
          <Findings />
        </div>
        <div className="col">
          <SortCard />
          <RecipeCard />
        </div>
      </div>
    </div>
  );
}

function Composition() {
  const gs = groups();
  const viaCode = chargeBatteries.filter((b) => b.source === 'Siegel-Code').length;
  return (
    <section className="card" data-tour="composition">
      <div className="card-h">
        <h3>Zusammensetzung</h3>
        <span className="muted">{viaCode} über Siegel-Code · {CHARGE.count - viaCode} über KI-Kamera</span>
      </div>
      <StackBar parts={gs.map((g) => ({ key: g.key, value: g.count, color: g.color, label: `${g.label} ${g.detail}` }))} height={18} />
      <table className="tbl tbl-tight">
        <thead><tr><th>Chemie</th><th>Binder</th><th className="num">Anzahl</th><th className="num">Gewicht</th><th>Bewertung</th></tr></thead>
        <tbody>
          {gs.map((g) => (
            <tr key={g.key}>
              <td><span className="swatch" style={{ background: g.color }} />{g.label}</td>
              <td className="muted">{g.detail}</td>
              <td className="num mono">{g.count}</td>
              <td className="num mono">{fmtKg(g.kg)}</td>
              <td><span className={`pill ${VERDICT[g.verdict].cls}`}>{g.verdict === 'ok' ? 'passt zu Route A' : VERDICT[g.verdict].label}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const FINDING_TITLE = (b: Battery) =>
  b.chemistry.startsWith('NMC') ? 'Falsche Chemie: NMC 811'
    : b.chemistry === 'Natrium-Ionen' ? 'Natrium-Ionen statt LFP'
      : b.manufacturerId === null ? 'Ohne Code, KI-Kamera unsicher'
        : b.verdict === 'entladen' ? `Restladung ${b.soc} %`
          : b.verdict === 'hinweis' ? 'PVDF-Binder'
            : 'Zelle gebläht';

function Findings() {
  const { s, d, emit } = useStore();
  const items = chargeBatteries.filter((b) => b.verdict !== 'ok').sort((a, b) => rank(a.verdict) - rank(b.verdict));
  return (
    <section className="card" data-tour="findings">
      <div className="card-h">
        <h3>Auffälligkeiten <span className="count">{items.length}</span></h3>
        <span className="muted">{CHARGE.count - items.length} Batterien ohne Befund</span>
      </div>
      <ul className="findings">
        {items.map((b) => {
          const done = s.sorted.includes(b.id);
          const swollen = b.id === 'NXL-LFP-2027-04812';
          return (
            <li key={b.id}>
              <button className={`finding ${done ? 'is-done' : ''}`} onClick={() => { d({ type: 'drawer', id: b.id }); emit({ type: 'battery', id: b.id }); }}
                data-tour={swollen ? 'finding-swollen' : undefined}>
                <span className={`f-ic f-${b.verdict}`}>{b.verdict === 'aussortieren' ? Icon.warn({ size: 16 }) : b.verdict === 'entladen' ? Icon.bolt({ size: 16 }) : Icon.info({ size: 16 })}</span>
                <span className="f-main">
                  <b>{FINDING_TITLE(b)}</b>
                  <span className="mono muted">{b.id}</span>
                </span>
                <span className="f-pos mono">{b.box} · {b.slot}</span>
                <span className={`pill ${done ? 'pill-ok' : VERDICT[b.verdict].cls}`}>{done ? 'aussortiert' : VERDICT[b.verdict].label}</span>
                <span className="f-go">{Icon.arrow({ size: 15 })}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
const rank = (v: Verdict) => ({ aussortieren: 0, entladen: 1, hinweis: 2, ok: 3 })[v];

function SortCard() {
  const { s, d } = useStore();
  const n = s.sorted.length, all = toSort.length;
  const done = n >= all;
  return (
    <section className={`card ${done ? '' : 'card-accent'}`} data-tour="sort">
      <div className="card-h"><h3>Aussortieren</h3><span className="mono">{n}/{all}</span></div>
      <div className="progress"><span style={{ width: `${(n / all) * 100}%` }} /></div>
      <ul className="sortlist">
        {toSort.map((b) => (
          <li key={b.id} className={s.sorted.includes(b.id) ? 'is-done' : ''}>
            <span className="mono">{b.box} · {b.slot}</span>
            <span className="muted">→ {b.target}</span>
            {s.sorted.includes(b.id) && Icon.check({ size: 15 })}
          </li>
        ))}
      </ul>
      {done ? (
        <p className="okline">{Icon.check({ size: 16 })} Alle {all} aussortiert. Charge ist bereit für die Anlage.</p>
      ) : (
        <button className="btn btn-dark btn-block" onClick={() => d({ type: 'scanner', open: true })} data-tour="sort-btn">
          {Icon.phone({ size: 17 })} {s.sortSent ? 'Handgerät öffnen' : 'Auftrag an Handgerät senden'}
        </button>
      )}
    </section>
  );
}

function RecipeCard() {
  const { s, d, emit } = useStore();
  const ready = s.sorted.length >= toSort.length;
  const sending = s.recipeState === 'sende';
  const sent = s.recipeState === 'gesendet';

  const send = () => {
    d({ type: 'recipe', state: 'sende' });
  };

  return (
    <section className="card recipe" data-tour="recipe">
      <div className="card-h"><h3>Prozessrezept</h3><span className="muted">{RECIPE.line}</span></div>
      <table className="params">
        <tbody>
          {RECIPE.params.map((p) => (
            <tr key={p.name}>
              <th>{p.name}</th>
              <td><span className="mono">{p.value}</span><small>{p.why}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="basis">{Icon.info({ size: 14 })} Vorschlag {RECIPE.basis}. Werte lassen sich vor dem Senden anpassen.</p>

      {sending ? (
        <Transfer onDone={() => {
          d({ type: 'recipe', state: 'gesendet' });
          d({ type: 'phase', phase: 'verarbeitung' });
          d({ type: 'toast', text: 'Rezept an Linie 1 übertragen' });
          emit({ type: 'recipeSent' });
        }} />
      ) : sent ? (
        <Processing />
      ) : (
        <>
          <button className="btn btn-primary btn-block" disabled={!ready} onClick={send} data-tour="send-btn">
            {Icon.lock({ size: 16 })} An Anlage senden
          </button>
          {!ready && <p className="hint">Erst alle {toSort.length} auffälligen Batterien aussortieren.</p>}
        </>
      )}
    </section>
  );
}

const TARGETS = ['Entladestation E1', 'Schredder S1', 'Separator SEP-1 (GEA)'];
function Transfer({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [hex, setHex] = useState('');
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const h = setInterval(() => setHex(Array.from({ length: 28 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('')), 70);
    const t = [900, 1700, 2500].map((ms, k) => setTimeout(() => setI(k + 1), ms));
    const end = setTimeout(() => done.current(), 3200);
    return () => { clearInterval(h); t.forEach(clearTimeout); clearTimeout(end); };
  }, []);
  return (
    <div className="transfer" aria-live="polite">
      <div className="transfer-h">{Icon.lock({ size: 15 })} Verschlüsselt übertragen</div>
      <div className="hexline mono">{hex}</div>
      <ul>
        {TARGETS.map((t, k) => (
          <li key={t} className={k < i ? 'is-done' : k === i ? 'is-busy' : ''}>
            <span className="tdot">{k < i ? Icon.check({ size: 12 }) : null}</span>{t}
          </li>
        ))}
      </ul>
      <p className="hint">Die Anlage erhält nur die Parameter. Herstellerrohdaten verlassen NEXLOOP nicht.</p>
    </div>
  );
}

function Processing() {
  const { s, d, emit } = useStore();
  if (s.phase === 'abgeschlossen') {
    return <p className="okline">{Icon.check({ size: 16 })} Verarbeitet 17:20 · Rücklauf an Hersteller gemeldet</p>;
  }
  return (
    <div className="processing">
      <p className="okline blue">{Icon.lock({ size: 15 })} Freigegeben 13:58 von S. Krämer · an 3 Module übertragen</p>
      <div className="proc-bar"><span /></div>
      <div className="proc-row"><span className="muted">Linie 1 verarbeitet die Charge · fertig ca. 17:20</span>
        <button className="link" onClick={() => { d({ type: 'phase', phase: 'abgeschlossen' }); emit({ type: 'closed' }); }} data-tour="fastforward">
          Vorspulen (Demo)
        </button>
      </div>
    </div>
  );
}

function Result() {
  const total = BLACKMASS.parts.reduce((a, p) => a + p.kg, 0);
  return (
    <section className="card result" data-tour="result">
      <div className="card-h"><h3>Ergebnis der Charge</h3><span className="pill pill-ok">abgeschlossen</span></div>
      <div className="result-top">
        <div><span className="kpi-l">Black Mass</span><span className="kpi-v">{fmtKg(BLACKMASS.totalKg)}</span><span className="muted">Li 3,9 % · Fe 29 % · P 16 %</span></div>
        <div><span className="kpi-l">Anteil Black Mass</span><span className="kpi-v">{Math.round((BLACKMASS.totalKg / total) * 100)} %</span><span className="muted">der verarbeiteten Masse</span></div>
        <div><span className="kpi-l">Fehlwürfe</span><span className="kpi-v">0</span><span className="muted">5 vorher aussortiert</span></div>
      </div>
      <StackBar parts={BLACKMASS.parts.map((p) => ({ key: p.label, value: p.kg, color: p.color, label: p.label }))} height={14} />
      <ul className="legend">
        {BLACKMASS.parts.map((p) => <li key={p.label}><span className="swatch" style={{ background: p.color }} />{p.label} <span className="mono muted">{fmtKg(p.kg)}</span></li>)}
      </ul>
      {BLACKMASS.returns.map((r) => {
        const m = mById('voltra')!;
        return (
          <div className="return" key={r.to}>
            <Seal level={m.level} size={56} />
            <div>
              <b>Rücklauf an {r.to}</b>
              <span>{r.what} · <span className="mono">{r.amount}</span></span>
              <small className="muted">Automatisch gemeldet, Rücknahme über Siegel Level 3 vereinbart.</small>
            </div>
            <span className="return-ic">{Icon.loopback({ size: 22 })}</span>
          </div>
        );
      })}
    </section>
  );
}
