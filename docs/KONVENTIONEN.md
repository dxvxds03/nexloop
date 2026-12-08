# Konventionen für den Neuaufbau (Branch `relaunch`)

Plan: https://claude.ai/artifact/QgESXQrZVc2miNgffiiwZv

## Branches
- `preview` = live auf nexloop.eu. Niemals direkt darauf arbeiten.
- `relaunch` = Neubau. Jedes Arbeitspaket arbeitet auf eigenem Branch von `relaunch` und öffnet einen PR gegen `relaunch`.
- Jeder Branch hat automatisch eine Vorschau unter `<branch>.nexloop.eu` (noindex, kein Plausible).
- `archiv-2026-12` = alter Stand (Platzhalterseite, Recycler-Trichter, App-Prototyp).

## Wer besitzt was
| Bereich | Besitzer |
| --- | --- |
| `src/layouts`, `src/components`, `src/lib`, `src/styles`, `src/experiments`, `worker/`, `migrations/` | Paket 1 Fundament |
| `src/pages/hersteller/` | Paket 2 |
| `src/pages/recycler/` | Paket 3 |
| `src/pages/akku-check/` | Paket 4 |
| `src/content/wissen/`, `src/pages/blog/` (URL /blog/) | Paket 5 |
| `src/pages/impressum/`, `datenschutz/`, `ueber-uns/`, `kontakt/` | Paket 6 |
| `docs/utm.csv`, `docs/social/` | Paket 7 |
| `public/bilder/`, `public/img/illus/`, `public/img/wissen/`, `src/bildwelt/`, `scripts/bildwelt/`, `docs/bildwelt/` | Bildwelt (Regeln in `docs/bildwelt/README.md`) |

Seitenspezifische Komponenten dürfen im eigenen Seitenordner liegen (z. B. `src/pages/hersteller/_Tarife.astro`, Unterstrich = keine Route). Änderungen an gemeinsamen Dateien als Wunsch an Paket 1.

## Seite anlegen
```astro
---
import Site from '../../layouts/Site.astro';
import Cta from '../../components/Cta.astro';
---
<Site title="Für Batteriehersteller" segment="hersteller" experiment="t1" headerCta={{ href: '/hersteller/pilot/', label: 'Pilot anfragen', id: 'hersteller-header-pilot' }}>
  ...
</Site>
```
Design-Bausteine in `src/styles/global.css`: `.section`, `.section-tight`, `.bg-mist`, `.bg-ink`, `.bg-lime`, `.section-head`, `.grid .g2/.g3/.g4`, `.card`, `.card-link`, `.btn-primary/-dark/-ghost`, `.lede`, `.eyebrow`, `.mark`, `.ill` (Illustration auf Lime-Kreis), `.data-pill`, Formularklassen `.form .field .choice .hp`. Komponenten: `Seal`, `Cta`, `NewsletterForm`, `Logo`.

## Tracking (nur so, keine eigenen Listener)
- Button/Link: `<Cta href id="hersteller-hero-pilot" pos="hero">` oder `data-cta="…" data-cta-pos="…"` → `cta_click`
- Tarif: `data-plan="stufe-2"` → `plan_click`
- Preisbereich sichtbar: `<section data-track-view="pricing_view">`
- Sonstiges Event aus dem Messplan: `data-event="choice_submit" data-props='{"choice":"siegel"}'` oder `import { track } from '../../lib/track'`
- CTA-IDs: `<seite>-<bereich>-<ziel>`, nur Kleinbuchstaben und Bindestriche.

## A/B-Tests
Varianten in `src/experiments/index.ts` (t1, t2, t3). Seite setzt `experiment="t1"`, Inhalte je Variante mit `data-only="t1-b"`. Die Variante steht in der URL (`?v=t1-b`), keine Cookies. Zum Testen einer Variante einfach `?v=t1-c` anhängen.

## Formulare
- Pilotanfrage/Akku-Check: `<form data-form="pilot-hersteller" data-lead data-next="/danke/?von=hersteller" data-track-fields="motive,plan">`. Erlaubte `data-form`-Werte: `pilot-hersteller`, `pilot-recycler`, `akku-check`, `kontakt` (Liste in `worker/index.ts`). Honeypot-Feld `<input class="hp" name="website" tabindex="-1" autocomplete="off">` immer mit einbauen.
- Daten landen in D1 `nexloop-leads` (EU-Jurisdiktion), Tabelle `leads`. Feld „Rückfragen erlaubt“ als Checkbox `name="contact_ok"`.
- Newsletter: nur `<NewsletterForm source="…" />`. Sendet nichts, speichert nichts (fiktives Projekt).

## Inhalte
- Keine erfundenen Kundenlogos, Zitate, Zertifikate, Kennzahlen. Fakten zur Batterieverordnung mit Quelle.
- Marke nur NEXLOOP. Siegel-Texte englisch auf dem Siegel, sonst Deutsch, Sie-Form im B2B, Du-Form im Akku-Check.

## Design v2 (Dezember 2026)
Ausrichtung nach Davids Referenzen: Vollflächen-Foto im Hero (`PhotoHero`, auf der Startseite mit großer Wortmarke), viel Weißraum, ruhige große Aussagen mit grauem Nachsatz (`<span class="soft">`), Mono-Labels mit Lime-Quadrat (`.eyebrow`), abgerundete Panels (`.section.bg-mist/.bg-ink/.bg-lime`), Bildkarten (`.pcard`), Kennzahlen (`.stat-n`, nur echte, belegte Zahlen), nummerierte Kreise (`.n-circle`), Pillen-Buttons mit Pfeil-Kreis (`Cta`).
Abschnittsköpfe direkt in `<div class="wrap">` stehen ab 900 px automatisch zweispaltig (Label links, Aussage rechts); sonst `.section-head.split`.
Fotos über `<Foto name="…">` aus `public/bilder/fotos/` (siehe QUELLEN.md dort).
