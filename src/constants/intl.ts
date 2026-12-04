import type { Locale } from '@/types/intl';

export const LOCALES = ['ru', 'en'] as const satisfies readonly Locale[];

export const DEFAULT_LOCALE: Locale = 'ru';

export const DEFAULT_TIME_ZONE = 'Asia/Almaty';

export const INTL_TAGS = {
  ru: 'ru-RU',
  en: 'en-GB'
} as const satisfies Record<Locale, string>;

export const OG_LOCALES = {
  ru: 'ru_RU',
  en: 'en_US'
} as const satisfies Record<Locale, string>;

export const LOCALE_PREFIXES = {
  ru: '',
  en: '/en'
} as const satisfies Record<Locale, string>;

export const OTHER_LOCALE = {
  ru: 'en',
  en: 'ru'
} as const satisfies Record<Locale, Locale>;

export const JOURNAL_ORIGINAL = {
  'data-journal-original': '',
  lang: 'ru'
} as const;
