// SPDX-License-Identifier: MIT
import { glob, file } from 'astro/loaders';
import type { Loader, LoaderContext } from 'astro/loaders';
import { z } from 'astro/zod';
import type { SchemaContext } from 'astro/content/config';
import { parse as parseYaml } from 'yaml';

/** Reads a YAML list into a collection; each entry's id comes from `idOf`. */
const yamlList = (path: string, idOf: (e: Record<string, unknown>, i: number) => string) =>
  file(path, {
    parser: (text) => {
      const list = (parseYaml(text) ?? []) as Record<string, unknown>[];
      if (!Array.isArray(list)) throw new Error(`${path} must hold a YAML list`);
      return list.map((e, i) => ({ ...e, id: String(e.id ?? idOf(e, i)), position: i }));
    },
  });

/**
 * Frontmatter for files in src/content/posts. A function, as Astro allows, so that `cover` can take a
 * picture next to the post; pass it as it is: `schema: postSchema`.
 */
export const postSchema = ({ image }: SchemaContext) => z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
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
  /** Id of the post this one translates; links the two versions. */
  translationOf: z.string().optional(),
  /** Share image of your own for this post, e.g. "/images/my-post.png" in public/ or a full URL; replaces the drawn one. */
  image: z.string().optional(),
  /**
   * Show the author in the date line: true for the site's `author` (linked to `structuredData.authorUrl`,
   * else to /about/ when that page exists), or a name for a guest post. Off when left out.
   */
  author: z.union([z.boolean(), z.string().min(1)]).optional(),
  /**
   * A picture under the title, at the text's width, shown 16:9 (cropped from the centre). `src` is a file
   * next to the post, e.g. ./images/cover.png; `alt` describes it. Without `image`, it is also the share image.
   */
  cover: z
    .object({
      src: image(),
      alt: z.string().min(1, 'cover.alt describes the picture for people who cannot see it'),
      caption: z.string().optional(),
    })
    .optional(),
  /** Agent skills (their names) this post is about; it is listed on each one's page (option `skills`). */
  skills: z.array(z.string()).default([]),
  /** How sure the post is (option `confidence`): exploring, tested (tried for real) or settled. */
  confidence: z.enum(['exploring', 'tested', 'settled']).optional(),
  /** Questions to check yourself with at the end (option `checkYourself`); each answer stays folded until opened. */
  check: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  /** The post in two to four short lines, shown in a box before the text (option `inShort`). */
  inShort: z.array(z.string()).default([]),
});

/** Frontmatter for files in src/content/pages (about, now, uses…). Each becomes /<file-name>/. */
export const pageSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  title: z.string(),
  description: z.string().optional(),
  updated: z.coerce.date().optional(),
  /** Hidden pages are built only in `astro dev`, never published. */
  draft: z.boolean().default(false),
  /** Share image of your own for this page; replaces the drawn one. */
  image: z.string().optional(),
});

export const postsLoader = (base = './src/content/posts') =>
  glob({ pattern: '**/[^_]*.{md,mdx}', base });

export const pagesLoader = (base = './src/content/pages') =>
  glob({ pattern: '**/[^_]*.{md,mdx}', base });

/** One entry in links.yaml: a note on a starred repository (repo), or a link of its own (url + title). */
export const linkSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  /** GitHub repository as owner/name. */
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/).optional(),
  url: z.string().url().optional(),
  title: z.string().optional(),
  /** Your note, shown under the link. */
  note: z.string().optional(),
  /** Group heading on /links/. Links without a group go under "More". */
  group: z.string().optional(),
  /** Hide a starred repository from /links/. */
  hide: z.boolean().default(false),
  /** Set by the loader: the entry's place in the file. */
  position: z.number().default(0),
});

export const linksLoader = (path = './src/content/links.yaml') =>
  yamlList(path, (e, i) => String(e.repo ?? e.url ?? i));

/** A learning path: an ordered list of stops. A stop is a post id, or a planned stop not written yet. */
export const pathSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  title: z.string(),
  description: z.string().optional(),
  stops: z.array(
    z.union([
      z.string(),
      z.object({ post: z.string().optional(), title: z.string().optional(), note: z.string().optional() }),
    ]),
  ),
  order: z.number().default(0),
  draft: z.boolean().default(false),
});

export const pathsLoader = (base = './src/content/paths') => glob({ pattern: '**/*.md', base });

/** A project or lab build. Its Markdown body is the write-up. */
export const projectSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  title: z.string(),
  description: z.string().optional(),
  status: z.enum(['idea', 'active', 'paused', 'done']).default('idea'),
  started: z.coerce.date().optional(),
  hardware: z.array(z.string()).default([]),
  repo: z.string().url().optional(),
  /** Ids of posts about this project. */
  posts: z.array(z.string()).default([]),
  order: z.number().default(0),
  draft: z.boolean().default(false),
});

export const projectsLoader = (base = './src/content/projects') => glob({ pattern: '**/*.{md,mdx}', base });

/**
 * An agent skill: a folder holding a SKILL.md in the open Agent Skills format (name, description, optional license,
 * compatibility and metadata). The skills pages read these `metadata` keys, all strings, lists separated by ";":
 * version, status (new, stable, experimental, retired), stage, area, input, output and example.
 */
export const skillSchema = z
  .object({
    /** Set on entries that come from the demo content (option `demo`). */
    demo: z.boolean().optional(),
    name: z.string().regex(/^[a-z0-9-]{1,64}$/, 'name: lowercase letters, digits and hyphens, at most 64'),
    description: z.string().max(1024),
    license: z.string().optional(),
    compatibility: z.string().optional(),
    metadata: z.record(z.string(), z.coerce.string()).default({}),
  })
  .passthrough();

/** One entry per <folder>/SKILL.md under `base`; the entry's id is the folder's name. */
export const skillsLoader = (base = './src/content/skills') =>
  glob({ pattern: '*/SKILL.md', base, generateId: ({ entry }) => entry.split('/')[0] });

/** A garden note: short, linked with [[note-id]], tended over time. */
export const noteSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  title: z.string(),
  description: z.string().optional(),
  /** seed: rough · growing: being worked on · settled: stable. */
  stage: z.enum(['seed', 'growing', 'settled']).default('seed'),
  planted: z.coerce.date(),
  tended: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

export const notesLoader = (base = './src/content/notes') => glob({ pattern: '**/*.{md,mdx}', base });

/** A short "today I learned" entry. */
export const tilSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  title: z.string(),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});
export const tilLoader = (base = './src/content/til') => glob({ pattern: '**/*.{md,mdx}', base });

/** One stop on the journey timeline (journey.yaml). */
export const journeySchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  /** A year ("2019") or a date ("2019-06"). */
  when: z.union([z.string(), z.number()]).transform(String),
  title: z.string(),
  /** A short word for the kind of stop, e.g. work, learning, project. */
  kind: z.string().optional(),
  text: z.string().optional(),
  link: z.object({ label: z.string(), href: z.string() }).optional(),
  /** Set by the loader: the entry's place in the file. */
  position: z.number().default(0),
});
export const journeyLoader = (path = './src/content/journey.yaml') => yamlList(path, (_e, i) => `stop-${i + 1}`);

/** One question in questions.yaml: something you are trying to find out. `answer` is the id of the post that answers it. */
export const questionSchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  question: z.string(),
  answer: z.string().optional(),
  asked: z.coerce.date().optional(),
  position: z.number().default(0),
});
export const questionsLoader = (path = './src/content/questions.yaml') =>
  yamlList(path, (e) => String(e.question ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60));

/** One term in glossary.yaml. Its anchor on /glossary/ is the term in lower case with dashes. */
export const glossarySchema = z.object({
  /** Set on entries that come from the demo content (option `demo`). */
  demo: z.boolean().optional(),
  term: z.string(),
  abbr: z.string().optional(),
  definition: z.string(),
  /** Other terms to see, by their term. */
  see: z.array(z.string()).default([]),
  position: z.number().default(0),
});
export const glossaryLoader = (path = './src/content/glossary.yaml') =>
  yamlList(path, (e) => String(e.term ?? '').toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, ''));

/**
 * One collection from two loaders: your own entries, and demo entries (option `demo`) marked `demo: true`.
 * Each loader sees and replaces only its own entries. Without a demo loader this is just your own.
 */
export function withDemo(own: Loader | undefined, demo?: Loader | false): Loader {
  if (!demo) return own ?? { name: 'payanam-empty', load: async () => {} };
  const run = (l: Loader, ctx: LoaderContext, isDemo: boolean) => {
    const s = ctx.store;
    const mine = (id: string) => Boolean((s.get(id)?.data as { demo?: boolean } | undefined)?.demo) === isDemo;
    const store = new Proxy(s, {
      get(target, prop) {
        switch (prop) {
          case 'get': return (id: string) => (mine(id) ? s.get(id) : undefined);
          case 'has': return (id: string) => s.has(id) && mine(id);
          case 'keys': return () => s.keys().filter(mine);
          case 'values': return () => s.values().filter((e) => mine(e.id));
          case 'entries': return () => s.entries().filter(([id]) => mine(id));
          case 'delete': return (id: string) => { if (mine(id)) s.delete(id); };
          case 'clear': return () => { for (const id of s.keys()) if (mine(id)) s.delete(id); };
          case 'set': return (entry: Parameters<typeof s.set>[0]) =>
            s.set(isDemo ? { ...entry, data: { ...entry.data, demo: true } } : entry);
        }
        const v = Reflect.get(target, prop);
        return typeof v === 'function' ? v.bind(target) : v;
      },
    });
    return l.load({ ...ctx, store });
  };
  return {
    name: 'payanam-with-demo',
    load: async (ctx) => {
      if (own) await run(own, ctx, false);
      await run(demo, ctx, true);
    },
  };
}
