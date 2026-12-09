// The starter and the theme must not carry the site owner's personal content or brand.
// Usage: node scripts/check-starter-clean.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['starter', 'packages/astro-theme-payanam'];
const SKIP = new Set(['node_modules', 'dist', '.astro']);
const FORBIDDEN = [/bitpayanam/i, /rakuram/i, /bit payanam/i, /kolam/i, /AUTOSAR/];
const ALLOW_IN = {};

const hits = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(astro|ts|mjs|js|md|mdx|css|json|svg|ya?ml)$/.test(p)) {
      const text = readFileSync(p, 'utf8');
      for (const re of FORBIDDEN) {
        if ((ALLOW_IN[p] ?? []).some((a) => a.source === re.source)) continue;
        if (re.test(text)) hits.push(`${p}: matches ${re}`);
      }
    }
  }
}
ROOTS.forEach(walk);

if (hits.length) {
  console.error('Personal content found in the template:\n' + hits.join('\n'));
  process.exit(1);
}
console.log('Starter and theme are free of personal content.');
