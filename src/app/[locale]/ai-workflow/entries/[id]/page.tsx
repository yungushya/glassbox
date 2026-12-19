import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import {
  buildWorkflowEntryMetadata,
  listEntryParams,
  WorkflowEntryRoute
} from '@/screens';

import { HIDDEN_PAGES_ENABLED } from '@/config/hiddenPages';

export const dynamicParams = false;

export const generateStaticParams = () =>
  HIDDEN_PAGES_ENABLED ? listEntryParams() : [];

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/ai-workflow/entries/[id]'>): Promise<Metadata> => {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  const { id } = await params;

  return buildWorkflowEntryMetadata(await resolveLocale(params), id);
};

export default async function WorkflowEntryPage({
  params
}: PageProps<'/[locale]/ai-workflow/entries/[id]'>) {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  const { id } = await params;

  await resolveLocale(params);

  return <WorkflowEntryRoute id={id} />;
}
