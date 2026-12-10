// SPDX-License-Identifier: MIT
// Share images (1200×630 PNG) drawn when the site is built: an SVG of the title, rendered with resvg.
// Text is set in Noto Sans and Noto Sans Tamil (SIL Open Font License 1.1, from @fontsource), which resvg shapes properly.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';

const req = createRequire(import.meta.url);

/** WOFF 1.0 to a plain TrueType/OpenType file: unpack each table and write a normal table directory. */
export function woffToSfnt(woff: Buffer): Buffer {
  if (woff.toString('ascii', 0, 4) !== 'wOFF') throw new Error('not a WOFF file');
  const flavor = woff.readUInt32BE(4);
  const numTables = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const p = 44 + i * 20;
    const tag = woff.readUInt32BE(p);
    const offset = woff.readUInt32BE(p + 4);
    const compLength = woff.readUInt32BE(p + 8);
    const origLength = woff.readUInt32BE(p + 12);
    const checksum = woff.readUInt32BE(p + 16);
    const raw = woff.subarray(offset, offset + compLength);
    tables.push({ tag, checksum, data: compLength < origLength ? inflateSync(raw) : Buffer.from(raw) });
  }
  const entrySelector = Math.floor(Math.log2(numTables));
  const searchRange = 2 ** entrySelector * 16;
  const head = Buffer.alloc(12 + numTables * 16);
  head.writeUInt32BE(flavor, 0);
  head.writeUInt16BE(numTables, 4);
  head.writeUInt16BE(searchRange, 6);
  head.writeUInt16BE(entrySelector, 8);
  head.writeUInt16BE(numTables * 16 - searchRange, 10);
  let offset = head.length;
  const bodies: Buffer[] = [];
  tables.forEach((t, i) => {
    const r = 12 + i * 16;
    head.writeUInt32BE(t.tag, r);
    head.writeUInt32BE(t.checksum, r + 4);
    head.writeUInt32BE(offset, r + 8);
    head.writeUInt32BE(t.data.length, r + 12);
    const padded = Buffer.alloc((t.data.length + 3) & ~3);
    t.data.copy(padded);
    bodies.push(padded);
    offset += padded.length;
  });
  return Buffer.concat([head, ...bodies]);
}

// Text is shaped with HarfBuzz (correct Tamil conjuncts and vowel signs) and drawn as glyph outlines,
// so resvg only fills paths and no system fonts are involved.
type HbFont = { glyphToPath(g: number): string };
interface Face { font: HbFont; hb: any; upem: number }
let faces: Promise<Record<string, Face>> | undefined;

function fontBuffer(pkg: string, file: string): Buffer {
  const cache = join(process.cwd(), 'node_modules', '.cache', 'payanam-og');
  mkdirSync(cache, { recursive: true });
  const out = join(cache, file.replace(/\.woff$/, '.ttf'));
  if (!existsSync(out)) writeFileSync(out, woffToSfnt(readFileSync(join(dirname(req.resolve(`${pkg}/package.json`)), 'files', file))));
  return readFileSync(out);
}

function loadFaces(): Promise<Record<string, Face>> {
  faces ??= (async () => {
    const hb: any = await import('harfbuzzjs');
    const make = (pkg: string, file: string): Face => {
      const buf = fontBuffer(pkg, file);
      const face = new hb.Face(new hb.Blob(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
      return { font: new hb.Font(face), hb, upem: face.upem };
    };
    return {
      'latin-400': make('@fontsource/noto-sans', 'noto-sans-latin-400-normal.woff'),
      'latin-700': make('@fontsource/noto-sans', 'noto-sans-latin-700-normal.woff'),
      'ext-400': make('@fontsource/noto-sans', 'noto-sans-latin-ext-400-normal.woff'),
      'ext-700': make('@fontsource/noto-sans', 'noto-sans-latin-ext-700-normal.woff'),
      'tamil-400': make('@fontsource/noto-sans-tamil', 'noto-sans-tamil-tamil-400-normal.woff'),
      'tamil-700': make('@fontsource/noto-sans-tamil', 'noto-sans-tamil-tamil-700-normal.woff'),
    };
  })();
  return faces;
}

const isTamil = (c: number) => c >= 0x0b80 && c <= 0x0bff;
const isLatin = (c: number) => c <= 0xff || (c >= 0x2000 && c <= 0x206f) || c === 0x20ac || c === 0x2122 || c === 0x2212;
const scriptOf = (ch: string) => {
  const c = ch.codePointAt(0)!;
  return isTamil(c) || c === 0x200c || c === 0x200d ? 'tamil' : isLatin(c) ? 'latin' : 'ext';
};

/** Split into runs of one font each; spaces join the run they sit in. */
function fontRuns(text: string): { script: string; text: string }[] {
  const out: { script: string; text: string }[] = [];
  for (const ch of text) {
    const sc = ch === ' ' && out.length ? out[out.length - 1].script : scriptOf(ch);
    if (out.length && out[out.length - 1].script === sc) out[out.length - 1].text += ch;
    else out.push({ script: sc, text: ch });
  }
  return out;
}

interface Shaped { width: number; svg: (x: number, y: number, fill: string) => string }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function shape(text: string, size: number, weight: 400 | 700): Promise<Shaped> {
  const all = await loadFaces();
  const glyphs: { d: string; x: number; y: number; scale: number }[] = [];
  let pen = 0;
  for (const run of fontRuns(text)) {
    const f = all[`${run.script}-${weight}`];
    const buffer = new f.hb.Buffer();
    buffer.addText(run.text);
    buffer.guessSegmentProperties();
    f.hb.shape(f.font, buffer);
    const scale = size / f.upem;
    const infos = buffer.getGlyphInfos();
    const pos = buffer.getGlyphPositions();
    infos.forEach((g: { codepoint: number }, i: number) => {
      const p = pos[i];
      const d = f.font.glyphToPath(g.codepoint);
      if (d) glyphs.push({ d, x: pen + p.xOffset * scale, y: p.yOffset * scale, scale });
      pen += p.xAdvance * scale;
    });
  }
  return {
    width: pen,
    svg: (x, y, fill) =>
      `<g fill="${fill}">${glyphs
        .map((g) => `<path transform="translate(${(x + g.x).toFixed(2)} ${(y - g.y).toFixed(2)}) scale(${g.scale.toFixed(5)} ${(-g.scale).toFixed(5)})" d="${g.d}"/>`)
        .join('')}</g>`,
  };
}

/** Greedy word wrap with real widths; long titles step the size down before they need more than `maxLines`. */
async function wrap(text: string, maxWidth: number, sizes: number[], maxLines: number): Promise<{ size: number; lines: string[] }> {
  for (const size of sizes) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (line && (await shape(next, size, 700)).width > maxWidth) { lines.push(line); line = w; } else line = next;
    }
    if (line) lines.push(line);
    const last = size === sizes[sizes.length - 1];
    const limit = last ? maxLines + 1 : maxLines;
    if (lines.length <= maxLines || last) {
      if (lines.length > limit) {
        lines.length = limit;
        lines[limit - 1] = lines[limit - 1].replace(/\s*\S*$/, '') + '…';
      }
      return { size, lines };
    }
  }
  return { size: sizes[0], lines: [text] };
}

export interface OgCard {
  title: string;
  site: string;
  /** Small line above the title, e.g. "Path · stop 2 of 5". */
  kicker?: string;
  /** Bottom line, e.g. date and tags. */
  meta?: string;
  domain?: string;
  lang?: string;
}

export interface OgStyle {
  background: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  /** Raw SVG for the logo (any viewBox), drawn 44 px high. */
  logo?: string;
  /** false: no corner pattern; a string: your own SVG for the top-right corner. */
  pattern?: boolean | string;
  /** Width and height of the corner drawing, in px of the 1200×630 image. */
  patternSize?: number;
  /**
   * "left": title along the left edge, as wide as the image. "centre": everything in the middle 600 px, which
   * survives the square and near-square crops chat apps make; the corner drawing then frames it from two corners.
   */
  layout?: 'left' | 'centre';
}

/** The theme's neutral corner: a dot grid with loops between the dots. */
function defaultPattern(s: OgStyle): string {
  let dots = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) dots += `<circle cx="${60 + c * 60}" cy="${60 + r * 60}" r="5"/>`;
  return `<svg viewBox="0 0 300 300"><g fill="${s.accent}" opacity="0.55">${dots}</g><g fill="none" stroke="${s.accent2}" stroke-width="4" stroke-linecap="round" opacity="0.6"><path d="M90 30c45 0 60 60 60 60s15 60 60 60 60-60 60-60"/><path d="M30 150c0-45 60-60 60-60s60-15 60-60"/><path d="M90 270c0-60 60-60 60-60s60 0 60 60"/></g></svg>`;
}

/** The SVG's viewBox and inner markup, with the page's colour variables replaced by the image's colours. */
const inner = (svg: string, s: OgStyle) => {
  const vb = svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 100 100';
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/var\(--accent\)/g, s.accent)
    .replace(/var\(--ok\)/g, s.accent2)
    .replace(/var\(--(text|fg)\)/g, s.text)
    .replace(/var\(--muted\)/g, s.muted)
    .replace(/var\(--(bg|surface)\)/g, s.background)
    .replace(/currentColor/g, s.text);
  return { vb, body };
};

export async function ogPng(card: OgCard, style: OgStyle): Promise<Buffer> {
  if (style.layout === 'centre') return ogPngCentre(card, style);
  const W = 1200, H = 630, PAD = 72;
  const hasPattern = style.pattern !== false;
  const S = Math.max(80, Math.min(400, style.patternSize ?? 200));
  // A large corner reaches down into the title's lines; a small one sits beside the site name.
  const titleWidth = W - 2 * PAD - (hasPattern && S > 240 ? S - 210 : 0);
  const { size, lines } = await wrap(card.title, titleWidth, [68, 60, 52, 46], 3);
  const lineH = Math.round(size * (lines.some((l) => /[\u0B80-\u0BFF]/.test(l)) ? 1.4 : 1.22));
  const metaY = H - PAD;
  const titleBottom = metaY - 64;
  const titleTop = titleBottom - (lines.length - 1) * lineH;
  const kickerY = titleTop - size - 18;
  const pat = typeof style.pattern === 'string' ? inner(style.pattern, style) : hasPattern ? inner(defaultPattern(style), style) : undefined;
  const logo = style.logo ? inner(style.logo, style) : undefined;
  const site = await shape(card.site, 28, 700);
  const kicker = card.kicker ? await shape(card.kicker, 26, 700) : undefined;
  const titleLines = await Promise.all(lines.map((l) => shape(l, size, 700)));
  const meta = card.meta ? await shape(card.meta, 26, 400) : undefined;
  const domain = card.domain ? await shape(card.domain, 26, 400) : undefined;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${style.background}"/>
  ${pat ? `<svg x="${W - S * 0.92}" y="${-S * 0.08}" width="${S}" height="${S}" viewBox="${pat.vb}">${pat.body}</svg>` : ''}
  ${logo ? `<svg x="${PAD}" y="${PAD}" width="44" height="44" viewBox="${logo.vb}">${logo.body}</svg>` : `<circle cx="${PAD + 22}" cy="${PAD + 22}" r="18" fill="none" stroke="${style.text}" stroke-width="3"/><circle cx="${PAD + 22}" cy="${PAD + 22}" r="6" fill="${style.accent}"/>`}
  ${site.svg(PAD + 62, PAD + 32, style.text)}
  ${kicker ? kicker.svg(PAD, kickerY, style.accent2) : ''}
  ${titleLines.map((t, i) => t.svg(PAD, titleTop + i * lineH, style.text)).join('\n  ')}
  ${meta ? meta.svg(PAD, metaY, style.muted) : ''}
  ${domain ? domain.svg(W - PAD - domain.width, metaY, style.muted) : ''}
  <rect y="${H - 10}" width="${W}" height="10" fill="${style.accent}"/>
</svg>`;
  return new Resvg(svg, { font: { loadSystemFonts: false }, fitTo: { mode: 'original' } }).render().asPng();
}

/** The centred layout: site, kicker, title and meta in the middle 600 px; the corner drawing top right and bottom left. */
async function ogPngCentre(card: OgCard, style: OgStyle): Promise<Buffer> {
  const W = 1200, H = 630, SAFE = 600;
  const S = Math.max(80, Math.min(400, style.patternSize ?? 200));
  const { size, lines } = await wrap(card.title, SAFE, [60, 54, 48, 42], 3);
  const lineH = Math.round(size * (lines.some((l) => /[\u0B80-\u0BFF]/.test(l)) ? 1.4 : 1.22));
  const pat = typeof style.pattern === 'string' ? inner(style.pattern, style) : style.pattern !== false ? inner(defaultPattern(style), style) : undefined;
  const logo = style.logo ? inner(style.logo, style) : undefined;
  const site = await shape(card.site, 28, 700);
  const kicker = card.kicker ? await shape(card.kicker, 24, 700) : undefined;
  const titleLines = await Promise.all(lines.map((l) => shape(l, size, 700)));
  // Link previews show the site's address themselves, so the centred layout leaves it out; the line stays within 600 px.
  let meta = card.meta ? await shape(card.meta, 24, 400) : undefined;
  if (meta && meta.width > SAFE) meta = await shape(card.meta!, Math.floor((24 * SAFE) / meta.width), 400);
  // The block of kicker + title sits in the middle, between the site row and the meta row.
  const top = 72, siteY = top + 32, metaY = H - 62;
  const blockH = (kicker ? 24 + 22 : 0) + size + (lines.length - 1) * lineH;
  const blockTop = (siteY + 30 + metaY - 30) / 2 - blockH / 2;
  const kickerY = blockTop + 24;
  const titleTop = blockTop + (kicker ? 24 + 22 : 0) + size * 0.82;
  const cx = (w: number) => (W - w) / 2;
  const siteW = 44 + 16 + site.width;
  const siteX = cx(siteW);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${style.background}"/>
  ${pat ? `<svg x="${W - S * 0.92}" y="${-S * 0.08}" width="${S}" height="${S}" viewBox="${pat.vb}">${pat.body}</svg>
  <g transform="rotate(180 ${S * 0.42} ${H - S * 0.42})"><svg x="${-S * 0.08}" y="${H - S * 0.92}" width="${S}" height="${S}" viewBox="${pat.vb}">${pat.body}</svg></g>` : ''}
  ${logo ? `<svg x="${siteX}" y="${top}" width="44" height="44" viewBox="${logo.vb}">${logo.body}</svg>` : `<circle cx="${siteX + 22}" cy="${top + 22}" r="18" fill="none" stroke="${style.text}" stroke-width="3"/><circle cx="${siteX + 22}" cy="${top + 22}" r="6" fill="${style.accent}"/>`}
  ${site.svg(siteX + 60, siteY, style.text)}
  ${kicker ? kicker.svg(cx(kicker.width), kickerY, style.accent2) : ''}
  ${titleLines.map((t, i) => t.svg(cx(t.width), titleTop + i * lineH, style.text)).join('\n  ')}
  ${meta ? meta.svg(cx(meta.width), metaY, style.muted) : ''}
  <rect x="${(W - SAFE) / 2}" y="${H - 10}" width="${SAFE}" height="10" rx="5" fill="${style.accent}"/>
</svg>`;
  return new Resvg(svg, { font: { loadSystemFonts: false }, fitTo: { mode: 'original' } }).render().asPng();
}
