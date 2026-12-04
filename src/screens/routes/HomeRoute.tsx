import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildWebSiteJsonLd, serializeJsonLd } from '@/lib/jsonLd';
import { buildPageMetadata } from '@/lib/pageMetadata';
import { SITE_URL } from '@/lib/siteUrl';

import type { Locale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';
import { computeWorkflowStats } from '@/modules/workflow/lib/computeWorkflowStats';

import { HomeScreen } from '../home/HomeScreen';

interface IRouteProps {
  locale: Locale;
}

export const buildHomeMetadata = (locale: Locale): Metadata =>
  buildPageMetadata({ locale, path: ROUTES.home });

export const HomeRoute = async ({ locale }: IRouteProps) => {
  const messages = await getDictionary(locale);
  const stats = computeWorkflowStats(await readAllWorklogEntries());

  const jsonLd = buildWebSiteJsonLd({
    siteUrl: SITE_URL,
    name: SITE_NAME,
    description: messages.meta.description,
    inLanguage: locale
  });

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <HomeScreen stats={stats} />
    </>
  );
};
