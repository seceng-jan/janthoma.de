import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

const date = z.coerce.date();
const link = z.object({ label: z.string(), href: z.url() });

/** src/data/talks.yaml – invited talks, conference presentations, seminars. */
const talks = defineCollection({
  loader: file('src/data/talks.yaml'),
  schema: z.object({
    title: z.string(),
    date,
    event: z.string(),
    location: z.string().optional(),
    kind: z.enum(['invited', 'conference', 'workshop', 'seminar', 'keynote', 'panel', 'other']).default('conference'),
    links: z.array(link).default([]),
  }),
});

/** src/data/podcasts.yaml – podcast episodes, interviews, other media. */
const podcasts = defineCollection({
  loader: file('src/data/podcasts.yaml'),
  schema: z.object({
    title: z.string(),
    date,
    show: z.string(),
    language: z.string().optional(),
    description: z.string().optional(),
    links: z.array(link).default([]),
  }),
});

/** src/data/service.yaml – program committees, reviewing, organisation, other roles. */
const service = defineCollection({
  loader: file('src/data/service.yaml'),
  schema: z.object({
    role: z.enum(['pc', 'reviewer', 'subreviewer', 'artifact', 'organizer', 'chair', 'editor', 'other']),
    label: z.string().optional(),
    venue: z.string(),
    years: z.array(z.number().int()).min(1),
    note: z.string().optional(),
    href: z.url().optional(),
  }),
});

/** src/data/news.yaml – short dated items for the home page. Markdown links allowed. */
const news = defineCollection({
  loader: file('src/data/news.yaml'),
  schema: z.object({ date, text: z.string() }),
});

/** src/data/publications.yaml – what dblp does not know: PDFs, code, awards. Keyed by dblp key. */
const pubExtras = defineCollection({
  loader: file('src/data/publications.yaml'),
  schema: z.object({
    award: z.string().optional(),
    venue: z.string().optional(),
    venueShort: z.string().optional(),
    preprintOf: z.string().optional(),
    links: z.array(link).default([]),
    hidden: z.boolean().default(false),
    // Entries not (yet) in dblp. Dropped automatically once dblp has a paper with the same title.
    title: z.string().optional(),
    authors: z.array(z.string()).optional(),
    year: z.number().int().optional(),
    kind: z.enum(['conference', 'journal', 'preprint', 'thesis', 'book', 'editorship', 'other']).optional(),
    url: z.url().optional(),
    doi: z.string().optional(),
  }),
});

export const collections = { talks, podcasts, service, news, pubExtras };
