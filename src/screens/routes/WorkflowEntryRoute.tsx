import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { Locale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';

import { WorkflowEntryScreen } from '../workflow/WorkflowEntryScreen';

interface IEntryRouteProps {
  id: string;
}

export const listEntryParams = async () => {
  const entries = await readAllWorklogEntries();

  return entries.map((entry) => ({ id: entry.id }));
};

export const buildWorkflowEntryMetadata = async (
  locale: Locale,
  id: string
): Promise<Metadata> => {
  const messages = await getDictionary(locale);
  const entries = await readAllWorklogEntries();
  const entry = entries.find((item) => item.id === id);

  const title =
    locale === 'ru'
      ? (entry?.shortTitle ?? messages.meta.workflowTitle)
      : `${messages.meta.workflowEntryTitle}: ${id}`;

  return buildPageMetadata({
    locale,
    path: `${ROUTES.workflowEntries}/${id}`,
    title,
    description: messages.meta.workflowEntryDescription
  });
};

export const WorkflowEntryRoute = async ({ id }: IEntryRouteProps) => {
  const entries = await readAllWorklogEntries();
  const entry = entries.find((item) => item.id === id);

  if (!entry) notFound();

  return <WorkflowEntryScreen entry={entry} />;
};
