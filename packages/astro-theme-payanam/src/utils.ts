// SPDX-License-Identifier: MIT
import { getCollection, type CollectionEntry } from 'astro:content';
import config from 'virtual:payanam/config';

export type Post = CollectionEntry<'posts'>;

/** Prefix a site-relative path with the configured base, so the site also works under /repo-name/. */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^[a-z]+:/i.test(path) || path.startsWith('#')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

/** The extra locale a post belongs to (its `lang` is one of `locales`), or undefined for the default language. */
export function localeOf(post: Post): string | undefined {
  const l = post.data.lang;
  return l && config.locales && l in config.locales ? l : undefined;
}

/** A post's URL slug: its id without a leading locale folder (posts/ta/x.md → x). */
export function postSlug(post: Post): string {
  const loc = localeOf(post);
  return loc ? post.id.replace(new RegExp(`^${loc}/`), '') : post.id;
}

/** A post's page: /posts/<id>/, or /<locale>/posts/<slug>/ for posts in an extra locale. */
export function postUrl(post: Post): string {
  const loc = localeOf(post);
  return href(loc ? `/${loc}/posts/${postSlug(post)}/` : `/posts/${post.id}/`);
}

/** Published posts in every language, newest first. Drafts show in `astro dev` only. */
export async function getAllPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Published posts in one language (default: the site's), newest first. Without `locales` this is every post. */
export async function getPosts(locale?: string): Promise<Post[]> {
  return (await getAllPosts()).filter((p) => localeOf(p) === locale);
}

/** The same post in another language: linked by `translationOf` in either direction. */
export function translationsOf(post: Post, all: Post[]): Post[] {
  const root = post.data.translationOf ?? post.id;
  return all.filter((p) => p.id !== post.id && (p.id === root || p.data.translationOf === root));
}

export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
}

/** Plain-text opening of a Markdown body, for meta descriptions and feeds. */
export function excerpt(body = '', max = 160): string {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#{1,6}\s.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#|\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,.;:]$/, '') + '…';
}

export function readingMinutes(body = ''): number {
  const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(date: Date, lang = 'en'): string {
  return date.toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'ta' ? 'ta-IN' : lang, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Other posts in the same series, in order. */
export function seriesOf(post: Post, all: Post[]): Post[] {
  if (!post.data.series) return [];
  return all
    .filter((p) => p.data.series === post.data.series)
    .sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0));
}

/** Page names that a switched-on theme route renders itself, so /[slug] must skip them. */
export function reservedPageIds(): Set<string> {
  const ids = new Set<string>();
  if (config.privacy) ids.add('privacy');
  if (config.links) ids.add('links');
  if (config.paths) ids.add('paths');
  if (config.projects) ids.add(config.projects.slug ?? 'projects');
  if (config.skills) ids.add(config.skills.slug ?? 'skills');
  if (config.notes) ids.add('notes');
  if (config.til) ids.add('til');
  if (config.journey) ids.add('journey');
  if (config.glossary) ids.add('glossary');
  if (config.slashes) ids.add('slashes');
  for (const code of Object.keys(config.locales ?? {})) ids.add(code);
  return ids;
}

export interface PathStop {
  n: number;
  title: string;
  post?: Post;
  note?: string;
}
export interface PathInfo {
  entry: CollectionEntry<'paths'>;
  stops: PathStop[];
  written: number;
  status: 'planned' | 'in-progress' | 'complete';
}

/** Learning paths with their stops resolved to posts (empty when paths are switched off). */
export async function getPaths(): Promise<PathInfo[]> {
  if (!config.paths) return [];
  const posts = await getAllPosts();
  const byId = new Map(posts.map((p) => [p.id, p]));
  const entries = await getCollection('paths', ({ data }) => import.meta.env.DEV || !data.draft);
  return entries
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title))
    .map((entry) => {
      const stops: PathStop[] = entry.data.stops.map((s, i) => {
        const id = typeof s === 'string' ? s : s.post;
        const post = id ? byId.get(id) : undefined;
        const title = post?.data.title ?? (typeof s === 'string' ? s : s.title ?? s.post ?? `Stop ${i + 1}`);
        return { n: i + 1, title, post, note: typeof s === 'string' ? undefined : s.note };
      });
      const written = stops.filter((s) => s.post).length;
      const status = written === 0 ? 'planned' : written === stops.length ? 'complete' : 'in-progress';
      return { entry, stops, written, status };
    });
}

export const PATH_STATUS = { planned: 'Planned', 'in-progress': 'In progress', complete: 'Complete' } as const;

export const PROJECT_STATUS = {
  active: 'Active',
  paused: 'Paused',
  idea: 'Idea',
  done: 'Done',
} as const;
/** Order of the groups on the projects page. */
export const PROJECT_GROUPS = [
  ['active', 'Active'],
  ['paused', 'Paused'],
  ['idea', 'Ideas'],
  ['done', 'Done'],
] as const;

export const projectsBase = () => `/${config.projects?.slug ?? 'projects'}`;

export async function getProjects(): Promise<CollectionEntry<'projects'>[]> {
  if (!config.projects) return [];
  return (await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft)).sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}
