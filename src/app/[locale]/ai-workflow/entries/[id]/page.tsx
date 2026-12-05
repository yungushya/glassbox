import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import {
  buildWorkflowEntryMetadata,
  listEntryParams,
  WorkflowEntryRoute
} from '@/screens';

export const dynamicParams = false;

export const generateStaticParams = listEntryParams;

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/ai-workflow/entries/[id]'>): Promise<Metadata> => {
  const { id } = await params;

  return buildWorkflowEntryMetadata(await resolveLocale(params), id);
};

export default async function WorkflowEntryPage({
  params
}: PageProps<'/[locale]/ai-workflow/entries/[id]'>) {
  const { id } = await params;

  await resolveLocale(params);

  return <WorkflowEntryRoute id={id} />;
}
