# Wissen: Artikel für /wissen/

Sechs Startartikel für den Blog-Teil des Smoke-Tests (Plan: „NEXLOOP Smoke-Test: Validierungs- und Umsetzungsplan“, Abschnitt Traffic / Blog-Plan). Jede Datei ist ein Markdown-Artikel mit Frontmatter. `src/pages/wissen/[slug].astro` rendert daraus Seite, Meta-Tags, JSON-LD, FAQ, Quellen und Abschluss-CTA.

| Datei | URL | Zielgruppe | Hypothese | Haupt-Keyword |
| --- | --- | --- | --- | --- |
| batteriepass-2027.md | /wissen/batteriepass-2027/ | Hersteller, Recycler | A1, B1 | Batteriepass |
| rezyklatanteil-batterien-2031.md | /wissen/rezyklatanteil-batterien-2031/ | Hersteller | A4 | Rezyklatanteil Batterien |
| lithium-recycling-quote.md | /wissen/lithium-recycling-quote/ | Recycler | B1, B2 | Lithium Recycling Quote |
| lfp-batterien-recycling.md | /wissen/lfp-batterien-recycling/ | Recycler | B1, B2 | LFP Recycling |
| e-bike-akku-entsorgen.md | /wissen/e-bike-akku-entsorgen/ | Endkunden | C1, C4 | E-Bike-Akku entsorgen |
| build-for-recycling-siegel.md | /wissen/build-for-recycling-siegel/ | alle | A1, C2 | Recycling-Siegel Batterie |

## Frontmatter

| Feld | Pflicht | Inhalt |
| --- | --- | --- |
| `title` | ja | H1 der Seite (genau eine H1 je Seite; der Markdown-Text selbst beginnt mit H2) |
| `seoTitle` | ja | `<title>` ohne Markenzusatz, mit „ \| NEXLOOP“ höchstens 60 Zeichen |
| `description` | ja | Meta-Description, 120 bis 155 Zeichen |
| `slug` | ja | Pfad unter /wissen/ |
| `segment` | ja | `hersteller`, `recycler`, `endkunde` oder `allgemein`; geht als Eigenschaft `segment` in die Events |
| `hypotheses` | ja | IDs aus dem Messplan, nur für die Auswertung, wird nicht angezeigt |
| `keywords.primary` / `keywords.secondary` | ja | Suchbegriffe; nicht als Meta-Keywords ausgeben, nur intern und im JSON-LD |
| `date` / `updated` | ja | ISO-Datum. `date` ist der geplante Start des Tests (21.12.2026) |
| `author` | ja | ein Teammitglied, Schreibweise wie in `src/pages/impressum/_angaben.ts`; erscheint unter der H1 und im JSON-LD als `Person` |
| `image` / `imageAlt` | nein | Artikelbild unter `public/`, z. B. `/img/wissen/<slug>.webp`, 16:9, mind. 1600 px breit; `imageAlt` ist Pflicht, sobald `image` gesetzt ist. Wird Titelbild, Kartenbild, `og:image` und JSON-LD-`image` |
| `readingMinutes` | ja | Lesezeit, gerundet |
| `teaser` | ja | ein Satz für die Übersicht /wissen/ |
| `related` | ja | Slugs verwandter Artikel für „Weiterlesen“ |
| `cta` | ja | Abschluss-CTA: `id` (feste cta_id für `data-cta`), `segment`, `eyebrow`, `heading`, `text`, `label`, `href` |
| `faq` | ja | Fragen und Antworten; werden am Artikelende als Abschnitt gezeigt und gehen ins JSON-LD |
| `sources` | ja | belegte Quellen: `title`, `publisher`, `url`, `date` (Stand), wird als Quellenliste gerendert |

Schema: `src/content.config.ts`. JSON-LD (`BlogPosting`, `BreadcrumbList`, `FAQPage`) erzeugt `src/pages/wissen/_jsonld.ts` aus dem Frontmatter, nichts davon wird von Hand gepflegt.

Die Hochzahlen im Text (`[1]`, `[2]` …) verweisen auf die Reihenfolge in `sources`.

## Tracking (laut Messplan)

- `article_read` (`article: slug`): über `data-article` am `<article>`, feuert bei 75 % Scrolltiefe.
- Abschluss-CTA: `<Cta id={cta.id} pos="artikel-ende">` → `cta_click`. IDs: `wissen-<thema>-ende-<ziel>`.
- Karten „Weiterlesen“ → `cta_click` mit `wissen-weiterlesen-<slug>`, Übersicht → `wissen-liste-<slug>`.
- Newsletter: nur über das Formular im Footer (`newsletter_submit`), kein eigener Kasten im Artikel.
- Im Markdown selbst kein Tracking-HTML. Interne Links im Fließtext laufen als normale Seitenaufrufe.

## Wünsche an das Fundament-Paket

1. `Site.astro`: Prop für `og:type` (Artikel sollen `article` statt `website` senden).
2. `sitemap.xml.ts`: `<lastmod>` aus `updated` der Artikel.
3. `outbound_click` für Quellenlinks (externe Links), falls noch nicht zentral in `track.ts` vorgesehen.

## Regeln für neue Artikel

- Jede Zahl hat eine Quelle in `sources`. Keine erfundenen Zitate, Kundennamen, Zertifikate oder Ergebnisse.
- Nach außen nur die Marke NEXLOOP.
- Rechtliche Aussagen mit Stand-Datum, weil Durchführungsrechtsakte zur Batterieverordnung noch fehlen.
- Suchvolumen wurden nicht gemessen (kein Keyword-Tool verfügbar). Keywords nach dem Start in der Google Search Console prüfen und Titel anpassen.
