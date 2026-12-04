'use client';

import { IntlText } from '@/contexts/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import { XRAY_IDS, XRayBlock } from '@/modules/glass';
import type { IWorklogEntry } from '@/modules/glass/types/glass.types';
import { EntryDetails } from '@/modules/workflow';

import { RouteMain } from '@/components/layout';
import { ButtonLink, Typography } from '@/components/ui';

interface IWorkflowEntryScreenProps {
  entry: IWorklogEntry;
}

export const WorkflowEntryScreen = ({ entry }: IWorkflowEntryScreenProps) => (
  <div className='flex flex-1 flex-col'>
    <RouteMain>
      <XRayBlock id={XRAY_IDS.workflowEntry}>
        <section
          aria-labelledby='workflow-entry-title'
          className='relative grid gap-8 pt-16 pb-12 md:pt-24'
        >
          <div className='grid gap-4'>
            <ButtonLink
              variant='ghost'
              href={`${ROUTES.workflow}#workflow-prompts`}
              className='justify-self-start'
            >
              <IntlText path='workflow.entry.back' />
            </ButtonLink>

            <Typography
              id='workflow-entry-title'
              as='h1'
              variant='h1'
              className='line-clamp-3'
              {...JOURNAL_ORIGINAL}
            >
              {entry.shortTitle}
            </Typography>
          </div>

          <EntryDetails entry={entry} />
        </section>
      </XRayBlock>
    </RouteMain>
  </div>
);
