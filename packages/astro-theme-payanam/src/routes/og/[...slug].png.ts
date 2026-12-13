// SPDX-License-Identifier: MIT
// /og/<page>.png: a 1200×630 share image for the home page, posts, pages, notes, paths, projects and skills.
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import config from 'virtual:payanam/config';
import { ogPng, type OgCard } from '../../og.ts';
import { getAllPosts, getPaths, getProjects, projectsBase, formatDate, reservedPageIds, localeOf } from '../../utils.ts';
import { getNotes, STAGES } from '../../garden.ts';
import { getSkills, skillsBase } from '../../skills.ts';

export const prerender = true;

export async function getStaticPaths() {
  // One image of the site's own for every page: nothing to draw.
  if (typeof config.ogImage === 'object' && config.ogImage.image) return [];
  const cards: { slug: string; card: Omit<OgCard, 'site' | 'domain'> }[] = [];
  cards.push({ slug: 'index', card: { title: config.description ?? config.title, kicker: config.tagline } });
  const paths = await getPaths();
  for (const post of await getAllPosts()) {
    // A post with a share image of its own, or a cover (which becomes its share image), needs no drawn one.
    if (post.data.image || post.data.cover) continue;
    const onPath = paths.flatMap((p) => p.stops.filter((s) => s.post?.id === post.id).map((s) => `Stop ${s.n} of ${p.stops.length} · ${p.entry.data.title}`))[0];
    cards.push({
      slug: `posts/${post.id}`,
      card: { title: post.data.title, kicker: onPath, meta: [formatDate(post.data.date, localeOf(post)), ...post.data.tags.slice(0, 3)].join(' · '), lang: post.data.lang },
    });
  }
  const reserved = reservedPageIds();
  for (const page of await getCollection('pages', ({ id, data }) => !data.draft && !data.image && !reserved.has(id))) {
    cards.push({ slug: page.id, card: { title: page.data.title } });
  }
  for (const n of await getNotes()) {
    cards.push({ slug: `notes/${n.id}`, card: { title: n.data.title, kicker: `Note · ${STAGES[n.data.stage]}`, meta: formatDate(n.data.tended ?? n.data.planted) } });
  }
  for (const p of paths) {
    cards.push({ slug: `paths/${p.entry.id}`, card: { title: p.entry.data.title, kicker: 'Path', meta: `${p.written} of ${p.stops.length} stops` } });
  }
  for (const p of await getProjects()) {
    cards.push({ slug: `${projectsBase().slice(1)}/${p.id}`, card: { title: p.data.title, kicker: config.projects?.title ?? 'Project' } });
  }
  for (const s of await getSkills()) {
    cards.push({ slug: `${skillsBase().slice(1)}/${s.id}`, card: { title: s.data.name, kicker: config.skills?.title ?? 'Skill' } });
  }
  return cards.map(({ slug, card }) => ({ params: { slug }, props: { card } }));
}

export async function GET({ props, site }: APIContext) {
  const o = typeof config.ogImage === 'object' ? config.ogImage : {};
  const png = await ogPng(
    { ...(props.card as OgCard), site: config.title, domain: o.domain ?? site?.host },
    {
      background: o.background ?? '#f6f7f9',
      text: o.text ?? '#16181d',
      muted: o.muted ?? '#545b66',
      accent: o.accent ?? '#1d5bbf',
      accent2: o.accent2 ?? '#1f6f4a',
      logo: config.logoSvg,
      pattern: o.pattern ?? false,
      patternSize: o.patternSize,
      layout: o.layout,
    },
  );
  return new Response(await smaller(png), { headers: { 'Content-Type': 'image/png' } });
}

/**
 * Share images are flat colours and text, so an 8-bit palette PNG looks the same at about 40 % of the size.
 * Uses sharp, which Astro installs for its images; without it the image is sent as drawn.
 */
async function smaller(png: Uint8Array): Promise<Uint8Array> {
  try {
    const sharp = (await import('sharp')).default;
    const out = await sharp(png).png({ palette: true, colours: 256, effort: 10, compressionLevel: 9 }).toBuffer();
    return out.length < png.length ? new Uint8Array(out) : png;
  } catch {
    return png;
  }
}
