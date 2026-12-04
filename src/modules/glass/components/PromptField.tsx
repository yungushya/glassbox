import { useId, useState } from 'react';

import type { MessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { CodeBlock, Typography } from '@/components/ui';

import { AnnotationRow } from './AnnotationRow';
import { ExpandToggle } from './ExpandToggle';

const TERM: MessagePath = 'glass.note.promptShort';
const FULL_TERM: MessagePath = 'glass.note.prompt';

interface IPromptFieldProps {
  short: string;
  full: string | null;
}

export const PromptField = ({ short, full }: IPromptFieldProps) => {
  const bodyId = useId();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <AnnotationRow
      term={TERM}
      isExpanded={isExpanded}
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
