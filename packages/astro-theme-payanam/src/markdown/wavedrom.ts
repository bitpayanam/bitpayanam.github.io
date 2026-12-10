// SPDX-License-Identifier: MIT
// WaveDrom timing diagrams to SVG in Node. Colours are mapped to the theme's tokens so one SVG works in light and dark.
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const wavedrom = req('wavedrom');
const onml = req('onml');
const json5 = req('json5');

const DATA_FILLS = ['#ffffb4', '#ffe0b9', '#b9e0ff', '#ccfdfe', '#cdfdc5', '#f0c1fb', '#f5c2c0'];

export function renderWavedrom(source: string, index: number): string {
  const tree = wavedrom.renderAny(index, json5.parse(source), wavedrom.waveSkin);
  let svg: string = onml.s(tree);
  DATA_FILLS.forEach((c, i) => {
    const tint = i % 2 ? 'var(--ok)' : 'var(--accent)';
    svg = svg.replaceAll(`fill:${c}`, `fill:color-mix(in oklab, ${tint} ${14 + (i % 3) * 6}%, transparent)`);
  });
  return svg
    .replaceAll('font-family:Helvetica', 'font-family:var(--font);fill:currentColor')
    .replace(/(stroke|fill|color):#000\b/g, '$1:currentColor')
    .replace(/(stroke|fill|color):#111\b/g, '$1:currentColor')
    .replace(/(stroke|fill):#fff\b/g, '$1:var(--surface)')
    .replace(/(stroke|fill):white\b/g, '$1:var(--surface)')
    .replace(/(stroke|fill):#(aaa|888)\b/g, '$1:var(--muted)')
    .replace(/fill:#0041c4/g, 'fill:var(--accent)')
    .replace(/stroke:#0041c4/g, 'stroke:var(--accent)')
    .replace(/<svg /, '<svg focusable="false" ');
}
