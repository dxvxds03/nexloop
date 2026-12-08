// Strukturierte Daten für Wissensartikel: BlogPosting, BreadcrumbList und (falls vorhanden) FAQPage als ein @graph.
import type { CollectionEntry } from 'astro:content';
import { SITE } from '../../lib/site';

export function articleJsonLd(post: CollectionEntry<'wissen'>) {
  const d = post.data;
  const url = `${SITE.url}/wissen/${post.id}/`;
  const org = { '@type': 'Organization', '@id': `${SITE.url}/#organization`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon-512.png` };
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#artikel`,
      mainEntityOfPage: url,
      url,
      headline: d.title,
      description: d.description,
      inLanguage: 'de-DE',
      datePublished: d.date.toISOString().slice(0, 10),
      dateModified: (d.updated ?? d.date).toISOString().slice(0, 10),
      author: { '@type': 'Person', name: d.author, worksFor: { '@id': `${SITE.url}/#organization` } },
      publisher: org,
      image: `${SITE.url}${d.image ?? '/og-image.png'}`,
      isPartOf: { '@type': 'Blog', name: `${SITE.name} Wissen`, url: `${SITE.url}/wissen/` },
      ...(d.keywords ? { keywords: [d.keywords.primary, ...d.keywords.secondary].join(', '), about: d.keywords.primary } : {}),
      ...(d.sources.length ? { citation: d.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, publisher: s.publisher, url: s.url })) } : {}),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Start', item: `${SITE.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Wissen', item: `${SITE.url}/wissen/` },
        { '@type': 'ListItem', position: 3, name: d.title, item: url },
      ],
    },
  ];
  if (d.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: d.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export const SEGMENT_LABEL: Record<string, string> = {
  hersteller: 'Für Hersteller',
  recycler: 'Für Recycler',
  endkunde: 'Für Verbraucher',
  allgemein: 'Grundlagen',
};
