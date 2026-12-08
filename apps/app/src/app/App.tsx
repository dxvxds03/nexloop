import { useEffect, useState } from 'react';
import { useStore, type View } from '../store';
import { Icon, Wordmark } from '../ui/brand';
import { Leitstand } from './Leitstand';
import { Chargen } from './Chargen';
import { ChargeDetail } from './ChargeDetail';
import { Batterien } from './Batterien';
import { Anlage } from './Anlage';
import { BatteryDrawer } from './BatteryDrawer';
import { Handgeraet } from './Handgeraet';
import { CHARGE, bById } from '../data';

const NAV: { view: View; label: string; icon: keyof typeof Icon }[] = [
  { view: 'leitstand', label: 'Leitstand', icon: 'home' },
  { view: 'chargen', label: 'Chargen', icon: 'charge' },
  { view: 'batterien', label: 'Batterien', icon: 'battery' },
  { view: 'anlage', label: 'Anlage', icon: 'plant' },
];

const TITLES: Record<View, string> = {
  leitstand: 'Leitstand', chargen: 'Chargen', charge: CHARGE.id, batterien: 'Batterien', anlage: 'Anlage',
};

export function AppShell({ embedded = false }: { embedded?: boolean }) {
  const { s, d, emit } = useStore();
  const [q, setQ] = useState('');
  const active = s.view === 'charge' ? 'chargen' : s.view;

  useEffect(() => emit({ type: 'view', view: s.view }), [s.view]);

  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => d({ type: 'toast', text: null }), 3200);
    return () => clearTimeout(t);
  }, [s.toastKey]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim().toUpperCase();
    if (!v) return;
    const hit = bById(v) ?? (v.length >= 4 ? null : null);
    if (hit) { d({ type: 'drawer', id: hit.id }); setQ(''); }
    else { d({ type: 'go', view: 'batterien' }); }
  };

  return (
    <div className={`app ${embedded ? 'is-embedded' : ''}`}>
      <aside className="side">
        <div className="side-brand"><Wordmark /></div>
        <div className="tenant">
          <span className="tenant-name">Musterrecycling GmbH</span>
          <span className="tenant-site">Werk 2 · Hagen</span>
        </div>
        <nav className="nav" aria-label="Hauptnavigation">
          {NAV.map((n) => (
            <button key={n.view} className={`nav-item ${active === n.view ? 'is-active' : ''}`} onClick={() => d({ type: 'go', view: n.view })}
              data-tour={`nav-${n.view}`}>
              {Icon[n.icon]({ size: 18 })}
              <span>{n.label}</span>
              {n.view === 'chargen' && s.phase !== 'abgeschlossen' && <span className="nav-badge">1</span>}
            </button>
          ))}
        </nav>
        <button className="side-device" onClick={() => d({ type: 'scanner', open: true })} data-tour="open-device">
          {Icon.phone({ size: 18 })}
          <span>Handgerät</span>
          <span className="side-device-st"><i /> 2 online</span>
        </button>
        <div className="side-foot">
          <div className="user"><span className="avatar">SK</span><span><b>S. Krämer</b><small>Schichtleitung · Schicht B</small></span></div>
          <div className="proto">Prototyp · alle Daten fiktiv</div>
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <div className="crumb">
            {s.view === 'charge' ? (
              <><button className="crumb-link" onClick={() => d({ type: 'go', view: 'chargen' })}>Chargen</button><span>/</span><b className="mono">{CHARGE.id}</b></>
            ) : <b>{TITLES[s.view]}</b>}
          </div>
          <form className="search" onSubmit={search} role="search">
            {Icon.search({ size: 16 })}
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Batterie-ID oder Charge suchen" aria-label="Suchen" />
            <kbd>↵</kbd>
          </form>
          <div className="top-status">
            <span className="live"><i /> Anlage verbunden</span>
            <span className="mono muted">Di 08.12. · 13:56</span>
          </div>
        </header>

        <main className="content" key={s.view}>
          {s.view === 'leitstand' && <Leitstand />}
          {s.view === 'chargen' && <Chargen />}
          {s.view === 'charge' && <ChargeDetail />}
          {s.view === 'batterien' && <Batterien />}
          {s.view === 'anlage' && <Anlage />}
        </main>
      </div>

      {s.drawer && <BatteryDrawer id={s.drawer} />}
      {s.scanner && (
        <div className="device-layer" onClick={(e) => e.target === e.currentTarget && d({ type: 'scanner', open: false })}>
          <div className="device-wrap">
            <div className="device-cap">
              <span className="eyebrow">Handgerät · Zebra TC58</span>
              <button className="icon-btn light" onClick={() => d({ type: 'scanner', open: false })} aria-label="Handgerät schließen">{Icon.x()}</button>
            </div>
            <div className="device" data-tour="device"><Handgeraet /></div>
          </div>
        </div>
      )}
      {s.toast && <div className="toast" key={s.toastKey}>{Icon.check({ size: 16 })} {s.toast}</div>}
    </div>
  );
}
