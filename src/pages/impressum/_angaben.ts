import { SITE } from '../../lib/site';
// Gemeinsame Angaben für Impressum, Datenschutz, Über uns und Kontakt (Paket 6).
// Unterstrich im Dateinamen: Astro erzeugt daraus keine Seite.

export const TEAM = [
  'Arthur Dittenbier',
  'Jarne van Doorn',
  'David Schander',
  'Thierry-Lionel Tchokotheu Tchankam',
  'Yasin Güzel',
];

export const ANSCHRIFT = [
  'c/o Universität Paderborn',
  'TecUP / garage33',
  'Warburger Straße 100',
  '33098 Paderborn',
];

export const MAIL = {
  allgemein: SITE.email,
  pilot: 'pilot@nexloop.eu',
};

export const KURS = 'Corporate Entrepreneurship II';
export const STAND = 'Dezember 2026';
// Bis zu diesem Tag werden alle Formulardaten aus dem Test gelöscht.
export const LOESCHDATUM = '31. März 2027';
