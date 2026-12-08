import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Wissensartikel: eine Markdown-Datei pro Artikel in src/content/wissen/<slug>.md
// Felder im Detail: src/content/wissen/README.md (wird nicht als Artikel geladen).
const segment = z.enum(['hersteller', 'recycler', 'endkunde', 'allgemein']);

const wissen = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!README.md'], base: './src/content/wissen' }),
  schema: z.object({
    title: z.string(),                // H1
    seoTitle: z.string().max(60).optional(), // <title>, ohne „| NEXLOOP“
    description: z.string(),          // Meta-Beschreibung, max. ca. 155 Zeichen
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    segment,
    readingMinutes: z.number().optional(),
    draft: z.boolean().default(false),
    teaser: z.string().optional(),
    hypotheses: z.array(z.string()).default([]),
    keywords: z.object({ primary: z.string(), secondary: z.array(z.string()).default([]) }).optional(),
    author: z.string(),               // Teammitglied (Namen wie in src/pages/impressum/_angaben.ts)
    image: z.string().startsWith('/').optional(),   // Artikelbild unter public/, z. B. /img/wissen/<slug>.webp (16:9, mind. 1600 px breit)
    imageAlt: z.string().optional(),  // Pflicht, sobald image gesetzt ist
    related: z.array(z.string()).default([]),
    cta: z
      .object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        segment,
        eyebrow: z.string(),
        heading: z.string(),
        text: z.string(),
        label: z.string(),
        href: z.string(),
      })
      .optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    sources: z
      .array(z.object({ title: z.string(), publisher: z.string(), url: z.string().url(), date: z.string() }))
      .default([]),
  }).refine((d) => !d.image || !!d.imageAlt, { message: 'imageAlt fehlt zum Artikelbild', path: ['imageAlt'] }),
});

export const collections = { wissen };
