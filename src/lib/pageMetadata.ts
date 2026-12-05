import type { Metadata } from 'next';

import { getPathname, routing } from '@/contexts/intl';

import type { TLocale } from '@/types/intl';

interface IPageMetadataInput {
  locale: TLocale;
  path: string;
  title?: string;
  description?: string;
  noIndex?: boolean;
}

export const buildAlternates = (
  locale: TLocale,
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
  description,
  noIndex
}: IPageMetadataInput): Metadata => ({
  ...(title ? { title } : {}),
  ...(description ? { description } : {}),
  ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  alternates: buildAlternates(locale, path)
});
