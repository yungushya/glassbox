import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { SITE_URL } from '@/lib/siteUrl';

import type { TLocale } from '@/types/intl';

import { OG_LOCALES } from '@/constants/intl';
import { OG_IMAGE, SITE_NAME } from '@/constants/site';

export const buildRootMetadata = async (locale: TLocale): Promise<Metadata> => {
  const messages = await getDictionary(locale);
  const images = [
    {
      url: OG_IMAGE.path,
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
      alt: messages.meta.ogAlt
    }
  ];

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: {
      default: messages.meta.title,
      template: `%s | ${SITE_NAME}`
    },
    description: messages.meta.description,
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALES[locale],
      title: messages.meta.title,
      description: messages.meta.description,
      images
    },
    twitter: {
      card: 'summary_large_image',
      title: messages.meta.title,
      description: messages.meta.description,
      images
    }
  };
};
