import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';
import { routing } from '@/contexts/intl/routing';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';

import { WorkflowEntryScreen } from '@/screens/workflow/WorkflowEntryScreen';

interface IEntryRouteProps {
  id: string;
}

export const listEntryParams = async () => {
  const entries = await readAllWorklogEntries();

  return routing.locales.flatMap((locale) =>
    entries.map((entry) => ({ locale, id: entry.id }))
  );
};

export const buildWorkflowEntryMetadata = async (
  locale: TLocale,
  id: string
): Promise<Metadata> => {
  const messages = await getDictionary(locale);
  const entries = await readAllWorklogEntries();
  const entry = entries.find((item) => item.id === id);

  const title =
    locale === DEFAULT_LOCALE
      ? (entry?.shortTitle ?? messages.meta.workflowTitle)
      : `${messages.meta.workflowEntryTitle}: ${id}`;

  return buildPageMetadata({
    locale,
    path: `${ROUTES.workflowEntries}/${id}`,
    title,
    description: messages.meta.workflowEntryDescription,
    noIndex: true
  });
};

export const WorkflowEntryRoute = async ({ id }: IEntryRouteProps) => {
  const entries = await readAllWorklogEntries();
  const entry = entries.find((item) => item.id === id);

  if (!entry) notFound();

  return <WorkflowEntryScreen entry={entry} />;
};
