import type { Metadata } from 'next';

import { resolveLocale } from '@/contexts/intl/helpers/resolveLocale';

import { buildWorkflowMetadata, WorkflowRoute } from '@/screens';

export const generateMetadata = async ({
  params
}: PageProps<'/[locale]/ai-workflow'>): Promise<Metadata> =>
  buildWorkflowMetadata(await resolveLocale(params));

export default async function WorkflowPage({
  params
}: PageProps<'/[locale]/ai-workflow'>) {
  await resolveLocale(params);

  return <WorkflowRoute />;
}
