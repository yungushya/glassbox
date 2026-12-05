import type { Metadata } from 'next';

import { getPathname, routing } from '@/contexts/intl';

import type { Locale } from '@/types/intl';

interface IPageMetadataInput {
  locale: Locale;
  path: string;
  title?: string;
  description?: string;
}

export const buildAlternates = (
  locale: Locale,
  path: string
): { canonical: string; languages: Record<string, string> } => ({
  canonical: getPathname({ href: path, locale }),
  languages: {
    ...Object.fromEntries(
      routing.locales.map((item) => [
        item,
        getPathname({ href: path, locale: item })
      ])
    ),
    'x-default': getPathname({ href: path, locale: routing.defaultLocale })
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
