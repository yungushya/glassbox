import type { Metadata } from 'next';

import { getDictionary } from '@/contexts/intl/helpers/getDictionary';

import { buildPageMetadata } from '@/lib/pageMetadata';

import type { TLocale } from '@/types/intl';

import { ROUTES } from '@/constants/routes';

import { COMMITS } from '@/data/commits';
import { MEASUREMENTS } from '@/data/measurements';
import { USAGE_STATS } from '@/data/usage';

import { readAllWorklogEntries } from '@/modules/glass/lib/readWorklog';
import { KEY_PROMPT_IDS } from '@/modules/workflow/constants/workflow';
import { computeWorkflowStats } from '@/modules/workflow/lib/computeWorkflowStats';
import { groupNotesByStage } from '@/modules/workflow/lib/groupNotesByStage';
import { selectKeyPrompts } from '@/modules/workflow/lib/selectKeyPrompts';
import { summarizeCommits } from '@/modules/workflow/lib/summarizeCommits';

import { WorkflowScreen } from '@/screens/workflow/WorkflowScreen';

export const buildWorkflowMetadata = async (
  locale: TLocale
): Promise<Metadata> => {
  const messages = await getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: ROUTES.workflow,
    title: messages.meta.workflowTitle,
    description: messages.meta.workflowDescription,
    noIndex: true
  });
};

export const WorkflowRoute = async () => {
  const entries = await readAllWorklogEntries();

  return (
    <WorkflowScreen
      data={{
        stats: computeWorkflowStats(entries),
        keyPrompts: selectKeyPrompts(entries, KEY_PROMPT_IDS),
        notes: groupNotesByStage(entries)
      }}
      usage={USAGE_STATS}
      measurements={MEASUREMENTS}
      period={summarizeCommits(COMMITS)}
    />
  );
};
