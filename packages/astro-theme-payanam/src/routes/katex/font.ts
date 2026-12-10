// SPDX-License-Identifier: MIT
// KaTeX's WOFF2 fonts (SIL Open Font License 1.1), served next to its stylesheet.
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { APIContext } from 'astro';

export const prerender = true;

const fontsDir = () => join(dirname(createRequire(import.meta.url).resolve('katex/package.json')), 'dist', 'fonts');

export function getStaticPaths() {
  return readdirSync(fontsDir())
    .filter((f) => f.endsWith('.woff2'))
    .map((file) => ({ params: { file } }));
}

export function GET({ params }: APIContext) {
  const body = readFileSync(join(fontsDir(), String(params.file)));
  return new Response(body, { headers: { 'Content-Type': 'font/woff2' } });
}
