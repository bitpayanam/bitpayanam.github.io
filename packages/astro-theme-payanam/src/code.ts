// SPDX-License-Identifier: MIT
// Code-block extras for Expressive Code: a language name in the frame, and line wrapping.
import type { ExpressiveCodePlugin } from 'astro-expressive-code';

/** Display names for common languages; others are shown as written in the code fence. */
const NAMES: Record<string, string> = {
  bash: 'Bash', sh: 'Shell', shell: 'Shell', shellscript: 'Shell', zsh: 'Zsh', fish: 'Fish', powershell: 'PowerShell', ps1: 'PowerShell',
  console: 'Console', bat: 'Batch', cmd: 'Batch',
  c: 'C', h: 'C', cpp: 'C++', 'c++': 'C++', hpp: 'C++', cs: 'C#', csharp: 'C#', rust: 'Rust', rs: 'Rust', go: 'Go', zig: 'Zig',
  python: 'Python', py: 'Python', java: 'Java', kotlin: 'Kotlin', kt: 'Kotlin', swift: 'Swift',
  js: 'JavaScript', javascript: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', jsx: 'JSX', ts: 'TypeScript', typescript: 'TypeScript', tsx: 'TSX',
  html: 'HTML', css: 'CSS', scss: 'SCSS', astro: 'Astro', vue: 'Vue', svelte: 'Svelte',
  json: 'JSON', jsonc: 'JSON', yaml: 'YAML', yml: 'YAML', toml: 'TOML', xml: 'XML', ini: 'INI', csv: 'CSV', env: '.env',
  md: 'Markdown', markdown: 'Markdown', mdx: 'MDX', sql: 'SQL', graphql: 'GraphQL',
  dockerfile: 'Dockerfile', docker: 'Dockerfile', make: 'Makefile', makefile: 'Makefile', cmake: 'CMake', nix: 'Nix',
  asm: 'Assembly', nasm: 'Assembly', 'arm': 'ARM assembly', verilog: 'Verilog', vhdl: 'VHDL', systemverilog: 'SystemVerilog',
  lua: 'Lua', ruby: 'Ruby', rb: 'Ruby', php: 'PHP', perl: 'Perl', r: 'R', matlab: 'MATLAB', diff: 'Diff', regex: 'Regex',
  'linker-script': 'Linker script', ld: 'Linker script', kconfig: 'Kconfig', dts: 'Device tree', devicetree: 'Device tree',
};
/** Fences that are plain text: no name shown. */
const PLAIN = new Set(['', 'text', 'txt', 'plaintext', 'plain', 'output', 'log', 'ansi']);

export const languageName = (lang: string) => NAMES[lang.toLowerCase()] ?? lang;

/** Shows the language in the frame of every code block that has no title of its own. */
export function pluginLanguageLabel(): ExpressiveCodePlugin {
  return {
    name: 'payanam-language-label',
    hooks: {
      preprocessCode: ({ codeBlock }) => {
        const { props, language } = codeBlock;
        if (props.title || props.frame === 'none' || PLAIN.has(language.toLowerCase())) return;
        props.title = languageName(language);
      },
    },
  };
}
