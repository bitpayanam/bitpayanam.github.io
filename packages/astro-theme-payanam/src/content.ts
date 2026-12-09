// SPDX-License-Identifier: MIT
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Frontmatter for files in src/content/posts. */
export const postSchema = z.object({
  title: z.string(),
  /** One sentence for lists and search engines. Left out, the post's opening words are used. */
  description: z.string().optional(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  /** Series id, e.g. "uds-in-10-stops". Posts with the same id are linked in order. */
  series: z.string().optional(),
  seriesTitle: z.string().optional(),
  seriesOrder: z.number().int().positive().optional(),
  pinned: z.boolean().default(false),
  draft: z.boolean().default(false),
  lang: z.string().optional(),
});

/** Frontmatter for files in src/content/pages (about, now, uses…). Each becomes /<file-name>/. */
export const pageSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  updated: z.coerce.date().optional(),
  /** Hidden pages are built only in `astro dev`, never published. */
  draft: z.boolean().default(false),
});

export const postsLoader = (base = './src/content/posts') =>
  glob({ pattern: '**/[^_]*.{md,mdx}', base });

export const pagesLoader = (base = './src/content/pages') =>
  glob({ pattern: '**/[^_]*.{md,mdx}', base });
