import type ru from '@/messages/ru.json';

export type Locale = 'ru' | 'en';

type TMessageTree = typeof ru;

type TPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${TPaths<T[K]>}`;
}[keyof T & string];

export type MessagePath = TPaths<TMessageTree>;

declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: TMessageTree;
  }
}
