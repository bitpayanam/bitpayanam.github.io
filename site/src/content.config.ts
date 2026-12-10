import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader, linkSchema, linksLoader, pathSchema, pathsLoader, projectSchema, projectsLoader } from 'astro-theme-payanam/content';

export const collections = {
  posts: defineCollection({ loader: postsLoader(), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
  // Uncomment together with `links` in site.config.ts:
  // links: defineCollection({ loader: linksLoader(), schema: linkSchema }),
  // Uncomment together with `paths` in site.config.ts once the first path is written in src/content/paths/:
  // paths: defineCollection({ loader: pathsLoader(), schema: pathSchema }),
  // Uncomment together with `projects` in site.config.ts once the first project is in src/content/projects/:
  // projects: defineCollection({ loader: projectsLoader(), schema: projectSchema }),
};
