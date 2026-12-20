import { useId, useState } from 'react';

import { IntlText } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { AnnotationSection } from '@/modules/glass/components/AnnotationSection';
import { ExpandToggle } from '@/modules/glass/components/ExpandToggle';

import { CodeBlock, Collapse, Typography } from '@/components/ui';

const TERM: TMessagePath = 'glass.note.promptShort';
const FULL_TERM: TMessagePath = 'glass.note.prompt';

interface IPromptFieldProps {
  short: string;
  full: string | null;
  number: number;
}

export const PromptField = ({ short, full, number }: IPromptFieldProps) => {
  const bodyId = useId();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <AnnotationSection
      number={number}
      term={<IntlText path={TERM} />}
      defaultOpen
    >
      <div
        data-expanded={isExpanded}
        className='grid w-full justify-items-start gap-2'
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
          <Collapse
            id={bodyId}
            isOpen={isExpanded}
            className='w-full'
          >
            <CodeBlock>{full}</CodeBlock>
          </Collapse>
        )}
      </div>

      {full && (
        <ExpandToggle
          term={FULL_TERM}
          controls={bodyId}
          isExpanded={isExpanded}
          expandPath='glass.note.showMore'
          expandLabelPath='glass.note.showMoreLabel'
          onToggle={() => setIsExpanded((prev) => !prev)}
        />
      )}
    </AnnotationSection>
  );
};
