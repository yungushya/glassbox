import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildJsonLdGraph, serializeJsonLd } from '@/lib/jsonLd';
import { SITE_URL } from '@/lib/siteUrl';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { AUTHOR } from '@/data/author';

import { HomeScreen } from '@/screens';

export const metadata: Metadata = {
  alternates: { canonical: ROUTES.home }
};

export default async function HomePage() {
  const messages = await getDictionary(DEFAULT_LOCALE);

  const jsonLd = buildJsonLdGraph(
    {
      siteUrl: SITE_URL,
      name: SITE_NAME,
      description: messages.meta.description,
      inLanguage: DEFAULT_LOCALE,
      authorName: AUTHOR.name
    },
    {
      siteUrl: SITE_URL,
      name: AUTHOR.name,
      jobTitle: messages.landing.author.role,
      sameAs: [AUTHOR.githubProfileUrl]
    }
  );

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <HomeScreen />
    </>
  );
}
