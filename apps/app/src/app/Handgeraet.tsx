import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { CHARGE, bById, chargeBatteries, toSort, type Battery } from '../data';
import { Icon } from '../ui/brand';

/** Ansicht auf dem Handgerät (Zebra/Firmenhandy): Aussortier-Auftrag abarbeiten. */
export function Handgeraet({ camera = false }: { camera?: boolean }) {
  const { s, d, emit } = useStore();
  const open = toSort.filter((b) => !s.sorted.includes(b.id));
  const next = open[0];
  const box = next?.box ?? 'GB-14';
  const [result, setResult] = useState<{ b: Battery | null; code: string; hit: boolean } | null>(null);
  const [cam, setCam] = useState(false);
  const [scanning, setScanning] = useState<Battery | null>(null);
  const tries = useRef(0);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const scan = (code: string) => {
    const b = bById(code) ?? chargeBatteries.find((x) => code.includes(x.id)) ?? null;
    const hit = !!b && b.verdict === 'aussortieren' && !s.sorted.includes(b.id);
    setResult({ b, code, hit });
    emit({ type: 'scan', id: b?.id ?? code, hit });
    if (navigator.vibrate) navigator.vibrate(hit ? 60 : [40, 60, 40]);
  };

  /** Scannen: Sucher öffnet sich, liest den Code am Siegel, dann kommt das Ergebnis. */
  const aim = (b: Battery) => {
    setScanning(b);
    timer.current = window.setTimeout(() => { setScanning(null); scan(b.id); }, 1500);
  };
  /** Ohne echte Kamera: Der erste Griff geht daneben (Nachbar in der Gitterbox), danach liegt die richtige Batterie vor dem Scanner. */
  const demoScan = () => {
    if (!next) return;
    const neighbour = chargeBatteries.find((b) => b.box === next.box && b.verdict !== 'aussortieren' && Math.abs(b.slot - next.slot) === 1);
    aim(tries.current++ === 0 && neighbour ? neighbour : next);
  };

  const confirm = () => {
    if (result?.hit && result.b) {
      d({ type: 'sorted', id: result.b.id });
      if (open.length === 1) emit({ type: 'sortDone' });
    }
    setResult(null);
  };

  const inBox = chargeBatteries.filter((b) => b.box === box).sort((a, b) => a.slot - b.slot);

  return (
    <div className="hg">
      <div className="hg-status mono"><span>13:57</span><span>NEXLOOP</span><span>▮▮▮ 84 %</span></div>
      <div className="hg-head">
        <span className="eyebrow">Auftrag · {CHARGE.id}</span>
        <h2>Aussortieren</h2>
        <div className="hg-prog"><span style={{ width: `${(s.sorted.length / toSort.length) * 100}%` }} /></div>
        <span className="mono hg-count">{s.sorted.length} von {toSort.length} erledigt</span>
      </div>

      {open.length === 0 ? (
        <div className="hg-done">
          <span className="hg-big-ic ok">{Icon.check({ size: 40 })}</span>
          <h3>Auftrag erledigt</h3>
          <p>Alle {toSort.length} Batterien sind aussortiert. Die Schichtleitung kann das Rezept freigeben.</p>
        </div>
      ) : (
        <>
          <ul className="hg-tasks">
            {toSort.map((b) => {
              const done = s.sorted.includes(b.id);
              return (
                <li key={b.id} className={done ? 'is-done' : b.id === next?.id ? 'is-next' : ''}>
                  <span className="hg-pos mono">{b.box}<b>·{b.slot}</b></span>
                  <span className="hg-tx">{b.chemistry === 'LFP' ? 'Geblähte Zelle' : b.manufacturerId === null ? 'Ohne Code' : b.chemistry}<small>→ {b.target}</small></span>
                  {done ? Icon.check({ size: 16 }) : null}
                </li>
              );
            })}
          </ul>

          {cam ? <CameraScan onCode={(c) => { setCam(false); scan(c); }} onClose={() => setCam(false)} /> : next && (
            <div className="hg-box" data-tour="device-box">
              <div className="hg-box-h">
                <span>Hier liegt sie</span>
                <span className="mono hg-where">{next.box} · Platz {next.slot}</span>
              </div>
              <div className="hg-grid">
                {inBox.map((b) => (
                  <span key={b.id} className={`hg-cell ${s.sorted.includes(b.id) ? 'is-gone' : ''} ${b.id === next.id ? 'is-target' : ''}`}>
                    <span className="hg-slot">{b.slot}</span>
                    <span className="hg-batt"><i /></span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="hg-actions">
            {camera
              ? <button className="btn btn-dark btn-block hg-scan-btn" onClick={() => setCam(true)}>{Icon.scan({ size: 20 })} Siegel scannen</button>
              : <button className="btn btn-dark btn-block hg-scan-btn" onClick={demoScan} data-tour="device-scan">{Icon.scan({ size: 20 })} Siegel scannen</button>}
          </div>
        </>
      )}

      {scanning && (
        <div className="hg-scan" aria-live="polite">
          <div className="hg-scan-view">
            <img src="/qr-code.webp" alt="" />
            <span className="hg-scan-frame"><i /><i /><i /><i /></span>
            <span className="hg-scan-line" />
          </div>
          <p>Code am Siegel wird gelesen …</p>
          <span className="mono">{scanning.box} · Platz {scanning.slot}</span>
        </div>
      )}

      {result && (
        <div className={`hg-result ${result.hit ? 'is-hit' : 'is-miss'}`} onClick={confirm}>
          <span className="hg-big-ic">{result.hit ? Icon.check({ size: 44 }) : Icon.x({ size: 44 })}</span>
          <h3>{result.hit ? 'Richtige Batterie' : result.b && s.sorted.includes(result.b.id) ? 'Schon aussortiert' : 'Nicht auf der Liste'}</h3>
          <p className="mono">{result.b?.id ?? result.code}</p>
          <p>{result.hit ? <>Aussortieren nach<br /><b>{result.b!.target}</b></> : 'Liegen lassen. Diese Batterie läuft normal mit der Charge.'}</p>
          <button className="btn btn-light btn-block" onClick={(e) => { e.stopPropagation(); confirm(); }} data-tour="device-confirm">{result.hit ? 'Aussortiert, bestätigen' : 'Weiter scannen'}</button>
        </div>
      )}
    </div>
  );
}

/** Echte Kamera auf dem Handy: liest QR-Codes mit jsQR, alles lokal im Browser. */
function CameraScan({ onCode, onClose }: { onCode: (c: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let stream: MediaStream | null = null, raf = 0, stop = false;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    (async () => {
      try {
        const jsQR = (await import('jsqr')).default;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stop) return;
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        const tick = () => {
          if (stop) return;
          if (v.videoWidth) {
            canvas.width = v.videoWidth; canvas.height = v.videoHeight;
            ctx.drawImage(v, 0, 0);
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const r = jsQR(img.data, img.width, img.height);
            if (r?.data) { onCode(r.data.toUpperCase()); return; }
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setErr('Kamera nicht verfügbar. Bitte Zugriff erlauben oder in der Gitterbox tippen.');
      }
    })();
    return () => { stop = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);
  return (
    <div className="hg-cam">
      {err ? <p className="hint">{err}</p> : <video ref={video} playsInline muted />}
      <span className="hg-cam-frame" />
      <button className="btn btn-light" onClick={onClose}>Abbrechen</button>
    </div>
  );
}
