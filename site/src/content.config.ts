import { existsSync } from 'node:fs';
import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader, linkSchema, linksLoader, pathSchema, pathsLoader, projectSchema, projectsLoader, noteSchema, notesLoader, tilSchema, tilLoader, journeySchema, journeyLoader, glossarySchema, glossaryLoader, questionSchema, questionsLoader, skillSchema, skillsLoader, withDemo } from 'astro-theme-payanam/content';
import siteConfig from '../site.config.ts';

// While `demo` is set in site.config.ts, each collection also lists the starter's demo entries, marked as demo.
// A section of your own starts when its folder or file below exists; uncomment its option in site.config.ts then.
const demo = siteConfig.demo?.content;
const SKILLS = siteConfig.skills?.source ?? './src/content/skills';
const own = <T,>(path: string, loader: () => T) => (existsSync(path) ? loader() : undefined);

export const collections = {
  posts: defineCollection({ loader: withDemo(postsLoader(), demo && postsLoader(`${demo}/posts`)), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
  ...(demo || existsSync('./src/content/paths')
    ? { paths: defineCollection({ loader: withDemo(own('./src/content/paths', pathsLoader), demo && pathsLoader(`${demo}/paths`)), schema: pathSchema }) }
    : {}),
  ...(demo || existsSync('./src/content/projects')
    ? { projects: defineCollection({ loader: withDemo(own('./src/content/projects', projectsLoader), demo && projectsLoader(`${demo}/projects`)), schema: projectSchema }) }
    : {}),
  ...(demo || existsSync('./src/content/notes')
    ? { notes: defineCollection({ loader: withDemo(own('./src/content/notes', notesLoader), demo && notesLoader(`${demo}/notes`)), schema: noteSchema }) }
    : {}),
  ...(demo || existsSync('./src/content/til')
    ? { til: defineCollection({ loader: withDemo(own('./src/content/til', tilLoader), demo && tilLoader(`${demo}/til`)), schema: tilSchema }) }
    : {}),
  ...(demo || existsSync('./src/content/journey.yaml')
    ? { journey: defineCollection({ loader: withDemo(own('./src/content/journey.yaml', journeyLoader), demo && journeyLoader(`${demo}/journey.yaml`)), schema: journeySchema }) }
    : {}),
  ...(demo || existsSync('./src/content/glossary.yaml')
    ? { glossary: defineCollection({ loader: withDemo(own('./src/content/glossary.yaml', glossaryLoader), demo && glossaryLoader(`${demo}/glossary.yaml`)), schema: glossarySchema }) }
    : {}),
  ...(demo || existsSync('./src/content/questions.yaml')
    ? { questions: defineCollection({ loader: withDemo(own('./src/content/questions.yaml', questionsLoader), demo && questionsLoader(`${demo}/questions.yaml`)), schema: questionSchema }) }
    : {}),
  // Agent skills from a clone of bitpayanam/SKILLS (fetched by `npm run skills`, part of dev and build).
  ...(existsSync(SKILLS) ? { skills: defineCollection({ loader: skillsLoader(SKILLS), schema: skillSchema }) } : {}),
  links: defineCollection({ loader: withDemo(linksLoader(), demo && linksLoader(`${demo}/links.yaml`)), schema: linkSchema }),
};
