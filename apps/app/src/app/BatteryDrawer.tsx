import { useStore } from '../store';
import { bById, mById } from '../data';
import { Icon, Seal } from '../ui/brand';
import { VERDICT } from './ChargeDetail';

export function BatteryDrawer({ id }: { id: string }) {
  const { s, d } = useStore();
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
            <p className="drawing-note">{Icon.info({ size: 14 })} Von oben öffnen: Deckel mit 12 Schrauben T25. Die Seite mit dem HV-Anschluss bleibt zu.</p>
          </div>
        )}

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
  const screws = [[78, 107], [112, 94], [146, 81], [186, 84], [232, 91], [278, 98], [322, 105], [300, 117], [270, 129], [246, 135], [190, 126], [120, 115]];
  return (
    <svg className="drawing-svg" viewBox="0 0 400 250" role="img" aria-label="Zeichnung: Modul von oben öffnen, Seite mit HV-Anschluss geschlossen lassen">
      <g fill="none" stroke="#14261C" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="60,110 250,140 250,215 60,185" fill="#fff" />
        <polygon points="250,140 340,105 340,180 250,215" fill="#F5F7F2" />
        <polygon points="60,110 150,75 340,105 250,140" fill="#B5E34B" />
        <path d="M95,121 V190 M130,126 V196 M165,132 V201 M200,137 V207" strokeWidth="1.2" opacity=".45" />
        <rect x="284" y="134" width="34" height="26" rx="4" transform="skewY(-21) translate(0,116)" fill="#FBEAE8" stroke="#B3261E" />
      </g>
      {screws.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" fill="#14261C" />)}
      <g stroke="#14261C" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M200,58 V20 M190,30 L200,18 L210,30" />
      </g>
      <g fontFamily="'IBM Plex Mono', monospace" fontSize="11" fill="#14261C">
        <text x="218" y="26" fontWeight="600">HIER ÖFFNEN</text>
        <text x="218" y="40" opacity=".65">Deckel · 12 × T25</text>
        <text x="300" y="212" fill="#B3261E" fontWeight="600">HV-ANSCHLUSS</text>
        <text x="300" y="226" fill="#B3261E">nicht öffnen</text>
        <text x="130" y="238" opacity=".65">620 mm</text>
      </g>
      <path d="M318,160 L318,198" stroke="#B3261E" strokeWidth="1.4" strokeDasharray="3 3" fill="none" />
      <path d="M60,198 L250,228 M60,192 V204 M250,222 V234" stroke="#14261C" strokeWidth="1.2" opacity=".55" fill="none" />
    </svg>
  );
}
