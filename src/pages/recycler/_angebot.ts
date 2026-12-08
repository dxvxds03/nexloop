// Angebot für Recycler: eine Quelle für Landingpage, Preisseite und Pilotanfrage.
// Preise sind Preisanker für den Smoke-Test (Hypothese B3) und werden vor dem Start von David festgelegt.
// Plan-IDs landen als `plan` in plan_click und lead_submit, also nach dem Start nicht mehr umbenennen.

export type Plan = {
  id: string;
  group: 'daten' | 'modul';
  name: string;
  kicker: string;
  price: string;          // Hauptpreis, wie er auf der Karte steht
  unit: string;           // Einheit unter dem Preis
  extra?: string;         // z. B. Wartung
  pitch: string;
  features: string[];
  highlight?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: 'daten-wareneingang',
    group: 'daten',
    name: 'Datenzugang Wareneingang',
    kicker: 'Für Annahme und Sortierung',
    price: '4.800 €',
    unit: 'pro Standort und Jahr',
    pitch: 'Wissen, was angeliefert wird, bevor es auf die Waage kommt.',
    features: [
      'Scan des Siegel-QR-Codes per App oder Handscanner',
      'Zellchemie, Bauform, Gewicht und Sicherheitshinweise je Batterie',
      'Abgleich mit dem Lieferschein: Abweichungen sofort sichtbar',
      'Export je Charge als CSV oder PDF für Ihre Annahmedokumentation',
      'Bis zu 5 Nutzerkonten',
    ],
  },
  {
    id: 'daten-prozess',
    group: 'daten',
    name: 'Datenzugang Prozess',
    kicker: 'Für Vorbehandlung und Rückgewinnung',
    price: '12.000 €',
    unit: 'pro Standort und Jahr',
    pitch: 'Die vollständigen Recyclingdaten der Hersteller, maschinenlesbar.',
    features: [
      'Alles aus „Wareneingang“',
      'Kathoden- und Anodenmaterial, Binder, Elektrolyt, Dotierung',
      'Zell-, Modul- und Packaufbau mit Zerlegehinweisen',
      'Empfehlung zur Chargenbildung nach Chemie und Aufbau',
      'Schnittstelle (REST) für Ihr ERP oder Prozessleitsystem',
      'Unbegrenzte Nutzerkonten',
    ],
    highlight: true,
  },
  {
    id: 'modul-station',
    group: 'modul',
    name: 'Wareneingangs-Station',
    kicker: 'Anlagenmodul',
    price: '19.500 €',
    unit: 'einmalig je Station',
    extra: 'zzgl. Wartung und Updates 2.400 € pro Jahr',
    pitch: 'Scannen, wiegen, zuordnen an einem Platz.',
    features: [
      'Industrie-Scanner, Waage-Anbindung und Bedienterminal',
      'Automatische Zuordnung jeder Batterie zu einer Charge',
      'Etiketten für Gebinde und Chargen',
      'Inbetriebnahme vor Ort inklusive',
    ],
  },
  {
    id: 'modul-schnittstelle',
    group: 'modul',
    name: 'Prozess-Schnittstelle',
    kicker: 'Anlagenmodul',
    price: 'ab 48.000 €',
    unit: 'einmalig je Anlage',
    extra: 'zzgl. 12 % des Kaufpreises pro Jahr für Wartung',
    pitch: 'Chargendaten verschlüsselt direkt in Ihre Anlagensteuerung.',
    features: [
      'Anbindung über OPC UA, herstellerunabhängig',
      'Daten nur für die angelieferte Charge, nicht für Menschen lesbar',
      'Vorschlag von Prozessparametern je Charge',
      'Testlauf mit Ihrem Material vor der Kaufentscheidung',
    ],
  },
];

export const PLAN_BY_ID = Object.fromEntries(PLANS.map((p) => [p.id, p]));

// Motiv-Pflichtfrage (Hypothese B2). Werte landen in D1 und als `motive` in lead_submit.
export const MOTIVES = [
  { value: 'ausbeute', label: 'Mehr Ausbeute und Erlös pro Charge' },
  { value: 'sicherheit', label: 'Weniger Brand- und Sicherheitsrisiko' },
  { value: 'compliance', label: 'Recycling- und Rückgewinnungsquoten sicher erfüllen' },
  { value: 'aufwand', label: 'Weniger Aufwand in Annahme und Sortierung' },
  { value: 'sonstiges', label: 'Etwas anderes' },
];
