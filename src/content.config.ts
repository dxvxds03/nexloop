import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Wissensartikel: eine Markdown-Datei pro Artikel in src/content/wissen/<slug>.md
const wissen = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/wissen' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),          // Meta-Beschreibung, max. ca. 155 Zeichen
    date: z.coerce.date(),
    segment: z.enum(['hersteller', 'recycler', 'endkunde', 'allgemein']),
    readingMinutes: z.number().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { wissen };
