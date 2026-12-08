// A/B-Tests (siehe Plan, Abschnitt A/B-Test-Design). Vor dem Start festlegen, während der Laufzeit nicht ändern.
// Varianten-IDs sind global eindeutig (Präfix = Test), weil die Variante als ?v=… durch interne Links wandert.
//
// Benutzung auf einer Seite:  <Site experiment="t1" …>  und Inhalte mit  data-only="t1-a"  markieren.
export const EXPERIMENTS = {
  t1: { name: 'Hersteller-Motiv (Hero)', arms: ['t1-a', 't1-b', 't1-c'], start: '2026-12-21', end: '2027-01-24' },
  t2: { name: 'Recycler-Nutzen (Hero)', arms: ['t2-a', 't2-b'], start: '2026-12-21', end: '2027-01-24' },
  t3: { name: 'Akku-Check Mehrpreis', arms: ['t3-a', 't3-b', 't3-c', 't3-d'], start: '2026-12-21', end: '2027-01-24' },
} as const;

export type ExperimentId = keyof typeof EXPERIMENTS;
