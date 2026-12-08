/*
 * NEXLOOP Prototyp für Recycler – Beispieldaten.
 * ALLE Hersteller, Recycler, Batterien und Werte sind FIKTIV.
 */

export type Level = 1 | 2 | 3 | 'R';
export type Verdict = 'ok' | 'aussortieren' | 'entladen' | 'hinweis';

export interface Manufacturer { id: string; name: string; country: string; level: Level; takeBack: boolean }

export const manufacturers: Manufacturer[] = [
  { id: 'voltra', name: 'Voltra Cells', country: 'DE', level: 3, takeBack: true },
  { id: 'nordpack', name: 'Nordpack Energy', country: 'SE', level: 2, takeBack: true },
  { id: 'helion', name: 'Helion Mobility', country: 'FR', level: 1, takeBack: false },
  { id: 'kanto', name: 'Kanto Battery Systems', country: 'CN', level: 'R', takeBack: false },
];
export const mById = (id: string | null) => manufacturers.find((m) => m.id === id) ?? null;

export interface Battery {
  id: string;
  manufacturerId: string | null;
  model: string;
  application: string;
  chemistry: string;
  cathode: string;
  binder: string;
  format: string;
  weightKg: number;
  soc: number | null;
  source: 'Siegel-Code' | 'KI-Kamera' | 'Handgerät';
  confidence?: number;
  box: string;
  slot: number;
  verdict: Verdict;
  finding?: string;
  target?: string; // wohin beim Aussortieren
  steps: [string, string][];
}

const LFP_STEPS: [string, string][] = [
  ['Abdeckung abschrauben', '8× M6, Torx T30'],
  ['BMS entnehmen', 'Stecker X1/X2 lösen'],
  ['Zellverbinder trennen', 'geschraubt, nicht geschweißt'],
  ['Zellen lösen', 'Hebelwerkzeug, wässrig lösbarer Kleber'],
];

// Seeded Zufall, damit die Charge bei jedem Laden gleich aussieht.
let seed = 20261207;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

const boxes = ['GB-12', 'GB-13', 'GB-14', 'GB-15', 'GB-16', 'GB-17'];

function lfp(i: number, over: Partial<Battery> = {}): Battery {
  const voltra = i % 5 !== 0;
  return {
    id: `NXL-LFP-2027-${String(5100 + i * 13 + Math.floor(rnd() * 10)).padStart(5, '0')}`,
    manufacturerId: voltra ? 'voltra' : 'helion',
    model: voltra ? 'VC-280 Speichermodul' : 'HX-120 Gewerbespeicher',
    application: voltra ? 'Großspeicher' : 'Gewerbespeicher',
    chemistry: 'LFP',
    cathode: 'LiFePO₄, nicht dotiert',
    binder: 'CMC/SBR (wässrig)',
    format: voltra ? 'Prismatisch, 16 Zellen' : 'Prismatisch, 12 Zellen',
    weightKg: voltra ? 86 + Math.round(rnd() * 4) : 71 + Math.round(rnd() * 3),
    soc: Math.round(2 + rnd() * 12),
    source: 'Siegel-Code',
    box: boxes[Math.floor(i / 8)],
    slot: (i % 8) + 1,
    verdict: 'ok',
    steps: LFP_STEPS,
    ...over,
  };
}

const list: Battery[] = [];
for (let i = 0; i < 48; i++) list.push(lfp(i));

// Besondere Batterien in der Charge (Positionen fest, damit Präsentation und Handgerät passen).
const put = (box: string, slot: number, b: Partial<Battery>) => {
  const idx = list.findIndex((x) => x.box === box && x.slot === slot);
  list[idx] = { ...list[idx], ...b, box, slot } as Battery;
};

put('GB-14', 3, {
  id: 'NXL-LFP-2027-04812', manufacturerId: 'voltra', model: 'VC-280 Speichermodul', application: 'Großspeicher',
  weightKg: 88, soc: 22, verdict: 'aussortieren', target: 'Sicherheitsbehälter S2',
  finding: 'Zelle 7 gebläht (KI-Kamera, Wölbung 4 mm). Nicht schreddern, in Sicherheitsbehälter.',
});
put('GB-14', 6, {
  id: 'NXL-NMC-2027-11203', manufacturerId: 'nordpack', model: 'NP-75 Fahrzeugmodul', application: 'Elektroauto',
  chemistry: 'NMC 811', cathode: 'Ni₀.₈Mn₀.₁Co₀.₁, Al-dotiert', binder: 'PVDF', format: 'Pouch, 24 Zellen', weightKg: 39, soc: 9,
  verdict: 'aussortieren', target: 'Charge Route B (NMC)', finding: 'Falsche Chemie für Route A. Gehört in die nächste NMC-Charge.',
  steps: [['Modulrahmen öffnen', '6× M5'], ['Zellableiter trennen', 'lasergeschweißt, Trennschleifer'], ['Pouch-Zellen entnehmen', 'Kleberaupe mit Heizdraht']],
});
put('GB-15', 2, {
  id: 'NXL-NMC-2027-11248', manufacturerId: 'nordpack', model: 'NP-75 Fahrzeugmodul', application: 'Elektroauto',
  chemistry: 'NMC 811', cathode: 'Ni₀.₈Mn₀.₁Co₀.₁, Al-dotiert', binder: 'PVDF', format: 'Pouch, 24 Zellen', weightKg: 39, soc: 11,
  verdict: 'aussortieren', target: 'Charge Route B (NMC)', finding: 'Falsche Chemie für Route A. Gehört in die nächste NMC-Charge.',
  steps: [['Modulrahmen öffnen', '6× M5'], ['Zellableiter trennen', 'lasergeschweißt, Trennschleifer'], ['Pouch-Zellen entnehmen', 'Kleberaupe mit Heizdraht']],
});
put('GB-16', 5, {
  id: 'NXL-NA-2027-00451', manufacturerId: 'nordpack', model: 'NP-S Heimspeicher', application: 'Heimspeicher',
  chemistry: 'Natrium-Ionen', cathode: 'Preußisch-Blau-Analog', binder: 'CMC (wässrig)', format: 'Prismatisch, 8 Zellen', weightKg: 48, soc: 4,
  verdict: 'aussortieren', target: 'Lager Route C (Natrium)', finding: 'Natrium-Ionen sieht aus wie LFP. Andere Rückgewinnung, eigene Charge.',
  steps: [['Frontblende abnehmen', '4× Torx T20'], ['Zellen ausbauen', 'Schnellverschluss']],
});
put('GB-17', 1, {
  id: 'ALT-2019-7731', manufacturerId: null, model: 'Unbekanntes Speichermodul (ca. 2019)', application: 'unbekannt',
  chemistry: 'LFP (vermutet)', cathode: 'unbekannt', binder: 'unbekannt', format: 'Prismatisch', weightKg: 64, soc: null,
  source: 'KI-Kamera', confidence: 62,
  verdict: 'aussortieren', target: 'Prüfplatz manuell', finding: 'Kein Code, kein Batteriepass. KI-Kamera erkennt LFP nur zu 62 %. Manuell prüfen.',
  steps: [['Restspannung messen', 'am Hauptanschluss'], ['Typenschild fotografieren', 'Foto an NEXLOOP für Retrofit']],
});
put('GB-13', 4, {
  soc: 41, verdict: 'entladen', target: 'Entladestation E1',
  finding: 'Restladung 41 %. Vor dem Schreddern auf 0,5 V je Zelle entladen (läuft automatisch über E1).',
});
['GB-12:2', 'GB-13:7', 'GB-15:6'].forEach((p) => {
  const [box, s] = p.split(':');
  put(box, Number(s), {
    manufacturerId: 'helion', model: 'HX-120 Gewerbespeicher', application: 'Gewerbespeicher', format: 'Prismatisch, 12 Zellen', weightKg: 72,
    binder: 'PVDF', verdict: 'hinweis', finding: 'PVDF-Binder statt wässrig. Bleibt in der Charge, Rezept erhöht die Ablösetemperatur.',
    steps: LFP_STEPS,
  });
});

export const chargeBatteries = list;
export const bById = (id: string) => list.find((b) => b.id === id) ?? null;
export const toSort = list.filter((b) => b.verdict === 'aussortieren');

export const CHARGE = {
  id: 'CH-2612-07',
  route: 'Route A · LFP wässrig',
  arrived: '13:42',
  scanned: '13:51',
  supplier: 'Sammelstelle Ruhr-West, Lkw DO-NX 214',
  count: list.length,
  weightKg: list.reduce((s, b) => s + b.weightKg, 0),
  coverage: Math.round((list.filter((b) => b.source === 'Siegel-Code').length / list.length) * 100),
};

export interface Group { key: string; label: string; detail: string; count: number; kg: number; color: string; verdict: Verdict }
export function groups(): Group[] {
  const g = (key: string, label: string, detail: string, color: string, verdict: Verdict, f: (b: Battery) => boolean): Group => {
    const items = list.filter(f);
    return { key, label, detail, color, verdict, count: items.length, kg: items.reduce((s, b) => s + b.weightKg, 0) };
  };
  return [
    g('lfp', 'LFP', 'CMC/SBR, wässrig', '#14261C', 'ok', (b) => b.chemistry === 'LFP' && b.binder.startsWith('CMC')),
    g('lfp-pvdf', 'LFP', 'PVDF', '#2E7D4F', 'hinweis', (b) => b.chemistry === 'LFP' && b.binder === 'PVDF'),
    g('nmc', 'NMC 811', 'PVDF', '#0303B0', 'aussortieren', (b) => b.chemistry.startsWith('NMC')),
    g('na', 'Natrium-Ionen', 'CMC', '#7C8A80', 'aussortieren', (b) => b.chemistry === 'Natrium-Ionen'),
    g('unk', 'Unbekannt', 'ohne Daten', '#C9D3C2', 'aussortieren', (b) => b.manufacturerId === null),
  ];
}

export interface Param { name: string; value: string; why: string }
export const RECIPE: { line: string; params: Param[]; basis: string } = {
  line: 'Linie 1 · Hydrometallurgie',
  basis: 'aus Herstellerdaten von 46 der 48 Batterien',
  params: [
    { name: 'Tiefentladung', value: '0,5 V/Zelle · E1', why: '1 Batterie über 30 % Restladung' },
    { name: 'Schredder-Atmosphäre', value: 'N₂ · O₂ < 2 %', why: 'Standard LFP' },
    { name: 'Binderablösung', value: 'wässrig · 65 °C · 25 min', why: '+5 °C wegen 3× PVDF-Anteil' },
    { name: 'Separator-Drehzahl', value: '4 200 min⁻¹', why: 'Graphit/LFP-Dichte aus Datenblatt' },
    { name: 'Siebschnitt', value: '0,5 mm', why: 'Zellformat prismatisch' },
  ],
};

export const BLACKMASS = {
  totalKg: 1094,
  parts: [
    { label: 'Black Mass', kg: 1094, color: '#14261C' },
    { label: 'Aluminium', kg: 402, color: '#7C8A80' },
    { label: 'Kupfer', kg: 296, color: '#2E7D4F' },
    { label: 'Stahl & Gehäuse', kg: 1210, color: '#C9D3C2' },
    { label: 'Kunststoff & Rest', kg: 380, color: '#DCE4D3' },
  ],
  returns: [
    { to: 'Voltra Cells', what: 'Lithium als Li₂CO₃ · Eisenphosphat', amount: '41 kg Li₂CO₃-Äq.', level: 3 as Level },
  ],
};

export type ModuleState = 'betrieb' | 'bereit' | 'wartung';
export interface PlantModule { id: string; name: string; kind: string; vendor: string; state: ModuleState; info: string; receives: boolean }
export const MODULES: PlantModule[] = [
  { id: 'scan1', name: 'Scanstation Band 1', kind: 'Erfassung', vendor: 'NEXLOOP Gate', state: 'betrieb', info: '48 Codes gelesen · 0 Fehler', receives: false },
  { id: 'cam1', name: 'KI-Kamera Band 1', kind: 'Erfassung', vendor: 'NEXLOOP Vision 2.3', state: 'betrieb', info: '1 Batterie ohne Code erkannt', receives: false },
  { id: 'e1', name: 'Entladestation E1', kind: 'Vorbehandlung', vendor: 'Fremdhersteller', state: 'bereit', info: 'Kapazität 12 Module/h', receives: true },
  { id: 's1', name: 'Schredder S1', kind: 'Mechanik', vendor: 'Fremdhersteller', state: 'bereit', info: 'Inertgas N₂', receives: true },
  { id: 'sep1', name: 'Separator SEP-1', kind: 'Trennung', vendor: 'GEA', state: 'bereit', info: 'Dekanter-Zentrifuge', receives: true },
  { id: 'hand', name: 'Handgeräte (3)', kind: 'Mobil', vendor: 'Zebra TC58', state: 'betrieb', info: '2 angemeldet', receives: false },
];

export const HISTORY = [
  { id: 'CH-2612-08', route: 'Route B · NMC', count: 22, status: 'angekündigt', when: 'heute 15:30' },
  { id: 'CH-2612-07', route: 'Route A · LFP wässrig', count: 48, status: 'live', when: 'heute 13:51' },
  { id: 'CH-2612-06', route: 'Route B · NMC', count: 31, status: 'abgeschlossen', when: 'heute 09:12' },
  { id: 'CH-2612-05', route: 'Route A · LFP wässrig', count: 52, status: 'abgeschlossen', when: 'gestern 16:40' },
  { id: 'CH-2612-04', route: 'Route C · Natrium', count: 9, status: 'abgeschlossen', when: 'gestern 11:05' },
  { id: 'CH-2612-03', route: 'Route A · LFP wässrig', count: 47, status: 'abgeschlossen', when: 'Mo 14:22' },
];

// Durchsatz der letzten 7 Tage in Tonnen (Eingang)
export const THROUGHPUT = [
  { d: 'Mi', t: 5.8 }, { d: 'Do', t: 6.4 }, { d: 'Fr', t: 4.9 }, { d: 'Sa', t: 0 }, { d: 'So', t: 0 }, { d: 'Mo', t: 7.2 }, { d: 'Di', t: 6.1 },
];
