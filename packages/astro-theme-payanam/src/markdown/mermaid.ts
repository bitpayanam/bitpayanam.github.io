// SPDX-License-Identifier: MIT
// Renders Mermaid diagrams to SVG at build time in a headless Chrome, so readers download no Mermaid script.
// Needs the optional packages `mermaid` and `playwright-core`, and an installed Chrome (GitHub's Ubuntu runners have one).
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { MermaidOptions } from '../config.ts';

type Page = { evaluate: (fn: any, arg?: any) => Promise<any>; addScriptTag: (o: { path: string }) => Promise<unknown> };
let session: Promise<{ page: Page; close: () => Promise<void> }> | undefined;
let queue: Promise<unknown> = Promise.resolve();

// Neutral colours matching the theme's default tokens; sites pass their own through `markdown.mermaid.light/dark`.
const LIGHT = {
  background: '#f6f7f9', primaryColor: '#ffffff', primaryBorderColor: '#545b66', primaryTextColor: '#16181d',
  secondaryColor: '#eef0f3', tertiaryColor: '#f6f7f9', lineColor: '#545b66', edgeLabelBackground: '#f6f7f9', fontSize: '15px',
};
const DARK = {
  darkMode: true, background: '#181c21', primaryColor: '#20252c', primaryBorderColor: '#a3aab5', primaryTextColor: '#e8eaee',
  secondaryColor: '#2a3038', tertiaryColor: '#181c21', lineColor: '#a3aab5', edgeLabelBackground: '#181c21', fontSize: '15px',
};

async function start(root: string, opts: MermaidOptions) {
  const req = createRequire(join(root, 'package.json'));
  let chromium: any;
  let mermaidFile: string;
  try {
    ({ chromium } = req('playwright-core'));
    mermaidFile = join(dirname(req.resolve('mermaid/package.json')), 'dist', 'mermaid.min.js');
  } catch (err) {
    throw new Error(`Mermaid diagrams need the packages \`mermaid\` and \`playwright-core\` (npm install -D mermaid@11 playwright-core): ${(err as Error).message}`);
  }
  const executablePath = opts.executablePath ?? process.env.CHROME_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({ path: mermaidFile });
  return { page, close: () => browser.close() };
}

/** Returns [lightSvg, darkSvg]. Calls are queued, so one browser page serves the whole build. */
export function renderMermaid(code: string, id: string, root: string, opts: MermaidOptions = {}): Promise<[string, string]> {
  const job = queue.then(async () => {
    session ??= start(root, opts);
    const { page } = await session;
    const variants = [
      { theme: 'base', themeVariables: { ...LIGHT, ...opts.light } },
      { theme: 'base', themeVariables: { ...DARK, ...opts.dark, darkMode: true } },
    ];
    return page.evaluate(
      async ({ code, id, variants }: { code: string; id: string; variants: object[] }) => {
        const m = (globalThis as any).mermaid;
        const out: string[] = [];
        for (const [i, v] of variants.entries()) {
          m.initialize({ startOnLoad: false, securityLevel: 'strict', fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', ...v });
          const { svg } = await m.render(`${id}-${i ? 'd' : 'l'}`, code);
          out.push(svg);
        }
        return out;
      },
      { code, id, variants },
    );
  });
  queue = job.catch(() => undefined);
  return job as Promise<[string, string]>;
}

export async function closeMermaid() {
  if (!session) return;
  const s = session;
  session = undefined;
  await (await s).close().catch(() => undefined);
}
