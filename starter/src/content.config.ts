import { defineCollection } from 'astro:content';
import { postSchema, pageSchema, postsLoader, pagesLoader } from 'astro-theme-payanam/content';

export const collections = {
  posts: defineCollection({ loader: postsLoader(), schema: postSchema }),
  pages: defineCollection({ loader: pagesLoader(), schema: pageSchema }),
};
