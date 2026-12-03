import type { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/siteUrl';

import { SITEMAP_ROUTES } from '@/constants/routes';

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_ROUTES.map((route) => ({
    url: new URL(route, SITE_URL).toString()
  }));
}
