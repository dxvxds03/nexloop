# Wissen: Artikel für /blog/

Startartikel (sechs ab 08.12., vier SEO-Artikel ab 08.12. abends) für den Blog-Teil des Smoke-Tests (Plan: „NEXLOOP Smoke-Test: Validierungs- und Umsetzungsplan“, Abschnitt Traffic / Blog-Plan). Jede Datei ist ein Markdown-Artikel mit Frontmatter. `src/pages/blog/[slug].astro` rendert daraus Seite, Meta-Tags, JSON-LD, FAQ, Quellen und Abschluss-CTA.

| Datei | URL | Zielgruppe | Hypothese | Haupt-Keyword |
| --- | --- | --- | --- | --- |
| batteriepass-2027.md | /blog/batteriepass-2027/ | Hersteller, Recycler | A1, B1 | Batteriepass |
| rezyklatanteil-batterien-2031.md | /blog/rezyklatanteil-batterien-2031/ | Hersteller | A4 | Rezyklatanteil Batterien |
| lithium-recycling-quote.md | /blog/lithium-recycling-quote/ | Recycler | B1, B2 | Lithium Recycling Quote |
| lfp-batterien-recycling.md | /blog/lfp-batterien-recycling/ | Recycler | B1, B2 | LFP Recycling |
| e-bike-akku-entsorgen.md | /blog/e-bike-akku-entsorgen/ | Endkunden | C1, C4 | E-Bike-Akku entsorgen |
| built-for-recycling-siegel.md | /blog/built-for-recycling-siegel/ | alle | A1, C2 | Recycling-Siegel Batterie |
| eu-batterieverordnung.md | /blog/eu-batterieverordnung/ | Hersteller | A1, A4 | EU-Batterieverordnung (Pillar-Seite, verlinkt alle Fristen-Artikel) |
| black-mass.md | /blog/black-mass/ | Recycler | B1, B2 | Black Mass / Schwarzmasse |
| batterierecycling-verfahren.md | /blog/batterierecycling-verfahren/ | alle | B1, C1 | Batterierecycling |
| design-for-recycling-batterien.md | /blog/design-for-recycling-batterien/ | Hersteller | A1, A4 | Design for Recycling Batterie |

## Frontmatter

| Feld | Pflicht | Inhalt |
| --- | --- | --- |
| `title` | ja | H1 der Seite (genau eine H1 je Seite; der Markdown-Text selbst beginnt mit H2) |
| `seoTitle` | ja | `<title>` ohne Markenzusatz, mit „ \| NEXLOOP“ höchstens 60 Zeichen |
| `description` | ja | Meta-Description, 120 bis 155 Zeichen |
| `slug` | ja | Pfad unter /blog/ |
| `segment` | ja | `hersteller`, `recycler`, `endkunde` oder `allgemein`; geht als Eigenschaft `segment` in die Events |
| `hypotheses` | ja | IDs aus dem Messplan, nur für die Auswertung, wird nicht angezeigt |
| `keywords.primary` / `keywords.secondary` | ja | Suchbegriffe; nicht als Meta-Keywords ausgeben, nur intern und im JSON-LD |
| `date` / `updated` | ja | ISO-Datum. `date` ist das echte Veröffentlichungsdatum (nie in der Zukunft) |
| `author` | ja | ein Teammitglied, Schreibweise wie in `src/pages/impressum/_angaben.ts`; erscheint unter der H1 und im JSON-LD als `Person` |
| `image` / `imageAlt` | nein | Artikelbild unter `public/`, z. B. `/img/wissen/<slug>.webp`, 16:9, mind. 1600 px breit; `imageAlt` ist Pflicht, sobald `image` gesetzt ist. Wird Titelbild, Kartenbild, `og:image` und JSON-LD-`image` |
| `readingMinutes` | ja | Lesezeit, gerundet |
| `teaser` | ja | ein Satz für die Übersicht /blog/ |
| `related` | ja | Slugs verwandter Artikel für „Weiterlesen“ |
| `cta` | ja | Abschluss-CTA: `id` (feste cta_id für `data-cta`), `segment`, `eyebrow`, `heading`, `text`, `label`, `href` |
| `faq` | ja | Fragen und Antworten; werden am Artikelende als Abschnitt gezeigt und gehen ins JSON-LD |
| `sources` | ja | belegte Quellen: `title`, `publisher`, `url`, `date` (Stand), wird als Quellenliste gerendert |

Schema: `src/content.config.ts`. JSON-LD (`BlogPosting`, `BreadcrumbList`, `FAQPage`) erzeugt `src/pages/blog/_jsonld.ts` aus dem Frontmatter, nichts davon wird von Hand gepflegt.

Die Hochzahlen im Text (`[1]`, `[2]` …) verweisen auf die Reihenfolge in `sources`.

## Tracking (laut Messplan)

- `article_read` (`article: slug`): über `data-article` am `<article>`, feuert bei 75 % Scrolltiefe.
- Abschluss-CTA: `<Cta id={cta.id} pos="artikel-ende">` → `cta_click`. IDs: `wissen-<thema>-ende-<ziel>`.
- Karten „Weiterlesen“ → `cta_click` mit `wissen-weiterlesen-<slug>`, Übersicht → `wissen-liste-<slug>`.
- Newsletter: nur über das Formular im Footer (`newsletter_submit`), kein eigener Kasten im Artikel.
- Im Markdown selbst kein Tracking-HTML. Interne Links im Fließtext laufen als normale Seitenaufrufe.

## Wünsche an das Fundament-Paket

1. ~~`Site.astro`: Prop für `og:type`~~ erledigt (`ogType`, Artikel senden `article`).
2. ~~`sitemap.xml.ts`: `<lastmod>`~~ erledigt.
3. `outbound_click` für Quellenlinks (externe Links), falls noch nicht zentral in `track.ts` vorgesehen.

## Regeln für neue Artikel

- Jede Zahl hat eine Quelle in `sources`. Keine erfundenen Zitate, Kundennamen, Zertifikate oder Ergebnisse.
- Nach außen nur die Marke NEXLOOP.
- Rechtliche Aussagen mit Stand-Datum, weil Durchführungsrechtsakte zur Batterieverordnung noch fehlen.
- Suchvolumen wurden nicht gemessen (kein Keyword-Tool verfügbar). Keywords nach dem Start in der Google Search Console prüfen und Titel anpassen.
