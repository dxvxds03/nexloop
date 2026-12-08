// T3 Mehrpreis (Plan, Abschnitt A/B-Test-Design): Der Akku mit Siegel kostet je Arm 0, 5, 10 oder 15 % mehr.
// Der Akku ohne Siegel kostet immer den Grundpreis. Preise auf glatte Endungen gerundet (…9 €).
// Arme und Laufzeit stehen in src/experiments/index.ts (t3). Während der Laufzeit nicht ändern.
export const GRUNDPREIS = 599;

export const ARME = [
  { v: 't3-a', aufschlag: 0, label: '+0', preis: 599 },
  { v: 't3-b', aufschlag: 5, label: '+5', preis: 629 },
  { v: 't3-c', aufschlag: 10, label: '+10', preis: 659 },
  { v: 't3-d', aufschlag: 15, label: '+15', preis: 689 },
] as const;

export const euro = (n: number) => `${n.toLocaleString('de-DE')}\u202F€`;
