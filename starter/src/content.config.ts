import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader, linkSchema, linksLoader, pathSchema, pathsLoader, projectSchema, projectsLoader, noteSchema, notesLoader, tilSchema, tilLoader, journeySchema, journeyLoader, glossarySchema, glossaryLoader, questionSchema, questionsLoader, skillSchema, skillsLoader } from 'astro-theme-payanam/content';

export const collections = {
  posts: defineCollection({ loader: postsLoader(), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
  links: defineCollection({ loader: linksLoader(), schema: linkSchema }),
  paths: defineCollection({ loader: pathsLoader(), schema: pathSchema }),
  projects: defineCollection({ loader: projectsLoader(), schema: projectSchema }),
  notes: defineCollection({ loader: notesLoader(), schema: noteSchema }),
  til: defineCollection({ loader: tilLoader(), schema: tilSchema }),
  journey: defineCollection({ loader: journeyLoader(), schema: journeySchema }),
  glossary: defineCollection({ loader: glossaryLoader(), schema: glossarySchema }),
  questions: defineCollection({ loader: questionsLoader(), schema: questionSchema }),
  skills: defineCollection({ loader: skillsLoader(), schema: skillSchema }),
};
