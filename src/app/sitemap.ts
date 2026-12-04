import type { MetadataRoute } from 'next';

import { localizePath } from '@/lib/localePath';
import { SITE_URL } from '@/lib/siteUrl';

import { LOCALES } from '@/constants/intl';
import { SITEMAP_ROUTES } from '@/constants/routes';

const toUrl = (path: string) => new URL(path, SITE_URL).toString();

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_ROUTES.flatMap((route) =>
    LOCALES.map((locale) => ({
      url: toUrl(localizePath(route, locale)),
      alternates: {
        languages: Object.fromEntries(
          LOCALES.map((item) => [item, toUrl(localizePath(route, item))])
        )
      }
    }))
  );
}
