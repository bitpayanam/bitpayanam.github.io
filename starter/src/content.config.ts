import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader, linkSchema, linksLoader, pathSchema, pathsLoader, projectSchema, projectsLoader, noteSchema, notesLoader } from 'astro-theme-payanam/content';

export const collections = {
  posts: defineCollection({ loader: postsLoader(), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
  links: defineCollection({ loader: linksLoader(), schema: linkSchema }),
  paths: defineCollection({ loader: pathsLoader(), schema: pathSchema }),
  projects: defineCollection({ loader: projectsLoader(), schema: projectSchema }),
  notes: defineCollection({ loader: notesLoader(), schema: noteSchema }),
};
