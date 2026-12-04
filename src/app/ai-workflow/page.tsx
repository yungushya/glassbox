import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { DEFAULT_LOCALE } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { COMMITS } from '@/data/commits';
import { USAGE_STATS } from '@/data/usage';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';
import { KEY_PROMPT_IDS } from '@/modules/workflow/constants/workflow';
import { computeWorkflowStats } from '@/modules/workflow/lib/computeWorkflowStats';
import { groupNotesByStage } from '@/modules/workflow/lib/groupNotesByStage';
import { selectKeyPrompts } from '@/modules/workflow/lib/selectKeyPrompts';
import { summarizeCommits } from '@/modules/workflow/lib/summarizeCommits';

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
  const entries = await readAllWorklogEntries();

  return (
    <WorkflowScreen
      data={{
        stats: computeWorkflowStats(entries),
        keyPrompts: selectKeyPrompts(entries, KEY_PROMPT_IDS),
        notes: groupNotesByStage(entries)
      }}
      usage={USAGE_STATS}
      period={summarizeCommits(COMMITS)}
    />
  );
}
