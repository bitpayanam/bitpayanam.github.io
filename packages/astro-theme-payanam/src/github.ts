// SPDX-License-Identifier: MIT
// Public GitHub stars, fetched once per build. Set GITHUB_TOKEN to raise the API rate limit.

export interface Star {
  repo: string;
  url: string;
  description?: string;
  language?: string;
  stars: number;
  pushedAt?: string;
}

const cache = new Map<string, Promise<Star[] | undefined>>();

export function starsOf(user: string): Promise<Star[] | undefined> {
  if (!cache.has(user)) cache.set(user, fetchStars(user));
  return cache.get(user)!;
}

async function fetchStars(user: string): Promise<Star[] | undefined> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'astro-theme-payanam',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const out: Star[] = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/starred?per_page=100&page=${page}`, {
        headers,
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
      const list = (await res.json()) as any[];
      for (const r of list) {
        if (r.private) continue;
        out.push({
          repo: r.full_name,
          url: r.html_url,
          description: r.description ?? undefined,
          language: r.language ?? undefined,
          stars: r.stargazers_count ?? 0,
          pushedAt: r.pushed_at ?? undefined,
        });
      }
      if (list.length < 100) break;
    }
    return out;
  } catch (err) {
    console.warn(`[payanam] Could not read GitHub stars for ${user} (${(err as Error).message}); /links/ shows links.yaml only.`);
    return undefined;
  }
}

export function compactCount(n: number): string {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return `${k < 10 ? k.toFixed(1).replace(/\.0$/, '') : Math.round(k)}k`;
}
