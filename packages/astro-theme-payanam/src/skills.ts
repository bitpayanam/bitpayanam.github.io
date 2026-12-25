// SPDX-License-Identifier: MIT
// Agent skills (option `skills`): the entries, what their metadata says, their history and a .zip of each folder.
import { getCollection, type CollectionEntry } from 'astro:content';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import config from 'virtual:payanam/config';

export type Skill = CollectionEntry<'skills'>;

export const skillsBase = () => `/${config.skills?.slug ?? 'skills'}`;
const sourceDir = () => resolve(process.cwd(), config.skills?.source ?? './src/content/skills');

export const SKILL_STATUS = { new: 'New', stable: 'Stable', experimental: 'Experimental', retired: 'Retired' } as const;
export type SkillStatus = keyof typeof SKILL_STATUS;

/** Skills by name; retired ones last. Empty when the option is off or the folder is missing. */
export async function getSkills(): Promise<Skill[]> {
  if (!config.skills) return [];
  let all: Skill[] = [];
  try {
    all = (await getCollection('skills')) ?? [];
  } catch {
    return [];
  }
  const retired = (s: Skill) => (s.data.metadata.status === 'retired' ? 1 : 0);
  return all.sort((a, b) => retired(a) - retired(b) || a.data.name.localeCompare(b.data.name));
}

const list = (v?: string) => (v ?? '').split(';').map((x) => x.trim()).filter(Boolean);

export interface SkillInfo {
  status?: SkillStatus;
  version?: string;
  stage?: string;
  areas: string[];
  input: string[];
  output: string[];
  example?: string;
  /** Trademarks, terms of use: shown at the end of the skill's page. */
  notice?: string;
}

export function skillInfo(skill: Skill): SkillInfo {
  const m = skill.data.metadata;
  const status = m.status?.toLowerCase();
  return {
    status: status && status in SKILL_STATUS ? (status as SkillStatus) : undefined,
    version: m.version,
    stage: m.stage,
    areas: list(m.area),
    input: list(m.input),
    output: list(m.output),
    example: m.example,
    notice: m.notice,
  };
}

/** Fills "{name}" in an install command or address. */
export const forSkill = (text: string, name: string) => text.replaceAll('{name}', name);

export interface Change {
  date: Date;
  text: string;
  skill: string;
}

let repoChecked: boolean | undefined;
/** History is read only when the skills folder sits at the top of its own repository, e.g. a clone of a skills repo. */
function ownRepository(): boolean {
  if (repoChecked !== undefined) return repoChecked;
  try {
    const top = execFileSync('git', ['-C', sourceDir(), 'rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    repoChecked = resolve(top) === resolve(sourceDir(), '..');
  } catch {
    repoChecked = false;
  }
  return repoChecked;
}

const historyCache = new Map<string, Change[]>();
/** What changed in a skill's folder, newest first, from its repository's commits. */
export function skillHistory(name: string): Change[] {
  if (historyCache.has(name)) return historyCache.get(name)!;
  let changes: Change[] = [];
  if (ownRepository()) {
    try {
      const out = execFileSync('git', ['-C', join(sourceDir(), name), 'log', '--no-merges', '--format=%cs%x09%s', '--', '.'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      const own = new RegExp(`^(?:(?:update|change|edit|improve)\\s+)?${name}(?:\\s+skill)?(?::\\s*|\\s+(?=v\\d+:))`, 'i');
      changes = out
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          const [date, ...rest] = line.split('\t');
          const subject = rest.join('\t').replace(own, '');
          return { date: new Date(`${date}T00:00:00Z`), text: /^v\d/.test(subject) ? subject : subject.charAt(0).toUpperCase() + subject.slice(1), skill: name };
        })
        .filter((c) => !/^chore\b/i.test(c.text) && !Number.isNaN(c.date.getTime()));
    } catch {
      changes = [];
    }
  }
  historyCache.set(name, changes);
  return changes;
}

/** The most recent changes across all skills. */
export function recentChanges(skills: Skill[], count = 5): Change[] {
  return skills
    .flatMap((s) => skillHistory(s.id))
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, count);
}

// ---- .zip of a skill's folder (deflate, no dependencies) ----
const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf: Uint8Array) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function filesIn(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesIn(p));
    else out.push(p);
  }
  return out;
}

/** The skill's folder as a .zip whose top folder is the skill's name, as skill uploads expect. */
export function skillZip(name: string): Uint8Array {
  const root = join(sourceDir(), name);
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  // A fixed time (1 Jan 2025, 00:00) keeps the file the same from build to build.
  const time = 0, date = ((2025 - 1980) << 9) | (1 << 5) | 1;
  for (const file of filesIn(root)) {
    const data = readFileSync(file);
    const packed = deflateRawSync(data, { level: 9 });
    const fname = Buffer.from(`${name}/${relative(root, file).split(sep).join('/')}`, 'utf8');
    const crc = crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(8, 8);
    head.writeUInt16LE(time, 10); head.writeUInt16LE(date, 12); head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(packed.length, 18); head.writeUInt32LE(data.length, 22); head.writeUInt16LE(fname.length, 26); head.writeUInt16LE(0, 28);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(time, 12); cen.writeUInt16LE(date, 14); cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(packed.length, 20);
    cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(fname.length, 28); cen.writeUInt32LE(0, 30); cen.writeUInt32LE(0, 34);
    cen.writeUInt32LE((0o100644 << 16) >>> 0, 38); cen.writeUInt32LE(offset, 42);
    locals.push(head, fname, packed);
    centrals.push(cen, fname);
    offset += head.length + fname.length + packed.length;
  }
  const central = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  const count = centrals.length / 2;
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(count, 8); end.writeUInt16LE(count, 10);
  end.writeUInt32LE(central.length, 12); end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...locals, central, end]));
}

/** A small, original mark for a skill: a 3 × 3 grid of dots with rings round some of them, chosen from its name. */
export function skillMarkRings(name: string): [number, number][] {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  const bit = (k: number) => (h >>> k) & 1;
  const rings: [number, number][] = [];
  // Mirrored left to right: corners above, corners below, top and bottom middle, the two sides.
  if (bit(0)) rings.push([0, 0], [2, 0]);
  if (bit(1)) rings.push([0, 2], [2, 2]);
  if (bit(2)) rings.push([1, 0]);
  if (bit(3)) rings.push([1, 2]);
  if (bit(4)) rings.push([0, 1], [2, 1]);
  if (rings.length < 2) rings.push([0, 0], [2, 0], [0, 2], [2, 2]);
  return rings;
}
