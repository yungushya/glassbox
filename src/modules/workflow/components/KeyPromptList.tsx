import { IntlText } from '@/contexts/intl';

import { KeyPromptItem } from '@/modules/workflow/components/KeyPromptItem';
import type { IKeyPrompt } from '@/modules/workflow/types/workflow.types';

import { JournalNote, Typography } from '@/components/ui';

interface IKeyPromptListProps {
  items: readonly IKeyPrompt[];
}

export const KeyPromptList = ({ items }: IKeyPromptListProps) => {
  if (items.length === 0) {
    return (
      <Typography
        variant='body'
        tone='muted'
      >
        <IntlText path='workflow.prompts.empty' />
      </Typography>
    );
  }

  return (
    <div className='grid gap-4'>
      <ol
        data-key-prompts
        className='m-0 grid list-none gap-6 p-0'
      >
        {items.map((item) => (
          <KeyPromptItem
            key={item.id}
            item={item}
          />
        ))}
      </ol>

      <JournalNote />
    </div>
  );
};
