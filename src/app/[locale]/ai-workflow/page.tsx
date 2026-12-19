import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildWorkflowMetadata, WorkflowRoute } from '@/screens';

import { HIDDEN_PAGES_ENABLED } from '@/config/hiddenPages';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/ai-workflow'>): Promise<Metadata> => {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  return buildWorkflowMetadata(await resolveLocale(params));
};

export default async function WorkflowPage({
  params
}: PageProps<'/[locale]/ai-workflow'>) {
  if (!HIDDEN_PAGES_ENABLED) notFound();

  await resolveLocale(params);

  return <WorkflowRoute />;
}
