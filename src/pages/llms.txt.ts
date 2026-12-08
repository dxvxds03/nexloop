// llms.txt (llmstxt.org): Google Search nutzt sie laut eigener Doku nicht, andere KI-Dienste teils schon. Schadet nicht. Artikel kommen automatisch aus der Collection.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/site';

const PAGES = [
  ['/hersteller/', 'Für Hersteller', 'Siegel „Built for Recycling“ für Batteriehersteller, OEMs und Verbauer, Stufen und Nutzen.'],
  ['/hersteller/preise/', 'Preise für Hersteller', 'Preise der Siegel-Stufen je Batteriemodell und Jahr.'],
  ['/recycler/', 'Für Recycler', 'Zelldaten der Hersteller pro Charge für Batterierecycler, verschlüsselt an die Anlage.'],
  ['/recycler/preise/', 'Preise für Recycler', 'Datenzugang und Anlagenmodule für Recyclingstandorte.'],
  ['/verbraucher/', 'Für Verbraucher', 'Was im Akku steckt, warum Recycling zählt, Batterie-Check.'],
  ['/siegel/', 'Das Siegel', 'Die vier Stufen von „Built for Recycling“.'],
];

export const GET: APIRoute = async () => {
  const posts = (await getCollection('wissen', (p) => !p.data.draft)).sort((a, b) => a.data.title.localeCompare(b.data.title, 'de'));
  const body = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    '## Seiten',
    ...PAGES.map(([p, t, d]) => `- [${t}](${SITE.url}${p}): ${d}`),
    '',
    '## Blog',
    ...posts.map((p) => `- [${p.data.title}](${SITE.url}/blog/${p.id}/): ${p.data.description}`),
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
