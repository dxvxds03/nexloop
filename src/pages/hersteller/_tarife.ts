// Tarife und Preisanker für Hersteller (Hypothese A3). Einzige Stelle für Preise:
// /hersteller/, /hersteller/preise/ und /hersteller/pilot/ lesen von hier.
// Preisanker vor dem Start mit David festlegen und während der Laufzeit nicht ändern.

export type PlanId = 'stufe-1' | 'stufe-2' | 'stufe-3' | 'retrofit';

export interface Plan {
  id: PlanId;
  level: 1 | 2 | 3 | 'R';
  name: string;
  tagline: string;
  price: number;              // Euro netto, 0 = kostenlos
  unit: string;               // Bezug des Preises
  featured?: boolean;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    id: 'stufe-1', level: 1, name: 'Recycling Data', tagline: 'Recyclingdaten hinterlegen und das Siegel Level 1 tragen.',
    price: 0, unit: 'je Batteriemodell, zum Start',
    features: [
      'Datensatz zu Zellchemie, Binder, Elektrolyt und Aufbau',
      'Siegel Level 1 mit QR-Code für Batterie und Verpackung',
      'Abruf nur durch Recycler im Netzwerk, je angelieferter Charge',
      'Dateneingabe über Webformular oder Import',
    ],
  },
  {
    id: 'stufe-2', level: 2, name: 'Data + Take-back', tagline: 'Ihr Material kommt nachweisbar zu Ihnen zurück.',
    price: 4900, unit: 'je Batteriemodell und Jahr', featured: true,
    features: [
      'Alles aus Level 1',
      'Vereinbarter Rücklaufweg über Recycler im Netzwerk',
      'Zuordnung von Rezyklat zu Ihren Altbatterien',
      'Nachweisunterlagen für die Rezyklatquote ab 2031',
      'Siegel Level 2',
    ],
  },
  {
    id: 'stufe-3', level: 3, name: 'Built for Recycling', tagline: 'Für Batterien, die von Anfang an für das Recycling gebaut sind.',
    price: 12000, unit: 'je Batteriemodell und Jahr',
    features: [
      'Alles aus Level 2',
      'Prüfung der Konstruktion auf Zerlegbarkeit',
      'Hinterlegte Zerlegeanleitung für Recycler',
      'Kennzeichnung der Komponenten für sortenreine Trennung',
      'Siegel Level 3',
    ],
  },
  {
    id: 'retrofit', level: 'R', name: 'Retrofit', tagline: 'Für Batterien, die schon im Markt sind.',
    price: 2500, unit: 'einmalig je Batteriemodell',
    features: [
      'Recyclingdaten für bestehende Baureihen nachtragen',
      'Siegel Retrofit Certified für Bestandsbatterien',
      'Anschließend Wechsel in Level 1 bis 3 möglich',
    ],
  },
];

export const eur = (n: number) => (n === 0 ? 'Kostenlos' : `${n.toLocaleString('de-DE')} €`);
