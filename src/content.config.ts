/**
 * Content collections
 *
 * The site's content lives as files under src/content/. Each file is checked
 * against the schema below at build time, so a malformed file fails the build
 * instead of producing a broken page.
 *
 * Everything in src/content/ is published on the public site. Never add
 * members-only material here.
 */

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** An instant with an explicit UTC offset, e.g. "2026-07-09T11:00:00Z". */
const instant = z.string().datetime({ offset: true });

/** A web address (https://…) or a link within this site (/seekers#…). */
const link = z.string().refine((v) => /^(https?:\/\/|\/)\S+$/.test(v), {
  message: 'Must start with https://, http:// or /',
});

const dayOfWeek = z.enum([
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]);

const events = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/events' }),
  schema: z.object({
    id: z.string().uuid(),
    title: z.string().min(1),
    category: z.string().min(1),
    start_datetime: instant,
    end_datetime: instant,
    location: z.string(),
    description: z.string(),
    registration_link: link.optional(),
    image: z.string().optional(),
    is_recurring: z.boolean().default(false),
    recurrence_pattern: z.enum(['weekly', 'monthly']).optional(),
    days_of_week: z.array(dayOfWeek).optional(),
    week_of_month: z.enum(['First', 'Second', 'Third', 'Fourth', 'Last']).optional(),
  }),
});

const prayers = defineCollection({
  // The prayer text is the body of the Markdown file; it is shown as plain text.
  loader: glob({ pattern: '*.md', base: './src/content/prayers' }),
  schema: z.object({
    id: z.string().uuid(),
    author: z.string().min(1),
    category: z.string().min(1),
    tags: z.array(z.string()).optional(),
    language: z.string().default('en'),
  }),
});

const resources = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/resources' }),
  schema: z.object({
    id: z.number().int(),
    title: z.string().min(1),
    category: z.string().min(1),
    type: z.enum(['pdf', 'audio', 'video', 'link']),
    resource_url: link.optional(),
    description: z.string(),
    author: z.string().optional(),
    tags: z.array(z.string()).default([]),
    language: z.string().default('en'),
  }),
});

export const collections = { events, prayers, resources };
