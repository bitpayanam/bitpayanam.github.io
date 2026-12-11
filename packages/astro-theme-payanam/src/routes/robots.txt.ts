// SPDX-License-Identifier: MIT
// /robots.txt (option seo.robots): every crawler may visit; the sitemap is named so crawlers find it without being told.
import type { APIContext } from 'astro';
import { href } from '../utils.ts';

export function GET({ site }: APIContext) {
  const sitemap = site ? new URL(href('/sitemap-index.xml'), site).href : href('/sitemap-index.xml');
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
