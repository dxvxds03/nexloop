import type { ModuleState } from '../data';

export function StatusDot({ state }: { state: ModuleState }) {
  const label = state === 'betrieb' ? 'in Betrieb' : state === 'bereit' ? 'bereit' : 'Wartung';
  return <span className={`dot dot-${state}`} title={label} aria-label={label} />;
}

/** Schlichtes Säulendiagramm, Werte als Mono-Zahlen über den Säulen. */
export function Bars({ data, highlightLast = false, height = 150 }: { data: { label: string; value: number }[]; highlightLast?: boolean; height?: number }) {
  const max = Math.max(...data.map((x) => x.value)) || 1;
  return (
    <div className="bars" style={{ height }}>
      {data.map((x, i) => {
        const last = highlightLast && i === data.length - 1;
        return (
          <div className="bar-col" key={x.label}>
            <span className="bar-v mono">{x.value ? x.value.toFixed(1).replace('.', ',') : '–'}</span>
            <div className="bar-track"><div className={`bar ${last ? 'is-last' : ''}`} style={{ height: `${(x.value / max) * 100}%` }} /></div>
            <span className="bar-l">{x.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Gestapelter 100-%-Balken. */
export function StackBar({ parts, height = 14 }: { parts: { key: string; value: number; color: string; label: string }[]; height?: number }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div className="stack" style={{ height }} role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(', ')}>
      {parts.filter((p) => p.value > 0).map((p) => (
        <span key={p.key} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} title={`${p.label}: ${p.value}`} />
      ))}
    </div>
  );
}
