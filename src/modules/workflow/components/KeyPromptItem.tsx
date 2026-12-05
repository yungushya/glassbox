'use client';

import { useId, useState } from 'react';

import { IntlText } from '@/contexts/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';
import { ROUTES } from '@/constants/routes';

import type { IKeyPrompt } from '@/modules/workflow/types/workflow.types';

import {
  Button,
  ButtonLink,
  CodeBlock,
  Collapse,
  Typography
} from '@/components/ui';

interface IKeyPromptItemProps {
  item: IKeyPrompt;
}

export const KeyPromptItem = ({ item }: IKeyPromptItemProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const bodyId = useId();

  return (
    <li
      data-reveal-target
      data-key-prompt={item.id}
      className='grid max-w-(--measure) gap-3 border-t border-border pt-6'
    >
      <Typography variant='eyebrow'>
        <IntlText
          path='workflow.prompts.stage'
          values={{ stage: item.stage }}
        />
      </Typography>

      <Typography
        variant='body'
        {...JOURNAL_ORIGINAL}
      >
        {item.promptShort}
      </Typography>

      <div className='flex flex-wrap items-center gap-x-6 gap-y-2'>
        <Button
          variant='secondary'
          aria-expanded={isOpen}
          aria-controls={bodyId}
          onClick={() => setIsOpen((value) => !value)}
        >
          <IntlText
            path={
              isOpen ? 'workflow.prompts.hideFull' : 'workflow.prompts.showFull'
            }
          />
        </Button>

        <ButtonLink
          variant='link'
          href={`${ROUTES.workflowEntries}/${item.id}`}
        >
          <IntlText path='workflow.prompts.entryLink' />
        </ButtonLink>
      </div>

      <Collapse
        id={bodyId}
        isOpen={isOpen}
      >
        <div className='grid gap-2'>
          <Typography variant='caption'>
            <IntlText path='workflow.prompts.original' />
          </Typography>

          <CodeBlock
            data-prompt-full
            {...JOURNAL_ORIGINAL}
          >
            {item.prompt}
          </CodeBlock>
        </div>
      </Collapse>
    </li>
  );
};
