/*
 * NEXLOOP Prototyp – Beispiel-Datenbank
 * ALLE Hersteller, Recycler, Modelle und Werte sind FIKTIV.
 * Struktur orientiert sich an den Interviews und am Prototyp in prototyp/data.js.
 */

export type Level = 1 | 2 | 3 | 'R';
export type Status = 'angemeldet' | 'im Wareneingang' | 'zerlegt' | 'recycelt';

export interface Manufacturer {
  id: string;
  name: string;
  country: string;
  level: Level;
  since: string;
  takeBack: boolean; // Rücklauf von Rezyklat vereinbart
}

export interface Recycler {
  id: string;
  name: string;
  site: string;
  plan: 'Jahresabo' | 'Pay-per-Charge';
  plantModule: boolean; // verschlüsseltes Anlagenmodul angebunden
}

export interface Battery {
  id: string;
  manufacturerId: string | null; // null = Altbatterie ohne Herstellerdaten
  model: string;
  application: string;
  chemistry: string;
  cathode: string;
  binder: string;
  format: string;
  weightKg: number;
  soc: number | null; // Restladung in %
  swelling: boolean;
  status: Status;
  recyclerId: string | null;
  route: 'A' | 'B' | 'C';
  source: 'Herstellerdaten' | 'Rückmeldungen Recycler';
  actions: { kind: 'warn' | 'ok' | 'info'; text: string }[];
  steps: [string, string][];
}

export const manufacturers: Manufacturer[] = [
  { id: 'voltra', name: 'Voltra Cells', country: 'DE', level: 3, since: '2027-02', takeBack: true },
  { id: 'nordpack', name: 'Nordpack Energy', country: 'SE', level: 2, since: '2027-03', takeBack: true },
  { id: 'helion', name: 'Helion Mobility', country: 'FR', level: 1, since: '2027-04', takeBack: false },
  { id: 'kanto', name: 'Kanto Battery Systems', country: 'CN', level: 'R', since: '2027-05', takeBack: false },
];

export const recyclers: Recycler[] = [
  { id: 'muster', name: 'Musterrecycling GmbH', site: 'Werk 2, Demontage & Schredder', plan: 'Jahresabo', plantModule: true },
  { id: 'kreis', name: 'Kreislauf Metall AG', site: 'Hydrometallurgie', plan: 'Jahresabo', plantModule: true },
  { id: 'klein', name: 'Akku-Service Lippe', site: 'Sammelstelle & Vorbehandlung', plan: 'Pay-per-Charge', plantModule: false },
];

export const batteries: Battery[] = [
  {
    id: 'NXL-LFP-2027-04812', manufacturerId: 'voltra', model: 'VC-280 Speichermodul', application: 'Großspeicher',
    chemistry: 'LFP', cathode: 'LiFePO₄, nicht dotiert', binder: 'CMC/SBR (wässrig)', format: 'Prismatisch, 16 Zellen',
    weightKg: 312, soc: 34, swelling: false, status: 'im Wareneingang', recyclerId: 'muster', route: 'A', source: 'Herstellerdaten',
    actions: [
      { kind: 'warn', text: 'Restladung hoch: vor dem Schreddern entladen.' },
      { kind: 'ok', text: 'Wässrige Ablösung möglich, Binder CMC/SBR.' },
      { kind: 'info', text: 'Mit anderen CMC/SBR-Batterien als Charge A verarbeiten.' },
    ],
    steps: [['Abdeckung abschrauben', '8× M6, Torx T30'], ['BMS entnehmen', 'Stecker X1/X2'], ['Zellverbinder trennen', 'Schnittstellen 1–15'], ['Zellen lösen', 'Hebelwerkzeug, nicht ziehen']],
  },
  {
    id: 'NXL-NMC-2027-11203', manufacturerId: 'nordpack', model: 'NP-75 Fahrzeugpack', application: 'Elektroauto',
    chemistry: 'NMC 811', cathode: 'Ni0.8Mn0.1Co0.1, Al-dotiert', binder: 'PVDF', format: 'Pouch, 12 Module',
    weightKg: 468, soc: 12, swelling: false, status: 'zerlegt', recyclerId: 'kreis', route: 'B', source: 'Herstellerdaten',
    actions: [
      { kind: 'ok', text: 'Restladung niedrig, direkt zerlegbar.' },
      { kind: 'warn', text: 'PVDF-Binder: thermische Vorbehandlung (Route B) nötig.' },
      { kind: 'info', text: 'Rücklauf vereinbart: Nickel und Kobalt gehen an Nordpack zurück.' },
    ],
    steps: [['Gehäusedeckel öffnen', '24× Clips, Kunststoffkeil'], ['HV-Stecker trennen', 'Isolierwerkzeug, 1000 V'], ['Module ausbauen', '4× M8 je Modul'], ['Pouch-Zellen trennen', 'Kleberaupe mit Heizdraht']],
  },
  {
    id: 'NXL-LMFP-2027-08877', manufacturerId: 'helion', model: 'HX-40 Scooter-Akku', application: 'E-Roller',
    chemistry: 'LMFP', cathode: 'LiMn0.6Fe0.4PO₄', binder: 'PVDF', format: 'Zylindrisch 21700, 60 Zellen',
    weightKg: 14, soc: 48, swelling: true, status: 'angemeldet', recyclerId: 'klein', route: 'B', source: 'Herstellerdaten',
    actions: [
      { kind: 'warn', text: 'Geblähte Zelle gemeldet: in Sicherheitsbehälter lagern.' },
      { kind: 'warn', text: 'Restladung hoch: vor Transport entladen.' },
      { kind: 'info', text: 'Level 1: Zusammensetzung bekannt, kein Rücklauf vereinbart.' },
    ],
    steps: [['Schrumpfschlauch aufschneiden', 'Keramikmesser'], ['Nickelstreifen trennen', 'Seitenschneider, isoliert'], ['Zellen entnehmen', 'einzeln, nicht hebeln']],
  },
  {
    id: 'NXL-NA-2027-00451', manufacturerId: 'nordpack', model: 'NP-S Heimspeicher', application: 'Heimspeicher',
    chemistry: 'Natrium-Ionen', cathode: 'Preußisch Blau-Analog', binder: 'CMC (wässrig)', format: 'Prismatisch, 8 Zellen',
    weightKg: 96, soc: 5, swelling: false, status: 'im Wareneingang', recyclerId: 'muster', route: 'C', source: 'Herstellerdaten',
    actions: [
      { kind: 'warn', text: 'Natrium-Ionen: kein Wasserkontakt, eigene Charge (Route C).' },
      { kind: 'ok', text: 'Restladung unkritisch.' },
    ],
    steps: [['Frontblende abnehmen', '4× Torx T20'], ['Zellen ausbauen', 'Schnellverschluss']],
  },
  {
    id: 'ALT-2019-7731', manufacturerId: null, model: 'Unbekanntes Fahrzeugpack (2019)', application: 'Elektroauto',
    chemistry: 'NMC 622 (vermutet)', cathode: 'vermutlich NMC 622', binder: 'PVDF (vermutet)', format: 'Prismatisch, 8 Module',
    weightKg: 390, soc: null, swelling: false, status: 'im Wareneingang', recyclerId: 'muster', route: 'B', source: 'Rückmeldungen Recycler',
    actions: [
      { kind: 'warn', text: 'Kein Batteriepass, keine Herstellerdaten: Angaben aus 3 Rückmeldungen anderer Recycler.' },
      { kind: 'warn', text: 'Restladung unbekannt: vor dem Öffnen messen.' },
      { kind: 'info', text: 'Retrofit-Siegel möglich, sobald der Hersteller nachliefert.' },
    ],
    steps: [['Restspannung messen', 'an HV-Anschluss'], ['Deckel öffnen', 'Schrauben teils verklebt']],
  },
  {
    id: 'NXL-LFP-2027-05120', manufacturerId: 'voltra', model: 'VC-280 Speichermodul', application: 'Großspeicher',
    chemistry: 'LFP', cathode: 'LiFePO₄, nicht dotiert', binder: 'CMC/SBR (wässrig)', format: 'Prismatisch, 16 Zellen',
    weightKg: 312, soc: 8, swelling: false, status: 'recycelt', recyclerId: 'muster', route: 'A', source: 'Herstellerdaten',
    actions: [{ kind: 'ok', text: 'Recycelt in Charge A-2027-019. Lithium und Eisenphosphat an Voltra zurückgemeldet.' }],
    steps: [['Abdeckung abschrauben', '8× M6, Torx T30'], ['Zellen lösen', 'Hebelwerkzeug']],
  },
  {
    id: 'KBS-NMC-2027-30017', manufacturerId: 'kanto', model: 'K-60 Fahrzeugpack', application: 'Elektroauto',
    chemistry: 'NMC 532', cathode: 'Ni0.5Mn0.3Co0.2', binder: 'PVDF', format: 'Prismatisch, 6 Module',
    weightKg: 402, soc: 21, swelling: false, status: 'angemeldet', recyclerId: 'kreis', route: 'B', source: 'Herstellerdaten',
    actions: [
      { kind: 'info', text: 'Retrofit-Siegel: Daten vom Hersteller rückwirkend ergänzt.' },
      { kind: 'warn', text: 'PVDF-Binder: thermische Vorbehandlung (Route B).' },
    ],
    steps: [['Gehäuse öffnen', '32× M5'], ['Module ausbauen', 'Kran, 67 kg je Modul']],
  },
];

export const levelInfo: Record<Level, { title: string; text: string; price: string }> = {
  1: { title: 'Recycling Data', text: 'Zusammensetzung, Binder und Zellaufbau je Charge an NEXLOOP gemeldet.', price: 'zum Start kostenlos' },
  2: { title: 'Data + Take-back', text: 'Wie Level 1, dazu vereinbarter Rücklauf des eigenen Rezyklats.', price: 'Jahresgebühr' },
  3: { title: 'Build for Recycling', text: 'Batterie ist recyclinggerecht gebaut: lösbare Verbindungen, wässriger Binder, Demontageplan.', price: 'Jahresgebühr + Prüfung' },
  R: { title: 'Retrofit', text: 'Daten für bereits verkaufte Batterien rückwirkend ergänzt.', price: 'pro Modellreihe' },
};

export const manufacturerById = (id: string | null) => manufacturers.find((m) => m.id === id) ?? null;
export const recyclerById = (id: string | null) => recyclers.find((r) => r.id === id) ?? null;
export const levelOf = (b: Battery): Level | null => manufacturerById(b.manufacturerId)?.level ?? null;
