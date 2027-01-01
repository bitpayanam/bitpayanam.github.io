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
    by: 'By',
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
    toTop: 'Back to top',
    demo: 'Demo',
    demoNote: 'Demo page: it shows how a feature of this site works, and will be removed.',
    linkCopied: 'Link copied',
    exploring: 'Exploring',
    tested: 'Tested',
    settled: 'Settled',
    exploringNote: 'Written while learning; parts may still change.',
    testedNote: 'Tried for real; the steps worked as written.',
    settledNote: 'Revisited since, and stable.',
    checkYourself: 'Check yourself',
    inShort: 'In short',
    readNext: 'Read next',
    latest: 'Latest',
    onTheRoad: 'On the road',
    series: 'Series',
    thisPost: '(this post)',
    planned: '(planned)',
  },
  ta: {
    language: 'தமிழ்',
    home: 'முகப்பு',
    posts: 'பதிவுகள்',
    latestPosts: 'சமீபத்திய பதிவுகள்',
    allPosts: 'அனைத்துப் பதிவுகள்',
    noPosts: 'இன்னும் பதிவுகள் இல்லை.',
    by: 'By',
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
    toTop: 'மேலே செல்ல',
    demo: 'மாதிரி',
    demoNote: 'மாதிரிப் பக்கம்: இந்தத் தளத்தின் ஒரு வசதி எப்படி வேலை செய்கிறது என்று காட்டுகிறது; பின்னர் நீக்கப்படும்.',
    linkCopied: 'இணைப்பு நகலெடுக்கப்பட்டது',
    exploring: 'கற்றுக்கொண்டிருக்கிறேன்',
    tested: 'சோதித்தது',
    settled: 'நிலையானது',
    exploringNote: 'கற்றுக்கொண்டிருக்கும்போது எழுதியது; சில பகுதிகள் மாறலாம்.',
    testedNote: 'நேரில் செய்து பார்த்தது; படிகள் எழுதியபடியே வேலை செய்தன.',
    settledNote: 'பின்னர் மீண்டும் பார்த்தது; நிலையானது.',
    checkYourself: 'உங்களைச் சோதித்துப் பாருங்கள்',
    inShort: 'சுருக்கமாக',
    readNext: 'அடுத்து படிக்க',
    latest: 'புதியவை',
    onTheRoad: 'பயணத்தில்',
    series: 'தொடர்',
    thisPost: '(இந்தப் பதிவு)',
    planned: '(பின் வரும் பதிவு)',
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
