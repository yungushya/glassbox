import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';
import { computeWorkflowStats } from '@/modules/workflow/lib/computeWorkflowStats';

import { WorkflowScreen } from '@/screens';

export const generateMetadata = async (): Promise<Metadata> => {
  const messages = await getDictionary(DEFAULT_LOCALE);

  return {
    title: messages.meta.workflowTitle,
    description: messages.meta.workflowDescription,
    alternates: { canonical: ROUTES.workflow }
  };
};

export default async function WorkflowPage() {
  const stats = computeWorkflowStats(await readAllWorklogEntries());

  return <WorkflowScreen stats={stats} />;
}
