// SPDX-License-Identifier: MIT
// /_payanam/youtube.js: plays a video in place when its still is pressed.
import { videoScript } from '../../video.ts';

export const prerender = true;

export function GET() {
  return new Response(videoScript, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
