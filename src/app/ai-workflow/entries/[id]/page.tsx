import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';

import { WorkflowEntryScreen } from '@/screens';

interface IEntryPageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const entries = await readAllWorklogEntries();

  return entries.map((entry) => ({ id: entry.id }));
}

export const generateMetadata = async ({
  params
}: IEntryPageProps): Promise<Metadata> => {
  const { id } = await params;
  const messages = await getDictionary(DEFAULT_LOCALE);
  const entries = await readAllWorklogEntries();
  const entry = entries.find((item) => item.id === id);

  return {
    title: entry?.title ?? messages.meta.workflowTitle,
    description: messages.meta.workflowEntryDescription,
    alternates: { canonical: `${ROUTES.workflowEntries}/${id}` }
  };
};

export default async function WorkflowEntryPage({ params }: IEntryPageProps) {
  const { id } = await params;
  const entries = await readAllWorklogEntries();
  const entry = entries.find((item) => item.id === id);

  if (!entry) notFound();

  return <WorkflowEntryScreen entry={entry} />;
}
