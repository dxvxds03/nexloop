import { useState } from 'react';
import { useStore } from '../store';
import { bById, mById } from '../data';
import { Icon, Seal } from '../ui/brand';
import { VERDICT } from './ChargeDetail';

export function BatteryDrawer({ id }: { id: string }) {
  const { s, d } = useStore();
  const [shared, setShared] = useState(false);
  const b = bById(id);
  if (!b) return null;
  const m = mById(b.manufacturerId);
  const sorted = s.sorted.includes(b.id);
  const close = () => d({ type: 'drawer', id: null });

  return (
    <div className="drawer-layer" onClick={(e) => e.target === e.currentTarget && close()}>
      <aside className="drawer" data-tour="drawer" aria-label={`Batterie ${b.id}`}>
        <div className="drawer-h">
          <div>
            <span className="eyebrow">Batterie</span>
            <h2 className="mono">{b.id}</h2>
          </div>
          <button className="icon-btn" onClick={close} aria-label="Schließen">{Icon.x()}</button>
        </div>

        <div className="drawer-top" data-tour="drawer-top">
        {b.finding && (
          <div className={`verdict v-${sorted ? 'done' : b.verdict}`}>
            <div className="verdict-h">
              <span className={`pill ${sorted ? 'pill-ok' : VERDICT[b.verdict].cls}`}>{sorted ? 'aussortiert' : VERDICT[b.verdict].label}</span>
              {b.target && <span className="mono">→ {b.target}</span>}
            </div>
            <p>{b.finding}</p>
          </div>
        )}

        <div className="maker" data-tour="drawer-seal">
          {m ? <Seal level={m.level} size={84} /> : <div className="noseal">kein<br />Siegel</div>}
          <div>
            <b>{m ? m.name : 'Hersteller unbekannt'}</b>
            <span>{b.model}</span>
            <small className="muted">
              {m ? (m.takeBack ? 'Daten vom Hersteller · Rücklauf vereinbart' : 'Daten vom Hersteller · kein Rücklauf') : 'Kein Batteriepass. Retrofit-Siegel möglich, sobald der Hersteller Daten nachliefert.'}
            </small>
          </div>
        </div>
        </div>

        <dl className="facts" data-tour="drawer-facts">
          <Row k="Anwendung" v={b.application} />
          <Row k="Chemie" v={b.chemistry} strong />
          <Row k="Kathode" v={b.cathode} mono />
          <Row k="Binder" v={b.binder} strong />
          <Row k="Aufbau" v={b.format} />
          <Row k="Gewicht" v={`${b.weightKg} kg`} mono />
          <div className="fact">
            <dt>Restladung</dt>
            <dd>{b.soc === null ? <span className="muted">unbekannt, messen</span> : (
              <span className="soc"><span className="soc-bar"><span style={{ width: `${b.soc}%` }} className={b.soc > 30 ? 'hi' : ''} /></span><span className="mono">{b.soc} %</span></span>
            )}</dd>
          </div>
          <Row k="Erkannt über" v={b.source === 'KI-Kamera' ? `KI-Kamera · ${b.confidence} % sicher` : 'Siegel-Code (Scanstation Band 1)'} />
          <Row k="Position" v={`Gitterbox ${b.box} · Platz ${b.slot}`} mono />
        </dl>

        {m && (
          <div className="drawing" data-tour="drawer-drawing">
            <div className="drawing-h"><h4>Zeichnung</h4><span className="muted">vom Hersteller · {b.model}</span></div>
            <OpenDrawing />
            <p className="drawing-note">{Icon.info({ size: 20 })} Von oben öffnen: Deckel mit 12 Schrauben T25. Die Seite mit dem HV-Anschluss bleibt zu.</p>
          </div>
        )}

        <div className="share" data-tour="drawer-share">
          <div className="drawing-h"><h4>Wissen aus dem NEXLOOP-Netzwerk</h4><span className="muted">3 Recycler haben dieses Modell zerlegt</span></div>
          <ul className="share-list">
            <li><b>Deckel vorher erwärmen</b><small className="muted">Dichtmasse löst sich ab 60 °C · Recycler in Rotterdam</small></li>
            <li><b>Zellverbinder sind verschweißt</b><small className="muted">Trennen statt schrauben · Recycler in Graz</small></li>
          </ul>
          {shared ? (
            <p className="share-done">{Icon.check({ size: 16 })} Geteilt. Dafür nutzt du das Wissen aller im NEXLOOP-Netzwerk.</p>
          ) : (
            <button className="btn btn-block share-btn" data-tour="share-btn" onClick={() => setShared(true)}>Eigenes Wissen teilen</button>
          )}
        </div>

        <div className="disasm">
          <h4>Demontage</h4>
          <ol>
            {b.steps.map(([t, x], i) => <li key={i}><span className="n mono">{i + 1}</span><span><b>{t}</b><small className="muted">{x}</small></span></li>)}
          </ol>
        </div>

        {b.verdict === 'aussortieren' && !sorted && (
          <div className="drawer-f">
            <button className="btn btn-dark btn-block" onClick={() => { d({ type: 'drawer', id: null }); d({ type: 'scanner', open: true }); }}>
              {Icon.phone({ size: 17 })} Mit Handgerät aussortieren
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

function Row({ k, v, mono, strong }: { k: string; v: string; mono?: boolean; strong?: boolean }) {
  return <div className="fact"><dt>{k}</dt><dd className={`${mono ? 'mono' : ''} ${strong ? 'strong' : ''}`}>{v}</dd></div>;
}

/** Beispielzeichnung: von welcher Seite sich das Modul öffnen lässt. */
function OpenDrawing() {
  return (
    <div className="drawing-fig" role="img" aria-label="Explosionszeichnung: Deckel mit 12 Schrauben abnehmen, Seite mit HV-Anschluss geschlossen lassen">
      <img src="/zeichnung-vc280.webp" alt="" />
      <span className="dw-label dw-open"><b>Hier öffnen</b>Deckel · 12 × T25</span>
      <span className="dw-ring" aria-hidden="true" />
      <span className="dw-label dw-hv"><b>HV-Anschluss</b>nicht öffnen</span>
    </div>
  );
}
