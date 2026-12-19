import { useId, useState } from 'react';

import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { ExpandToggle } from '@/modules/glass/components/ExpandToggle';

import { AnnotationRow, CodeBlock, Typography } from '@/components/ui';

const TERM: TMessagePath = 'glass.note.promptShort';
const FULL_TERM: TMessagePath = 'glass.note.prompt';

interface IPromptFieldProps {
  short: string;
  full: string | null;
  index: number;
}

export const PromptField = ({ short, full, index }: IPromptFieldProps) => {
  const bodyId = useId();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <AnnotationRow
      term={<IntlText path={TERM} />}
      index={index}
      data-expanded={isExpanded}
      className='col-span-2 py-2'
      action={
        full && (
          <ExpandToggle
            term={FULL_TERM}
            controls={bodyId}
            isExpanded={isExpanded}
            expandPath='glass.note.showMore'
            expandLabelPath='glass.note.showMoreLabel'
            onToggle={() => setIsExpanded((prev) => !prev)}
          />
        )
      }
    >
      <div
        className='grid gap-2'
        {...JOURNAL_ORIGINAL}
      >
        <Typography
          as='span'
          variant='caption'
          tone='text'
        >
          {short}
        </Typography>

        {full && (
          <div
            id={bodyId}
            hidden={!isExpanded}
          >
            <CodeBlock>{full}</CodeBlock>
          </div>
        )}
      </div>
    </AnnotationRow>
  );
};
