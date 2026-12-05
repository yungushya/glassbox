import type { routing } from '@/contexts/intl/routing';

import type ru from '@/messages/ru.json';

export type TLocale = (typeof routing.locales)[number];

type TMessageTree = typeof ru;

type TPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${TPaths<T[K]>}`;
}[keyof T & string];

export type TMessagePath = TPaths<TMessageTree>;

declare module 'next-intl' {
  interface AppConfig {
    Locale: TLocale;
    Messages: TMessageTree;
  }
}
