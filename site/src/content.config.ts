import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader, linkSchema, linksLoader, pathSchema, pathsLoader, projectSchema, projectsLoader, noteSchema, notesLoader, tilSchema, tilLoader, journeySchema, journeyLoader, glossarySchema, glossaryLoader } from 'astro-theme-payanam/content';

export const collections = {
  posts: defineCollection({ loader: postsLoader(), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
  // Uncomment together with `links` in site.config.ts:
  // links: defineCollection({ loader: linksLoader(), schema: linkSchema }),
  // Uncomment together with `paths` in site.config.ts once the first path is written in src/content/paths/:
  // paths: defineCollection({ loader: pathsLoader(), schema: pathSchema }),
  // Uncomment together with `projects` in site.config.ts once the first project is in src/content/projects/:
  // projects: defineCollection({ loader: projectsLoader(), schema: projectSchema }),
  // Uncomment together with `notes` in site.config.ts once the first note is in src/content/notes/:
  // notes: defineCollection({ loader: notesLoader(), schema: noteSchema }),
  // Page slots that are collections; uncomment each with its option in site.config.ts once it has content:
  // til: defineCollection({ loader: tilLoader(), schema: tilSchema }),            // src/content/til/*.md
  // journey: defineCollection({ loader: journeyLoader(), schema: journeySchema }), // src/content/journey.yaml
  // glossary: defineCollection({ loader: glossaryLoader(), schema: glossarySchema }), // src/content/glossary.yaml
};
