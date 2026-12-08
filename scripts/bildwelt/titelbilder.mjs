// Titelbilder (16:9) für die Blogartikel aus den technischen Zeichnungen.
// Ausgabe: public/img/wissen/<slug>.webp in 1920 × 1080 (Pfad laut src/content/wissen/README.md)
export const TITEL = [
  { slug: 'batteriepass-2027', zeichnung: 'batteriepass-datenblatt', kreis: 'rechts',
    alt: 'Illustration eines digitalen Batteriepasses als Datenblatt mit Feldern wie Hersteller, Chemie, Kapazität, CO₂-Fußabdruck und Zustand. Blau markiert ist, was für das Recycling fehlt: Binder, Dotierung und Zellaufbau. Daneben ein QR-Code und eine Batterie mit Siegel.' },
  { slug: 'rezyklatanteil-batterien-2031', zeichnung: 'rezyklat-mindestanteile', kreis: 'keiner',
    alt: 'Säulendiagramm der Mindestanteile an Rezyklat nach der EU-Batterieverordnung: Kobalt 16 und später 26 Prozent, Lithium 6 und 12 Prozent, Nickel 6 und 15 Prozent, Blei 85 Prozent, jeweils ab 2031 und ab 2036.' },
  { slug: 'lithium-recycling-quote', zeichnung: 'recyclingprozess-lfp', kreis: 'keiner',
    alt: 'Ablaufzeichnung des Batterierecyclings in sechs Schritten von der Sammlung über Entladen, Demontage, Zerkleinern und Schwarzmasse bis zur Hydrometallurgie. Am Ende stehen Rezyklate wie Lithiumcarbonat, Eisenphosphat, Graphit, Kupfer und Aluminium.' },
  { slug: 'lfp-batterien-recycling', zeichnung: 'lfp-zelle-schichtaufbau', kreis: 'links',
    alt: 'Explodierte technische Zeichnung des Schichtaufbaus einer LFP-Zelle: Kupferfolie, Graphit-Anode, Separator, Kathode aus Lithium-Eisenphosphat mit PVDF-Binder und Aluminiumfolie, dazwischen wandernde Lithium-Ionen.' },
  { slug: 'e-bike-akku-entsorgen', zeichnung: 'ebike-akku-offen', kreis: 'keiner',
    alt: 'Technische Zeichnung eines geöffneten E-Bike-Akkus mit Rundzellen im Zellhalter, Platine des Batteriemanagements, Kontakten und einem abgehobenen Deckel mit Siegel-Etikett.' },
  { slug: 'built-for-recycling-siegel', zeichnung: 'siegel-auf-batterie', kreis: 'keiner', vollflaechig: true,
    alt: 'Batteriepack in Frontansicht mit dem Siegel Built for Recycling Level 3 auf silbern glitzernder Folie, daneben Modellnummer, Link zum Datensatz und QR-Code.' },
];
