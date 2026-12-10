// SPDX-License-Identifier: MIT
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import config from 'virtual:payanam/config';
import { getPosts, excerpt } from '../utils.ts';

export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter((p) => !p.data.demo);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return rss({
    title: config.title,
    description: config.description,
    site: context.site ?? 'https://example.com',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? excerpt(post.body),
      pubDate: post.data.date,
      link: `${base}/posts/${post.id}/`,
      categories: post.data.tags,
    })),
    customData: `<language>${config.lang ?? 'en'}</language>`,
  });
}
