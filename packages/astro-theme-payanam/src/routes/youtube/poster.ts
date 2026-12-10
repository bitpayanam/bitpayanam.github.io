// SPDX-License-Identifier: MIT
// /_payanam/youtube/<id>.jpg: each video's still, fetched when the site is built, so readers load nothing from YouTube until they press play.
import type { APIContext } from 'astro';
import { videoIdsIn, videoInfo } from '../../video.ts';

export const prerender = true;

export async function getStaticPaths() {
  const ids = videoIdsIn();
  const withPoster = await Promise.all(ids.map(async (id) => ((await videoInfo(id)).poster ? id : undefined)));
  return withPoster.filter(Boolean).map((id) => ({ params: { id } }));
}

export async function GET({ params }: APIContext) {
  const { poster } = await videoInfo(params.id!);
  return new Response(poster, { headers: { 'Content-Type': 'image/jpeg' } });
}
