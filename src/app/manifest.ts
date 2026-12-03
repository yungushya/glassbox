import type { MetadataRoute } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { SITE_NAME } from '@/constants/site';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: messages.meta.description,
    lang: DEFAULT_LOCALE,
    start_url: '/',
    display: 'standalone',
    background_color: '#101012',
    theme_color: '#101012',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }
    ]
  };
}
