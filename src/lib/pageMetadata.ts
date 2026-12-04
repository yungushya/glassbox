import type { Metadata } from 'next';

import type { Locale } from '@/types/intl';

import { localizePath } from './localePath';

interface IPageMetadataInput {
  locale: Locale;
  path: string;
  title?: string;
  description?: string;
}

export const buildAlternates = (locale: Locale, path: string) => ({
  canonical: localizePath(path, locale),
  languages: {
    ru: localizePath(path, 'ru'),
    en: localizePath(path, 'en'),
    'x-default': localizePath(path, 'ru')
  }
});

export const buildPageMetadata = ({
  locale,
  path,
  title,
  description
}: IPageMetadataInput): Metadata => ({
  ...(title ? { title } : {}),
  ...(description ? { description } : {}),
  alternates: buildAlternates(locale, path)
});
