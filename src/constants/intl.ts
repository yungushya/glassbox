import { routing } from '@/contexts/intl/routing';

import type { TLocale } from '@/types/intl';

export const LOCALES = routing.locales;

export const DEFAULT_LOCALE = routing.defaultLocale;

export const DEFAULT_TIME_ZONE = 'Asia/Almaty';

export const INTL_TAGS = {
  ru: 'ru-RU',
  en: 'en-GB'
} as const satisfies Record<TLocale, string>;

export const OG_LOCALES = {
  ru: 'ru_RU',
  en: 'en_US'
} as const satisfies Record<TLocale, string>;

export const JOURNAL_ORIGINAL = {
  'data-journal-original': '',
  lang: DEFAULT_LOCALE
} as const;
