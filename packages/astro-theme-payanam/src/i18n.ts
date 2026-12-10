// SPDX-License-Identifier: MIT
// Interface words for the default language and the extra locales. Sites can change any word with locales.<code>.ui.
import config from 'virtual:payanam/config';

const WORDS = {
  en: {
    language: 'English',
    home: 'Home',
    posts: 'Posts',
    latestPosts: 'Latest posts',
    allPosts: 'All posts',
    noPosts: 'No posts yet.',
    published: 'Published',
    updated: 'Updated',
    minRead: '{n} min read',
    onThisPage: 'On this page',
    previousStop: '← Previous stop',
    nextStop: 'Next stop →',
    alsoIn: 'Also in {language}:',
    search: 'Search',
    share: 'Share',
    shareThisPost: 'Share this post',
    linkCopied: 'Link copied',
  },
  ta: {
    language: 'தமிழ்',
    home: 'முகப்பு',
    posts: 'பதிவுகள்',
    latestPosts: 'சமீபத்திய பதிவுகள்',
    allPosts: 'அனைத்துப் பதிவுகள்',
    noPosts: 'இன்னும் பதிவுகள் இல்லை.',
    published: 'வெளியீடு',
    updated: 'புதுப்பிப்பு',
    minRead: '{n} நிமிட வாசிப்பு',
    onThisPage: 'இந்தப் பக்கத்தில்',
    previousStop: '← முந்தைய நிறுத்தம்',
    nextStop: 'அடுத்த நிறுத்தம் →',
    alsoIn: 'தமிழிலும் படிக்க:',
    search: 'தேடல்',
    share: 'பகிர்',
    shareThisPost: 'இந்தப் பதிவைப் பகிர்',
    linkCopied: 'இணைப்பு நகலெடுக்கப்பட்டது',
  },
} as const;

export type WordKey = keyof (typeof WORDS)['en'];
export const defaultLang = () => config.lang ?? 'en';

/** A word in the given language (default: the site's), with {placeholders} filled in. */
export function t(key: WordKey, lang?: string, vars: Record<string, string | number> = {}): string {
  const l = lang ?? defaultLang();
  const own = config.locales?.[l]?.ui?.[key];
  const text = own ?? (WORDS as Record<string, Record<string, string>>)[l]?.[key] ?? WORDS.en[key];
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

/** The name of a language in itself: the locale's label, else the built-in name. */
export const languageName = (lang: string) => config.locales?.[lang]?.label ?? t('language', lang);

export const localeCodes = () => Object.keys(config.locales ?? {});
