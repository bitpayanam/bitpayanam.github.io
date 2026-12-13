// SPDX-License-Identifier: MIT
// /skills/<name>.zip: the skill's folder, for apps that take a skill as an upload.
import { getSkills, skillZip } from '../../skills.ts';

export const prerender = true;

export async function getStaticPaths() {
  return (await getSkills()).filter((s) => !s.data.demo).map((s) => ({ params: { name: s.id } }));
}

export function GET({ params }: { params: { name: string } }) {
  return new Response(skillZip(params.name), { headers: { 'Content-Type': 'application/zip' } });
}
