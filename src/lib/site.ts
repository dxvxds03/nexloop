// Zentrale Angaben zur Seite: Navigation, Seitenliste für die Sitemap, Plausible.
export const SITE = {
  name: 'NEXLOOP',
  url: 'https://nexloop.eu',
  claim: 'Jede Batterie kennt ihren Weg zurück.',
  description:
    'NEXLOOP verbindet Batteriehersteller und Recycler: das Siegel „Built for Recycling“ für Hersteller und die Zelldaten, die Recyclern im Batteriepass fehlen.',
  email: 'hallo@nexloop.eu',
  plausibleScript: 'https://plausible.io/js/pa-tWEgVEvTak6Rwoz7NEfUm.js',
};

export type Segment = 'hersteller' | 'recycler' | 'endkunde' | 'allgemein';

export const NAV = [
  { href: '/hersteller/', label: 'Für Hersteller' },
  { href: '/recycler/', label: 'Für Recycler' },
  { href: '/siegel/', label: 'Das Siegel' },
  { href: '/blog/', label: 'Blog' },
  { href: '/ueber-uns/', label: 'Über uns' },
];

// Statische Seiten für die Sitemap. Wissensartikel kommen automatisch aus der Content-Collection dazu.
export const SITEMAP_PAGES = [
  '/',
  '/siegel/',
  '/hersteller/',
  '/hersteller/preise/',
  '/recycler/',
  '/recycler/preise/',
  '/akku-check/',
  '/blog/',
  '/ueber-uns/',
  '/kontakt/',
  '/impressum/',
  '/datenschutz/',
];
