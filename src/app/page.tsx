import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildWebSiteJsonLd, serializeJsonLd } from '@/lib/jsonLd';
import { SITE_URL } from '@/lib/siteUrl';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';
import { SITE_NAME } from '@/constants/site';

import { COMMITS } from '@/data/commits';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';
import { computeWorkflowStats } from '@/modules/workflow/lib/computeWorkflowStats';

import { HomeScreen } from '@/screens';

export const metadata: Metadata = {
  alternates: { canonical: ROUTES.home }
};

export default async function HomePage() {
  const messages = await getDictionary(DEFAULT_LOCALE);

  const stats = computeWorkflowStats(await readAllWorklogEntries());

  const jsonLd = buildWebSiteJsonLd({
    siteUrl: SITE_URL,
    name: SITE_NAME,
    description: messages.meta.description,
    inLanguage: DEFAULT_LOCALE
  });

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <HomeScreen
        stats={stats}
        commits={COMMITS}
      />
    </>
  );
}
