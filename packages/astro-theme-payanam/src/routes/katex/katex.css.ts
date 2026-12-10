// SPDX-License-Identifier: MIT
// KaTeX's stylesheet (MIT) with WOFF2 fonts only; linked from pages that contain maths.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

export const prerender = true;

export function GET() {
  const dir = join(dirname(createRequire(import.meta.url).resolve('katex/package.json')), 'dist');
  const css = readFileSync(join(dir, 'katex.min.css'), 'utf8')
    // Every current browser reads WOFF2, so the WOFF and TTF fallbacks are dropped.
    .replace(/,url\(fonts\/[^)]+\.woff\) format\("woff"\)/g, '')
    .replace(/,url\(fonts\/[^)]+\.ttf\) format\("truetype"\)/g, '');
  return new Response(css, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
}
