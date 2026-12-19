import { IntlText } from '@/contexts/intl';

import { BulletList } from '@/modules/workflow/components/BulletList';
import {
  CONTEXT_ITEMS,
  PROMPT_FORMAT_ITEMS
} from '@/modules/workflow/constants/workflow';

import { Typography } from '@/components/ui';

interface IContextBlockProps {
  clearCommands: number | null;
}

export const ContextBlock = ({ clearCommands }: IContextBlockProps) => (
  <div
    data-context
    className='grid gap-8 md:grid-cols-2'
  >
    <div className='grid content-start gap-3'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.context.title' />
      </Typography>

      <BulletList
        items={
          clearCommands === null
            ? CONTEXT_ITEMS.filter(
                (item) => item !== 'workflow.context.items.prompt'
              )
            : CONTEXT_ITEMS
        }
        values={{ count: clearCommands ?? 0 }}
      />
    </div>

    <div className='grid content-start gap-3'>
      <Typography
        as='h3'
        variant='h3'
      >
        <IntlText path='workflow.context.formatTitle' />
      </Typography>

      <BulletList items={PROMPT_FORMAT_ITEMS} />
    </div>
  </div>
);
