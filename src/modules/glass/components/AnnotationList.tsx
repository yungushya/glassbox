import { useId, useState } from 'react';

import { IntlText } from '@/contexts/intl';

import type { MessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import { Typography } from '@/components/ui';

import { AnnotationRow } from './AnnotationRow';
import { ExpandToggle } from './ExpandToggle';

const LIST_PREVIEW_COUNT = 2;

interface IAnnotationListProps {
  term: MessagePath;
  items: string[];
}

export const AnnotationList = ({ term, items }: IAnnotationListProps) => {
  const bodyId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const canToggle = items.length > LIST_PREVIEW_COUNT;
  const visible = isExpanded ? items : items.slice(0, LIST_PREVIEW_COUNT);

  return (
    <AnnotationRow
      term={term}
      isExpanded={isExpanded}
      action={
        canToggle && (
          <ExpandToggle
            term={term}
            controls={bodyId}
            isExpanded={isExpanded}
            expandPath='glass.note.showAll'
            expandLabelPath='glass.note.showAllLabel'
            onToggle={() => setIsExpanded((prev) => !prev)}
          />
        )
      }
    >
      {items.length === 0 ? (
        <IntlText path='glass.note.empty' />
      ) : (
        <ul
          id={bodyId}
          className='m-0 grid list-disc gap-1 pl-4'
          {...JOURNAL_ORIGINAL}
        >
          {visible.map((item, index) => (
            <Typography
              as='li'
              variant='caption'
              tone='text'
              key={`${index}-${item}`}
            >
              {item}
            </Typography>
          ))}
        </ul>
      )}
    </AnnotationRow>
  );
};
